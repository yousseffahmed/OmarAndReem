import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { wedding, weddingNames } from "../src/config/wedding.ts";
import { en } from "../src/i18n/en.ts";
import { ar } from "../src/i18n/ar.ts";
import { parseRsvp, rsvpLimits } from "../src/lib/rsvp.ts";

test("Confirmed wedding information and name order", () => {
  assert.equal(wedding.weddingTimezone, "Africa/Cairo");
  assert.equal(wedding.weddingDate, "2027-01-22T15:00:00+02:00");
  assert.equal(new Date(wedding.weddingDate).toISOString(), "2027-01-22T13:00:00.000Z");
  assert.equal(wedding.weddingEndDate, null);
  assert.equal(weddingNames("en"), "Omar & Reem");
  assert.equal(weddingNames("ar"), "عمر وريم");
  assert.deepEqual(wedding.venueShortName, { en: "Maqam Cairo", ar: "مقام القاهرة" });
});

test("Approved bilingual RSVP choices and accessible copy", () => {
  assert.deepEqual(Object.keys(ar).sort(), Object.keys(en).sort());
  assert.deepEqual(Object.keys(ar.errors).sort(), Object.keys(en.errors).sort());
  assert.deepEqual([en.accept, en.decline, en.send], ["With Pleasure", "With Regret", "Send with Love"]);
  assert.deepEqual([ar.accept, ar.decline, ar.send], ["بكل سرور", "مع الاعتذار", "إرسال الرد"]);
  assert.match(en.welcomeMessage, /^With warm hearts /);
  assert.equal(ar.announcement, "يتشرفان بدعوتكم لحضور حفل زفافهما");
});

test("RSVP parser accepts both attendance choices and preserves guest wording", () => {
  const requestId = randomUUID().toUpperCase();
  const note = " أهلاً وسهلاً\n=literal wish 💐 ";
  assert.deepEqual(parseRsvp({ requestId, name: "  نور  ", attending: false, message: note }, "ar"), {
    requestId: requestId.toLowerCase(), name: "نور", attending: false, message: note, language: "ar",
  });
  assert.equal(parseRsvp({ requestId, name: "Sample Guest", attending: true, message: "\n " }, "en").message, "");
});

test("Invalid or oversized RSVP data is rejected before it reaches persistence", () => {
  const reply = { requestId: randomUUID(), name: "Sample Guest", attending: true, message: "", language: "en" };
  for (const invalid of [
    { requestId: "invalid" }, { name: "   " }, { attending: "true" }, { language: "fr" },
    { message: "x".repeat(rsvpLimits.message + 1) }, { name: "x".repeat(rsvpLimits.name + 1) },
  ]) assert.equal(parseRsvp({ ...reply, ...invalid }, "en"), null);
  assert.equal(parseRsvp(null, "en"), null);
});
