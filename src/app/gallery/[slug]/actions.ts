"use server";

import { revalidatePath } from "next/cache";
import {
  clearGallerySession,
  isGalleryAuthenticated,
  verifyGalleryPinAndSetSession,
} from "@/lib/auth";
import { buildApiDownloadUrl, isDownloadViaApiEnabled } from "@/lib/api";
import { resolveGallery } from "@/lib/gallery-source";
import {
  createDownloadPresignedUrl,
  isAllowedDownloadKey,
} from "@/lib/r2-service";
import { verifyTurnstile } from "@/lib/turnstile";

export type VerifyPinActionState =
  | { ok: true }
  | { ok: false; errorCode?: "invalid_pin" | "bot_check_failed" | "unexpected" };

export type DownloadUrlActionResult =
  | { ok: true; url: string; fileName: string }
  | { ok: false; errorCode: "unauthorized" | "invalid_key" | "unexpected" };

/** Signature compatible with `useActionState(action.bind(null, slug), ...)`. */
export async function verifyGalleryPinAction(
  slug: string,
  _prevState: VerifyPinActionState,
  formData: FormData,
): Promise<VerifyPinActionState> {
  const pin = formData.get("pin");

  try {
    // Blocks automated PIN guessing before touching the PIN at all.
    if (!(await verifyTurnstile(formData, "gallery_pin"))) {
      return { ok: false, errorCode: "bot_check_failed" };
    }

    const verified = await verifyGalleryPinAndSetSession(
      slug,
      typeof pin === "string" ? pin : "",
    );
    if (!verified) {
      return { ok: false, errorCode: "invalid_pin" };
    }

    revalidatePath(`/gallery/${slug}`);
    return { ok: true };
  } catch {
    return { ok: false, errorCode: "unexpected" };
  }
}

export async function requestDownloadUrlAction(
  slug: string,
  key: string,
): Promise<DownloadUrlActionResult> {
  try {
    if (!(await isGalleryAuthenticated(slug))) {
      return { ok: false, errorCode: "unauthorized" };
    }

    const source = await resolveGallery(slug);
    if (!source || !isAllowedDownloadKey(source, key)) {
      return { ok: false, errorCode: "invalid_key" };
    }

    const direct = await createDownloadPresignedUrl(source, key);

    // Optional: route through the Worker so the download is recorded in D1.
    // The Worker redirects to an equivalent presigned R2 URL.
    if (isDownloadViaApiEnabled()) {
      try {
        return { ok: true, url: buildApiDownloadUrl(key), fileName: direct.fileName };
      } catch {
        // Fall back to the direct link: a download must never fail here.
      }
    }

    return { ok: true, ...direct };
  } catch {
    return { ok: false, errorCode: "unexpected" };
  }
}

export async function logoutGalleryAction(slug: string): Promise<void> {
  await clearGallerySession(slug);
  revalidatePath(`/gallery/${slug}`);
}
