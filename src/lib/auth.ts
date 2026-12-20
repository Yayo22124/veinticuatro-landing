import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env";
import { resolveGallery, verifyApiGalleryPin } from "@/lib/gallery-source";
import { pinSchema, slugSchema } from "@/lib/validation";

const SESSION_COOKIE_PREFIX = "v24_session_";
const SESSION_TTL_SECONDS = 60 * 60 * 4;
const PIN_VERIFY_DELAY_MS = 500;

const getSessionCookieName = (slug: string) => `${SESSION_COOKIE_PREFIX}${slug}`;

const getJwtSecret = () => new TextEncoder().encode(getServerEnv().AUTH_SECRET);

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** Returns the validated slug when it belongs to a configured gallery. */
async function resolveGallerySlug(slug: string): Promise<string | null> {
  return (await resolveGallery(slug))?.slug ?? null;
}

export async function isGalleryAuthenticated(slug: string): Promise<boolean> {
  const validSlug = await resolveGallerySlug(slug);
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

  const source = await resolveGallery(slug);
  const validSlug = source?.slug ?? null;
  const parsedPin = pinSchema.safeParse(rawPin);

  if (!source || !validSlug || !parsedPin.success) {
    return false;
  }

  if (source.origin === "env") {
    // Galleries in GALLERY_PINS (e.g. xv-aime): unchanged behaviour.
    const expectedPin = getServerEnv().GALLERY_PINS[validSlug];
    if (!expectedPin || !timingSafeEqual(sha256(parsedPin.data), sha256(expectedPin))) {
      return false;
    }
  } else if (!(await verifyApiGalleryPin(validSlug, parsedPin.data))) {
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
