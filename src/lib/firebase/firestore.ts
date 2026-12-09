import { randomUUID } from "node:crypto";
import { FieldValue, getFirestore, Timestamp, type DocumentReference, type DocumentSnapshot } from "firebase-admin/firestore";
import { invitationFirebase } from "./admin";
import { appendRsvpRow, checkRsvpSheetConfiguration } from "@/lib/google/rsvp-sheet";
import type { RsvpReceipt, RsvpReply, RsvpStatus } from "@/lib/rsvp";

export class InvalidInvitationError extends Error {}
export class RsvpRateLimitError extends Error {}

const submissionWindowMs = 10 * 60 * 1000;
const submissionLimit = 24;
const retryDelayMs = 60 * 60 * 1000;

function database() {
  return getFirestore(invitationFirebase());
}

function invitationRef(identity: string) {
  return database().collection("rsvpInvitations").doc(identity);
}

export async function validateRsvpIdentity(identity: string) {
  if (identity.startsWith("i_") && (await invitationRef(identity).get()).get("active") !== true) {
    throw new InvalidInvitationError();
  }
}

function savedSubmissionId(snapshot: DocumentSnapshot) {
  return (snapshot.get("submissionId") as string | undefined) ?? snapshot.id;
}

function storedRsvp(snapshot: DocumentSnapshot) {
  if (!snapshot.exists) return null;
  const requestId = savedSubmissionId(snapshot);
  const attemptId = snapshot.get("attemptId") as string | undefined;
  const reply: RsvpReply = {
    requestId,
    name: snapshot.get("name"),
    attending: snapshot.get("attending"),
    message: snapshot.get("message"),
    language: snapshot.get("language") ?? "en",
  };
  return {
    record: snapshot.ref, reply, attemptId, submittedAt: (snapshot.get("submittedAt") as Timestamp).toDate(),
    synced: snapshot.get("sheetStatus") === "synced",
  };
}

type StoredRsvp = NonNullable<ReturnType<typeof storedRsvp>>;

export async function readRsvp(identity: string) {
  await validateRsvpIdentity(identity);
  return storedRsvp(await database().collection("rsvps").doc(identity).get());
}

export function rsvpStatus(saved: StoredRsvp | null): RsvpStatus {
  if (!saved) return { state: "available" };
  if (!saved.synced) return { state: "pending" };
  const { name, attending, message } = saved.reply;
  const receipt: RsvpReceipt = { name, attending, hasMessage: Boolean(message) };
  return { state: "recorded", receipt };
}

export async function saveRsvp(reply: RsvpReply, identity: string, networkKey: string) {
  const db = database();
  const record = db.collection("rsvps").doc(identity);
  const limiter = db.collection("rsvpRateLimits").doc(networkKey);
  const now = Timestamp.now();
  const window = Math.floor(now.toMillis() / submissionWindowMs);
  const submissionId = randomUUID();

  return db.runTransaction(async transaction => {
    const invite = identity.startsWith("i_") ? await transaction.get(invitationRef(identity)) : null;
    if (invite && invite.get("active") !== true) throw new InvalidInvitationError();
    const prior = storedRsvp(await transaction.get(record));
    if (prior) return { saved: prior, alreadySubmitted: prior.attemptId !== reply.requestId };

    const usage = (await transaction.get(limiter)).data();
    const count = usage?.window === window ? Number(usage.count) : 0;
    if (count >= submissionLimit) throw new RsvpRateLimitError();
    transaction.set(limiter, { window, count: count + 1 });
    const { name, attending, message, language } = reply;
    transaction.create(record, {
      name, attending, message, language, submissionId, attemptId: reply.requestId,
      submittedAt: now, sheetStatus: "pending", nextSheetAttemptAt: now,
      ...(invite?.get("fixture") === true && { isTest: true, submissionSource: "verification-fixture" }),
    });
    return {
      saved: {
        record, reply: { ...reply, requestId: submissionId }, attemptId: reply.requestId,
        submittedAt: now.toDate(), synced: false,
      },
      alreadySubmitted: false,
    };
  });
}

async function markRsvpSheetStatus(record: DocumentReference, requestId: string, synced: boolean) {
  await record.firestore.runTransaction(async transaction => {
    const snapshot = await transaction.get(record);
    if (!snapshot.exists || savedSubmissionId(snapshot) !== requestId || snapshot.get("sheetStatus") === "synced") return;
    transaction.update(record, synced
      ? { sheetStatus: "synced", sheetSyncedAt: FieldValue.serverTimestamp(), nextSheetAttemptAt: FieldValue.delete() }
      : {
        sheetStatus: "failed",
        nextSheetAttemptAt: Timestamp.fromMillis(Date.now() + retryDelayMs),
        lastSheetAttemptAt: FieldValue.serverTimestamp(),
      });
  });
}

export async function synchronizeRsvp(saved: StoredRsvp) {
  if (saved.synced) return saved;
  try {
    checkRsvpSheetConfiguration();
    await appendRsvpRow(saved.reply, saved.submittedAt);
    await markRsvpSheetStatus(saved.record, saved.reply.requestId, true);
    return { ...saved, synced: true };
  } catch (error) {
    console.error("Invitation RSVP synchronization failed.", error instanceof Error ? error.name : undefined);
    await markRsvpSheetStatus(saved.record, saved.reply.requestId, false).catch(() => undefined);
    return saved;
  }
}

export async function reconcileRsvps() {
  const replies = database().collection("rsvps");
  const [scheduled, legacy] = await Promise.all([
    replies.where("nextSheetAttemptAt", "<=", Timestamp.now()).orderBy("nextSheetAttemptAt").limit(8).get(),
    replies.where("sheetStatus", "in", ["pending", "failed"]).limit(12).get(),
  ]);
  const legacyRecords = legacy.docs.filter(doc => doc.get("nextSheetAttemptAt") === undefined).slice(0, 4);
  const waiting = [...scheduled.docs, ...legacyRecords];
  const status = await Promise.allSettled(waiting.map(async doc => {
    const saved = storedRsvp(doc);
    return saved ? synchronizeRsvp(saved) : null;
  }));
  const failed = status.filter(result => result.status === "rejected").length;
  if (failed) console.error("Invitation RSVP reconciliation could not read stored responses.", { count: failed });
  return { checked: status.length, synced: status.filter(result => result.status === "fulfilled" && result.value?.synced).length };
}
