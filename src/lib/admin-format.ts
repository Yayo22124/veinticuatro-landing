import type { EventLifecycle, EventStatus, UserRole } from "@/lib/admin-api";

export const ROLE_LABELS: Record<UserRole, string> = {
  sysadmin: "Sysadmin",
  admin: "Admin",
};

export const STATUS_LABELS: Record<EventStatus, string> = {
  draft: "Borrador",
  active: "Activo",
  expired: "Expirado",
  archived: "Archivado",
};

export const STATUS_COLORS: Record<EventStatus, "default" | "success" | "warning" | "error"> = {
  draft: "default",
  active: "success",
  expired: "error",
  archived: "warning",
};

export const LIFECYCLE_LABELS: Record<EventLifecycle, string> = {
  draft: "Borrador",
  archived: "Archivado",
  active: "Activo",
  expiring: "Por vencer",
  expired_pending_delete: "Vencido - borrar",
};

export const LIFECYCLE_COLORS: Record<EventLifecycle, "default" | "success" | "warning" | "error"> = {
  draft: "default",
  archived: "default",
  active: "success",
  expiring: "warning",
  expired_pending_delete: "error",
};

export const EXTENSION_LABELS: Record<0 | 6 | 12, string> = {
  0: "Sin extensión (3 meses incluidos)",
  6: "+6 meses ($150 MXN)",
  12: "+1 año ($250 MXN)",
};

const dateFormatter = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Mexico_City",
});

export function formatDate(value: string | null): string {
  if (!value) {
    return "—";
  }
  // Plain YYYY-MM-DD dates are calendar days: format them in UTC.
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00Z`) : new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date);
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
