import Box from "@mui/material/Box";
import type { Metadata } from "next";
import { Fraunces } from "next/font/google";
import { StudioFooter } from "@/components/StudioFooter";
import { LandingNavbar } from "@/components/landing/LandingNavbar";
import {
  AboutSection,
  ContactSection,
  DeliverySection,
  FaqSection,
  HeroSection,
  PhotobookSection,
  PortfolioSection,
  PrintsSection,
  ServicesSection,
} from "@/components/landing/LandingSections";
import { STUDIO } from "@/content/landing";
import { OG_IMAGE } from "@/lib/site";
import { buildLandingJsonLd } from "@/lib/structured-data";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-display",
});

// ≤ 60 chars title / ≤ 160 chars description (Google truncation limits).
const TITLE = "Fotógrafo y videógrafo en Huauchinango | veinticuatro studio";
const DESCRIPTION =
  "Fotografía y video en Huauchinango y Necaxa, Puebla: bodas, XV años y eventos desde $4,500 MXN, retratos, fotolibros y cuadros. Galería privada en línea.";
const SOCIAL_TITLE = "veinticuatro studio — Fotografía y video en Huauchinango y Necaxa";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  applicationName: STUDIO.name,
  keywords: [
    "fotógrafo Huauchinango",
    "fotografía Huauchinango",
    "videógrafo Huauchinango",
    "fotógrafo Necaxa",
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

export default function HomePage() {
  return (
    <Box className={display.variable} sx={{ minHeight: "100dvh", backgroundColor: "background.default" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, "\\u003c") }} />
      <LandingNavbar />
      <Box component="main">
        <HeroSection />
        <ServicesSection />
        <PortfolioSection />
        <DeliverySection />
        <PhotobookSection />
        <PrintsSection />
        <AboutSection />
        <FaqSection />
        <ContactSection />
      </Box>
      <StudioFooter tagline={`Fotografía y video · ${STUDIO.region}`} />
    </Box>
  );
}
