import { STUDIO_SOCIAL_LINKS } from "@/lib/studio";

/**
 * Contenido de la landing pública. Los textos viven aquí para poder
 * editarlos sin tocar los componentes. Los `placeholder` se sustituirán por
 * fotos reales del estudio.
 */

export type PlaceholderTone = "sand" | "stone" | "sage" | "dusk" | "ink";

export interface PlaceholderSpec {
  label: string;
  ratio: "3:2" | "2:3" | "4:5" | "16:9" | "1:1" | "9:16";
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
  { href: "#impresos", label: "Impresos" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#faq", label: "FAQ" },
] as const;

export const HERO = {
  overline: "Fotografía y video · Huauchinango y Necaxa, Puebla",
  subtitle:
    "Somos un estudio de fotografía y videografía en la región de Huauchinango y Necaxa. Capturamos bodas, XV años, retratos y negocios locales con una estética natural, cuidada y atemporal.",
  images: [
    { label: "Foto: Boda en exterior", ratio: "4:5", tone: "sand" },
    { label: "Foto: Retrato familiar", ratio: "3:2", tone: "sage" },
    { label: "Toma aérea con dron", ratio: "3:2", tone: "stone" },
  ] satisfies PlaceholderSpec[],
};

export interface Service {
  id: string;
  number: string;
  title: string;
  description: string;
  details: string[];
  price?: string;
  image: PlaceholderSpec;
}

export const SERVICES: Service[] = [
  {
    id: "bodas",
    number: "01",
    title: "Bodas y eventos",
    description:
      "Cobertura de fotografía y video para bodas, XV años y eventos sociales, contada de principio a fin sin interrumpir el momento.",
    details: ["Bodas", "XV años", "Eventos sociales", "Foto + video"],
    image: { label: "Foto: Boda en exterior", ratio: "3:2", tone: "sand" },
  },
  {
    id: "retratos",
    number: "02",
    title: "Retrato y familia",
    description:
      "Sesiones individuales, en pareja, familiares y con mascotas en locaciones naturales o en exterior.",
    details: ["Individual", "Pareja", "Familia", "Con mascotas"],
    price: "Desde $1,500 MXN · 15 a 30+ fotos editadas",
    image: { label: "Foto: Sesión familiar en exterior", ratio: "3:2", tone: "sage" },
  },
  {
    id: "comercial",
    number: "03",
    title: "Contenido comercial y reels",
    description:
      "Fotografía de producto y alimentos, y video vertical para restaurantes, cafés, comercios locales y bienes raíces.",
    details: ["Producto", "Alimentos", "Reels verticales", "Bienes raíces"],
    image: { label: "Foto: Producto / café local", ratio: "3:2", tone: "dusk" },
  },
  {
    id: "dron",
    number: "04",
    title: "Tomas aéreas con dron",
    description:
      "Fotografía y video aéreo para eventos, locaciones y proyectos comerciales: la escala completa del lugar.",
    details: ["Eventos", "Locaciones", "Proyectos comerciales"],
    image: { label: "Toma aérea: locación", ratio: "3:2", tone: "stone" },
  },
];

export const PORTFOLIO: PlaceholderSpec[] = [
  { label: "Foto: Boda · primer baile", ratio: "4:5", tone: "sand" },
  { label: "Foto: XV años · retrato", ratio: "3:2", tone: "dusk" },
  { label: "Foto: Familia en el bosque", ratio: "3:2", tone: "sage" },
  { label: "Reel: Café local", ratio: "9:16", tone: "ink" },
  { label: "Foto: Pareja al atardecer", ratio: "4:5", tone: "stone" },
  { label: "Toma aérea: salón de eventos", ratio: "16:9", tone: "stone" },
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
    { label: "Extensión", period: "6 meses", price: "$499 MXN" },
    { label: "Extensión", period: "1 año", price: "$899 MXN" },
  ],
};

export interface PrintSize {
  cm: string;
  inches: string;
  /** Long edge in cm, used to scale the visual frames. */
  longEdge: number;
  bastidor: string;
  canvas: string;
}

export const PRINTS = {
  title: "Cuadros impresos",
  intro:
    "Lleva tus fotos a la pared. Tres medidas estándar en proporción 3:2, en bastidor inglés o canvas en lienzo.",
  finishes: [
    { id: "bastidor", name: "Bastidor inglés", text: "Impresión montada sobre bastidor, acabado limpio y ligero." },
    { id: "canvas", name: "Canvas en lienzo", text: "Impresión sobre tela de lienzo tensada, textura de galería." },
  ],
  sizes: [
    { cm: "30 × 45 cm", inches: "12 × 18″", longEdge: 45, bastidor: "$850", canvas: "$1,250" },
    { cm: "41 × 61 cm", inches: "16 × 24″", longEdge: 61, bastidor: "$1,150", canvas: "$1,690" },
    { cm: "51 × 76 cm", inches: "20 × 30″", longEdge: 76, bastidor: "$1,490", canvas: "$2,190" },
  ] satisfies PrintSize[],
};

export const ABOUT = {
  title: "Dos miradas, un mismo cuidado.",
  paragraphs: [
    "veinticuatro studio es un estudio de fotografía y videografía en la región de Huauchinango y Necaxa, Puebla, co-operado por Eli Haziel y Alejandro.",
    "Nos interesa lo que de verdad pasa: la gente, la luz y el lugar. Buscamos imágenes naturales y atemporales, para personas, familias, eventos y negocios locales.",
  ],
  people: [
    { name: "Eli Haziel", role: "Fotografía y video", image: { label: "Retrato: Eli Haziel", ratio: "4:5", tone: "stone" } },
    { name: "Alejandro", role: "Fotografía y video", image: { label: "Retrato: Alejandro", ratio: "4:5", tone: "sand" } },
  ] satisfies { name: string; role: string; image: PlaceholderSpec }[],
  gear: [
    { label: "Cámaras", value: "Mirrorless de alta resolución: Sony a6700 y Canon EOS R50" },
    { label: "Iluminación", value: "Iluminación de estudio" },
    { label: "Audio", value: "Audio inalámbrico" },
    { label: "Aéreo", value: "Dron DJI Neo 2" },
  ],
};

export const FAQ = [
  {
    q: "¿Cómo recibo mis fotos y videos?",
    a: "Te enviamos un enlace privado a tu galería (/gallery/tu-evento) con un PIN. Desde ahí ves y descargas todo en alta calidad, sin compresión.",
  },
  {
    q: "¿Cuánto tiempo estará disponible mi galería?",
    a: "Incluimos 3 meses de almacenamiento gratis (hasta 20–25 GB). Si necesitas más tiempo, puedes extenderlo 6 meses por $499 MXN o 1 año por $899 MXN.",
  },
  {
    q: "¿Cuánto cuesta una sesión de retrato?",
    a: "Las sesiones de retrato y familia parten desde $1,500 MXN e incluyen de 15 a 30+ fotos editadas, según el paquete. Para bodas, XV años y eventos cotizamos según la cobertura.",
  },
  {
    q: "¿Hacen contenido para negocios?",
    a: "Sí: fotografía de producto y alimentos, y video vertical (reels) para restaurantes, cafés, comercios locales y bienes raíces.",
  },
  {
    q: "¿Pueden incluir tomas con dron?",
    a: "Sí, hacemos fotografía y video aéreo para eventos, locaciones y proyectos comerciales.",
  },
  {
    q: "¿Puedo pedir un cuadro impreso de mis fotos?",
    a: "Claro. Manejamos tres medidas (30 × 45, 41 × 61 y 51 × 76 cm) en bastidor inglés o canvas en lienzo. Escríbenos con la foto que elegiste.",
  },
  {
    q: "¿Cómo aparto una fecha?",
    a: "Escríbenos por WhatsApp con la fecha, el lugar y el tipo de sesión o evento. Te confirmamos disponibilidad y te enviamos la cotización.",
  },
];
