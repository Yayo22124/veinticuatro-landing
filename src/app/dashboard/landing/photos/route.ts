import { rename, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type NextRequest, NextResponse } from "next/server";
import { findLandingSlot, RATIO_PARTS, type SlotRatio } from "@/content/landing-slots";
import { getAdminToken, publicApiFetch } from "@/lib/admin-api";
import { scanLandingPhotos } from "@/lib/landing-photos-scan";

/**
 * Saves landing photos into public/landing. Development only: on Vercel the
 * files of the site are read-only and come from git, so photos are prepared on
 * a computer with `pnpm dev`, then committed and pushed.
 *
 * POST (multipart): slot, ratio, crop (JSON {x, y, w, h} as fractions of the
 * upright photo), file (JPG/PNG/WebP). The photo is turned upright, cropped,
 * resized and saved as <slot>.webp without metadata.
 * DELETE ?slot=…: removes the slot's photo (any extension).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 80 * 1024 * 1024;
const FORMATS = new Set(["jpeg", "png", "webp"]);
const EXTENSIONS = ["webp", "jpg", "jpeg", "png"];
const WEBP_QUALITY = 82;

const landingDir = () => join(process.cwd(), "public", "landing");

function fail(error: string, status = 400) {
  return NextResponse.json({ error }, { status });
}

async function guard(request: NextRequest): Promise<NextResponse | null> {
  if (process.env.NODE_ENV !== "development") return fail("dev_only", 404);
  const origin = request.headers.get("origin");
  if (origin && origin !== request.nextUrl.origin) return fail("forbidden", 403);
  const token = await getAdminToken();
  if (!token) return fail("unauthorized", 401);
  // Checked directly (not with adminFetch, which redirects to the login page).
  const me = await publicApiFetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } }).catch(() => null);
  if (!me?.ok) return fail("unauthorized", 401);
  return null;
}

interface Crop {
  x: number;
  y: number;
  w: number;
  h: number;
}

function parseCrop(raw: FormDataEntryValue | null): Crop | null {
  if (typeof raw !== "string") return null;
  try {
    const crop = JSON.parse(raw) as Partial<Crop>;
    const values = [crop.x, crop.y, crop.w, crop.h];
    if (!values.every((v) => typeof v === "number" && Number.isFinite(v))) return null;
    const { x, y, w, h } = crop as Crop;
    const EPS = 1e-6;
    if (x < -EPS || y < -EPS || w <= 0 || h <= 0 || x + w > 1 + EPS || y + h > 1 + EPS) return null;
    return { x, y, w, h };
  } catch {
    return null;
  }
}

/** Removes the slot's files other than `keep`. */
async function removeSlotFiles(slot: string, keep?: string) {
  await Promise.all(
    EXTENSIONS.map((ext) => `${slot}.${ext}`)
      .filter((file) => file !== keep)
      .map((file) => unlink(join(landingDir(), file)).catch(() => undefined)),
  );
}

export async function POST(request: NextRequest) {
  const denied = await guard(request);
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  if (!form) return fail("invalid_request");
  const slot = findLandingSlot(String(form.get("slot") ?? ""));
  if (!slot) return fail("invalid_slot");
  const ratio = String(form.get("ratio") ?? "") as SlotRatio;
  if (!slot.ratios.includes(ratio)) return fail("invalid_ratio");
  const crop = parseCrop(form.get("crop"));
  if (!crop) return fail("invalid_crop");
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return fail("invalid_file");
  if (file.size > MAX_BYTES) return fail("too_large", 413);

  const { default: sharp } = await import("sharp");
  const input = Buffer.from(await file.arrayBuffer());
  const options = { failOn: "error" as const, limitInputPixels: 250_000_000 };

  let output: Buffer;
  let width: number;
  let height: number;
  try {
    const meta = await sharp(input, options).metadata();
    if (!meta.format || !FORMATS.has(meta.format)) return fail("invalid_file");
    // Size once turned upright (EXIF orientation), which is what the crop refers to.
    const upright = meta.autoOrient ?? { width: meta.width, height: meta.height };
    const left = Math.max(0, Math.round(crop.x * upright.width));
    const top = Math.max(0, Math.round(crop.y * upright.height));
    const cropW = Math.min(upright.width - left, Math.round(crop.w * upright.width));
    const cropH = Math.min(upright.height - top, Math.round(crop.h * upright.height));
    if (cropW < 16 || cropH < 16) return fail("invalid_crop");

    const [rw, rh] = RATIO_PARTS[ratio];
    const longEdge = Math.min(slot.maxEdge, Math.max(cropW, cropH));
    width = rw >= rh ? longEdge : Math.round((longEdge * rw) / rh);
    height = rw >= rh ? Math.round((longEdge * rh) / rw) : longEdge;

    // Metadata (camera, GPS, XMP…) is dropped; colors are converted to sRGB.
    output = await sharp(input, options)
      .rotate()
      .extract({ left, top, width: cropW, height: cropH })
      .resize(width, height, { fit: "cover", kernel: "lanczos3" })
      .webp({ quality: WEBP_QUALITY, effort: 5, smartSubsample: true })
      .toBuffer();
  } catch (error) {
    console.warn(`[landing] ${slot.id}: no se pudo procesar (${(error as Error).message}).`);
    return fail("process_failed", 422);
  }

  const name = `${slot.id}.webp`;
  const tmp = join(landingDir(), `.${name}.tmp`);
  await writeFile(tmp, output);
  await rename(tmp, join(landingDir(), name));
  await removeSlotFiles(slot.id, name);

  return NextResponse.json({ photo: scanLandingPhotos()[slot.id] ?? null, width, height, bytes: output.length });
}

export async function DELETE(request: NextRequest) {
  const denied = await guard(request);
  if (denied) return denied;
  const slot = findLandingSlot(request.nextUrl.searchParams.get("slot") ?? "");
  if (!slot) return fail("invalid_slot");
  await removeSlotFiles(slot.id);
  return NextResponse.json({ ok: true });
}
