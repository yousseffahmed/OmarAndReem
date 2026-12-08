import type { NextRequest } from "next/server";
import { privateFailure, privateJson, readBoundedJson, sameOrigin } from "@/lib/keepers/http";
import { unlockKeepsake, viewerSession } from "@/lib/keepers/session";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ code: "forbidden" }, 403);
  try {
    const session = await viewerSession(request);
    return session ? privateJson(session) : privateJson({ code: "locked" }, 401);
  } catch (error) {
    return privateFailure(error);
  }
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ code: "forbidden" }, 403);
  const body = await readBoundedJson(request, 128).catch(() => null);
  try {
    return await unlockKeepsake(request, body && typeof body === "object" && "pin" in body ? body.pin : null);
  } catch (error) {
    return privateFailure(error);
  }
}
