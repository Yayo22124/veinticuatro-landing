import { FAQ, PRINTS, SERVICES, STUDIO } from "@/content/landing";
import { OG_IMAGE, SITE_URL } from "@/lib/site";
import { STUDIO_SOCIAL_LINKS } from "@/lib/studio";

const BUSINESS_ID = `${SITE_URL}/#business`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const toNumber = (price: string) => Number(price.replace(/[^\d.]/g, ""));

/** schema.org graph for the public landing (LocalBusiness + WebSite + FAQ). */
export function buildLandingJsonLd(description: string) {
  const logoUrl = `${SITE_URL}${OG_IMAGE.url}`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["ProfessionalService", "LocalBusiness"],
        "@id": BUSINESS_ID,
        name: STUDIO.name,
        alternateName: ["24 studio", "Veinticuatro Studio"],
        description,
        url: `${SITE_URL}/`,
        logo: { "@type": "ImageObject", url: logoUrl, width: OG_IMAGE.width, height: OG_IMAGE.height },
        image: logoUrl,
        telephone: STUDIO_SOCIAL_LINKS.whatsappDisplay.replace(/\s+/g, ""),
        priceRange: "$$",
        currenciesAccepted: "MXN",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Huauchinango",
          addressRegion: "Puebla",
          addressCountry: "MX",
        },
        areaServed: [
          { "@type": "City", name: "Huauchinango" },
          { "@type": "Place", name: "Necaxa" },
          { "@type": "State", name: "Puebla" },
        ],
        founder: STUDIO.team.map((name) => ({ "@type": "Person", name })),
        knowsAbout: [
          "Fotografía de bodas",
          "Fotografía de XV años",
          "Videografía de eventos",
          "Sesiones de retrato y familia",
          "Fotografía de producto",
          "Reels para negocios",
          "Fotografía y video con dron",
        ],
        sameAs: [STUDIO_SOCIAL_LINKS.instagram, STUDIO_SOCIAL_LINKS.facebook],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer service",
          telephone: STUDIO_SOCIAL_LINKS.whatsappDisplay.replace(/\s+/g, ""),
          url: STUDIO_SOCIAL_LINKS.whatsapp,
          availableLanguage: ["es"],
          areaServed: "MX",
        },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Servicios y cuadros impresos",
          itemListElement: [
            ...SERVICES.map((service) => ({
              "@type": "Offer",
              itemOffered: {
                "@type": "Service",
                name: service.title,
                description: service.description,
                areaServed: "Huauchinango y Necaxa, Puebla",
              },
              ...(service.id === "retratos"
                ? {
                    priceSpecification: {
                      "@type": "PriceSpecification",
                      minPrice: 1500,
                      priceCurrency: "MXN",
                    },
                  }
                : {}),
            })),
            ...PRINTS.sizes.flatMap((size) =>
              (["bastidor", "canvas"] as const).map((finish) => ({
                "@type": "Offer",
                price: toNumber(size[finish]),
                priceCurrency: "MXN",
                itemOffered: {
                  "@type": "Product",
                  name: `Cuadro ${finish === "bastidor" ? "bastidor inglés" : "canvas en lienzo"} ${size.cm}`,
                },
              })),
            ),
          ],
        },
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: `${SITE_URL}/`,
        name: STUDIO.name,
        alternateName: "24 studio",
        inLanguage: "es-MX",
        publisher: { "@id": BUSINESS_ID },
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        inLanguage: "es-MX",
        mainEntity: FAQ.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
        })),
      },
    ],
  };
}
