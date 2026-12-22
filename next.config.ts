import type { NextConfig } from "next";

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

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  images: {
    unoptimized: true,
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
