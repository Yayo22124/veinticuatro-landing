import "server-only";
import { cache } from "react";
import { internalApiFetch, isInternalApiConfigured } from "@/lib/api";
import { getServerEnv } from "@/lib/env";
import { slugSchema } from "@/lib/validation";

export type GalleryLayout = "legacy" | "v2";

export interface GallerySource {
  slug: string;
  /** R2 prefix, always ending in "/". */
  prefix: string;
  layout: GalleryLayout;
  /** Where the PIN lives: env (GALLERY_PINS) or the Worker (D1). */
  origin: "env" | "api";
  /** Cover preview keys chosen in the dashboard (API galleries only). */
  coverKeys?: { landscape: string | null; portrait: string | null };
}

interface InternalEventResponse {
  slug: string;
  status: string;
  storagePrefix: string;
  layout: GalleryLayout;
  hasPin: boolean;
  covers?: { landscapeKey: string | null; portraitKey: string | null };
}

/**
 * Resolution order (keeps delivered galleries safe):
 *  1. GALLERY_PINS (env) → legacy layout `{slug}/`, exactly as before. Never
 *     depends on the Worker being reachable.
 *  2. Worker/D1 → only active, non-expired events with a PIN.
 */
export const resolveGallery = cache(async (slug: string): Promise<GallerySource | null> => {
  const parsed = slugSchema.safeParse(slug);
  if (!parsed.success) {
    return null;
  }
  const validSlug = parsed.data;

  if (Object.hasOwn(getServerEnv().GALLERY_PINS, validSlug)) {
    return { slug: validSlug, prefix: `${validSlug}/`, layout: "legacy", origin: "env" };
  }

  if (!isInternalApiConfigured()) {
    return null;
  }

  try {
    const res = await internalApiFetch(`/api/internal/events/${encodeURIComponent(validSlug)}`);
    if (!res.ok) {
      return null;
    }
    const event = (await res.json()) as InternalEventResponse;
    if (
      event.slug !== validSlug ||
      event.status !== "active" ||
      !event.hasPin ||
      (event.layout !== "legacy" && event.layout !== "v2") ||
      !event.storagePrefix.endsWith("/")
    ) {
      return null;
    }
    return {
      slug: validSlug,
      prefix: event.storagePrefix,
      layout: event.layout,
      origin: "api",
      coverKeys: {
        landscape: event.covers?.landscapeKey ?? null,
        portrait: event.covers?.portraitKey ?? null,
      },
    };
  } catch {
    return null;
  }
});

/** Checks a PIN against the Worker (D1 hash). */
export async function verifyApiGalleryPin(slug: string, pin: string): Promise<boolean> {
  try {
    const res = await internalApiFetch(
      `/api/internal/events/${encodeURIComponent(slug)}/verify-pin`,
      { method: "POST", body: JSON.stringify({ pin }) },
    );
    if (!res.ok) {
      return false;
    }
    const body = (await res.json()) as { ok?: boolean };
    return body.ok === true;
  } catch {
    return false;
  }
}
