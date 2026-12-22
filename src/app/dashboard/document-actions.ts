"use server";

import { revalidatePath } from "next/cache";
import type { ActionResult } from "@/app/dashboard/actions";
import { AdminApiError, adminFetch } from "@/lib/admin-api";
import type {
  ContractOverview,
  ContractTerms,
  DocumentKind,
  EventDocument,
  PaymentType,
} from "@/lib/contract-types";

function failure(error: unknown): { ok: false; error: string } {
  if (error instanceof AdminApiError) {
    return { ok: false, error: error.code };
  }
  // Let Next.js redirects (session expired) propagate.
  throw error;
}

const eventPath = (eventId: string) => `/api/admin/events/${encodeURIComponent(eventId)}`;
const refresh = (eventId: string) => revalidatePath(`/dashboard/events/${eventId}`);

// -------------------------------------------------------------- documents

export interface DocumentUploadTarget {
  key: string;
  url: string;
}

export async function requestDocumentUploadAction(
  eventId: string,
  file: { fileName: string; size: number; contentType: string },
): Promise<ActionResult<DocumentUploadTarget>> {
  try {
    const target = await adminFetch<DocumentUploadTarget>(`${eventPath(eventId)}/documents/upload-url`, {
      method: "POST",
      body: JSON.stringify(file),
    });
    return { ok: true, data: { key: target.key, url: target.url } };
  } catch (error) {
    return failure(error);
  }
}

export interface DocumentMetaInput {
  paymentType?: PaymentType | null;
  amountCents?: number | null;
  paidAt?: string | null;
  note?: string | null;
}

export async function registerDocumentAction(
  eventId: string,
  input: DocumentMetaInput & { key: string; kind: DocumentKind; fileName: string },
): Promise<ActionResult<EventDocument>> {
  try {
    const { document } = await adminFetch<{ document: EventDocument }>(`${eventPath(eventId)}/documents`, {
      method: "POST",
      body: JSON.stringify(input),
    });
    refresh(eventId);
    return { ok: true, data: document };
  } catch (error) {
    return failure(error);
  }
}

export async function updateDocumentAction(
  eventId: string,
  documentId: string,
  input: DocumentMetaInput & { key?: string; fileName?: string },
): Promise<ActionResult<EventDocument>> {
  try {
    const { document } = await adminFetch<{ document: EventDocument }>(
      `/api/admin/documents/${encodeURIComponent(documentId)}`,
      { method: "PATCH", body: JSON.stringify(input) },
    );
    refresh(eventId);
    return { ok: true, data: document };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteDocumentAction(eventId: string, documentId: string): Promise<ActionResult> {
  try {
    await adminFetch(`/api/admin/documents/${encodeURIComponent(documentId)}`, { method: "DELETE" });
    refresh(eventId);
    return { ok: true };
  } catch (error) {
    return failure(error);
  }
}

export async function documentUrlAction(documentId: string, download: boolean): Promise<ActionResult<string>> {
  try {
    const { url } = await adminFetch<{ url: string }>(
      `/api/admin/documents/${encodeURIComponent(documentId)}/url${download ? "?download=1" : ""}`,
    );
    return { ok: true, data: url };
  } catch (error) {
    return failure(error);
  }
}

// -------------------------------------------------------------- contracts

async function contractCall(
  eventId: string,
  suffix: string,
  init: RequestInit,
): Promise<ActionResult<ContractOverview>> {
  try {
    const { contract } = await adminFetch<{ contract: ContractOverview }>(
      `${eventPath(eventId)}/contract${suffix}`,
      init,
    );
    refresh(eventId);
    return { ok: true, data: contract };
  } catch (error) {
    return failure(error);
  }
}

export async function saveContractTermsAction(eventId: string, terms: ContractTerms) {
  return contractCall(eventId, "", { method: "PATCH", body: JSON.stringify({ terms }) });
}

export async function discardContractAction(eventId: string) {
  return contractCall(eventId, "", { method: "DELETE" });
}

/** Studio signature: PNG data URL from the signature pad. */
export async function signContractAsStudioAction(eventId: string, signature: string) {
  return contractCall(eventId, "/sign", { method: "POST", body: JSON.stringify({ signature }) });
}

export async function rotateContractLinkAction(eventId: string) {
  return contractCall(eventId, "/link", { method: "POST" });
}

export async function previewContractAction(
  eventId: string,
  terms: ContractTerms,
): Promise<ActionResult<string>> {
  try {
    const { html } = await adminFetch<{ html: string }>(`${eventPath(eventId)}/contract/preview`, {
      method: "POST",
      body: JSON.stringify({ terms }),
    });
    return { ok: true, data: html };
  } catch (error) {
    return failure(error);
  }
}

export async function contractPdfUrlAction(eventId: string, contractId?: string): Promise<ActionResult<string>> {
  try {
    const query = contractId ? `?contractId=${encodeURIComponent(contractId)}` : "";
    const { url } = await adminFetch<{ url: string }>(`${eventPath(eventId)}/contract/pdf${query}`);
    return { ok: true, data: url };
  } catch (error) {
    return failure(error);
  }
}
