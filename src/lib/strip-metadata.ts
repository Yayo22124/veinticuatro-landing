/**
 * Lossless metadata cleanup for photos, done in the browser before upload.
 *
 * The image data is never decoded or re-encoded: only metadata blocks are
 * dropped. What stays is what devices need to show the photo right:
 *  - the ICC color profile (without it Adobe RGB / P3 photos look washed out),
 *  - capture date/time (with offsets and sub-seconds), orientation,
 *    color space, pixel dimensions and resolution.
 * Everything else goes: XMP (Lightroom history, "digital source type"),
 * IPTC, C2PA / Content Credentials (APP11 JUMBF, PNG caBX), GPS, camera and
 * lens settings, serial numbers, maker notes, thumbnails and comments.
 *
 * Supports JPEG and PNG. Other formats are returned unchanged with
 * `supported: false`. Malformed files throw, so callers can stop instead of
 * uploading something broken.
 */

export interface StripResult {
  blob: Blob;
  /** False when the format is not handled (HEIC, TIFF, WebP, video…). */
  supported: boolean;
  /** True when at least one byte was removed or rewritten. */
  changed: boolean;
}

export class MetadataError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MetadataError";
  }
}

// ------------------------------------------------------------------ EXIF

/** IFD0 tags kept: orientation, resolution, modification date, YCbCr positioning. */
const KEEP_IFD0 = new Set([0x0112, 0x011a, 0x011b, 0x0128, 0x0132, 0x0213]);
/**
 * Exif IFD tags kept: version, capture dates, offsets, sub-seconds, components
 * configuration, color space, pixel size.
 */
const KEEP_EXIF = new Set([
  0x9000, 0x9003, 0x9004, 0x9010, 0x9011, 0x9012, 0x9101, 0x9290, 0x9291, 0x9292, 0xa001, 0xa002, 0xa003,
]);
const EXIF_IFD_POINTER = 0x8769;

/** Bytes per component, indexed by TIFF type. */
const TYPE_SIZE = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8];
/** Size of each unit that must be byte-swapped (rationals are two LONGs). */
const SWAP_SIZE = [0, 1, 1, 2, 4, 4, 1, 1, 2, 4, 4, 4, 8];

interface Entry {
  tag: number;
  type: number;
  count: number;
  /** Value bytes, already in little-endian order. */
  value: Uint8Array;
}

function readIfd(view: DataView, offset: number, le: boolean, keep: Set<number>): { entries: Entry[]; exifOffset: number | null } {
  if (offset + 2 > view.byteLength) throw new MetadataError("exif_ifd_out_of_range");
  const n = view.getUint16(offset, le);
  if (offset + 2 + n * 12 > view.byteLength) throw new MetadataError("exif_ifd_out_of_range");
  const entries: Entry[] = [];
  let exifOffset: number | null = null;
  for (let i = 0; i < n; i++) {
    const at = offset + 2 + i * 12;
    const tag = view.getUint16(at, le);
    const type = view.getUint16(at + 2, le);
    const count = view.getUint32(at + 4, le);
    if (tag === EXIF_IFD_POINTER) {
      exifOffset = view.getUint32(at + 8, le);
      continue;
    }
    if (!keep.has(tag) || type < 1 || type > 12) continue;
    const size = TYPE_SIZE[type]! * count;
    if (size > 1024) continue; // none of the kept tags is that large
    const start = size <= 4 ? at + 8 : view.getUint32(at + 8, le);
    if (start + size > view.byteLength) continue;
    const value = new Uint8Array(view.buffer, view.byteOffset + start, size).slice();
    const unit = SWAP_SIZE[type]!;
    if (!le && unit > 1) {
      for (let p = 0; p < value.length; p += unit) value.subarray(p, p + unit).reverse();
    }
    entries.push({ tag, type, count, value });
  }
  return { entries, exifOffset };
}

/** Writes a little-endian TIFF with IFD0 (+ Exif IFD when non-empty). */
function writeTiff(ifd0: Entry[], exif: Entry[]): Uint8Array {
  const ifdSize = (entries: Entry[]) => 2 + entries.length * 12 + 4;
  const dataSize = (entries: Entry[]) => entries.reduce((sum, e) => sum + (e.value.length > 4 ? (e.value.length + 1) & ~1 : 0), 0);
  const ifd0Entries = [...ifd0];
  if (exif.length > 0) ifd0Entries.push({ tag: EXIF_IFD_POINTER, type: 4, count: 1, value: new Uint8Array(4) });
  ifd0Entries.sort((a, b) => a.tag - b.tag);
  const exifEntries = [...exif].sort((a, b) => a.tag - b.tag);

  const ifd0Start = 8;
  const ifd0DataStart = ifd0Start + ifdSize(ifd0Entries);
  const exifStart = ifd0DataStart + dataSize(ifd0Entries);
  const total = exifStart + (exifEntries.length > 0 ? ifdSize(exifEntries) + dataSize(exifEntries) : 0);

  const out = new Uint8Array(total);
  const view = new DataView(out.buffer);
  out.set([0x49, 0x49, 0x2a, 0x00]); // "II*\0"
  view.setUint32(4, ifd0Start, true);

  const writeIfd = (entries: Entry[], start: number, dataStart: number) => {
    view.setUint16(start, entries.length, true);
    let data = dataStart;
    entries.forEach((e, i) => {
      const at = start + 2 + i * 12;
      view.setUint16(at, e.tag, true);
      view.setUint16(at + 2, e.type, true);
      view.setUint32(at + 4, e.count, true);
      if (e.tag === EXIF_IFD_POINTER && e.type === 4 && exifEntries.length > 0 && entries === ifd0Entries) {
        view.setUint32(at + 8, exifStart, true);
      } else if (e.value.length <= 4) {
        out.set(e.value, at + 8);
      } else {
        view.setUint32(at + 8, data, true);
        out.set(e.value, data);
        data += (e.value.length + 1) & ~1;
      }
    });
    view.setUint32(start + 2 + entries.length * 12, 0, true); // no next IFD (drops the thumbnail)
  };

  writeIfd(ifd0Entries, ifd0Start, ifd0DataStart);
  if (exifEntries.length > 0) writeIfd(exifEntries, exifStart, exifStart + ifdSize(exifEntries));
  return out;
}

/** Rebuilds a TIFF/EXIF block keeping only the essential tags; null when nothing is left. */
export function minimalExif(tiff: Uint8Array): Uint8Array | null {
  if (tiff.length < 8) return null;
  const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
  const order = view.getUint16(0);
  if (order !== 0x4949 && order !== 0x4d4d) return null;
  const le = order === 0x4949;
  if (view.getUint16(2, le) !== 42) return null;
  try {
    const ifd0 = readIfd(view, view.getUint32(4, le), le, KEEP_IFD0);
    const exif = ifd0.exifOffset !== null ? readIfd(view, ifd0.exifOffset, le, KEEP_EXIF).entries : [];
    if (ifd0.entries.length === 0 && exif.length === 0) return null;
    return writeTiff(ifd0.entries, exif);
  } catch {
    // Unreadable EXIF: drop it rather than fail (the image itself is intact).
    return null;
  }
}

// ------------------------------------------------------------------ JPEG

const ascii = (bytes: Uint8Array, offset: number, text: string) =>
  offset + text.length <= bytes.length && [...text].every((ch, i) => bytes[offset + i] === ch.charCodeAt(0));

const EXIF_HEADER = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00]; // "Exif\0\0"

const sameBytes = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((v, i) => v === b[i]);

function segment(marker: number, payload: Uint8Array): Uint8Array {
  if (payload.length + 2 > 0xffff) throw new MetadataError("segment_too_large");
  const out = new Uint8Array(4 + payload.length);
  out[0] = 0xff;
  out[1] = marker;
  out[2] = (payload.length + 2) >> 8;
  out[3] = (payload.length + 2) & 0xff;
  out.set(payload, 4);
  return out;
}

/** Decides what to do with one APPn/COM segment: keep as is, replace, or drop (null). */
function filterAppSegment(marker: number, bytes: Uint8Array, start: number, end: number): Uint8Array | "keep" | null {
  const payload = start + 4;
  if (marker === 0xe0) return ascii(bytes, payload, "JFIF\0") ? "keep" : null;
  if (marker === 0xe2) return ascii(bytes, payload, "ICC_PROFILE\0") ? "keep" : null;
  if (marker === 0xee) return ascii(bytes, payload, "Adobe") ? "keep" : null; // color transform flag, needed to decode
  if (marker === 0xe1 && ascii(bytes, payload, "Exif\0\0")) {
    const original = bytes.subarray(payload + 6, end);
    const exif = minimalExif(original);
    if (!exif) return null;
    if (sameBytes(exif, original)) return "keep"; // already clean
    const body = new Uint8Array(6 + exif.length);
    body.set(EXIF_HEADER);
    body.set(exif, 6);
    return segment(0xe1, body);
  }
  return null; // XMP, IPTC (APP13), C2PA (APP11), MPF, maker blocks, comments…
}

function stripJpeg(bytes: Uint8Array): { parts: Uint8Array[]; changed: boolean } {
  const parts: Uint8Array[] = [bytes.subarray(0, 2)];
  let changed = false;
  let pos = 2;

  // Header segments, up to the first SOS.
  for (;;) {
    if (pos + 4 > bytes.length) throw new MetadataError("jpeg_truncated");
    if (bytes[pos] !== 0xff) throw new MetadataError("jpeg_bad_marker");
    const marker = bytes[pos + 1]!;
    if (marker === 0xff) {
      pos++; // fill byte
      changed = true;
      continue;
    }
    const length = (bytes[pos + 2]! << 8) | bytes[pos + 3]!;
    const end = pos + 2 + length;
    if (length < 2 || end > bytes.length) throw new MetadataError("jpeg_bad_length");
    const isApp = marker >= 0xe0 && marker <= 0xef;
    if (isApp || marker === 0xfe) {
      const action = marker === 0xfe ? null : filterAppSegment(marker, bytes, pos, end);
      if (action === "keep") parts.push(bytes.subarray(pos, end));
      else {
        changed = true;
        if (action) parts.push(action);
      }
    } else {
      parts.push(bytes.subarray(pos, end));
    }
    pos = end;
    if (marker === 0xda) break; // SOS: entropy-coded data follows
  }

  // Scan data until the real EOI; markers between progressive scans keep their payloads.
  const scanStart = pos;
  for (;;) {
    if (pos + 1 >= bytes.length) throw new MetadataError("jpeg_no_eoi");
    if (bytes[pos] !== 0xff) {
      pos++;
      continue;
    }
    const next = bytes[pos + 1]!;
    if (next === 0x00 || next === 0xff || (next >= 0xd0 && next <= 0xd7)) {
      pos += next === 0xff ? 1 : 2;
      continue;
    }
    if (next === 0xd9) {
      pos += 2;
      break;
    }
    if (pos + 4 > bytes.length) throw new MetadataError("jpeg_truncated");
    const length = (bytes[pos + 2]! << 8) | bytes[pos + 3]!;
    if (length < 2 || pos + 2 + length > bytes.length) throw new MetadataError("jpeg_bad_length");
    pos += 2 + length;
  }
  parts.push(bytes.subarray(scanStart, pos));
  // Anything after EOI (HDR gain maps, MPF extra images, trailing junk) is dropped.
  if (pos < bytes.length) changed = true;
  return { parts, changed };
}

// ------------------------------------------------------------------ PNG

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
/** Ancillary chunks kept: color (incl. ICC, HDR), transparency, density, palette helpers, APNG, timestamp. */
const PNG_KEEP = new Set([
  "tRNS", "cHRM", "gAMA", "iCCP", "sRGB", "sBIT", "cICP", "mDCV", "cLLI", "pHYs", "bKGD", "hIST", "sPLT", "tIME",
  "acTL", "fcTL", "fdAT",
]);

let crcTable: Uint32Array | null = null;
function crc32(data: Uint8Array): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff]! ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

function stripPng(bytes: Uint8Array): { parts: Uint8Array[]; changed: boolean } {
  const parts: Uint8Array[] = [bytes.subarray(0, 8)];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let changed = false;
  let pos = 8;
  for (;;) {
    if (pos + 12 > bytes.length) throw new MetadataError("png_truncated");
    const length = view.getUint32(pos);
    const end = pos + 12 + length;
    if (end > bytes.length) throw new MetadataError("png_bad_length");
    const type = String.fromCharCode(...bytes.subarray(pos + 4, pos + 8));
    const critical = (bytes[pos + 4]! & 0x20) === 0;
    if (critical || PNG_KEEP.has(type)) {
      parts.push(bytes.subarray(pos, end));
    } else if (type === "eXIf") {
      const original = bytes.subarray(pos + 8, pos + 8 + length);
      const exif = minimalExif(original);
      if (exif && sameBytes(exif, original)) {
        parts.push(bytes.subarray(pos, end)); // already clean
      } else {
        if (exif) parts.push(pngChunk("eXIf", exif));
        changed = true;
      }
    } else {
      changed = true; // tEXt/zTXt/iTXt (XMP), caBX (C2PA), private chunks…
    }
    pos = end;
    if (type === "IEND") break;
  }
  if (pos < bytes.length) changed = true;
  return { parts, changed };
}

// ------------------------------------------------------------------ public

export type CleanableFormat = "jpeg" | "png";

export function detectFormat(bytes: Uint8Array): CleanableFormat | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (PNG_SIGNATURE.every((b, i) => bytes[i] === b)) return "png";
  return null;
}

/** Strips metadata from raw bytes. Throws `MetadataError` on malformed JPEG/PNG. */
export function stripMetadataBytes(bytes: Uint8Array): { parts: Uint8Array[]; supported: boolean; changed: boolean } {
  const format = detectFormat(bytes);
  if (!format) return { parts: [bytes], supported: false, changed: false };
  const result = format === "jpeg" ? stripJpeg(bytes) : stripPng(bytes);
  return { ...result, supported: true };
}

export async function stripMetadata(file: Blob): Promise<StripResult> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const { parts, supported, changed } = stripMetadataBytes(bytes);
  if (!changed) return { blob: file, supported, changed: false };
  return { blob: new Blob(parts as BlobPart[], { type: file.type }), supported, changed: true };
}
