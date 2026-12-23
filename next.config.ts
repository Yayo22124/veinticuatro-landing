import type { NextConfig } from "next";
import { scanLandingPhotos } from "./src/lib/landing-photos-scan";

/**
 * Low-risk hardening headers. A full script/style Content-Security-Policy is
 * intentionally not set: MUI (Emotion) and Next inject inline styles/scripts,
 * and uploads talk to R2 and the Worker directly, so a strict CSP would need
 * nonces and careful testing. These directives do not restrict any of that.
 */
const securityHeaders = [
  // Anti-clickjacking: the site is never embedded in other pages.
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

// Private areas: never leak gallery slugs or invitation tokens via Referer.
const privateReferrer = [{ key: "Referrer-Policy", value: "no-referrer" }];

/** Photos uploaded from /dashboard/landing are served by the Worker (cached for a year). */
function landingPhotoPattern() {
  const api = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!api) return [];
  const url = new URL(api);
  return [
    {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      port: url.port,
      pathname: `${url.pathname.replace(/\/+$/, "")}/api/landing/files/**`,
      search: "",
    },
  ];
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  // Landing photos found in public/landing (names and sizes), read once per build.
  env: { LANDING_PHOTOS: JSON.stringify(scanLandingPhotos()) },
  images: {
    // Only the landing uses next/image; galleries serve R2 files directly.
    // Landing photos come from the Worker; Vercel fetches each size once.
    // WebP only: one transformation per size keeps Vercel image usage low.
    formats: ["image/webp"],
    deviceSizes: [640, 828, 1080, 1440, 1920, 2560],
    imageSizes: [256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // Landing photos carry ?v=<content hash> (a replaced photo gets a new URL);
    // every other local image keeps the default "no query string" rule.
    localPatterns: [{ pathname: "/landing/**" }, { pathname: "/**", search: "" }],
    remotePatterns: landingPhotoPattern(),
  },
  async headers() {
    // Later entries override earlier ones for the same header key.
    return [
      { source: "/:path*", headers: securityHeaders },
      { source: "/gallery/:path*", headers: privateReferrer },
      { source: "/dashboard/:path*", headers: privateReferrer },
      // Contract links carry a bearer token: never leak it, never index it.
      {
        source: "/contract/:path*",
        headers: [...privateReferrer, { key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default nextConfig;
