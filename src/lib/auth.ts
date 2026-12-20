import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env";
import { pinSchema, slugSchema } from "@/lib/validation";

const SESSION_COOKIE_PREFIX = "v24_session_";
const SESSION_TTL_SECONDS = 60 * 60 * 4;
const PIN_VERIFY_DELAY_MS = 500;

const getSessionCookieName = (slug: string) => `${SESSION_COOKIE_PREFIX}${slug}`;

const getJwtSecret = () => new TextEncoder().encode(getServerEnv().AUTH_SECRET);

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** Returns the validated slug when it belongs to a configured gallery. */
function resolveGallerySlug(slug: string): string | null {
  const parsed = slugSchema.safeParse(slug);
  return parsed.success && Object.hasOwn(getServerEnv().GALLERY_PINS, parsed.data)
    ? parsed.data
    : null;
}

export function galleryExists(slug: string): boolean {
  return resolveGallerySlug(slug) !== null;
}

export async function isGalleryAuthenticated(slug: string): Promise<boolean> {
  const validSlug = resolveGallerySlug(slug);
  if (!validSlug) {
    return false;
  }

  const token = (await cookies()).get(getSessionCookieName(validSlug))?.value;
  if (!token) {
    return false;
  }

  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
      subject: validSlug,
    });
    return payload.sub === validSlug;
  } catch {
    return false;
  }
}

export async function verifyGalleryPinAndSetSession(
  slug: string,
  rawPin: string,
): Promise<boolean> {
  await sleep(PIN_VERIFY_DELAY_MS);

  const validSlug = resolveGallerySlug(slug);
  const parsedPin = pinSchema.safeParse(rawPin);
  const expectedPin = validSlug ? getServerEnv().GALLERY_PINS[validSlug] : undefined;

  if (
    !validSlug ||
    !expectedPin ||
    !parsedPin.success ||
    !timingSafeEqual(sha256(parsedPin.data), sha256(expectedPin))
  ) {
    return false;
  }

  const token = await new SignJWT()
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(validSlug)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(getJwtSecret());

  (await cookies()).set(getSessionCookieName(validSlug), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });

  return true;
}

export async function clearGallerySession(slug: string): Promise<void> {
  const parsed = slugSchema.safeParse(slug);
  if (parsed.success) {
    (await cookies()).delete(getSessionCookieName(parsed.data));
  }
}
