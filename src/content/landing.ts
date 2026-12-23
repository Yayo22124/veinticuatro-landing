import type { Locale } from "@/i18n/config";
import { STUDIO_SOCIAL_LINKS } from "@/lib/studio";

/**
 * Contenido de la landing pública, en español e inglés. Los textos y precios
 * viven aquí para poder editarlos sin tocar los componentes. Los precios y
 * medidas se comparten entre idiomas (constantes de abajo); los `placeholder`
 * se sustituirán por fotos reales del estudio.
 */

export type PlaceholderTone = "sand" | "stone" | "sage" | "dusk" | "ink";

export interface PlaceholderSpec {
  label: string;
  ratio: "3:2" | "2:3" | "4:5" | "16:9" | "1:1" | "9:16" | "2:1";
  tone: PlaceholderTone;
  /**
   * Photo slot in public/landing (file name without extension). When the file
   * exists it replaces the placeholder; see public/landing/README.md.
   */
  photo?: string;
  /** Alt text for the real photo (defaults to the label). */
  alt?: string;
}

export interface PortfolioCollection {
  id: "preboda" | "xv";
  title: string;
  text: string;
  /** Shown while there are no photos in the series. */
  placeholders: PlaceholderSpec[];
}

export const STUDIO = {
  name: "veinticuatro studio",
  team: ["Eli Haziel", "Alejandro"],
} as const;

export function whatsappLink(message: string): string {
  return `${STUDIO_SOCIAL_LINKS.whatsapp}?text=${encodeURIComponent(message)}`;
}

// ------------------------------------------------- shared (language-neutral)

const EVENT_PRICE = "$4,500 MXN";
const EVENT_FROM_CEREMONY_PRICE = "$4,000 MXN";
const PHOTOBOOK_PRICE = "$2,200 MXN";
const EXTENSION_6M_PRICE = "$150 MXN";
const EXTENSION_12M_PRICE = "$250 MXN";
/** Shipping of physical products (photobook, prints), once per order; same as the contract. */
export const SHIPPING_PRICE = "$200 MXN";

export type FinishId = "canvas" | "ingles" | "mariaLuisa";

const PRINT_SIZES = [
  { cm: "30 × 45 cm", inches: "12 × 18″", longEdge: 45, prices: { canvas: "$1,200", ingles: "$850", mariaLuisa: "$900" } },
  { cm: "41 × 61 cm", inches: "16 × 24″", longEdge: 61, prices: { canvas: "$1,500", ingles: "$1,100", mariaLuisa: "$1,200" } },
  { cm: "51 × 76 cm", inches: "20 × 30″", longEdge: 76, prices: { canvas: "$2,000", ingles: "$1,400", mariaLuisa: "$1,500" } },
] as const;

/** Reference colors for the María Luisa mat (the simulator on the landing). */
const MAT_PALETTE = [
  { hex: "#F4F1EA", es: "Marfil", en: "Ivory" },
  { hex: "#E6E0D4", es: "Arena", en: "Sand" },
  { hex: "#CFC8BA", es: "Lino", en: "Linen" },
  { hex: "#8F8A80", es: "Topo", en: "Taupe" },
  { hex: "#2B2A28", es: "Carbón", en: "Charcoal" },
] as const;

// --------------------------------------------------------------------- types

export interface Service {
  id: string;
  number: string;
  title: string;
  description: string;
  /** Short chips (who/what). */
  tags: string[];
  /** What the package includes. */
  includes?: string[];
  price?: string;
  priceNote?: string;
  image: PlaceholderSpec;
}

export interface PrintSize {
  name: string;
  cm: string;
  inches: string;
  /** Long edge in cm, used to scale the visual frames. */
  longEdge: number;
  prices: Record<FinishId, string>;
}

export interface LandingContent {
  region: string;
  quoteLink: string;
  nav: {
    links: { href: string; label: string }[];
    home: string;
    main: string;
    mobile: string;
    quote: string;
    quoteWhatsapp: string;
    openMenu: string;
    closeMenu: string;
  };
  hero: {
    overline: string;
    headline: string;
    headlineAccent: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    images: PlaceholderSpec[];
  };
  services: {
    overline: string;
    title: string;
    intro: string;
    mainPackage: string;
    bookCta: string;
    bookMessage: string;
    items: Service[];
  };
  marquee: string[];
  showcase: { overline: string; title: string; titleAccent: string; text: string; image: PlaceholderSpec };
  portfolio: {
    overline: string;
    title: string;
    intro: string;
    instagramCta: string;
    scrollHint: string;
    /** Row with the photos after the first four (scrolled sideways on demand). */
    more: { title: string; hint: string; previous: string; next: string };
    collections: PortfolioCollection[];
  };
  delivery: {
    overline: string;
    title: string;
    intro: string;
    features: { title: string; text: string }[];
    extensions: { label: string; period: string; price: string }[];
    storageNote: string;
    mockUrl: string;
  };
  photobook: {
    overline: string;
    title: string;
    price: string;
    /** Shipping cost, shown next to the price. */
    shipping: string;
    intro: string;
    specs: { label: string; value: string }[];
    stepsTitle: string;
    steps: string[];
    cta: string;
    ctaMessage: string;
    image: PlaceholderSpec;
  };
  prints: {
    overline: string;
    title: string;
    intro: string;
    finishes: { id: FinishId; name: string; detail: string; text: string }[];
    sizes: PrintSize[];
    matPalette: { name: string; hex: string }[];
    matPaletteLabel: string;
    matPaletteHint: string;
    sizeColumn: string;
    priceNote: string;
    cta: string;
    ctaMessage: string;
    /** One photo shown inside every frame and size. */
    image: PlaceholderSpec;
  };
  about: {
    overline: string;
    title: string;
    paragraphs: string[];
    people: { name: string; role: string; image: PlaceholderSpec }[];
  };
  faq: { overline: string; title: string; items: { q: string; a: string }[] };
  contact: { title: string; text: string };
  footerTagline: string;
  sectionLabels: {
    services: string;
    portfolio: string;
    delivery: string;
    photobook: string;
    prints: string;
    about: string;
    faq: string;
    contact: string;
    showcase: string;
  };
}

// ------------------------------------------------------------------- español

const REGION_ES = "Huauchinango, Necaxa, Xicotepec y alrededores, Puebla";

const ES: LandingContent = {
  region: REGION_ES,
  quoteLink: whatsappLink("Hola, veinticuatro studio. Me gustaría cotizar una sesión / evento."),
  nav: {
    links: [
      { href: "#servicios", label: "Servicios" },
      { href: "#fotolibro", label: "Fotolibro" },
      { href: "#impresos", label: "Impresos" },
      { href: "#nosotros", label: "Nosotros" },
      { href: "#faq", label: "FAQ" },
    ],
    home: "inicio",
    main: "Principal",
    mobile: "Principal móvil",
    quote: "Cotizar",
    quoteWhatsapp: "Cotizar por WhatsApp",
    openMenu: "Abrir menú",
    closeMenu: "Cerrar menú",
  },
  hero: {
    overline: `Fotografía y video · ${REGION_ES}`,
    headline: "Capturamos momentos.",
    headlineAccent: "Creamos recuerdos.",
    subtitle:
      "Somos un estudio de fotografía y videografía en Huauchinango, Necaxa, Xicotepec y sus alrededores. Capturamos bodas, XV años, eventos, retratos y familias con una estética natural, cuidada y atemporal.",
    primaryCta: "Cotizar por WhatsApp",
    secondaryCta: "Ver servicios",
    images: [
      { label: "Foto: Preboda", ratio: "2:3", tone: "sand", photo: "hero-principal", alt: "Sesión preboda de veinticuatro studio" },
      { label: "Foto: XV años", ratio: "3:2", tone: "dusk", photo: "hero-2", alt: "Retrato de XV años" },
      { label: "Foto: Preboda · detalle", ratio: "3:2", tone: "sage", photo: "hero-3", alt: "Detalle de una sesión preboda" },
    ],
  },
  marquee: ["Preboda", "XV años", "Bodas", "Retratos", "Familias", "Video"],
  showcase: {
    overline: "Nuestra mirada",
    title: "Cada historia tiene",
    titleAccent: "su propio ritmo.",
    text: "Observamos primero, fotografiamos después: luz natural, gestos reales y el lugar como parte de la historia.",
    image: { label: "Foto: Escena principal", ratio: "3:2", tone: "ink", photo: "escena", alt: "Pareja en su sesión preboda" },
  },
  services: {
    overline: "Servicios",
    title: "Lo que hacemos",
    intro: "Fotografía y video para bodas, XV años, eventos sociales, retratos y familias.",
    mainPackage: "Paquete principal",
    bookCta: "Apartar fecha",
    bookMessage: "Hola, me interesa la cobertura completa de evento (foto y video). ¿Tienen disponible mi fecha?",
    items: [
      {
        id: "eventos",
        number: "01",
        title: "Cobertura completa de evento",
        description:
          "Fotografía y video para bodas, XV años y eventos sociales: contamos el día completo, desde el maquillaje hasta que termina la fiesta.",
        tags: ["Bodas", "XV años", "Eventos sociales", "Foto + video"],
        includes: [
          "300 a 500 fotografías digitales editadas.",
          "Video resumen de 5 minutos o más.",
          "Opcional: versión extendida con menos edición o la misa completa.",
          "Cobertura desde el maquillaje hasta que finaliza el evento.",
        ],
        price: EVENT_PRICE,
        priceNote: `Foto y video · desde la misa ${EVENT_FROM_CEREMONY_PRICE}`,
        image: { label: "Foto: XV años · evento", ratio: "3:2", tone: "dusk", photo: "servicio-eventos", alt: "Cobertura de un evento de XV años" },
      },
      {
        id: "retratos",
        number: "02",
        title: "Sesiones de retrato y familia",
        description:
          "Sesiones individuales, en pareja, familiares y con mascotas en locaciones naturales o en exterior.",
        tags: ["Individual", "Pareja", "Familia", "Con mascotas"],
        priceNote: "Cotización según la sesión",
        image: { label: "Foto: Sesión preboda", ratio: "2:3", tone: "sage", photo: "servicio-sesiones", alt: "Sesión de pareja en exterior" },
      },
    ],
  },
  portfolio: {
    overline: "Portafolio",
    title: "Una mirada a nuestro trabajo",
    intro: "Dos historias recientes, foto por foto.",
    instagramCta: "Ver más en Instagram",
    scrollHint: "Desliza",
    more: { title: "Más fotos", hint: "Desliza de lado para verlas todas", previous: "Fotos anteriores", next: "Más fotos" },
    collections: [
      {
        id: "preboda",
        title: "Preboda",
        text: "Una sesión sin prisa, en los lugares que cuentan su historia.",
        placeholders: [
          { label: "Foto: Preboda", ratio: "2:3", tone: "sand" },
          { label: "Foto: Preboda", ratio: "3:2", tone: "stone" },
          { label: "Foto: Preboda", ratio: "2:3", tone: "sage" },
          { label: "Foto: Preboda", ratio: "3:2", tone: "sand" },
        ],
      },
      {
        id: "xv",
        title: "XV años",
        text: "El día completo: la preparación, la ceremonia y la fiesta.",
        placeholders: [
          { label: "Foto: XV años", ratio: "3:2", tone: "dusk" },
          { label: "Foto: XV años", ratio: "2:3", tone: "ink" },
          { label: "Foto: XV años", ratio: "3:2", tone: "dusk" },
          { label: "Foto: XV años", ratio: "2:3", tone: "stone" },
        ],
      },
    ],
  },
  delivery: {
    overline: "Experiencia de entrega",
    title: "Tu galería privada, lista para descargar.",
    intro:
      "Cada cliente recibe un enlace exclusivo para ver y descargar su material en alta calidad, sin compresión, desde cualquier dispositivo.",
    features: [
      {
        title: "Enlace exclusivo con PIN",
        text: "Tu galería vive en un enlace privado (/gallery/tu-evento) protegido con PIN.",
      },
      {
        title: "Alta calidad, sin compresión",
        text: "Descarga los archivos originales, foto por foto o el paquete completo.",
      },
      {
        title: "6 meses de almacenamiento incluidos",
        text: "Hasta 20–25 GB en la nube sin costo, para que compartas y descargues con calma.",
      },
    ],
    extensions: [
      { label: "Incluido", period: "6 meses", price: "Gratis" },
      { label: "Extensión", period: "+6 meses", price: EXTENSION_6M_PRICE },
      { label: "Extensión", period: "+1 año", price: EXTENSION_12M_PRICE },
    ],
    storageNote: "Almacenamiento incluido de hasta 20–25 GB por evento.",
    mockUrl: "/gallery/tu-evento",
  },
  photobook: {
    overline: "Fotolibro",
    title: "Fotolibro",
    price: PHOTOBOOK_PRICE,
    shipping: `+ ${SHIPPING_PRICE} de envío por pedido`,
    intro: "Tu evento en un libro para tener en las manos: diseño cuidado e impresión fotográfica de alta calidad.",
    specs: [
      { label: "Medida", value: "25 × 51 cm" },
      { label: "Páginas", value: "20 páginas" },
      { label: "Fotografías", value: "Hasta 60" },
      { label: "Acabado", value: "Pasta dura, lomo pro-piel, portada y contraportada" },
    ],
    stepsTitle: "Cómo se entrega",
    steps: [
      "Te mostramos el diseño para tu aprobación.",
      "Confirmas el pedido.",
      "Lo entregamos en persona de 2 semanas a máximo 1 mes después de la entrega de tus fotos digitales.",
    ],
    cta: "Pedir mi fotolibro",
    ctaMessage: "Hola, me interesa el fotolibro de 25 × 51 cm. ¿Me dan informes?",
    image: { label: "Fotolibro abierto · 25 × 51 cm", ratio: "2:1", tone: "sand", photo: "fotolibro", alt: "Fotolibro abierto de 25 × 51 cm" },
  },
  prints: {
    overline: "Impresos",
    title: "Cuadros impresos",
    intro: "Lleva tus fotos a la pared. Tres medidas en proporción 3:2 y tres acabados para elegir.",
    finishes: [
      { id: "canvas", name: "Canvas", detail: "Bastidor oculto, sin marco", text: "Impresión sobre lienzo tensada en un bastidor oculto: limpia, sin marco." },
      { id: "ingles", name: "Marco inglés", detail: "Marco clásico", text: "Impresión con marco inglés, un acabado clásico y ligero." },
      { id: "mariaLuisa", name: "Marco María Luisa", detail: "Personalizable", text: "Con passe-partout (María Luisa) alrededor de la foto; eliges el color." },
    ],
    sizes: PRINT_SIZES.map((size, i) => ({ ...size, name: ["Chico", "Mediano", "Grande"][i]! })),
    matPalette: MAT_PALETTE.map((color) => ({ name: color.es, hex: color.hex })),
    matPaletteLabel: "Color de la María Luisa",
    matPaletteHint: "Toca un color para ver cómo queda. Son tonos de referencia: confirmamos el color exacto al hacer tu pedido.",
    sizeColumn: "Medida",
    priceNote: `Precios en pesos mexicanos (MXN), proporción 3:2. Envío: ${SHIPPING_PRICE} por pedido.`,
    cta: "Pedir un cuadro",
    ctaMessage: "Hola, me interesa un cuadro impreso. ¿Me pueden dar informes?",
    image: { label: "Preview 3:2", ratio: "3:2", tone: "sand", photo: "cuadro", alt: "Fotografía de ejemplo para cuadro" },
  },
  about: {
    overline: "Nosotros",
    title: "Dos miradas, un mismo cuidado.",
    paragraphs: [
      "veinticuatro studio es un estudio de fotografía y videografía en Huauchinango, Necaxa, Xicotepec y sus alrededores, en Puebla, co-operado por Eli Haziel y Alejandro.",
      "Nos interesa lo que de verdad pasa: la gente, la luz y el lugar. Buscamos imágenes naturales y atemporales para personas, familias y eventos.",
    ],
    people: [
      { name: "Eli Haziel", role: "Fotografía y video", image: { label: "Retrato: Eli Haziel", ratio: "2:3", tone: "stone", photo: "eli", alt: "Retrato de Eli Haziel" } },
      { name: "Alejandro", role: "Fotografía y video", image: { label: "Retrato: Alejandro", ratio: "2:3", tone: "sand", photo: "alejandro", alt: "Retrato de Alejandro" } },
    ],
  },
  faq: {
    overline: "FAQ",
    title: "Preguntas frecuentes",
    items: [
      {
        q: "¿Qué incluye la cobertura completa de evento?",
        a: `Por ${EVENT_PRICE} cubrimos foto y video desde el maquillaje hasta que termina el evento. Entregamos de 300 a 500 fotografías digitales editadas y un video resumen de 5 minutos o más; si lo prefieres, también una versión extendida con menos edición o la misa completa.`,
      },
      {
        q: "¿Cómo recibo mis fotos y videos?",
        a: "Te enviamos un enlace privado a tu galería (/gallery/tu-evento) con un PIN. Desde ahí ves y descargas todo en alta calidad, sin compresión.",
      },
      {
        q: "¿Cuánto tiempo estará disponible mi galería?",
        a: `Incluimos 6 meses de almacenamiento gratis (hasta 20–25 GB). Si necesitas más tiempo, puedes agregar 6 meses por ${EXTENSION_6M_PRICE} o 1 año por ${EXTENSION_12M_PRICE}.`,
      },
      {
        q: "¿Cómo funciona el fotolibro?",
        a: `El fotolibro cuesta ${PHOTOBOOK_PRICE}: 25 × 51 cm, 20 páginas y hasta 60 fotografías, con pasta dura y lomo pro-piel, más ${SHIPPING_PRICE} de envío por pedido. Te mostramos el diseño para aprobarlo y, tras el pedido, lo entregamos en persona de 2 semanas a máximo 1 mes después de la entrega de tus fotos digitales.`,
      },
      {
        q: "¿Qué cuadros puedo pedir?",
        a: `Tres medidas (chico 30 × 45, mediano 41 × 61 y grande 51 × 76 cm) en canvas con bastidor oculto, marco inglés o marco María Luisa con el color que elijas. El envío cuesta ${SHIPPING_PRICE} por pedido.`,
      },
      {
        q: "¿Cómo aparto una fecha?",
        a: "Escríbenos por WhatsApp con la fecha, el lugar y el tipo de sesión o evento. Te confirmamos disponibilidad y te enviamos la cotización.",
      },
    ],
  },
  contact: {
    title: "Cuéntanos de tu evento.",
    text: "Escríbenos con la fecha, el lugar y el tipo de sesión. Te respondemos con disponibilidad y una cotización.",
  },
  footerTagline: `Fotografía y video · ${REGION_ES}`,
  sectionLabels: {
    services: "Servicios",
    portfolio: "Portafolio",
    delivery: "Entrega",
    photobook: "Fotolibro",
    prints: "Cuadros impresos",
    about: "Nosotros",
    faq: "Preguntas frecuentes",
    contact: "Contacto",
    showcase: "Nuestra mirada",
  },
};

// ------------------------------------------------------------------- english

const REGION_EN = "Huauchinango, Necaxa, Xicotepec & nearby, Puebla";

const EN: LandingContent = {
  region: REGION_EN,
  quoteLink: whatsappLink("Hi, veinticuatro studio. I'd like a quote for a session / event."),
  nav: {
    links: [
      { href: "#servicios", label: "Services" },
      { href: "#fotolibro", label: "Photobook" },
      { href: "#impresos", label: "Prints" },
      { href: "#nosotros", label: "About" },
      { href: "#faq", label: "FAQ" },
    ],
    home: "home",
    main: "Main",
    mobile: "Main mobile",
    quote: "Get a quote",
    quoteWhatsapp: "Get a quote on WhatsApp",
    openMenu: "Open menu",
    closeMenu: "Close menu",
  },
  hero: {
    overline: `Photo & video · ${REGION_EN}`,
    headline: "We capture moments.",
    headlineAccent: "We create memories.",
    subtitle:
      "We are a photography and videography studio serving Huauchinango, Necaxa, Xicotepec and nearby towns. We capture weddings, quinceañeras, events, portraits and families with a natural, careful and timeless look.",
    primaryCta: "Get a quote on WhatsApp",
    secondaryCta: "See services",
    images: [
      { label: "Photo: Engagement session", ratio: "2:3", tone: "sand", photo: "hero-principal", alt: "Engagement session by veinticuatro studio" },
      { label: "Photo: Quinceañera", ratio: "3:2", tone: "dusk", photo: "hero-2", alt: "Quinceañera portrait" },
      { label: "Photo: Engagement · detail", ratio: "3:2", tone: "sage", photo: "hero-3", alt: "Detail from an engagement session" },
    ],
  },
  marquee: ["Engagement", "Quinceañeras", "Weddings", "Portraits", "Families", "Video"],
  showcase: {
    overline: "How we see",
    title: "Every story has",
    titleAccent: "its own pace.",
    text: "We watch first and shoot second: natural light, real gestures and the place as part of the story.",
    image: { label: "Photo: Main scene", ratio: "3:2", tone: "ink", photo: "escena", alt: "Couple during their engagement session" },
  },
  services: {
    overline: "Services",
    title: "What we do",
    intro: "Photo and video for weddings, quinceañeras, social events, portraits and families.",
    mainPackage: "Main package",
    bookCta: "Book your date",
    bookMessage: "Hi, I'm interested in full event coverage (photo and video). Is my date available?",
    items: [
      {
        id: "eventos",
        number: "01",
        title: "Full event coverage",
        description:
          "Photo and video for weddings, quinceañeras and social events: we tell the whole day, from makeup until the party ends.",
        tags: ["Weddings", "Quinceañeras", "Social events", "Photo + video"],
        includes: [
          "300 to 500 edited digital photos.",
          "Highlight video of 5 minutes or more.",
          "Optional: extended cut with lighter editing, or the full ceremony.",
          "Coverage from makeup until the event ends.",
        ],
        price: EVENT_PRICE,
        priceNote: `Photo and video · from the ceremony ${EVENT_FROM_CEREMONY_PRICE}`,
        image: { label: "Photo: Quinceañera · event", ratio: "3:2", tone: "dusk", photo: "servicio-eventos", alt: "Quinceañera event coverage" },
      },
      {
        id: "retratos",
        number: "02",
        title: "Portrait and family sessions",
        description: "Individual, couple, family and pet sessions in natural or outdoor locations.",
        tags: ["Individual", "Couple", "Family", "With pets"],
        priceNote: "Quoted per session",
        image: { label: "Photo: Engagement session", ratio: "2:3", tone: "sage", photo: "servicio-sesiones", alt: "Outdoor couple session" },
      },
    ],
  },
  portfolio: {
    overline: "Portfolio",
    title: "A look at our work",
    intro: "Two recent stories, photo by photo.",
    instagramCta: "See more on Instagram",
    scrollHint: "Scroll",
    more: { title: "More photos", hint: "Swipe sideways to see them all", previous: "Previous photos", next: "More photos" },
    collections: [
      {
        id: "preboda",
        title: "Engagement",
        text: "An unhurried session, in the places that tell their story.",
        placeholders: [
          { label: "Photo: Engagement", ratio: "2:3", tone: "sand" },
          { label: "Photo: Engagement", ratio: "3:2", tone: "stone" },
          { label: "Photo: Engagement", ratio: "2:3", tone: "sage" },
          { label: "Photo: Engagement", ratio: "3:2", tone: "sand" },
        ],
      },
      {
        id: "xv",
        title: "Quinceañera",
        text: "The whole day: getting ready, the ceremony and the party.",
        placeholders: [
          { label: "Photo: Quinceañera", ratio: "3:2", tone: "dusk" },
          { label: "Photo: Quinceañera", ratio: "2:3", tone: "ink" },
          { label: "Photo: Quinceañera", ratio: "3:2", tone: "dusk" },
          { label: "Photo: Quinceañera", ratio: "2:3", tone: "stone" },
        ],
      },
    ],
  },
  delivery: {
    overline: "Delivery experience",
    title: "Your private gallery, ready to download.",
    intro:
      "Every client gets an exclusive link to view and download their files in high quality, uncompressed, from any device.",
    features: [
      {
        title: "Exclusive link with a PIN",
        text: "Your gallery lives at a private link (/gallery/your-event) protected by a PIN.",
      },
      {
        title: "High quality, uncompressed",
        text: "Download the original files, one by one or the full package.",
      },
      {
        title: "6 months of storage included",
        text: "Up to 20–25 GB in the cloud at no cost, so you can share and download at your own pace.",
      },
    ],
    extensions: [
      { label: "Included", period: "6 months", price: "Free" },
      { label: "Extension", period: "+6 months", price: EXTENSION_6M_PRICE },
      { label: "Extension", period: "+1 year", price: EXTENSION_12M_PRICE },
    ],
    storageNote: "Up to 20–25 GB of storage included per event.",
    mockUrl: "/gallery/your-event",
  },
  photobook: {
    overline: "Photobook",
    title: "Photobook",
    price: PHOTOBOOK_PRICE,
    shipping: `+ ${SHIPPING_PRICE} shipping per order`,
    intro: "Your event in a book you can hold: careful design and high-quality photographic printing.",
    specs: [
      { label: "Size", value: "25 × 51 cm" },
      { label: "Pages", value: "20 pages" },
      { label: "Photos", value: "Up to 60" },
      { label: "Finish", value: "Hardcover, faux-leather spine, front and back cover" },
    ],
    stepsTitle: "How it's delivered",
    steps: [
      "We show you the design for your approval.",
      "You confirm the order.",
      "We hand it to you in person, 2 weeks to 1 month at most after your digital photos are delivered.",
    ],
    cta: "Order my photobook",
    ctaMessage: "Hi, I'm interested in the 25 × 51 cm photobook. Could you send me details?",
    image: { label: "Open photobook · 25 × 51 cm", ratio: "2:1", tone: "sand", photo: "fotolibro", alt: "Open 25 × 51 cm photobook" },
  },
  prints: {
    overline: "Prints",
    title: "Framed prints",
    intro: "Put your photos on the wall. Three sizes in a 3:2 ratio and three finishes to choose from.",
    finishes: [
      { id: "canvas", name: "Canvas", detail: "Hidden stretcher, frameless", text: "Printed on canvas stretched over a hidden frame: clean, no visible frame." },
      { id: "ingles", name: "Classic frame", detail: "Classic frame", text: "Printed with a classic “inglés” frame, a light and timeless finish." },
      { id: "mariaLuisa", name: "Matted frame", detail: "Customizable", text: "With a passe-partout mat (“María Luisa”) around the photo; you choose the color." },
    ],
    sizes: PRINT_SIZES.map((size, i) => ({ ...size, name: ["Small", "Medium", "Large"][i]! })),
    matPalette: MAT_PALETTE.map((color) => ({ name: color.en, hex: color.hex })),
    matPaletteLabel: "Mat color",
    matPaletteHint: "Tap a color to see how it looks. These are reference tones: we confirm the exact color when you order.",
    sizeColumn: "Size",
    priceNote: `Prices in Mexican pesos (MXN), 3:2 ratio. Shipping: ${SHIPPING_PRICE} per order.`,
    cta: "Order a print",
    ctaMessage: "Hi, I'm interested in a framed print. Could you send me details?",
    image: { label: "Preview 3:2", ratio: "3:2", tone: "sand", photo: "cuadro", alt: "Sample photo for a framed print" },
  },
  about: {
    overline: "About",
    title: "Two points of view, the same care.",
    paragraphs: [
      "veinticuatro studio is a photography and videography studio serving Huauchinango, Necaxa, Xicotepec and nearby towns in Puebla, co-run by Eli Haziel and Alejandro.",
      "We care about what really happens: the people, the light and the place. We aim for natural, timeless images of people, families and events.",
    ],
    people: [
      { name: "Eli Haziel", role: "Photo & video", image: { label: "Portrait: Eli Haziel", ratio: "2:3", tone: "stone", photo: "eli", alt: "Portrait of Eli Haziel" } },
      { name: "Alejandro", role: "Photo & video", image: { label: "Portrait: Alejandro", ratio: "2:3", tone: "sand", photo: "alejandro", alt: "Portrait of Alejandro" } },
    ],
  },
  faq: {
    overline: "FAQ",
    title: "Frequently asked questions",
    items: [
      {
        q: "What does full event coverage include?",
        a: `For ${EVENT_PRICE} we cover photo and video from makeup until the event ends. You get 300 to 500 edited digital photos and a highlight video of 5 minutes or more; if you prefer, also an extended cut with lighter editing or the full ceremony.`,
      },
      {
        q: "How do I receive my photos and videos?",
        a: "We send you a private link to your gallery (/gallery/your-event) with a PIN. From there you can view and download everything in high quality, uncompressed.",
      },
      {
        q: "How long will my gallery be available?",
        a: `Six months of storage are included for free (up to 20–25 GB). If you need more time, you can add 6 months for ${EXTENSION_6M_PRICE} or 1 year for ${EXTENSION_12M_PRICE}.`,
      },
      {
        q: "How does the photobook work?",
        a: `The photobook costs ${PHOTOBOOK_PRICE}: 25 × 51 cm, 20 pages and up to 60 photos, hardcover with a faux-leather spine, plus ${SHIPPING_PRICE} shipping per order. We show you the design for approval and, once ordered, hand it to you in person 2 weeks to 1 month at most after your digital photos are delivered.`,
      },
      {
        q: "Which prints can I order?",
        a: `Three sizes (small 30 × 45, medium 41 × 61 and large 51 × 76 cm) as canvas on a hidden stretcher, with a classic frame, or with a matted frame in the color you choose. Shipping is ${SHIPPING_PRICE} per order.`,
      },
      {
        q: "How do I book a date?",
        a: "Message us on WhatsApp with the date, the place and the type of session or event. We'll confirm availability and send you a quote.",
      },
    ],
  },
  contact: {
    title: "Tell us about your event.",
    text: "Message us with the date, the place and the type of session. We'll reply with availability and a quote.",
  },
  footerTagline: `Photo & video · ${REGION_EN}`,
  sectionLabels: {
    services: "Services",
    portfolio: "Portfolio",
    delivery: "Delivery",
    photobook: "Photobook",
    prints: "Framed prints",
    about: "About",
    faq: "Frequently asked questions",
    contact: "Contact",
    showcase: "How we see",
  },
};

const CONTENT: Record<Locale, LandingContent> = { es: ES, en: EN };

export function getLandingContent(locale: Locale): LandingContent {
  return CONTENT[locale];
}
