/**
 * Example agenda for the calendar UI (no backend yet). Dates are generated
 * relative to the current month so the view always has content.
 */
export type CalendarItemKind = "evento" | "sesion" | "entrega";

export interface CalendarItem {
  id: string;
  /** YYYY-MM-DD */
  date: string;
  time: string;
  title: string;
  kind: CalendarItemKind;
  location: string;
}

export const CALENDAR_KINDS: CalendarItemKind[] = ["evento", "sesion", "entrega"];

export const CALENDAR_KIND_COLORS: Record<CalendarItemKind, "primary" | "secondary" | "success"> = {
  evento: "primary",
  sesion: "secondary",
  entrega: "success",
};

type Text = { es: string; en: string };

const STUDIO_PLACE: Text = { es: "Estudio", en: "Studio" };

const TEMPLATE: { day: number; time: string; title: Text; kind: CalendarItemKind; location: Text | string }[] = [
  { day: 2, time: "11:00", title: { es: "Sesión familiar — Ramírez", en: "Family session — Ramírez" }, kind: "sesion", location: "Presa de Necaxa" },
  { day: 5, time: "17:00", title: { es: "XV años — Valeria", en: "Quinceañera — Valeria" }, kind: "evento", location: "Huauchinango" },
  { day: 8, time: "10:00", title: { es: "Entrega de galería — Boda Ortiz", en: "Gallery delivery — Ortiz wedding" }, kind: "entrega", location: { es: "En línea", en: "Online" } },
  { day: 12, time: "16:30", title: { es: "Boda — Daniela y Luis", en: "Wedding — Daniela & Luis" }, kind: "evento", location: "Huauchinango" },
  { day: 12, time: "09:00", title: { es: "Retratos — Graduación", en: "Portraits — Graduation" }, kind: "sesion", location: STUDIO_PLACE },
  { day: 15, time: "18:00", title: { es: "Bautizo — Familia Cruz", en: "Baptism — Cruz family" }, kind: "evento", location: "Necaxa" },
  { day: 19, time: "12:00", title: { es: "Entrega de fotolibro — XV Valeria", en: "Photobook delivery — Valeria" }, kind: "entrega", location: STUDIO_PLACE },
  { day: 22, time: "10:30", title: { es: "Sesión de pareja", en: "Couple session" }, kind: "sesion", location: "Cascada de Tenango" },
  { day: 26, time: "17:30", title: { es: "Boda — Ana y Jorge", en: "Wedding — Ana & Jorge" }, kind: "evento", location: "Huauchinango" },
  { day: 28, time: "11:00", title: { es: "Entrega de impresiones — Canvas", en: "Print delivery — Canvas" }, kind: "entrega", location: STUDIO_PLACE },
];

function pick(text: Text | string, locale: string): string {
  return typeof text === "string" ? text : locale === "en" ? text.en : text.es;
}

function iso(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function buildMockCalendar(today: Date, locale: string): CalendarItem[] {
  const items: CalendarItem[] = [];
  for (const offset of [-1, 0, 1]) {
    const ref = new Date(today.getFullYear(), today.getMonth() + offset, 1);
    const lastDay = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();
    TEMPLATE.forEach((t, i) => {
      if (t.day > lastDay) return;
      items.push({
        id: `${offset}-${i}`,
        date: iso(ref.getFullYear(), ref.getMonth(), t.day),
        time: t.time,
        title: pick(t.title, locale),
        kind: t.kind,
        location: pick(t.location, locale),
      });
    });
  }
  return items.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
