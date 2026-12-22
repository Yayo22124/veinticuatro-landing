"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  AdminApiError,
  adminFetch,
  type AdminAsset,
  type AdminEvent,
  type AdminInvitation,
  clearAdminToken,
  publicApiFetch,
  setAdminToken,
} from "@/lib/admin-api";
import { verifyTurnstile } from "@/lib/turnstile";

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

function failure(error: unknown): { ok: false; error: string } {
  if (error instanceof AdminApiError) {
    return { ok: false, error: error.code };
  }
  // Let Next.js redirects (session expired) propagate.
  throw error;
}

// ---------------------------------------------------------------- session

export type LoginState = { ok: boolean; error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = formData.get("email");
  const password = formData.get("password");
  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    return { ok: false, error: "missing_fields" };
  }
  if (!(await verifyTurnstile(formData, "dashboard_login"))) {
    return { ok: false, error: "bot_check_failed" };
  }

  let res: Response;
  try {
    res = await publicApiFetch("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: email.trim(), password }),
    });
  } catch {
    return { ok: false, error: "api_unreachable" };
  }

  if (!res.ok) {
    return { ok: false, error: res.status === 401 ? "invalid_credentials" : "api_error" };
  }

  const { token, expiresAt } = (await res.json()) as { token: string; expiresAt: string };
  await setAdminToken(token, expiresAt);
  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  await clearAdminToken();
  redirect("/dashboard/login");
}

// ----------------------------------------------------------------- events

export interface EventInput {
  title?: string;
  slug?: string;
  eventDate?: string | null;
  status?: AdminEvent["status"];
  extensionMonths?: 0 | 6 | 12;
  pin?: string | null;
  legacy?: boolean;
  clientName?: string | null;
  clientEmail?: string | null;
  clientPhone?: string | null;
  eventType?: string | null;
  eventVenue?: string | null;
  coverLandscapeAssetId?: string | null;
  coverPortraitAssetId?: string | null;
}

export async function createEventAction(input: EventInput): Promise<ActionResult<AdminEvent>> {
  try {
    const { event } = await adminFetch<{ event: AdminEvent }>("/api/admin/events", {
      method: "POST",
      body: JSON.stringify(input),
    });
    revalidatePath("/dashboard");
    return { ok: true, data: event };
  } catch (error) {
    return failure(error);
  }
}

export async function updateEventAction(
  id: string,
  input: EventInput,
): Promise<ActionResult<AdminEvent>> {
  try {
    const { event } = await adminFetch<{ event: AdminEvent }>(
      `/api/admin/events/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/events/${id}`);
    return { ok: true, data: event };
  } catch (error) {
    return failure(error);
  }
}

export interface DeleteEventInput {
  /** Must equal the event slug, typed by the user. */
  confirmSlug: string;
  /** Legacy galleries only, sysadmin only: also delete the R2 folder. */
  purgeLegacyStorage?: boolean;
}

export async function deleteEventAction(id: string, input: DeleteEventInput): Promise<ActionResult> {
  try {
    await adminFetch(`/api/events/${encodeURIComponent(id)}`, {
      method: "DELETE",
      body: JSON.stringify(input),
    });
  } catch (error) {
    return failure(error);
  }
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export interface ReconcileReport {
  applied: boolean;
  d1TotalBytes: number;
  r2TotalBytes: number;
  r2ObjectCount: number;
  d1AssetCount: number;
  missingInD1: number;
  missingInR2: string[];
  imported: number;
}

export async function reconcileEventAction(
  id: string,
  apply: boolean,
): Promise<ActionResult<ReconcileReport>> {
  try {
    const report = await adminFetch<ReconcileReport>(
      `/api/admin/events/${encodeURIComponent(id)}/reconcile${apply ? "?apply=1" : ""}`,
      { method: "POST" },
    );
    if (apply) {
      revalidatePath("/dashboard");
      revalidatePath(`/dashboard/events/${id}`);
    }
    return { ok: true, data: report };
  } catch (error) {
    return failure(error);
  }
}

// ---------------------------------------------------------------- uploads

export interface UploadFileSpec {
  name: string;
  size: number;
  contentType: string;
  previewSize: number | null;
}

export interface UploadTarget {
  name: string;
  kind: AdminAsset["kind"];
  originalKey: string;
  originalUrl: string;
  previewKey: string | null;
  previewUrl: string | null;
}

export async function requestUploadUrlsAction(
  eventId: string,
  files: UploadFileSpec[],
): Promise<ActionResult<UploadTarget[]>> {
  try {
    const { uploads } = await adminFetch<{ uploads: UploadTarget[] }>("/api/upload-url", {
      method: "POST",
      body: JSON.stringify({ eventId, files }),
    });
    return { ok: true, data: uploads };
  } catch (error) {
    return failure(error);
  }
}

export interface ConfirmItem {
  originalKey: string;
  previewKey: string | null;
  width?: number;
  height?: number;
}

export interface ConfirmResult {
  confirmed: AdminAsset[];
  failed: { originalKey: string; error: string }[];
  addedBytes: number;
}

export async function confirmAssetsAction(
  eventId: string,
  items: ConfirmItem[],
): Promise<ActionResult<ConfirmResult>> {
  try {
    const result = await adminFetch<ConfirmResult>("/api/assets/confirm", {
      method: "POST",
      body: JSON.stringify({ eventId, items }),
    });
    revalidatePath(`/dashboard/events/${eventId}`);
    revalidatePath("/dashboard");
    return { ok: true, data: result };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteAssetsAction(
  eventId: string,
  assetIds: string[],
): Promise<ActionResult<{ deleted: number; removedBytes: number }>> {
  try {
    const result = await adminFetch<{ deleted: number; removedBytes: number }>(
      `/api/admin/events/${encodeURIComponent(eventId)}/assets/delete`,
      { method: "POST", body: JSON.stringify({ assetIds }) },
    );
    revalidatePath(`/dashboard/events/${eventId}`);
    revalidatePath("/dashboard");
    return { ok: true, data: result };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteAssetAction(eventId: string, assetId: string): Promise<ActionResult> {
  try {
    await adminFetch(`/api/admin/assets/${encodeURIComponent(assetId)}`, { method: "DELETE" });
    revalidatePath(`/dashboard/events/${eventId}`);
    revalidatePath("/dashboard");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

// ------------------------------------------------------------------ users

// ------------------------------------------------------- metadata cleanup

export interface MetadataTarget {
  id: string;
  fileName: string;
  contentType: string | null;
  width: number | null;
  height: number | null;
  getUrl: string;
  putUrl: string;
}

export interface MetadataTargetsPage {
  items: MetadataTarget[];
  total: number;
  nextOffset: number | null;
}

export async function metadataTargetsAction(eventId: string, offset: number): Promise<ActionResult<MetadataTargetsPage>> {
  try {
    const data = await adminFetch<MetadataTargetsPage>(`/api/admin/events/${encodeURIComponent(eventId)}/metadata/targets`, {
      method: "POST",
      body: JSON.stringify({ offset }),
    });
    return { ok: true, data };
  } catch (error) {
    return failure(error);
  }
}

export async function confirmMetadataCleanAction(
  eventId: string,
  ids: string[],
): Promise<ActionResult<{ updated: number; deltaBytes: number }>> {
  try {
    const data = await adminFetch<{ updated: number; deltaBytes: number }>(
      `/api/admin/events/${encodeURIComponent(eventId)}/metadata/confirm`,
      { method: "POST", body: JSON.stringify({ ids }) },
    );
    return { ok: true, data };
  } catch (error) {
    return failure(error);
  }
}

export interface InviteResult {
  invitation: AdminInvitation;
  emailSent: boolean;
  emailMode: "brevo" | "console" | null;
  emailError: string | null;
}

export async function inviteUserAction(email: string): Promise<ActionResult<InviteResult>> {
  try {
    const result = await adminFetch<InviteResult>("/api/users/invite", {
      method: "POST",
      body: JSON.stringify({ email: email.trim() }),
    });
    revalidatePath("/dashboard/users");
    return { ok: true, data: result };
  } catch (error) {
    return failure(error);
  }
}

export async function revokeInvitationAction(id: string): Promise<ActionResult> {
  try {
    await adminFetch(`/api/users/invitations/${encodeURIComponent(id)}`, { method: "DELETE" });
    revalidatePath("/dashboard/users");
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

// ------------------------------------------------------------- invitation

export type AcceptInviteState = { ok: boolean; error?: string };

export async function acceptInviteAction(
  _prev: AcceptInviteState,
  formData: FormData,
): Promise<AcceptInviteState> {
  const token = formData.get("token");
  const name = formData.get("name");
  const password = formData.get("password");
  const confirm = formData.get("confirm");
  if (typeof token !== "string" || !token) return { ok: false, error: "invalid_or_expired_invitation" };
  if (typeof name !== "string" || !name.trim()) return { ok: false, error: "invalid_name" };
  if (typeof password !== "string" || password.length < 10) return { ok: false, error: "weak_password" };
  if (password !== confirm) return { ok: false, error: "password_mismatch" };

  let res: Response;
  try {
    res = await publicApiFetch("/api/auth/accept-invite", {
      method: "POST",
      body: JSON.stringify({ token, name: name.trim(), password }),
    });
  } catch {
    return { ok: false, error: "api_unreachable" };
  }

  const body = (await res.json().catch(() => ({}))) as { token?: string; expiresAt?: string; error?: string };
  if (!res.ok || !body.token || !body.expiresAt) {
    return { ok: false, error: body.error ?? "api_error" };
  }
  await setAdminToken(body.token, body.expiresAt);
  redirect("/dashboard");
}
