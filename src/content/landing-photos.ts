import "server-only";
import { cache } from "react";
import { getApiBaseUrl } from "@/lib/api";
import { type LandingPhotoInfo, scanLandingPhotos } from "@/lib/landing-photos-scan";

/**
 * Landing photos come from two places:
 *  - R2, uploaded from /dashboard/landing (the normal way: no deploy needed);
 *  - public/landing, as a fallback (read at build time, live in development).
 * A slot with a photo in R2 always uses it.
 *
 * The list from the API is kept in Next's data cache (tag LANDING_PHOTOS_TAG)
 * and refreshed when the dashboard saves a photo, so visits do not call the
 * Worker. The files themselves are served by Vercel's image optimizer, which
 * fetches each size once from the Worker (cached for a year: names never change).
 * Slot names and recommended sizes are documented in public/landing/README.md.
 */

export const LANDING_PHOTOS_TAG = "landing-photos";
/** Safety net only: saving or removing from the dashboard refreshes the list at once. */
const REVALIDATE_SECONDS = 60 * 60;

const BUILT: Record<string, LandingPhotoInfo> = (() => {
  try {
    return JSON.parse(process.env.LANDING_PHOTOS || "{}") as Record<string, LandingPhotoInfo>;
  } catch {
    return {};
  }
})();

export type { LandingPhotoInfo };

interface RemotePhoto {
  file: string;
  width: number;
  height: number;
}

/** Public URL of a photo stored in R2 (see GET /api/landing/files/:slot/:name). */
function landingFileUrl(base: string, file: string): string {
  return `${base}/api/landing/files/${file.split("/").map(encodeURIComponent).join("/")}`;
}

async function remotePhotos(): Promise<Record<string, LandingPhotoInfo>> {
  const base = getApiBaseUrl();
  if (!base) return {};
  try {
    const res = await fetch(`${base}/api/landing/photos`, {
      next: { revalidate: REVALIDATE_SECONDS, tags: [LANDING_PHOTOS_TAG] },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { photos } = (await res.json()) as { photos?: Record<string, RemotePhoto> };
    const out: Record<string, LandingPhotoInfo> = {};
    for (const [slot, photo] of Object.entries(photos ?? {})) {
      out[slot] = { src: landingFileUrl(base, photo.file), width: photo.width, height: photo.height, stored: true };
    }
    return out;
  } catch (error) {
    // The page still renders (local photos or placeholders).
    console.warn(`[landing] no se pudo leer la lista de fotos de la API (${(error as Error).message}).`);
    return {};
  }
}

/** Every photo by slot, read once per request. */
export const landingPhotos = cache(async (): Promise<Record<string, LandingPhotoInfo>> => {
  const local = process.env.NODE_ENV === "development" ? scanLandingPhotos() : BUILT;
  return { ...local, ...(await remotePhotos()) };
});

export async function landingPhoto(slot: string | undefined): Promise<LandingPhotoInfo | null> {
  return slot ? ((await landingPhotos())[slot] ?? null) : null;
}

/** Numbered series in order: "preboda" -> preboda-01, preboda-02… (gaps are skipped). */
export async function landingSeries(prefix: string, max = 24): Promise<(LandingPhotoInfo & { slot: string })[]> {
  const photos = await landingPhotos();
  const out: (LandingPhotoInfo & { slot: string })[] = [];
  for (let i = 1; i <= max; i++) {
    const slot = `${prefix}-${String(i).padStart(2, "0")}`;
    const photo = photos[slot];
    if (photo) out.push({ ...photo, slot });
  }
  return out;
}
