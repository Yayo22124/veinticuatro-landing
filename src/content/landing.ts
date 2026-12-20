import { STUDIO_SOCIAL_LINKS } from "@/lib/studio";

/**
 * Contenido de la landing pública. Los textos y precios viven aquí para poder
 * editarlos sin tocar los componentes. Los `placeholder` se sustituirán por
 * fotos reales del estudio.
 */

export type PlaceholderTone = "sand" | "stone" | "sage" | "dusk" | "ink";

export interface PlaceholderSpec {
  label: string;
  ratio: "3:2" | "2:3" | "4:5" | "16:9" | "1:1" | "9:16" | "2:1";
  tone: PlaceholderTone;
}

export const STUDIO = {
  name: "veinticuatro studio",
  region: "Huauchinango y Necaxa, Puebla",
  team: ["Eli Haziel", "Alejandro"],
} as const;

export function whatsappLink(message: string): string {
  return `${STUDIO_SOCIAL_LINKS.whatsapp}?text=${encodeURIComponent(message)}`;
}

export const QUOTE_LINK = whatsappLink(
  "Hola, veinticuatro studio. Me gustaría cotizar una sesión / evento.",
);

export const NAV_LINKS = [
  { href: "#servicios", label: "Servicios" },
  { href: "#fotolibro", label: "Fotolibro" },
  { href: "#impresos", label: "Impresos" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#faq", label: "FAQ" },
] as const;

export const HERO = {
  overline: "Fotografía y video · Huauchinango y Necaxa, Puebla",
  subtitle:
    "Somos un estudio de fotografía y videografía en la región de Huauchinango y Necaxa. Capturamos bodas, XV años, eventos, retratos y familias con una estética natural, cuidada y atemporal.",
  images: [
    { label: "Foto: Boda en exterior", ratio: "4:5", tone: "sand" },
    { label: "Foto: Retrato familiar", ratio: "3:2", tone: "sage" },
    { label: "Foto: XV años", ratio: "3:2", tone: "dusk" },
  ] satisfies PlaceholderSpec[],
};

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

export const SERVICES: Service[] = [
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
    price: "$4,500 MXN",
    priceNote: "Foto y video",
    image: { label: "Foto: Boda · cobertura completa", ratio: "16:9", tone: "sand" },
  },
  {
    id: "retratos",
    number: "02",
    title: "Sesiones de retrato y familia",
    description:
      "Sesiones individuales, en pareja, familiares y con mascotas en locaciones naturales o en exterior.",
    tags: ["Individual", "Pareja", "Familia", "Con mascotas"],
    priceNote: "Cotización según la sesión",
    image: { label: "Foto: Sesión familiar en exterior", ratio: "4:5", tone: "sage" },
  },
];

export const PORTFOLIO: PlaceholderSpec[] = [
  { label: "Foto: Boda · primer baile", ratio: "4:5", tone: "sand" },
  { label: "Foto: XV años · retrato", ratio: "3:2", tone: "dusk" },
  { label: "Foto: Familia en el bosque", ratio: "3:2", tone: "sage" },
  { label: "Foto: Boda · detalles", ratio: "2:3", tone: "ink" },
  { label: "Foto: Pareja al atardecer", ratio: "4:5", tone: "stone" },
  { label: "Foto: Retrato con mascota", ratio: "3:2", tone: "sage" },
];

export const DELIVERY = {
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
      title: "3 meses de almacenamiento incluidos",
      text: "Hasta 20–25 GB en la nube sin costo, para que compartas y descargues con calma.",
    },
  ],
  extensions: [
    { label: "Incluido", period: "3 meses", price: "Gratis" },
    { label: "Extensión", period: "+6 meses", price: "$150 MXN" },
    { label: "Extensión", period: "+1 año", price: "$250 MXN" },
  ],
};

export const PHOTOBOOK = {
  title: "Fotolibro",
  price: "$2,200 MXN",
  intro: "Tu evento en un libro para tener en las manos: diseño cuidado e impresión fotográfica de alta calidad.",
  specs: [
    { label: "Medida", value: "25 × 51 cm" },
    { label: "Páginas", value: "20 páginas" },
    { label: "Fotografías", value: "Hasta 60" },
    { label: "Acabado", value: "Pasta dura, lomo pro-piel, portada y contraportada" },
  ],
  steps: [
    "Te mostramos el diseño para tu aprobación.",
    "Confirmas el pedido.",
    "Lo entregamos en persona de 2 semanas a máximo 1 mes después de la entrega de tus fotos digitales.",
  ],
  image: { label: "Fotolibro abierto · 25 × 51 cm", ratio: "2:1", tone: "sand" } satisfies PlaceholderSpec,
};

export type FinishId = "canvas" | "ingles" | "mariaLuisa";

export interface PrintSize {
  name: string;
  cm: string;
  inches: string;
  /** Long edge in cm, used to scale the visual frames. */
  longEdge: number;
  prices: Record<FinishId, string>;
}

export const PRINTS = {
  title: "Cuadros impresos",
  intro:
    "Lleva tus fotos a la pared. Tres medidas en proporción 3:2 y tres acabados para elegir.",
  finishes: [
    { id: "canvas", name: "Canvas", detail: "Bastidor oculto, sin marco", text: "Impresión sobre lienzo tensada en un bastidor oculto: limpia, sin marco." },
    { id: "ingles", name: "Marco inglés", detail: "Marco clásico", text: "Impresión con marco inglés, un acabado clásico y ligero." },
    { id: "mariaLuisa", name: "Marco María Luisa", detail: "Personalizable", text: "Con passe-partout (María Luisa) alrededor de la foto; eliges el color." },
  ] satisfies { id: FinishId; name: string; detail: string; text: string }[],
  sizes: [
    { name: "Chico", cm: "30 × 45 cm", inches: "12 × 18″", longEdge: 45, prices: { canvas: "$1,200", ingles: "$850", mariaLuisa: "$900" } },
    { name: "Mediano", cm: "41 × 61 cm", inches: "16 × 24″", longEdge: 61, prices: { canvas: "$1,500", ingles: "$1,100", mariaLuisa: "$1,200" } },
    { name: "Grande", cm: "51 × 76 cm", inches: "20 × 30″", longEdge: 76, prices: { canvas: "$2,000", ingles: "$1,400", mariaLuisa: "$1,500" } },
  ] satisfies PrintSize[],
  /** Placeholder palette for the María Luisa mat; replace with the real colors. */
  matPalette: [
    { name: "Color 1", hex: "#F4F1EA" },
    { name: "Color 2", hex: "#E6E0D4" },
    { name: "Color 3", hex: "#CFC8BA" },
    { name: "Color 4", hex: "#8F8A80" },
    { name: "Color 5", hex: "#2B2A28" },
  ],
};

export const ABOUT = {
  title: "Dos miradas, un mismo cuidado.",
  paragraphs: [
    "veinticuatro studio es un estudio de fotografía y videografía en la región de Huauchinango y Necaxa, Puebla, co-operado por Eli Haziel y Alejandro.",
    "Nos interesa lo que de verdad pasa: la gente, la luz y el lugar. Buscamos imágenes naturales y atemporales para personas, familias y eventos.",
  ],
  people: [
    { name: "Eli Haziel", role: "Fotografía y video", image: { label: "Retrato: Eli Haziel", ratio: "4:5", tone: "stone" } },
    { name: "Alejandro", role: "Fotografía y video", image: { label: "Retrato: Alejandro", ratio: "4:5", tone: "sand" } },
  ] satisfies { name: string; role: string; image: PlaceholderSpec }[],
};

export const FAQ = [
  {
    q: "¿Qué incluye la cobertura completa de evento?",
    a: "Por $4,500 MXN cubrimos foto y video desde el maquillaje hasta que termina el evento. Entregamos de 300 a 500 fotografías digitales editadas y un video resumen de 5 minutos o más; si lo prefieres, también una versión extendida con menos edición o la misa completa.",
  },
  {
    q: "¿Cómo recibo mis fotos y videos?",
    a: "Te enviamos un enlace privado a tu galería (/gallery/tu-evento) con un PIN. Desde ahí ves y descargas todo en alta calidad, sin compresión.",
  },
  {
    q: "¿Cuánto tiempo estará disponible mi galería?",
    a: "Incluimos 3 meses de almacenamiento gratis (hasta 20–25 GB). Si necesitas más tiempo, puedes agregar 6 meses por $150 MXN o 1 año por $250 MXN.",
  },
  {
    q: "¿Cómo funciona el fotolibro?",
    a: "El fotolibro cuesta $2,200 MXN: 25 × 51 cm, 20 páginas y hasta 60 fotografías, con pasta dura y lomo pro-piel. Te mostramos el diseño para aprobarlo y, tras el pedido, lo entregamos en persona de 2 semanas a máximo 1 mes después de la entrega de tus fotos digitales.",
  },
  {
    q: "¿Qué cuadros puedo pedir?",
    a: "Tres medidas (chico 30 × 45, mediano 41 × 61 y grande 51 × 76 cm) en canvas con bastidor oculto, marco inglés o marco María Luisa con el color que elijas.",
  },
  {
    q: "¿Cómo aparto una fecha?",
    a: "Escríbenos por WhatsApp con la fecha, el lugar y el tipo de sesión o evento. Te confirmamos disponibilidad y te enviamos la cotización.",
  },
];
