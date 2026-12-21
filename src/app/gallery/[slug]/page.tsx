import Box from "@mui/material/Box";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { GalleryPinGate } from "@/components/GalleryPinGate";
import { StudioFooter } from "@/components/StudioFooter";
import { GalleryHero } from "@/components/gallery/GalleryHero";
import { GalleryView } from "@/components/gallery/GalleryView";
import { esMessages } from "@/i18n/messages/es";
import { isGalleryAuthenticated } from "@/lib/auth";
import { formatGalleryTitle } from "@/lib/format";
import { resolveGallery } from "@/lib/gallery-source";
import { getGalleryContents, getSharePreviewUrl, type GalleryTab } from "@/lib/r2-service";
import { slugSchema } from "@/lib/validation";

interface GalleryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ tab?: string }>;
}

async function resolvePublicCoverUrl(
  slug: string,
  origin?: string,
): Promise<string | undefined> {
  const parsedSlug = slugSchema.safeParse(slug);
  if (!parsedSlug.success || !origin) {
    return undefined;
  }

  const extensions = ["jpg", "webp", "jpeg", "png"];
  for (const ext of extensions) {
    const candidateUrl = `${origin}/covers/${parsedSlug.data}.${ext}`;
    try {
      const res = await fetch(candidateUrl, {
        method: "HEAD",
        cache: "force-cache",
      });
      if (res.ok) {
        return candidateUrl;
      }
    } catch {
      // Continuar con la siguiente extensión si falla
    }
  }

  return undefined;
}

export async function generateMetadata({
  params,
}: GalleryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const headerStore = await headers();
  const host = headerStore.get("x-forwarded-host") ?? headerStore.get("host");
  const protocol = headerStore.get("x-forwarded-proto") ?? "https";
  const origin = host ? `${protocol}://${host}` : undefined;
  const title = `${formatGalleryTitle(slug)} — ${esMessages["home.brand"]}`;
  const description = esMessages["app.description"];
  // 1) Portrait cover chosen in the dashboard (active galleries only).
  // 2) Static /covers/{slug}.* file (e.g. xv-aime), exactly as before.
  const source = await resolveGallery(slug).catch(() => null);
  const portraitPreviewUrl = source ? await getSharePreviewUrl(source).catch(() => null) : null;
  const ogImageUrl = portraitPreviewUrl ?? (await resolvePublicCoverUrl(slug, origin));

  return {
    title,
    description,
    metadataBase: origin ? new URL(origin) : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "es_MX",
      siteName: esMessages["home.brand"],
      ...(ogImageUrl
        ? {
          images: [
            portraitPreviewUrl
              ? { url: portraitPreviewUrl, type: "image/webp", alt: title }
              : { url: ogImageUrl, width: 1200, height: 630, alt: title },
          ],
        }
        : {}),
    },
    twitter: {
      // A portrait image fits the small square card better than the wide one.
      card: portraitPreviewUrl ? "summary" : "summary_large_image",
      title,
      description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

export default async function GalleryPage({
  params,
  searchParams,
}: GalleryPageProps) {
  const [{ slug }, { tab }] = await Promise.all([params, searchParams]);

  const source = await resolveGallery(slug);
  if (!source) {
    notFound();
  }

  const authenticated = await isGalleryAuthenticated(slug);

  if (!authenticated) {
    return <GalleryPinGate slug={slug} />;
  }

  const activeTab: GalleryTab = tab === "videos" ? "videos" : "photos";
  const contents = await getGalleryContents(source, activeTab);

  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "background.default",
      }}
    >
      <GalleryHero slug={contents.slug} covers={contents.covers} />
      <GalleryView contents={contents} />
      <StudioFooter />
    </Box>
  );
}