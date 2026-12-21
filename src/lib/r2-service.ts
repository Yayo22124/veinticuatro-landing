import "server-only";
import { posix } from "node:path";
import {
  GetObjectCommand,
  paginateListObjectsV2,
  type _Object,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { getServerEnv } from "@/lib/env";
import type { GalleryLayout, GallerySource } from "@/lib/gallery-source";
import { getR2Client } from "@/lib/r2";
import { GALLERY_COVERS } from "@/lib/studio";
import { r2KeySchema, slugSchema } from "@/lib/validation";

const PREVIEW_URL_TTL_SECONDS = 900;
const DOWNLOAD_URL_TTL_SECONDS = 300;

const IMAGE_EXTENSIONS = new Set([".webp", ".jpg", ".jpeg", ".png", ".avif"]);
const VIDEO_EXTENSIONS = new Set([".mp4", ".mov", ".m4v", ".webm"]);

const fileNameCollator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
});

export type GalleryTab = "photos" | "videos";

export interface GalleryPhoto {
  id: string;
  baseName: string;
  fileName: string;
  thumbnailUrl: string;
  originalKey: string | null;
  originalFileName: string | null;
  originalSizeBytes: number | null;
}

export interface GalleryVideo {
  id: string;
  fileName: string;
  key: string;
  previewUrl: string;
  sizeBytes: number;
}

export interface GalleryZipPackage {
  fileName: string;
  key: string;
  sizeBytes: number;
}

export interface GalleryCoverUrls {
  mobileUrl: string | null;
  desktopUrl: string | null;
}

export interface GalleryContents {
  slug: string;
  activeTab: GalleryTab;
  totalPhotos: number;
  totalVideos: number;
  covers: GalleryCoverUrls;
  photos: GalleryPhoto[];
  videos: GalleryVideo[];
  zipPackage: GalleryZipPackage | null;
}

/**
 * Bucket layout per gallery ("legacy", e.g. xv-aime):
 *   {slug}/thumbnails/*  → web previews (images)
 *   {slug}/originals/*   → full-res files, matched to thumbnails by base name
 *   {slug}/videos/*      → videos
 *   {slug}/*.zip         → full package (package.zip preferred)
 */
type EntryKind = "thumbnail" | "original" | "video" | "zip";

interface ObjectEntry {
  key: string;
  kind: EntryKind;
  fileName: string;
  baseName: string;
  sizeBytes: number;
}

function classifyRelativePath(
  relativePath: string,
  layout: GalleryLayout = "legacy",
): EntryKind | null {
  const segments = relativePath.split("/");
  const fileName = segments.at(-1);
  if (!fileName || fileName.startsWith(".")) {
    return null;
  }

  const extension = posix.extname(fileName).toLowerCase();

  // Root-level file: only ZIP packages are relevant.
  if (segments.length === 1) {
    return extension === ".zip" ? "zip" : null;
  }

  // v2 layout (events created from /dashboard):
  //   events/{id}/webp/*       → web previews (WebP generated in the browser)
  //   events/{id}/originals/*  → full-res photos, videos and ZIP packages
  if (layout === "v2") {
    switch (segments[0]) {
      case "webp":
        return IMAGE_EXTENSIONS.has(extension) ? "thumbnail" : null;
      case "originals":
        if (VIDEO_EXTENSIONS.has(extension)) return "video";
        if (extension === ".zip") return "zip";
        return "original";
      default:
        return null;
    }
  }

  switch (segments[0]) {
    case "thumbnails":
      return IMAGE_EXTENSIONS.has(extension) ? "thumbnail" : null;
    case "originals":
      return "original";
    case "videos":
      return VIDEO_EXTENSIONS.has(extension) ? "video" : null;
    default:
      return null;
  }
}

function toEntry(
  object: _Object,
  rootPrefix: string,
  layout: GalleryLayout,
): ObjectEntry | null {
  if (!object.Key?.startsWith(rootPrefix)) {
    return null;
  }

  const kind = classifyRelativePath(object.Key.slice(rootPrefix.length), layout);
  if (!kind) {
    return null;
  }

  const fileName = posix.basename(object.Key);
  return {
    key: object.Key,
    kind,
    fileName,
    baseName: posix.parse(fileName).name,
    sizeBytes: object.Size ?? 0,
  };
}

async function listAllObjects(prefix: string): Promise<_Object[]> {
  const objects: _Object[] = [];
  const pages = paginateListObjectsV2(
    { client: getR2Client() },
    { Bucket: getServerEnv().R2_BUCKET_NAME, Prefix: prefix },
  );

  for await (const page of pages) {
    objects.push(...(page.Contents ?? []));
  }

  return objects;
}

function signGetObjectUrl(
  key: string,
  expiresIn: number,
  overrides: Partial<ConstructorParameters<typeof GetObjectCommand>[0]> = {},
): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: getServerEnv().R2_BUCKET_NAME,
    Key: key,
    ...overrides,
  });
  return getSignedUrl(getR2Client(), command, { expiresIn });
}

const signPreviewUrl = (key: string) =>
  signGetObjectUrl(key, PREVIEW_URL_TTL_SECONDS, {
    ResponseCacheControl: `private, max-age=${PREVIEW_URL_TTL_SECONDS}`,
  });

function formatAttachmentDisposition(fileName: string): string {
  const safeName = fileName.replace(/["\\\r\n\0]/g, "_");
  return `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}

function pickCover(
  thumbnails: ObjectEntry[],
  preferredFileName: string | undefined,
): ObjectEntry | undefined {
  const preferred = preferredFileName?.toLowerCase();
  return (
    thumbnails.find((entry) => entry.fileName.toLowerCase() === preferred) ??
    thumbnails[0]
  );
}

export function isAllowedDownloadKey(source: GallerySource, key: string): boolean {
  const parsedSlug = slugSchema.safeParse(source.slug);
  const parsedKey = r2KeySchema.safeParse(key);
  if (!parsedSlug.success || !parsedKey.success) {
    return false;
  }

  const rootPrefix = source.prefix;
  if (!rootPrefix.endsWith("/") || !parsedKey.data.startsWith(rootPrefix)) {
    return false;
  }

  const kind = classifyRelativePath(
    parsedKey.data.slice(rootPrefix.length),
    source.layout,
  );
  return kind === "original" || kind === "video" || kind === "zip";
}

export async function getGalleryContents(
  source: GallerySource,
  activeTab: GalleryTab = "photos",
): Promise<GalleryContents> {
  const validSlug = slugSchema.parse(source.slug);
  const rootPrefix = source.prefix;

  const entries = (await listAllObjects(rootPrefix))
    .map((object) => toEntry(object, rootPrefix, source.layout))
    .filter((entry): entry is ObjectEntry => entry !== null)
    .sort((a, b) => fileNameCollator.compare(a.fileName, b.fileName));

  const byKind = (kind: EntryKind) => entries.filter((e) => e.kind === kind);
  const thumbnails = byKind("thumbnail");
  const videos = byKind("video");
  const zips = byKind("zip");
  const originalsByBaseName = new Map(
    byKind("original").map((entry) => [entry.baseName.toLowerCase(), entry]),
  );

  // Covers chosen in the dashboard win; otherwise the static config
  // (xv-aime) or the first photo, exactly as before.
  const chosen = (key: string | null | undefined) =>
    key ? thumbnails.find((entry) => entry.key === key) : undefined;
  const coverConfig = GALLERY_COVERS[validSlug];
  const mobileCover =
    chosen(source.coverKeys?.portrait) ?? pickCover(thumbnails, coverConfig?.mobileFileName);
  const desktopCover =
    chosen(source.coverKeys?.landscape) ?? pickCover(thumbnails, coverConfig?.desktopFileName);

  // Presigning is a local HMAC computation (no network), so it is cheap to
  // sign every URL independently.
  const [mobileUrl, desktopUrl, photos, videoItems] = await Promise.all([
    mobileCover ? signPreviewUrl(mobileCover.key) : null,
    desktopCover ? signPreviewUrl(desktopCover.key) : null,
    activeTab !== "photos"
      ? []
      : Promise.all(
          thumbnails.map(async (thumb): Promise<GalleryPhoto> => {
            const original = originalsByBaseName.get(thumb.baseName.toLowerCase());
            return {
              id: thumb.key,
              baseName: thumb.baseName,
              fileName: thumb.fileName,
              thumbnailUrl: await signPreviewUrl(thumb.key),
              originalKey: original?.key ?? null,
              originalFileName: original?.fileName ?? null,
              originalSizeBytes: original?.sizeBytes ?? null,
            };
          }),
        ),
    activeTab !== "videos"
      ? []
      : Promise.all(
          videos.map(async (video): Promise<GalleryVideo> => ({
            id: video.key,
            fileName: video.fileName,
            key: video.key,
            previewUrl: await signPreviewUrl(video.key),
            sizeBytes: video.sizeBytes,
          })),
        ),
  ]);

  const zip =
    zips.find((entry) => entry.fileName.toLowerCase() === "package.zip") ??
    zips[0];

  return {
    slug: validSlug,
    activeTab,
    totalPhotos: thumbnails.length,
    totalVideos: videos.length,
    covers: { mobileUrl, desktopUrl },
    photos,
    videos: videoItems,
    zipPackage: zip
      ? { fileName: zip.fileName, key: zip.key, sizeBytes: zip.sizeBytes }
      : null,
  };
}

/** SigV4 maximum: WhatsApp downloads the preview once, when the link is shared. */
const SHARE_PREVIEW_TTL_SECONDS = 60 * 60 * 24 * 7;

/**
 * Signed URL of the portrait cover chosen in the dashboard (its registered
 * WebP), used as the link preview when the gallery URL is shared. Only this
 * one image becomes viewable without the PIN.
 */
export async function getSharePreviewUrl(source: GallerySource): Promise<string | null> {
  const key = source.coverKeys?.portrait;
  if (!key || !key.startsWith(source.prefix) || !r2KeySchema.safeParse(key).success) {
    return null;
  }
  return signGetObjectUrl(key, SHARE_PREVIEW_TTL_SECONDS, {
    ResponseContentType: "image/webp",
    ResponseCacheControl: `public, max-age=${SHARE_PREVIEW_TTL_SECONDS}`,
  });
}

export async function createDownloadPresignedUrl(
  source: GallerySource,
  key: string,
): Promise<{ url: string; fileName: string }> {
  if (!isAllowedDownloadKey(source, key)) {
    throw new Error("Download key is not permitted for this gallery");
  }

  const fileName = posix.basename(key);
  const url = await signGetObjectUrl(key, DOWNLOAD_URL_TTL_SECONDS, {
    ResponseContentDisposition: formatAttachmentDisposition(fileName),
    ResponseCacheControl: "no-store",
  });

  return { url, fileName };
}
