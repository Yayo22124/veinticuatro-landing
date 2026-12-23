import { type AnyCanvas, type AnyContext, createCanvas, encodeCanvasWebp } from "./webp-preview";

/**
 * Crops and resizes a landing photo in the browser and encodes it as WebP.
 * Decoding applies the EXIF orientation, and re-encoding through a canvas
 * drops every metadata block (camera, GPS, XMP) and leaves the colors in sRGB.
 */

export const LANDING_WEBP_QUALITY = 0.82;

/** Crop as fractions (0–1) of the upright photo. */
export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function context(canvas: AnyCanvas): AnyContext {
  const ctx = canvas.getContext("2d") as AnyContext | null;
  if (!ctx) throw new Error("canvas_unavailable");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return ctx;
}

export async function cropToWebp(file: Blob, crop: CropRect, width: number, height: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const sx = Math.max(0, Math.round(crop.x * bitmap.width));
    const sy = Math.max(0, Math.round(crop.y * bitmap.height));
    let sw = Math.min(bitmap.width - sx, Math.round(crop.w * bitmap.width));
    let sh = Math.min(bitmap.height - sy, Math.round(crop.h * bitmap.height));
    if (sw < 16 || sh < 16) throw new Error("invalid_crop");

    // Halve in steps when shrinking a lot: one big jump looks jagged.
    let source: CanvasImageSource = bitmap;
    let rect = { x: sx, y: sy };
    while (sw / width > 2 && sh / height > 2) {
      const w = Math.round(sw / 2);
      const h = Math.round(sh / 2);
      const step = createCanvas(w, h);
      context(step).drawImage(source, rect.x, rect.y, sw, sh, 0, 0, w, h);
      source = step;
      rect = { x: 0, y: 0 };
      sw = w;
      sh = h;
    }

    const canvas = createCanvas(width, height);
    const ctx = context(canvas);
    ctx.drawImage(source, rect.x, rect.y, sw, sh, 0, 0, width, height);
    return await encodeCanvasWebp(canvas, ctx, LANDING_WEBP_QUALITY);
  } finally {
    bitmap.close();
  }
}
