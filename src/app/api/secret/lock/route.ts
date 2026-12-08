import type { NextRequest } from "next/server";
import { privateFailure, privateJson, sameOrigin } from "@/lib/keepers/http";
import { lockKeepsake } from "@/lib/keepers/session";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ code: "forbidden" }, 403);
  try {
    return await lockKeepsake(request);
  } catch (error) {
    return privateFailure(error);
  }
}
