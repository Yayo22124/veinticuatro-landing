import "server-only";
import { headers } from "next/headers";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
export const TURNSTILE_FIELD = "cf-turnstile-response";

/**
 * Enabled only when both keys exist, so a half-configured deployment never
 * locks clients out (without the site key the browser cannot get a token).
 */
export function isTurnstileEnabled(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
}

/**
 * Validates the Turnstile token posted with a form. Returns true when
 * Turnstile is not configured. Fails closed on network errors: the forms it
 * guards (gallery PIN, dashboard login) are the brute-force targets.
 */
export async function verifyTurnstile(formData: FormData, expectedAction?: string): Promise<boolean> {
  if (!isTurnstileEnabled()) return true;

  const token = formData.get(TURNSTILE_FIELD);
  if (typeof token !== "string" || token.length === 0 || token.length > 2048) return false;

  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token });
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim();
  if (ip) body.set("remoteip", ip);

  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(5_000),
    });
    const result = (await res.json()) as {
      success?: boolean;
      action?: string;
      metadata?: { result_with_testing_key?: boolean };
    };
    // Cloudflare's public testing keys do not echo the action back.
    const actionOk =
      !expectedAction || result.action === expectedAction || result.metadata?.result_with_testing_key === true;
    return result.success === true && actionOk;
  } catch (error) {
    console.error("[turnstile] siteverify failed", error);
    return false;
  }
}
