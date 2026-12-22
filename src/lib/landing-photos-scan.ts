/**
 * Build-time scan of public/landing (run from next.config.ts, Node only).
 *
 * Every JPG/PNG/WebP dropped in that folder becomes a "slot" named after the
 * file without extension (hero-principal.jpg -> "hero-principal"). The result,
 * with each photo's pixel size, is inlined as LANDING_PHOTOS so pages know
 * which photos exist without touching the filesystem at runtime (on Vercel the
 * public folder is served by the CDN, not bundled with the functions).
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export interface LandingPhotoInfo {
  src: string;
  width: number;
  height: number;
}

const EXTENSIONS = /\.(jpe?g|png|webp)$/i;
const SLOT_RE = /^[a-z0-9][a-z0-9-]*$/;

/** EXIF orientation (1–8) from a JPEG APP1 segment, or 1. */
function jpegOrientation(buf: Buffer, start: number, end: number): number {
  if (buf.toString("latin1", start, start + 6) !== "Exif\0\0") return 1;
  const tiff = start + 6;
  const le = buf.toString("latin1", tiff, tiff + 2) === "II";
  const u16 = (o: number) => (le ? buf.readUInt16LE(o) : buf.readUInt16BE(o));
  const u32 = (o: number) => (le ? buf.readUInt32LE(o) : buf.readUInt32BE(o));
  const ifd = tiff + u32(tiff + 4);
  if (ifd + 2 > end) return 1;
  const count = u16(ifd);
  for (let i = 0; i < count; i++) {
    const entry = ifd + 2 + i * 12;
    if (entry + 12 > end) break;
    if (u16(entry) === 0x0112) return u16(entry + 8);
  }
  return 1;
}

function jpegSize(buf: Buffer): { width: number; height: number } | null {
  let pos = 2;
  let orientation = 1;
  while (pos + 9 < buf.length) {
    if (buf[pos] !== 0xff) return null;
    const marker = buf[pos + 1]!;
    if (marker === 0xff) {
      pos++;
      continue;
    }
    const length = buf.readUInt16BE(pos + 2);
    if (marker === 0xe1) orientation = jpegOrientation(buf, pos + 4, pos + 2 + length);
    // SOF0–SOF15 except DHT (C4), JPG (C8) and DAC (CC).
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      const height = buf.readUInt16BE(pos + 5);
      const width = buf.readUInt16BE(pos + 7);
      return orientation >= 5 ? { width: height, height: width } : { width, height };
    }
    pos += 2 + length;
  }
  return null;
}

function pngSize(buf: Buffer) {
  return buf.toString("latin1", 12, 16) === "IHDR" ? { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) } : null;
}

function webpSize(buf: Buffer) {
  const chunk = buf.toString("latin1", 12, 16);
  if (chunk === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (chunk === "VP8X") return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  return null;
}

export function imageSize(buf: Buffer): { width: number; height: number } | null {
  if (buf[0] === 0xff && buf[1] === 0xd8) return jpegSize(buf);
  if (buf.toString("latin1", 1, 4) === "PNG") return pngSize(buf);
  if (buf.toString("latin1", 0, 4) === "RIFF" && buf.toString("latin1", 8, 12) === "WEBP") return webpSize(buf);
  return null;
}

export function scanLandingPhotos(root = process.cwd()): Record<string, LandingPhotoInfo> {
  const dir = join(root, "public", "landing");
  let files: string[];
  try {
    files = readdirSync(dir);
  } catch {
    return {};
  }
  const photos: Record<string, LandingPhotoInfo> = {};
  for (const file of files.sort()) {
    if (!EXTENSIONS.test(file)) continue;
    const slot = file.replace(EXTENSIONS, "").toLowerCase();
    if (!SLOT_RE.test(slot) || photos[slot]) continue;
    try {
      const size = imageSize(readFileSync(join(dir, file)));
      if (!size || size.width < 1 || size.height < 1) {
        console.warn(`[landing] ${file}: formato no reconocido, se ignora.`);
        continue;
      }
      photos[slot] = { src: `/landing/${encodeURIComponent(file)}`, ...size };
    } catch (error) {
      console.warn(`[landing] ${file}: no se pudo leer (${(error as Error).message}).`);
    }
  }
  return photos;
}
