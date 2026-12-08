import type { NextRequest } from "next/server";
import { privateFailure, privateJson, sameOrigin } from "@/lib/keepers/http";
import { previewLetters } from "@/lib/keepers/letters";
import { testerSession } from "@/lib/keepers/rsvp-testing";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ code: "forbidden" }, 403);
  try {
    const tester = await testerSession(request);
    if (!tester) return privateJson({ code: "locked" }, 401);
    const letters = await previewLetters(tester.id);
    if (!await testerSession(request)) return privateJson({ code: "locked" }, 401);
    return privateJson({ expiresAt: tester.expiresAt, letters });
  } catch (error) {
    return privateFailure(error);
  }
}
