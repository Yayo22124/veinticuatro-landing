const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

/**
 * Fire-and-forget view beacon to the Worker. Sent at most once per tab
 * session per gallery; any failure is ignored so the gallery is unaffected.
 */
export function trackGalleryView(slug: string): void {
  if (!API_URL || typeof window === "undefined") {
    return;
  }

  try {
    const storageKey = `v24_view_${slug}`;
    if (window.sessionStorage.getItem(storageKey)) {
      return;
    }
    window.sessionStorage.setItem(storageKey, "1");
  } catch {
    // sessionStorage unavailable (private mode): still send once per mount.
  }

  // text/plain keeps this a "simple" CORS request (no preflight).
  fetch(`${API_URL}/api/track/view`, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({ slug }),
    keepalive: true,
    credentials: "omit",
  }).catch(() => undefined);
}
