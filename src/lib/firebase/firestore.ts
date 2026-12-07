import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";
import { invitationFirebase } from "./admin";
import type { RsvpReply } from "@/lib/rsvp";

export class RsvpConflictError extends Error {}
export class RsvpRateLimitError extends Error {}

const submissionWindowMs = 10 * 60 * 1000;
const submissionLimit = 24;

export async function saveRsvp(reply: RsvpReply, networkKey: string) {
  const db = getFirestore(invitationFirebase());
  const record = db.collection("rsvps").doc(reply.requestId);
  const limiter = db.collection("rsvpRateLimits").doc(networkKey);
  const now = Timestamp.now();
  const window = Math.floor(now.toMillis() / submissionWindowMs);

  return db.runTransaction(async transaction => {
    const prior = (await transaction.get(record)).data();
    if (prior) {
      if (prior.name !== reply.name || prior.attending !== reply.attending ||
          prior.message !== reply.message || (prior.language && prior.language !== reply.language)) {
        throw new RsvpConflictError();
      }
      return { record, submittedAt: (prior.submittedAt as Timestamp).toDate(), synced: prior.sheetStatus === "synced" };
    }

    const usage = (await transaction.get(limiter)).data();
    const count = usage?.window === window ? Number(usage.count) : 0;
    if (count >= submissionLimit) throw new RsvpRateLimitError();
    transaction.set(limiter, { window, count: count + 1 });
    const { name, attending, message, language } = reply;
    transaction.create(record, { name, attending, message, language, submittedAt: now, sheetStatus: "pending" });
    return { record, submittedAt: now.toDate(), synced: false };
  });
}

export async function markRsvpFailed(record: Awaited<ReturnType<typeof saveRsvp>>["record"]) {
  await record.firestore.runTransaction(async transaction => {
    const snapshot = await transaction.get(record);
    if (snapshot.exists && snapshot.get("sheetStatus") !== "synced") {
      transaction.update(record, { sheetStatus: "failed", lastSheetAttemptAt: FieldValue.serverTimestamp() });
    }
  });
}
