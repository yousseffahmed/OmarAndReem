import { createHmac } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { wedding } from "@/config/wedding";
import { getRequestLanguage } from "@/i18n/server-language";
import {
  InvalidInvitationError, RsvpRateLimitError, readRsvp, rsvpStatus, saveRsvp, synchronizeRsvp,
} from "@/lib/firebase/firestore";
import { parseRsvp } from "@/lib/rsvp";
import { browserIdentity, invitationIdentity, invitationTokenPattern, readRsvpSession, rsvpSessionBinding, setRsvpSession } from "@/lib/rsvp-session";

import { readBoundedJson } from "@/lib/keepers/http";
import { saveTestRsvp, testerSession, TestingLimitError, TestingUnavailableError } from "@/lib/keepers/rsvp-testing";

export const runtime = "nodejs";
export const maxDuration = 30;

function respond(body: unknown, status = 200, headers?: HeadersInit) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store", ...headers } });
}

function fail(code: string, status: number, headers?: HeadersInit) {
  return respond({ code }, status, headers);
}

function backendFailure(error: unknown) {
  if (error instanceof TestingUnavailableError) return fail("testingUnavailable", 403);
  if (error instanceof TestingLimitError) return fail("rateLimited", 429);
  if (error instanceof InvalidInvitationError) return fail("invalidInvitation", 403);
  if (error instanceof RsvpRateLimitError) return fail("rateLimited", 429, { "Retry-After": "600" });
  console.error("Invitation RSVP operation failed.", error instanceof Error ? error.name : undefined);
  return fail("unavailable", 503);
}

function crossSite(request: NextRequest) {
  return request.headers.get("sec-fetch-site") === "cross-site";
}

async function sessionResponse(request: NextRequest, identity: string | null) {
  const id = identity ?? browserIdentity();
  const status = identity ? rsvpStatus(await readRsvp(identity)) : { state: "available" };
  const response = respond({ ...status, binding: rsvpSessionBinding(id) });
  setRsvpSession(response, id, request.nextUrl.protocol === "https:" || process.env.VERCEL === "1");
  return response;
}

function matchesBinding(request: NextRequest, identity: string | null) {
  const binding = request.headers.get("x-rsvp-session");
  return binding === null || (identity !== null && binding === rsvpSessionBinding(identity));
}

function requiresInvitation(identity: string | null) {
  return process.env.RSVP_REQUIRE_INVITE === "1" && !identity?.startsWith("i_");
}

export async function GET(request: NextRequest) {
  if (crossSite(request)) return fail("crossSite", 403);
  try {
    if (!request.headers.has("x-rsvp-session")) {
      const tester = await testerSession(request);
      if (tester) return respond({ state: "available", testBinding: tester.binding });
    }
    if (process.env.RSVP_LIVE !== "1") return respond({ state: "available" });
    const identity = readRsvpSession(request);
    if (!matchesBinding(request, identity)) return fail("sessionRequired", 409);
    if (requiresInvitation(identity)) return fail("invalidInvitation", 403);
    return await sessionResponse(request, identity);
  } catch (error) {
    return backendFailure(error);
  }
}

export async function PUT(request: NextRequest) {
  if (crossSite(request)) return fail("crossSite", 403);
  if (process.env.RSVP_LIVE !== "1") return fail("unavailable", 503);
  const payload = await readBoundedJson(request, 256).catch(() => null);
  const token = payload && typeof payload === "object" && "token" in payload ? payload.token : null;
  if (typeof token !== "string" || !invitationTokenPattern.test(token)) return fail("invalidInvitation", 403);
  try {
    return await sessionResponse(request, invitationIdentity(token));
  } catch (error) {
    return backendFailure(error);
  }
}

export async function POST(request: NextRequest) {
  if (crossSite(request)) return fail("crossSite", 403);

  let raw: unknown;
  try { raw = await readBoundedJson(request, 8192); }
  catch (error) { return error instanceof RangeError ? fail("tooLong", 413) : fail("invalid", 400); }
  const retry = !!raw && typeof raw === "object" && "retry" in raw && raw.retry === true;
  const reply = retry ? null : parseRsvp(raw, await getRequestLanguage());
  if (!retry && !reply) return fail("invalid", 400);
  try {
    if (request.headers.has("x-rsvp-test-session")) {
      if (!reply) return fail("invalid", 400);
      const receipt = await saveTestRsvp(request, reply);
      return respond({ state: "recorded", test: true, receipt });
    }
    if (process.env.RSVP_LIVE !== "1") return respond({ preview: true });
    const identity = readRsvpSession(request);
    if (!identity || !matchesBinding(request, identity)) return fail("sessionRequired", 409);
    if (requiresInvitation(identity)) return fail("invalidInvitation", 403);

    if (!reply) {
      const saved = await readRsvp(identity);
      return respond(saved ? rsvpStatus(await synchronizeRsvp(saved)) : { state: "available" });
    }

    if (!wedding.enabledSections.rsvp) return fail("closed", 403);
    if (wedding.rsvpDeadline && Date.now() > new Date(wedding.rsvpDeadline).getTime()) return fail("deadline", 403);
    const rateKey = process.env.RSVP_RATE_LIMIT_KEY;
    if (!rateKey) return fail("unavailable", 503);
    const ip = request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() || "local";
    const networkKey = createHmac("sha256", rateKey).update(ip).digest("hex");
    const { saved, alreadySubmitted } = await saveRsvp(reply, identity, networkKey);
    const status = rsvpStatus(await synchronizeRsvp(saved));
    return respond({ ...status, alreadySubmitted }, status.state === "pending" ? 202 : 200);
  } catch (error) {
    return backendFailure(error);
  }
}
