import "server-only";
import { type LandingPhotoInfo, scanLandingPhotos } from "@/lib/landing-photos-scan";

/**
 * Photos found in public/landing at build time (see next.config.ts); in
 * development the folder is read live, so dashboard uploads show at once.
 * Slot names and recommended sizes are documented in public/landing/README.md.
 */
const BUILT: Record<string, LandingPhotoInfo> = (() => {
  try {
    return JSON.parse(process.env.LANDING_PHOTOS || "{}") as Record<string, LandingPhotoInfo>;
  } catch {
    return {};
  }
})();

export type { LandingPhotoInfo };

export function landingPhotos(): Record<string, LandingPhotoInfo> {
  return process.env.NODE_ENV === "development" ? scanLandingPhotos() : BUILT;
}

export function landingPhoto(slot: string | undefined): LandingPhotoInfo | null {
  return slot ? (landingPhotos()[slot] ?? null) : null;
}

/** Numbered series in order: "preboda" -> preboda-01, preboda-02… (gaps are skipped). */
export function landingSeries(prefix: string, max = 24): (LandingPhotoInfo & { slot: string })[] {
  const photos = landingPhotos();
  const out: (LandingPhotoInfo & { slot: string })[] = [];
  for (let i = 1; i <= max; i++) {
    const slot = `${prefix}-${String(i).padStart(2, "0")}`;
    const photo = photos[slot];
    if (photo) out.push({ ...photo, slot });
  }
  return out;
}
