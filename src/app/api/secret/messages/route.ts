import type { NextRequest } from "next/server";
import { privateFailure, privateJson, sameOrigin } from "@/lib/keepers/http";
import { genuineLetters } from "@/lib/keepers/letters";
import { viewerSession } from "@/lib/keepers/session";

export const runtime = "nodejs";
export const maxDuration = 20;

export async function GET(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ code: "forbidden" }, 403);
  try {
    const session = await viewerSession(request);
    if (!session) return privateJson({ code: "locked" }, 401);
    const letters = await genuineLetters();
    if (!await viewerSession(request)) return privateJson({ code: "locked" }, 401);
    return privateJson({ ...session, letters });
  } catch (error) {
    return privateFailure(error);
  }
}
