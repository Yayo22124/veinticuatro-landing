import "server-only";
import { createHash, createHmac } from "node:crypto";

/**
 * Connection to the veinticuatro-api Worker. Every variable is optional:
 * without them the site keeps working exactly as before (env PINs + direct R2).
 *
 *   NEXT_PUBLIC_API_URL   Worker base URL (also used by the browser for tracking)
 *   INTERNAL_API_SECRET   shared with the Worker; server-only
 *   DOWNLOADS_VIA_API     "true" to route gallery downloads through the Worker
 */
export function getApiBaseUrl(): string | null {
  const url = process.env.NEXT_PUBLIC_API_URL?.trim();
  return url ? url.replace(/\/+$/, "") : null;
}

function getInternalSecret(): string | null {
  return process.env.INTERNAL_API_SECRET?.trim() || null;
}

export function isInternalApiConfigured(): boolean {
  return getApiBaseUrl() !== null && getInternalSecret() !== null;
}

export function isDownloadViaApiEnabled(): boolean {
  return process.env.DOWNLOADS_VIA_API === "true" && isInternalApiConfigured();
}

const API_TIMEOUT_MS = 5000;

/** Server-to-server request authenticated with X-Internal-Secret. */
export async function internalApiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const base = getApiBaseUrl();
  const secret = getInternalSecret();
  if (!base || !secret) {
    throw new Error("Internal API is not configured");
  }

  return fetch(`${base}${path}`, {
    ...init,
    cache: "no-store",
    signal: init.signal ?? AbortSignal.timeout(API_TIMEOUT_MS),
    headers: {
      "Content-Type": "application/json",
      ...init.headers,
      "X-Internal-Secret": secret,
    },
  });
}

/** Must match `assetIdFromKey` in veinticuatro-api (src/lib/crypto.ts). */
export function assetIdFromKey(key: string): string {
  return createHash("sha256").update(key).digest("base64url").slice(0, 22);
}

const DOWNLOAD_LINK_TTL_SECONDS = 5 * 60;

/** Signed link to GET /api/download/:assetId (records the download). */
export function buildApiDownloadUrl(key: string): string {
  const base = getApiBaseUrl();
  const secret = getInternalSecret();
  if (!base || !secret) {
    throw new Error("Internal API is not configured");
  }

  const assetId = assetIdFromKey(key);
  const exp = Math.floor(Date.now() / 1000) + DOWNLOAD_LINK_TTL_SECONDS;
  const sig = createHmac("sha256", secret)
    .update(`download\n${assetId}\n${key}\n${exp}`)
    .digest("base64url");
  const query = new URLSearchParams({ key, exp: String(exp), sig });
  return `${base}/api/download/${assetId}?${query.toString()}`;
}
