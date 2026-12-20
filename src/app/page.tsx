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
  PortfolioSection,
  PrintsSection,
  ServicesSection,
} from "@/components/landing/LandingSections";
import { STUDIO } from "@/content/landing";
import { STUDIO_SOCIAL_LINKS } from "@/lib/studio";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-display",
});

const TITLE = "veinticuatro studio — Fotografía y video en Huauchinango y Necaxa, Puebla";
const DESCRIPTION =
  "Estudio de fotografía y videografía en Huauchinango y Necaxa, Puebla. Bodas, XV años, retratos y familia, contenido comercial, reels y tomas aéreas con dron. Entrega en galería privada en línea.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  // The root layout is noindex (private galleries); the public landing is not.
  robots: { index: true, follow: true },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    locale: "es_MX",
    siteName: STUDIO.name,
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  name: STUDIO.name,
  description: DESCRIPTION,
  telephone: STUDIO_SOCIAL_LINKS.whatsappDisplay,
  areaServed: ["Huauchinango", "Necaxa", "Puebla"],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Huauchinango",
    addressRegion: "Puebla",
    addressCountry: "MX",
  },
  sameAs: [STUDIO_SOCIAL_LINKS.instagram, STUDIO_SOCIAL_LINKS.facebook],
};

export default function HomePage() {
  return (
    <Box className={display.variable} sx={{ minHeight: "100dvh", backgroundColor: "background.default" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <LandingNavbar />
      <Box component="main">
        <HeroSection />
        <ServicesSection />
        <PortfolioSection />
        <DeliverySection />
        <PrintsSection />
        <AboutSection />
        <FaqSection />
        <ContactSection />
      </Box>
      <StudioFooter tagline={`Fotografía y video · ${STUDIO.region}`} />
    </Box>
  );
}
