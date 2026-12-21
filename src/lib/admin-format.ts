import type { EventLifecycle, EventStatus } from "@/lib/admin-api";

export const STATUS_COLORS: Record<EventStatus, "default" | "success" | "warning" | "error"> = {
  draft: "default",
  active: "success",
  expired: "error",
  archived: "warning",
};

export const LIFECYCLE_COLORS: Record<EventLifecycle, "default" | "success" | "warning" | "error"> = {
  draft: "default",
  archived: "default",
  active: "success",
  expiring: "warning",
  expired_pending_delete: "error",
};

const DATE_LOCALES: Record<string, string> = { es: "es-MX", en: "en-US" };
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

function dateFormatter(locale: string): Intl.DateTimeFormat {
  const tag = DATE_LOCALES[locale] ?? locale;
  let formatter = dateFormatters.get(tag);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(tag, {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "America/Mexico_City",
    });
    dateFormatters.set(tag, formatter);
  }
  return formatter;
}

export function formatDate(value: string | null, locale = "es"): string {
  if (!value) {
    return "—";
  }
  // Plain YYYY-MM-DD dates are calendar days: format them in UTC.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00Z`) : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter(locale).format(date);
}

export function daysUntil(value: string): number {
  return Math.ceil((Date.parse(value) - Date.now()) / 86_400_000);
}

export function formatStorage(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 MB";
  }
  const gb = bytes / 1024 ** 3;
  return gb >= 1 ? `${gb.toFixed(2)} GB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}
