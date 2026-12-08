import { createHash, randomBytes } from "node:crypto";
import { Timestamp, type DocumentSnapshot } from "firebase-admin/firestore";
import type { NextRequest } from "next/server";
import type { RsvpReceipt, RsvpReply } from "@/lib/rsvp";
import { privateJson, setPrivateCookie } from "./http";
import { keepsakeDatabase } from "./session";
import { readSignedCookie, signCookie } from "./signed-cookie";

const cookie = "omar-reem-rsvp-test";
const tokenPattern = /^[\w-]{43}$/;
const sessionDuration = 90 * 60 * 1000;
const submissionLimit = 120;

export class TestingUnavailableError extends Error {}
export class TestingLimitError extends Error {}

const idFor = (token: string) => createHash("sha256").update(token).digest("hex");
const controlPath = "invitationControls/rsvpTesting";
const grantPath = "rsvpTestGrants";
const sessionPath = "rsvpTestRuns";

function activeControl(control: DocumentSnapshot, now: number) {
  const expiresAt = control.get("expiresAt")?.toMillis();
  const version = control.get("version");
  return control.get("enabled") === true && typeof version === "string" && expiresAt > now ? { version, expiresAt } : null;
}

function activeRun(run: DocumentSnapshot, control: DocumentSnapshot, now: number) {
  const flag = activeControl(control, now);
  const expiresAt = run.get("expiresAt")?.toMillis();
  return flag && expiresAt > now && run.get("version") === flag.version ? Math.min(expiresAt, flag.expiresAt) : null;
}

function getToken(request: NextRequest) {
  return readSignedCookie(request, cookie);
}

export async function testerSession(request: NextRequest) {
  const token = getToken(request);
  if (!token) return null;
  const db = keepsakeDatabase();
  const id = idFor(token);
  const [run, control] = await db.getAll(db.doc(`${sessionPath}/${id}`), db.doc(controlPath));
  const expiresAt = activeRun(run, control, Date.now());
  // The binding keeps a test form open in one tab from falling back to a genuine write.
  const binding = createHash("sha256").update(`rsvp-test-form:${token}`).digest("base64url");
  return expiresAt ? { id, expiresAt, binding } : null;
}

export async function activateTester(request: NextRequest, grantToken: unknown) {
  if (typeof grantToken !== "string" || !tokenPattern.test(grantToken)) throw new TestingUnavailableError();
  const db = keepsakeDatabase();
  const token = randomBytes(32).toString("base64url");
  const grant = db.doc(`${grantPath}/${idFor(grantToken)}`);
  const control = db.doc(controlPath);
  const run = db.doc(`${sessionPath}/${idFor(token)}`);
  const priorToken = getToken(request);
  const expiresAt = await db.runTransaction(async transaction => {
    const now = Date.now();
    const [grantDoc, controlDoc] = await transaction.getAll(grant, control);
    const flag = activeControl(controlDoc, now);
    if (!flag || grantDoc.get("version") !== flag.version || !(grantDoc.get("expiresAt")?.toMillis() > now)) {
      throw new TestingUnavailableError();
    }
    const end = Math.min(flag.expiresAt, now + sessionDuration);
    if (priorToken) transaction.set(db.doc(`${sessionPath}/${idFor(priorToken)}`), { expiresAt: Timestamp.fromMillis(0) }, { merge: true });
    transaction.delete(grant);
    transaction.create(run, { version: flag.version, expiresAt: Timestamp.fromMillis(end), createdAt: Timestamp.fromMillis(now), records: 0 });
    return end;
  });
  return setPrivateCookie(request, privateJson({ expiresAt }), cookie, signCookie(cookie, token), expiresAt);
}

export async function endTester(request: NextRequest) {
  const token = getToken(request);
  if (token) {
    await keepsakeDatabase().doc(`${sessionPath}/${idFor(token)}`).set({
      expiresAt: Timestamp.fromMillis(0),
    }, { merge: true });
  }
  return setPrivateCookie(request, privateJson({ active: false }), cookie, "", 0);
}

export async function saveTestRsvp(request: NextRequest, reply: RsvpReply) {
  const tester = await testerSession(request);
  if (!tester || request.headers.get("x-rsvp-test-session") !== tester.binding) throw new TestingUnavailableError();
  const db = keepsakeDatabase();
  const control = db.doc(controlPath);
  const run = db.doc(`${sessionPath}/${tester.id}`);
  const record = run.collection("responses").doc(reply.requestId);
  return db.runTransaction(async transaction => {
    const now = Date.now();
    const [runDoc, controlDoc, prior] = await transaction.getAll(run, control, record);
    if (!activeRun(runDoc, controlDoc, now)) throw new TestingUnavailableError();
    if (prior.exists) {
      const data = prior.data()!;
      return { name: data.name, attending: data.attending, hasMessage: Boolean(data.message) } satisfies RsvpReceipt;
    }
    const count = Number(runDoc.get("records"));
    if (count >= submissionLimit) throw new TestingLimitError();
    const { name, attending, message, language } = reply;
    transaction.create(record, {
      name, attending, message, language,
      isTest: true, submissionSource: "authorized-test", submittedAt: Timestamp.fromMillis(now),
    });
    transaction.update(run, { records: count + 1 });
    return { name, attending, hasMessage: Boolean(message) } satisfies RsvpReceipt;
  });
}
