import crypto from "node:crypto";
import { cookies } from "next/headers";
import {
  hashPassword,
  signToken,
  signWebhookPayload,
  verifyPassword,
  verifyToken,
  verifyWebhookSignature,
} from "./crypto";

export {
  hashPassword,
  signWebhookPayload,
  verifyPassword,
  verifyWebhookSignature,
};

const SESSION_COOKIE = "lc_session";
const GUEST_COOKIE = "lc_guest";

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

export async function getOrCreateGuestId(): Promise<{
  guestId: string;
  isNew: boolean;
}> {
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
