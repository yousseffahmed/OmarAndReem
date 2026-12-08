import type { Query } from "firebase-admin/firestore";
import { readLegacyRsvpRows } from "@/lib/google/rsvp-sheet";
import { keepsakeDatabase } from "./session";
import { assembleKeepsake } from "./letter-data";

const fields = ["name", "message", "attending", "submittedAt", "submissionId", "isTest", "fixture", "test", "submissionSource", "deleted", "deletedAt"];

async function projectLetters(query: Query) {
  const snapshot = await query.select(...fields).get();
  return snapshot.docs.map(doc => ({ id: doc.id, data: doc.data() }));
}

export async function genuineLetters() {
  const [records, legacy] = await Promise.all([
    projectLetters(keepsakeDatabase().collection("rsvps")),
    process.env.FIRESTORE_EMULATOR_HOST ? [] : readLegacyRsvpRows(),
  ]);
  return assembleKeepsake(records, legacy);
}

export async function previewLetters(sessionId: string) {
  const records = await projectLetters(keepsakeDatabase().doc(`rsvpTestRuns/${sessionId}`).collection("responses"));
  return assembleKeepsake(records, [], true);
}
