"use server";

import { headers } from "next/headers";
import { internalApiFetch, isInternalApiConfigured } from "@/lib/api";
import type { ContractAmounts, ContractClient } from "@/lib/contract-types";
import { TURNSTILE_FIELD, verifyTurnstile } from "@/lib/turnstile";

export type ContractActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

const TOKEN_RE = /^[A-Za-z0-9_-]{20,100}$/;

async function call<T>(token: string, suffix: string, init: RequestInit, timeoutMs = 15_000): Promise<ContractActionResult<T>> {
  if (!TOKEN_RE.test(token) || !isInternalApiConfigured()) return { ok: false, error: "contract_not_found" };
  try {
    const res = await internalApiFetch(`/api/internal/contracts/${token}${suffix}`, {
      ...init,
      signal: AbortSignal.timeout(timeoutMs),
    });
    const body = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) return { ok: false, error: body.error ?? "unexpected" };
    return { ok: true, data: body };
  } catch {
    return { ok: false, error: "api_unreachable" };
  }
}

/** Contract filled in with the client's data, for the review step. */
export async function previewClientContractAction(token: string, client: ContractClient) {
  return call<{ html: string; amounts: ContractAmounts }>(token, "/preview", {
    method: "POST",
    body: JSON.stringify({ client }),
  });
}

export async function signClientContractAction(
  token: string,
  input: { client: ContractClient; signature: string; turnstileToken: string | null },
): Promise<ContractActionResult<{ hasPdf: boolean }>> {
  const check = new FormData();
  if (input.turnstileToken) check.set(TURNSTILE_FIELD, input.turnstileToken);
  if (!(await verifyTurnstile(check, "contract_sign"))) return { ok: false, error: "bot_check_failed" };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || null;
  const userAgent = h.get("user-agent")?.slice(0, 300) ?? null;
  // The Worker renders the final PDF before answering: allow it time.
  return call<{ hasPdf: boolean }>(
    token,
    "/sign",
    { method: "POST", body: JSON.stringify({ client: input.client, signature: input.signature, ip, userAgent }) },
    55_000,
  );
}

export async function clientContractPdfAction(token: string) {
  const result = await call<{ url: string }>(token, "/pdf", { method: "GET" }, 55_000);
  return result.ok ? ({ ok: true, data: result.data.url } as const) : result;
}
