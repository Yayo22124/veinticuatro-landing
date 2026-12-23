/**
 * The photo spaces of the landing, as the dashboard shows them. The file for a
 * slot is public/landing/<id>.webp (see public/landing/README.md).
 * Safe to import from client components (no Node APIs).
 */

export type SlotRatio = "3:2" | "2:3" | "2:1";

/** Width and height parts of each ratio. */
export const RATIO_PARTS: Record<SlotRatio, [number, number]> = {
  "3:2": [3, 2],
  "2:3": [2, 3],
  "2:1": [2, 1],
};

type Text = { es: string; en: string };

export interface LandingSlot {
  id: string;
  label: Text;
  /** Crops offered; the first is the default. */
  ratios: SlotRatio[];
  /** Long edge of the saved WebP, in px. */
  maxEdge: number;
}

export interface LandingSlotGroup {
  id: string;
  title: Text;
  text: Text;
  slots: LandingSlot[];
  /** Numbered gallery (preboda-01…): slots are filled in order. */
  series?: { prefix: string; max: number };
}

const EDGE = 2560;
/** Galleries keep the camera's 3:2 in either orientation. */
const EITHER: SlotRatio[] = ["3:2", "2:3"];

export const SERIES_MAX = 24;

function series(prefix: string, name: Text): LandingSlot[] {
  return Array.from({ length: SERIES_MAX }, (_, i) => {
    const n = String(i + 1).padStart(2, "0");
    return { id: `${prefix}-${n}`, label: { es: `${name.es} ${n}`, en: `${name.en} ${n}` }, ratios: EITHER, maxEdge: EDGE };
  });
}

export const LANDING_SLOT_GROUPS: LandingSlotGroup[] = [
  {
    id: "portada",
    title: { es: "Portada", en: "Hero" },
    text: { es: "Las tres fotos junto al título principal.", en: "The three photos next to the main headline." },
    slots: [
      { id: "hero-principal", label: { es: "Foto grande", en: "Large photo" }, ratios: ["2:3"], maxEdge: EDGE },
      { id: "hero-2", label: { es: "Foto pequeña de arriba", en: "Small top photo" }, ratios: ["3:2"], maxEdge: 1920 },
      { id: "hero-3", label: { es: "Foto pequeña de abajo", en: "Small bottom photo" }, ratios: ["3:2"], maxEdge: 1920 },
    ],
  },
  {
    id: "escena",
    title: { es: "Escena a pantalla completa", en: "Full-screen scene" },
    text: { es: "La foto que se abre al bajar. Usa tu mejor foto horizontal.", en: "The photo that opens up on scroll. Use your best landscape shot." },
    slots: [{ id: "escena", label: { es: "Escena", en: "Scene" }, ratios: ["3:2"], maxEdge: 3000 }],
  },
  {
    id: "servicios",
    title: { es: "Servicios", en: "Services" },
    text: { es: "Una foto por servicio.", en: "One photo per service." },
    slots: [
      { id: "servicio-eventos", label: { es: "Cobertura de evento", en: "Event coverage" }, ratios: ["3:2"], maxEdge: EDGE },
      { id: "servicio-sesiones", label: { es: "Sesiones de retrato", en: "Portrait sessions" }, ratios: ["2:3"], maxEdge: 1920 },
    ],
  },
  {
    id: "preboda",
    title: { es: "Galería Preboda", en: "Engagement gallery" },
    text: { es: "Galería horizontal, en orden de número.", en: "Horizontal gallery, in number order." },
    slots: series("preboda", { es: "Preboda", en: "Engagement" }),
    series: { prefix: "preboda", max: SERIES_MAX },
  },
  {
    id: "xv",
    title: { es: "Galería XV años", en: "Quinceañera gallery" },
    text: { es: "Galería horizontal, en orden de número.", en: "Horizontal gallery, in number order." },
    slots: series("xv", { es: "XV años", en: "Quinceañera" }),
    series: { prefix: "xv", max: SERIES_MAX },
  },
  {
    id: "impresos",
    title: { es: "Cuadros y fotolibro", en: "Prints and photobook" },
    text: { es: "La foto de muestra de los marcos y el fotolibro abierto.", en: "The sample photo in the frames and the open photobook." },
    slots: [
      { id: "cuadro", label: { es: "Foto de los cuadros", en: "Print photo" }, ratios: ["3:2"], maxEdge: 1920 },
      { id: "fotolibro", label: { es: "Fotolibro abierto", en: "Open photobook" }, ratios: ["2:1"], maxEdge: EDGE },
    ],
  },
  {
    id: "nosotros",
    title: { es: "Nosotros", en: "About" },
    text: { es: "Retratos del equipo.", en: "Team portraits." },
    slots: [
      { id: "eli", label: { es: "Eli Haziel", en: "Eli Haziel" }, ratios: ["2:3"], maxEdge: 1600 },
      { id: "alejandro", label: { es: "Alejandro", en: "Alejandro" }, ratios: ["2:3"], maxEdge: 1600 },
    ],
  },
];

const BY_ID = new Map(LANDING_SLOT_GROUPS.flatMap((group) => group.slots.map((slot) => [slot.id, slot] as const)));

export function findLandingSlot(id: string): LandingSlot | null {
  return BY_ID.get(id) ?? null;
}
