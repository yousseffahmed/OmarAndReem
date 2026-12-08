import type { NextRequest } from "next/server";
import { privateFailure, privateJson, readBoundedJson, sameOrigin } from "@/lib/keepers/http";
import { activateTester, endTester, testerSession, TestingUnavailableError } from "@/lib/keepers/rsvp-testing";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ code: "forbidden" }, 403);
  try {
    const tester = await testerSession(request);
    return tester ? privateJson({ expiresAt: tester.expiresAt }) : privateJson({ code: "testingUnavailable" }, 401);
  } catch (error) {
    return privateFailure(error);
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ code: "forbidden" }, 403);
  const body = await readBoundedJson(request, 128).catch(() => null);
  try {
    return await activateTester(request, body && typeof body === "object" && "grant" in body ? body.grant : null);
  } catch (error) {
    if (error instanceof TestingUnavailableError) return privateJson({ code: "testingUnavailable" }, 403);
    return privateFailure(error);
  }
}

export async function DELETE(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ code: "forbidden" }, 403);
  try {
    return await endTester(request);
  } catch (error) {
    return privateFailure(error);
  }
}
