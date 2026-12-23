"use server";

import { revalidatePath, updateTag } from "next/cache";
import { findLandingSlot } from "@/content/landing-slots";
import { LANDING_PHOTOS_TAG } from "@/content/landing-photos";
import { AdminApiError, adminFetch } from "@/lib/admin-api";

/**
 * Landing photos from the dashboard: the browser crops and encodes the WebP,
 * PUTs it to R2 with the URL from requestLandingUploadAction, then
 * confirmLandingPhotoAction registers it. Both refresh the cached photo list,
 * so the landing shows the change on the next visit (no deploy).
 */

export type LandingActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

function failure(error: unknown): { ok: false; error: string } {
  if (error instanceof AdminApiError) return { ok: false, error: error.code };
  // Next.js redirects (session expired) propagate.
  throw error;
}

function refreshLanding() {
  updateTag(LANDING_PHOTOS_TAG);
  revalidatePath("/");
  revalidatePath("/dashboard/landing");
}

export async function requestLandingUploadAction(
  slotId: string,
  size: number,
): Promise<LandingActionResult<{ key: string; putUrl: string }>> {
  if (!findLandingSlot(slotId)) return { ok: false, error: "invalid_slot" };
  try {
    const data = await adminFetch<{ key: string; putUrl: string }>("/api/admin/landing/upload-url", {
      method: "POST",
      body: JSON.stringify({ slot: slotId, size }),
    });
    return { ok: true, data };
  } catch (error) {
    return failure(error);
  }
}

export async function confirmLandingPhotoAction(slotId: string, key: string): Promise<LandingActionResult> {
  if (!findLandingSlot(slotId)) return { ok: false, error: "invalid_slot" };
  try {
    await adminFetch("/api/admin/landing/photos", { method: "POST", body: JSON.stringify({ slot: slotId, key }) });
    refreshLanding();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteLandingPhotoAction(slotId: string): Promise<LandingActionResult> {
  if (!findLandingSlot(slotId)) return { ok: false, error: "invalid_slot" };
  try {
    await adminFetch(`/api/admin/landing/photos/${encodeURIComponent(slotId)}`, { method: "DELETE" });
    refreshLanding();
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}
