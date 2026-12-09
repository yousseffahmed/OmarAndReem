import assert from "node:assert/strict";
import { test } from "node:test";

const host = process.env.INVITATION_URL;
if (!host) throw new Error("Set INVITATION_URL to an invitation running against the intended environment.");
const url = path => new URL(path, host);

test("Both calendar files keep the confirmed start and preserve the venue", async () => {
  for (const [lang, venue] of [["en", "Maqam Cairo"], ["ar", "مقام القاهرة، عرابي، العبور، مصر"]]) {
    const response = await fetch(url(`/calendar?lang=${lang}`));
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /^text\/calendar/);
    const raw = await response.text();
    assert.ok(raw.split("\r\n").every(line => Buffer.byteLength(line) <= 75));
    const unfolded = raw.replace(/\r\n /g, "");
    assert.ok(unfolded.includes(venue));
    assert.match(unfolded, /DTSTART:20270122T130000Z\r\n/);
    assert.match(unfolded, /X-WR-TIMEZONE:Africa\/Cairo/);
    assert.doesNotMatch(unfolded, /\r\nDTEND:/);
  }
});

test("A fresh guest cannot access a keepsake or the disabled testing routes", async () => {
  for (const [path, status] of [
    ["/api/secret/unlock", 403], ["/api/secret/messages", 401], ["/api/rsvp/reconcile", 401],
    ["/api/rsvp/testing", 401], ["/api/rsvp/testing/letters", 401],
  ]) {
    const response = await fetch(url(path));
    assert.equal(response.status, status);
    if (path.startsWith("/api/secret/")) assert.match(response.headers.get("cache-control"), /no-store/);
  }
  for (const path of ["/rsvp-testing", "/rsvp-testing/letters"]) {
    const response = await fetch(url(path), { redirect: "manual" });
    assert.ok(response.ok || response.status === 404);
    assert.match(response.headers.get("x-robots-tag"), /noindex/);
    assert.match(response.headers.get("cache-control"), /no-store/);
    await response.body?.cancel();
  }
  const denied = await fetch(url("/api/secret/access"), {
    method: "POST", headers: { "Sec-Fetch-Site": "cross-site", "Content-Type": "application/json" },
    body: JSON.stringify({ credential: "invalid" }),
  });
  assert.equal(denied.status, 403);
  assert.equal(denied.headers.get("set-cookie"), null);
});

test("The soundtrack endpoint serves MP3 metadata and exact byte ranges", async () => {
  const head = await fetch(url("/api/music"), { method: "HEAD" });
  assert.equal(head.status, 200);
  assert.match(head.headers.get("content-type"), /^audio\/mpeg/);
  const response = await fetch(url("/api/music"), { headers: { Range: "bytes=0-255" } });
  assert.equal(response.status, 206);
  assert.match(response.headers.get("content-range"), /^bytes 0-255\/\d+$/);
  assert.equal((await response.arrayBuffer()).byteLength, 256);
});
