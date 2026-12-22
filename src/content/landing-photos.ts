import type { LandingPhotoInfo } from "@/lib/landing-photos-scan";

/**
 * Photos found in public/landing at build time (see next.config.ts).
 * Slot names and recommended sizes are documented in public/landing/README.md.
 */
const PHOTOS: Record<string, LandingPhotoInfo> = (() => {
  try {
    return JSON.parse(process.env.LANDING_PHOTOS || "{}") as Record<string, LandingPhotoInfo>;
  } catch {
    return {};
  }
})();

export type { LandingPhotoInfo };

export function landingPhoto(slot: string | undefined): LandingPhotoInfo | null {
  return slot ? (PHOTOS[slot] ?? null) : null;
}

/** Numbered series in order: "preboda" -> preboda-01, preboda-02… (gaps are skipped). */
export function landingSeries(prefix: string, max = 24): (LandingPhotoInfo & { slot: string })[] {
  const out: (LandingPhotoInfo & { slot: string })[] = [];
  for (let i = 1; i <= max; i++) {
    const slot = `${prefix}-${String(i).padStart(2, "0")}`;
    const photo = PHOTOS[slot];
    if (photo) out.push({ ...photo, slot });
  }
  return out;
}
