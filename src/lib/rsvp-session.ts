import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { NextRequest, NextResponse } from "next/server";

const cookie = "invitation-rsvp";
const identityPattern = /^[bi]_[a-f0-9]{64}$/;
export const invitationTokenPattern = /^[A-Za-z0-9_-]{43}$/;

export function invitationIdentity(token: string) {
  return `i_${createHash("sha256").update(token).digest("hex")}`;
}

export function browserIdentity() {
  return `b_${randomBytes(32).toString("hex")}`;
}

function sign(id: string) {
  const key = process.env.RSVP_RATE_LIMIT_KEY;
  if (!key) throw new Error("RSVP session signing is unavailable.");
  return createHmac("sha256", key).update(`rsvp-session:${id}`).digest("hex");
}

export function readRsvpSession(request: NextRequest) {
  const [id, signature, extra] = (request.cookies.get(cookie)?.value ?? "").split(".");
  if (extra !== undefined || !identityPattern.test(id) || !/^[a-f0-9]{64}$/.test(signature)) return null;
  return timingSafeEqual(Buffer.from(signature, "hex"), Buffer.from(sign(id), "hex")) ? id : null;
}

export function rsvpSessionBinding(identity: string) {
  return createHash("sha256").update(`rsvp-binding:${identity}`).digest("hex").slice(0, 32);
}

export function setRsvpSession(response: NextResponse, identity: string, secure: boolean) {
  response.cookies.set(cookie, `${identity}.${sign(identity)}`, {
    httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 120,
  });
}
