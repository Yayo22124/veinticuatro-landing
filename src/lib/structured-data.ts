import { getLandingContent, SHIPPING_PRICE, STUDIO } from "@/content/landing";

// Structured data stays in Spanish: it describes the business for search engines.
const { faq, photobook: PHOTOBOOK, prints: PRINTS, services } = getLandingContent("es");
const FAQ = faq.items;
const SERVICES = services.items;
import { OG_IMAGE, SITE_URL } from "@/lib/site";
import { STUDIO_SOCIAL_LINKS } from "@/lib/studio";

const BUSINESS_ID = `${SITE_URL}/#business`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const toNumber = (price: string) => Number(price.replace(/[^\d.]/g, ""));

/** Photobooks and prints: shipping charged once per order, within Mexico. */
const SHIPPING = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: toNumber(SHIPPING_PRICE), currency: "MXN" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "MX" },
};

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
        slogan: "Capturamos momentos. Creamos recuerdos.",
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
          { "@type": "City", name: "Xicotepec de Juárez" },
          { "@type": "State", name: "Puebla" },
        ],
        founder: STUDIO.team.map((name) => ({ "@type": "Person", name })),
        knowsAbout: [
          "Fotografía de bodas",
          "Fotografía de XV años",
          "Videografía de eventos",
          "Sesiones de retrato y familia",
          "Fotolibros",
          "Cuadros impresos",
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
          name: "Servicios, fotolibros y cuadros impresos",
          itemListElement: [
            ...SERVICES.map((service) => ({
              "@type": "Offer",
              ...(service.price ? { price: toNumber(service.price), priceCurrency: "MXN" } : {}),
              itemOffered: {
                "@type": "Service",
                name: service.title,
                description: [service.description, ...(service.includes ?? [])].join(" "),
                areaServed: "Huauchinango, Necaxa, Xicotepec y alrededores, Puebla",
              },
            })),
            {
              "@type": "Offer",
              price: toNumber(PHOTOBOOK.price),
              priceCurrency: "MXN",
              shippingDetails: SHIPPING,
              itemOffered: {
                "@type": "Product",
                name: "Fotolibro 25 × 51 cm",
                description: PHOTOBOOK.specs.map((spec) => `${spec.label}: ${spec.value}`).join(". "),
              },
            },
            ...PRINTS.sizes.flatMap((size) =>
              PRINTS.finishes.map((finish) => ({
                "@type": "Offer",
                price: toNumber(size.prices[finish.id]),
                priceCurrency: "MXN",
                shippingDetails: SHIPPING,
                itemOffered: {
                  "@type": "Product",
                  name: `Cuadro ${finish.name} ${size.name.toLowerCase()} ${size.cm}`,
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
