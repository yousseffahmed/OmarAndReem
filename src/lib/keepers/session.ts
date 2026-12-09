import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import type { NextRequest } from "next/server";
import { invitationFirebase } from "@/lib/firebase/admin";
import { privateJson, setPrivateCookie } from "./http";
import { enrolledOwner } from "./owner-access";
import { normalizePin } from "./pin";
import { readSignedCookie, sessionKey, signCookie } from "./signed-cookie";

const cookie = "omar-reem-keepsake";
const sessionDuration = 45 * 60 * 1000;
const attemptWindow = 15 * 60 * 1000;
const networkLimit = 5;
const globalLimit = 80;

export function keepsakeDatabase() {
  return getFirestore(invitationFirebase());
}

function pinPepper() {
  const value = process.env.SECRET_KEEPER_PIN_PEPPER;
  if (!value || !/^[\w-]{43}$/.test(value)) throw new Error("Missing keepsake configuration.");
  return Buffer.from(value, "base64url");
}

function keyedId(label: string, value: string) {
  return createHmac("sha256", sessionKey()).update(`${label}:${value}`).digest("hex");
}

function verifiesPin(pin: string) {
  const expected = process.env.SECRET_KEEPER_PIN_HASH;
  if (!expected || !/^[a-f0-9]{64}$/.test(expected)) throw new Error("Missing keepsake PIN verifier.");
  const digest = createHmac("sha256", pinPepper()).update(`keepsake-pin:v1:${pin}`).digest();
  return timingSafeEqual(Buffer.from(expected, "hex"), digest);
}

function viewerRef(token: string) {
  return keepsakeDatabase().collection("keepsakeSessions").doc(keyedId("viewer", token));
}

function viewerToken(request: NextRequest) {
  return readSignedCookie(request, cookie);
}

export async function viewerSession(request: NextRequest) {
  const token = viewerToken(request);
  if (!token) return null;
  const [doc, owner] = await Promise.all([viewerRef(token).get(), enrolledOwner(request)]);
  const expiresAt = doc.get("expiresAt")?.toMillis();
  return owner && doc.get("owner") === owner.id && typeof expiresAt === "number" && expiresAt > Date.now()
    ? { expiresAt }
    : null;
}

export async function unlockKeepsake(request: NextRequest, rawPin: unknown) {
  if (typeof rawPin !== "string" || !/^\d{6}$/.test(normalizePin(rawPin))) {
    return privateJson({ code: "invalid" }, 400);
  }

  const owner = await enrolledOwner(request);
  if (!owner) return privateJson({ code: "accessRequired" }, 403);
  const db = keepsakeDatabase();
  const ip = process.env.VERCEL === "1" ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() : null;
  const limits = db.collection("keepsakePinLimits");
  const keys = [limits.doc(keyedId("network", ip || "local")), limits.doc("global")];
  const correct = verifiesPin(normalizePin(rawPin));
  const token = randomBytes(32).toString("base64url");
  const session = viewerRef(token);
  const existing = viewerToken(request);
  const previous = existing ? viewerRef(existing) : null;

  const result = await db.runTransaction(async transaction => {
    const now = Date.now();
    const counters = await transaction.getAll(...keys);
    const counts = counters.map(counter => counter.get("until")?.toMillis() > now ? Number(counter.get("count")) : 0);
    const limitsByKey = [networkLimit, globalLimit];
    const blockedUntil = Math.max(0, ...counters.map((counter, index) =>
      counts[index] >= limitsByKey[index] ? counter.get("until").toMillis() : 0,
    ));
    if (blockedUntil > now) return { code: "cooldown" as const, retry: Math.ceil((blockedUntil - now) / 1000) };

    if (!correct) {
      for (const [index, key] of keys.entries()) {
        const until = counts[index] ? counters[index].get("until") : Timestamp.fromMillis(now + attemptWindow);
        transaction.set(key, { count: counts[index] + 1, until });
      }
      return { code: "incorrect" as const };
    }

    const expiresAt = Math.min(now + sessionDuration, owner.expiresAt);
    if (previous) transaction.delete(previous);
    transaction.create(session, { owner: owner.id, expiresAt: Timestamp.fromMillis(expiresAt) });
    return { code: "unlocked" as const, expiresAt };
  });

  if (result.code === "cooldown") {
    return privateJson({ code: result.code, retryAfter: result.retry }, 429, { "Retry-After": String(result.retry) });
  }
  if (result.code === "incorrect") return privateJson({ code: result.code }, 401);
  return setPrivateCookie(request, privateJson({ expiresAt: result.expiresAt }), cookie, signCookie(cookie, token), result.expiresAt);
}

export async function lockKeepsake(request: NextRequest) {
  const token = viewerToken(request);
  if (token) await viewerRef(token).delete();
  return setPrivateCookie(request, privateJson({ locked: true }), cookie, "", 0);
}
