import { randomUUID } from "node:crypto";
import { test } from "node:test";
import assert from "node:assert/strict";
import { assembleKeepsake } from "../src/lib/keepers/letter-data.ts";
import { normalizePin } from "../src/lib/keepers/pin.ts";

const record = (data = {}) => ({
  id: randomUUID(),
  data: { name: "A guest", message: "A little wish", attending: true, ...data },
});
const row = (id, message, date = "2026-12-07", time = "22:18:12", name = "Historical guest") =>
  [id, date, time, name, message];

test("Keeps genuine letters from either attendance choice and preserves plain text", () => {
  const message = "أطيب الأمنيات 💕\n\n<script>text only</script>   ";
  const records = [
    record({ attending: false, name: "نُور", message, phone: "private", attemptId: "private" }),
    record({ message: " \n " }),
    record({ message: null }),
    record({ name: "" }),
    record({ name: "[TEST] Marked fixture", isTest: true }),
    record({ isTest: true }),
    record({ fixture: true }),
    record({ deletedAt: new Date() }),
    record({ attending: undefined }),
  ];
  const [result, ...unused] = assembleKeepsake(records, []);
  assert.equal(unused.length, 0);
  assert.equal(result.from, "نُور");
  assert.equal(result.message, message);
  assert.equal(result.sentAt, null);
  assert.notEqual(result.id, records[0].id);
  assert.deepEqual(Object.keys(result).sort(), ["from", "id", "message", "sentAt"]);
});

test("Uses only unmatched older Sheet rows and deduplicates across sources by record ID", () => {
  const present = randomUUID();
  const removed = randomUUID();
  const older = randomUUID();
  const distinct = randomUUID();
  const testId = randomUUID();
  const canonical = record({ submissionId: present, message: "authoritative" });
  const deleted = record({ submissionId: removed, deleted: true });
  const messages = assembleKeepsake([canonical, deleted, record({ submissionId: testId, isTest: true })], [
    row(present, "mirror"), row(older, "same wish"), row(older, "same wish"), row(distinct, "same wish"),
    row(removed, "deleted"), row(randomUUID(), "modern orphan", "2026-12-08"),
    row(testId, "test mirror", undefined, undefined, "[اختبار] نموذج"),
  ]);
  assert.deepEqual(messages.map(({ message }) => message).sort(), ["authoritative", "same wish", "same wish"]);
  assert.equal(new Set(messages.map(({ id }) => id)).size, 3);
});

test("Authorized preview only uses explicit test records", () => {
  const preview = assembleKeepsake([
    record(), record({ isTest: true, message: "synthetic" }), record({ isTest: true, message: " " }),
  ], [], true);
  assert.deepEqual(preview.map(letter => letter.message), ["synthetic"]);
});

test("Names and wording do not classify a genuine reply as a test", () => {
  const candidate = record({ name: "Test: a family nickname", message: "A small test of time" });
  assert.equal(assembleKeepsake([candidate], [])[0].from, candidate.data.name);
});

test("Normalizes both Arabic digit sets without losing leading zeros", () => {
  assert.equal(normalizePin("٠١٢۳۴۵"), "012345");
  assert.equal(normalizePin("٩٨7۶۵4"), "987654");
});
