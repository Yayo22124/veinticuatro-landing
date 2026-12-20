/**
 * Client-side WebP preview generation for the admin batch uploader.
 * Uses the browser's native encoder (OffscreenCanvas / canvas) and falls back
 * to a WebAssembly encoder (@jsquash/webp) where the browser cannot encode
 * WebP (older Safari returns PNG from canvas instead).
 */

export const PREVIEW_MAX_EDGE = 2048;
export const PREVIEW_QUALITY = 0.82;

export interface WebpPreview {
  blob: Blob;
  width: number;
  height: number;
  /** Original image dimensions (after EXIF orientation). */
  sourceWidth: number;
  sourceHeight: number;
}

const PREVIEWABLE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/heic", "image/heif"]);

export function canGeneratePreview(file: File): boolean {
  if (PREVIEWABLE_TYPES.has(file.type)) return true;
  return /\.(jpe?g|png|webp|avif|heic|heif)$/i.test(file.name);
}

type AnyCanvas = OffscreenCanvas | HTMLCanvasElement;

function createCanvas(width: number, height: number): AnyCanvas {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(width, height);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

async function canvasToBlob(canvas: AnyCanvas, quality: number): Promise<Blob | null> {
  if ("convertToBlob" in canvas) {
    return canvas.convertToBlob({ type: "image/webp", quality }).catch(() => null);
  }
  return new Promise((resolve) => canvas.toBlob(resolve, "image/webp", quality));
}

/** Throws if the browser cannot decode the image (e.g. HEIC outside Safari). */
export async function generateWebpPreview(file: File): Promise<WebpPreview> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    const scale = Math.min(1, PREVIEW_MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext("2d") as
      | OffscreenCanvasRenderingContext2D
      | CanvasRenderingContext2D
      | null;
    if (!ctx) {
      throw new Error("canvas_unavailable");
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, width, height);

    let blob = await canvasToBlob(canvas, PREVIEW_QUALITY);
    if (!blob || blob.type !== "image/webp") {
      // Native WebP encoding unsupported: encode with WebAssembly.
      const { default: encode } = await import("@jsquash/webp/encode");
      const imageData = ctx.getImageData(0, 0, width, height);
      const buffer = await encode(imageData, { quality: Math.round(PREVIEW_QUALITY * 100) });
      blob = new Blob([buffer], { type: "image/webp" });
    }

    return { blob, width, height, sourceWidth: bitmap.width, sourceHeight: bitmap.height };
  } finally {
    bitmap.close();
  }
}
