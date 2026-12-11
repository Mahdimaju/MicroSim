import crypto from "node:crypto";
import { cookies } from "next/headers";

const SESSION_COOKIE = "lc_session";
const GUEST_COOKIE = "lc_guest";

// shortcut: fallback dev secret when AUTH_SECRET env is unset; set AUTH_SECRET in production
function getAuthSecret(): string {
  return process.env.AUTH_SECRET || "latihcepat-local-dev-secret-2026";
}

function getWebhookSecret(): string {
  return process.env.PAYMENT_WEBHOOK_SECRET || "latihcepat-webhook-dev-secret-2026";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const candidate = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (candidate.length !== original.length) return false;
  return crypto.timingSafeEqual(candidate, original);
}

function signToken(payload: string): string {
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token) return null;
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return null;
  const payload = token.slice(0, lastDot);
  const providedSig = token.slice(lastDot + 1);
  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return null;
  return crypto.timingSafeEqual(a, b) ? payload : null;
}

export async function getSessionUserId(): Promise<string | null> {
  const store = await cookies();
  return verifyToken(store.get(SESSION_COOKIE)?.value);
}

export async function setSessionCookie(userId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, signToken(userId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getOrCreateGuestId(): Promise<{ guestId: string; isNew: boolean }> {
  const store = await cookies();
  const existing = verifyToken(store.get(GUEST_COOKIE)?.value);
  if (existing) {
    return { guestId: existing, isNew: false };
  }
  const guestId = `guest-${crypto.randomUUID()}`;
  store.set(GUEST_COOKIE, signToken(guestId), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
  return { guestId, isNew: true };
}

export async function getGuestIdReadOnly(): Promise<string | null> {
  const store = await cookies();
  return verifyToken(store.get(GUEST_COOKIE)?.value);
}

export function signWebhookPayload(rawBody: string): string {
  return crypto
    .createHmac("sha256", getWebhookSecret())
    .update(rawBody)
    .digest("hex");
}

export function verifyWebhookSignature(rawBody: string, signature: string | null): boolean {
  if (!signature) return false;
  const expected = signWebhookPayload(rawBody);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
