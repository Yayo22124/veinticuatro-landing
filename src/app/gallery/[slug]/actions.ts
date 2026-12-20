"use server";

import { revalidatePath } from "next/cache";
import {
  clearGallerySession,
  isGalleryAuthenticated,
  verifyGalleryPinAndSetSession,
} from "@/lib/auth";
import {
  createDownloadPresignedUrl,
  isAllowedDownloadKey,
} from "@/lib/r2-service";

export type VerifyPinActionState =
  | { ok: true }
  | { ok: false; errorCode?: "invalid_pin" | "unexpected" };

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

    if (!isAllowedDownloadKey(slug, key)) {
      return { ok: false, errorCode: "invalid_key" };
    }

    return { ok: true, ...(await createDownloadPresignedUrl(slug, key)) };
  } catch {
    return { ok: false, errorCode: "unexpected" };
  }
}

export async function logoutGalleryAction(slug: string): Promise<void> {
  await clearGallerySession(slug);
  revalidatePath(`/gallery/${slug}`);
}
