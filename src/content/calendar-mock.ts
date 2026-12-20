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

export const CALENDAR_KIND_LABELS: Record<CalendarItemKind, string> = {
  evento: "Evento",
  sesion: "Sesión",
  entrega: "Entrega",
};

export const CALENDAR_KIND_COLORS: Record<CalendarItemKind, "primary" | "secondary" | "success"> = {
  evento: "primary",
  sesion: "secondary",
  entrega: "success",
};

const TEMPLATE: { day: number; time: string; title: string; kind: CalendarItemKind; location: string }[] = [
  { day: 2, time: "11:00", title: "Sesión familiar — Ramírez", kind: "sesion", location: "Presa de Necaxa" },
  { day: 5, time: "17:00", title: "XV años — Valeria", kind: "evento", location: "Huauchinango" },
  { day: 8, time: "10:00", title: "Entrega de galería — Boda Ortiz", kind: "entrega", location: "En línea" },
  { day: 12, time: "16:30", title: "Boda — Daniela y Luis", kind: "evento", location: "Huauchinango" },
  { day: 12, time: "09:00", title: "Retratos — Graduación", kind: "sesion", location: "Estudio" },
  { day: 15, time: "18:00", title: "Bautizo — Familia Cruz", kind: "evento", location: "Necaxa" },
  { day: 19, time: "12:00", title: "Entrega de fotolibro — XV Valeria", kind: "entrega", location: "Estudio" },
  { day: 22, time: "10:30", title: "Sesión de pareja", kind: "sesion", location: "Cascada de Tenango" },
  { day: 26, time: "17:30", title: "Boda — Ana y Jorge", kind: "evento", location: "Huauchinango" },
  { day: 28, time: "11:00", title: "Entrega de impresiones — Canvas", kind: "entrega", location: "Estudio" },
];

function iso(year: number, month: number, day: number): string {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function buildMockCalendar(today: Date): CalendarItem[] {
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
        title: t.title,
        kind: t.kind,
        location: t.location,
      });
    });
  }
  return items.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}
