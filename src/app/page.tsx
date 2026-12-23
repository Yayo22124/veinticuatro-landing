import Box from "@mui/material/Box";
import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono } from "next/font/google";
import { StudioFooter } from "@/components/StudioFooter";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import "@/components/landing/landing.css";
import {
  AboutSection,
  ContactSection,
  DeliverySection,
  FaqSection,
  HeroSection,
  MarqueeBand,
  PhotobookSection,
  PortfolioSection,
  PrintsSection,
  ServicesSection,
  ShowcaseSection,
} from "@/components/landing/LandingSections";
import { getLandingContent, STUDIO } from "@/content/landing";
import { getRequestLocale } from "@/i18n/server";
import { OG_IMAGE } from "@/lib/site";
import { buildLandingJsonLd } from "@/lib/structured-data";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-display",
});

// Typewriter-style kickers.
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-mono",
});

// ≤ 60 chars title / ≤ 160 chars description (Google truncation limits).
const TITLE = "Fotógrafo y videógrafo en Huauchinango | veinticuatro studio";
const DESCRIPTION =
  "Fotografía y video en Huauchinango, Necaxa y Xicotepec, Puebla: bodas, XV años y eventos desde $4,500 MXN, retratos, fotolibros y cuadros. Galería en línea.";
const SOCIAL_TITLE = "veinticuatro studio — Fotografía y video en Huauchinango, Necaxa y Xicotepec";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  applicationName: STUDIO.name,
  keywords: [
    "fotógrafo Huauchinango",
    "fotografía Huauchinango",
    "videógrafo Huauchinango",
    "fotógrafo Necaxa",
    "fotógrafo Xicotepec",
    "fotografía Xicotepec de Juárez",
    "fotógrafo de bodas Puebla",
    "fotografía XV años Huauchinango",
    "sesión de fotos familiar",
    "video de bodas Huauchinango",
    "fotolibro",
    "cuadros canvas",
    "marco María Luisa",
    "veinticuatro studio",
    "24 studio",
  ],
  authors: STUDIO.team.map((name) => ({ name })),
  creator: STUDIO.name,
  publisher: STUDIO.name,
  category: "photography",
  alternates: { canonical: "/" },
  // The root layout is noindex (private galleries); the public landing is not.
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  openGraph: {
    title: SOCIAL_TITLE,
    description: DESCRIPTION,
    url: "/",
    type: "website",
    locale: "es_MX",
    siteName: STUDIO.name,
    images: [OG_IMAGE],
  },
  twitter: {
    // Square logo: "summary" renders it uncropped.
    card: "summary",
    title: SOCIAL_TITLE,
    description: DESCRIPTION,
    images: [{ url: OG_IMAGE.url, alt: OG_IMAGE.alt }],
  },
  formatDetection: { telephone: false },
  other: {
    "geo.region": "MX-PUE",
    "geo.placename": "Huauchinango, Puebla",
  },
};

const JSON_LD = buildLandingJsonLd(DESCRIPTION);

export default async function HomePage() {
  const c = getLandingContent(await getRequestLocale());
  return (
    <Box className={`${display.variable} ${mono.variable}`} sx={{ minHeight: "100dvh", backgroundColor: "background.default" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }} />
      <LandingNavbar nav={c.nav} quoteLink={c.quoteLink} />
      <Box component="main">
        <HeroSection c={c} />
        <MarqueeBand c={c} />
        <ShowcaseSection c={c} />
        <ServicesSection c={c} />
        <PortfolioSection c={c} />
        <DeliverySection c={c} />
        <PhotobookSection c={c} />
        <PrintsSection c={c} />
        <AboutSection c={c} />
        <FaqSection c={c} />
        <ContactSection c={c} />
      </Box>
      <StudioFooter tagline={c.footerTagline} />
    </Box>
  );
}
