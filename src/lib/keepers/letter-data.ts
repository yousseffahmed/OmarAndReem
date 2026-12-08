import { createHash } from "node:crypto";

export type Letter = {
  id: string;
  from: string;
  message: string;
  sentAt: string | null;
};

// The first production deployment with identity-based Firestore records became
// ready at this instant. Later Sheet rows can only be synchronization copies.
const firestoreCutover = Date.parse("2026-12-07T20:19:38Z");
const explicitTestName = /^\s*(?:\[(?:test|testing|dev|اختبار)\]|(?:test|اختبار)\s*:)/iu;

function letter(id: string, from: unknown, message: unknown, time: number, includeTest: boolean): Letter | null {
  if (typeof from !== "string" || !from.trim() || typeof message !== "string" || !message.trim()) return null;
  if (!includeTest && explicitTestName.test(from)) return null;

  return {
    id: createHash("sha256").update(`keepsake-letter:${id}`).digest("base64url").slice(0, 24),
    from, message, sentAt: Number.isFinite(time) ? new Date(time).toISOString() : null,
  };
}

function sortLetters(letters: Letter[]) {
  return letters.sort((a, b) => (b.sentAt ?? "").localeCompare(a.sentAt ?? "") || a.id.localeCompare(b.id));
}

export function assembleKeepsake(
  records: { id: string; data: Record<string, unknown> }[],
  legacyRows: readonly (readonly unknown[])[],
  preview = false,
) {
  const known = new Set(records.flatMap(({ id, data }) =>
    typeof data.submissionId === "string" ? [id.toLowerCase(), data.submissionId.toLowerCase()] : [id.toLowerCase()],
  ));
  const selected = new Map<string, Letter>();
  for (const { id, data } of records) {
    if (data.deleted === true || data.deletedAt || typeof data.attending !== "boolean") continue;
    const test = data.isTest === true || data.fixture === true || data.test === true ||
      typeof data.submissionSource === "string" && ["authorized-test", "test", "development"].includes(data.submissionSource);
    if (test !== preview) continue;
    const submissionId = typeof data.submissionId === "string" && data.submissionId ? data.submissionId : id;
    const submittedAt = data.submittedAt as { toMillis?: () => number } | undefined;
    const note = letter(submissionId.toLowerCase(), data.name, data.message, submittedAt?.toMillis?.() ?? NaN, preview);
    if (note) selected.set(note.id, note);
  }

  for (const [id, date, time, name, message] of legacyRows) {
    if (typeof id !== "string" || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id) || known.has(id.toLowerCase())) continue;
    if (typeof date !== "string" || typeof time !== "string") continue;
    // The legacy writer stores local Cairo calendar dates and wall times. Its
    // production run was in December, when Egypt was on UTC+02:00.
    const submitted = Date.parse(`${date}T${time}+02:00`);
    if (!Number.isFinite(submitted) || submitted >= firestoreCutover) continue;
    const note = letter(id.toLowerCase(), name, message, submitted, false);
    if (note) selected.set(note.id, note);
  }
  return sortLetters([...selected.values()]);
}
