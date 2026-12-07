import { createHmac } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { NextResponse } from "next/server";
import { wedding } from "@/config/wedding";
import { getRequestLanguage } from "@/i18n/server-language";
import { RsvpConflictError, RsvpRateLimitError, markRsvpFailed, saveRsvp } from "@/lib/firebase/firestore";
import { appendRsvpRow, checkRsvpSheetConfiguration } from "@/lib/google/rsvp-sheet";
import { parseRsvp } from "@/lib/rsvp";

export const runtime = "nodejs";
export const maxDuration = 30;

function fail(code: string, status: number, headers?: HeadersInit) {
  return NextResponse.json({ code }, { status, headers });
}

async function readReply(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0;
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) return JSON.parse(text + decoder.decode());
    bytes += value.byteLength;
    if (bytes > 8192) {
      await reader.cancel();
      throw new RangeError();
    }
    text += decoder.decode(value, { stream: true });
  }
}

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return fail("crossSite", 403);
  if (Number(request.headers.get("content-length")) > 8192) return fail("tooLong", 413);

  let raw: unknown;
  try { raw = await readReply(request); }
  catch (error) { return error instanceof RangeError ? fail("tooLong", 413) : fail("invalid", 400); }
  const reply = parseRsvp(raw, await getRequestLanguage());
  if (!reply) return fail("invalid", 400);

  if (!wedding.enabledSections.rsvp) return fail("closed", 403);
  if (wedding.rsvpDeadline && Date.now() > new Date(wedding.rsvpDeadline).getTime()) return fail("deadline", 403);
  if (process.env.RSVP_LIVE !== "1") return NextResponse.json({ preview: true });

  let saved: Awaited<ReturnType<typeof saveRsvp>>;
  try {
    checkRsvpSheetConfiguration();
    const rateKey = process.env.RSVP_RATE_LIMIT_KEY;
    if (!rateKey) return fail("unavailable", 503);
    const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || "local";
    const networkKey = createHmac("sha256", rateKey).update(ip).digest("hex");
    saved = await saveRsvp(reply, networkKey);
  } catch (error) {
    if (error instanceof RsvpConflictError) return fail("conflict", 409);
    if (error instanceof RsvpRateLimitError) return fail("rateLimited", 429, { "Retry-After": "600" });
    console.error("Invitation RSVP persistence failed.", error instanceof Error ? error.name : undefined);
    return fail("saveFailed", 503);
  }

  if (!saved.synced) {
    try {
      await appendRsvpRow(reply, saved.submittedAt);
      await saved.record.update({ sheetStatus: "synced", sheetSyncedAt: FieldValue.serverTimestamp() });
    } catch (error) {
      console.error("Invitation RSVP synchronization failed.", error instanceof Error ? error.name : undefined);
      await markRsvpFailed(saved.record).catch(() => undefined);
      return fail("syncPending", 503);
    }
  }

  return NextResponse.json({ preview: false });
}
