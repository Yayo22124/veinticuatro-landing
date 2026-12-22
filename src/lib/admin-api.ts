import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { getApiBaseUrl } from "@/lib/api";

export const ADMIN_COOKIE = "v24_admin";
const ADMIN_COOKIE_PATH = "/dashboard";

export type EventStatus = "draft" | "active" | "expired" | "archived";

/** Derived by the API from status + expiry date. */
export type EventLifecycle = "draft" | "archived" | "active" | "expiring" | "expired_pending_delete";

export interface AdminEvent {
  id: string;
  slug: string;
  title: string;
  eventDate: string | null;
  status: EventStatus;
  effectiveStatus: EventStatus;
  lifecycle: EventLifecycle;
  daysLeft: number;
  clientName: string | null;
  clientEmail: string | null;
  clientPhone: string | null;
  eventType: string | null;
  eventVenue: string | null;
  lastNotifiedStage: "7d" | "1d" | "expired" | null;
  deleteAlertSentAt: string | null;
  coverLandscapeAssetId: string | null;
  coverPortraitAssetId: string | null;
  hasPin: boolean;
  storagePrefix: string;
  layout: "legacy" | "v2";
  expiresAt: string;
  extensionMonths: 0 | 6 | 12;
  quotaBytes: number;
  totalBytes: number;
  viewCount: number;
  downloadCount: number;
  createdAt: string;
  updatedAt: string;
  assetCount?: number;
}

export type UserRole = "sysadmin" | "admin";

export interface AdminUser {
  id: string;
  email: string;
  name: string | null;
  role: UserRole;
  status: "active" | "disabled";
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminInvitation {
  id: string;
  email: string;
  role: "admin";
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export interface AdminAsset {
  id: string;
  kind: "photo" | "video" | "zip" | "file";
  fileName: string;
  originalKey: string;
  originalBytes: number;
  previewKey: string | null;
  previewBytes: number;
  contentType: string | null;
  width: number | null;
  height: number | null;
  downloadCount: number;
  createdAt: string;
  /** Short-lived signed URL of the WebP preview (photos only). */
  previewUrl: string | null;
}

export class AdminApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
  ) {
    super(code);
  }
}

export function isAdminApiConfigured(): boolean {
  return getApiBaseUrl() !== null;
}

export async function getAdminToken(): Promise<string | null> {
  return (await cookies()).get(ADMIN_COOKIE)?.value ?? null;
}

export async function setAdminToken(token: string, expiresAt: string): Promise<void> {
  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: ADMIN_COOKIE_PATH,
    expires: new Date(expiresAt),
  });
}

export async function clearAdminToken(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: ADMIN_COOKIE_PATH });
}

/** Unauthenticated call to the Worker (login). */
export async function publicApiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const base = getApiBaseUrl();
  if (!base) {
    throw new AdminApiError(503, "api_not_configured");
  }
  return fetch(`${base}${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
    headers: { "Content-Type": "application/json", ...init.headers },
  });
}

/**
 * Authenticated call to the Worker with the admin JWT from the httpOnly
 * cookie. Redirects to /dashboard/login when the session is missing or expired.
 */
export async function adminFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getAdminToken();
  if (!token) {
    redirect("/dashboard/login");
  }

  const res = await publicApiFetch(path, {
    ...init,
    headers: { ...init.headers, Authorization: `Bearer ${token}` },
  });

  if (res.status === 401) {
    redirect("/dashboard/login");
  }

  const body = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    throw new AdminApiError(res.status, body.error ?? "request_failed");
  }
  return body as T;
}

/** Signed-in user for this request (deduplicated across server components). */
export const getCurrentUser = cache(async (): Promise<AdminUser> => {
  const { user } = await adminFetch<{ user: AdminUser }>("/api/auth/me");
  return user;
});
