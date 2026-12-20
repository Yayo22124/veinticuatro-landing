/**
 * Public site URL used for canonical links, Open Graph and the sitemap.
 * Override with NEXT_PUBLIC_SITE_URL when a custom domain is added.
 */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/\/+$/, "")}`;
  return "https://veinticuatro-landing.vercel.app";
}

export const SITE_URL = resolveSiteUrl();

export const OG_IMAGE = {
  url: "/brand/veinticuatro-studio-logo.jpg",
  width: 1600,
  height: 1600,
  alt: "veinticuatro studio (24 studio) — logotipo",
  type: "image/jpeg",
} as const;
