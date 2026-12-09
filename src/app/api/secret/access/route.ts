import type { NextRequest } from "next/server";
import { privateFailure, privateJson, readBoundedJson, sameOrigin } from "@/lib/keepers/http";
import { enrollOwner } from "@/lib/keepers/owner-access";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return privateJson({ code: "forbidden" }, 403);
  const body = await readBoundedJson(request, 128).catch(() => null);
  const credential = body && typeof body === "object" && "credential" in body ? body.credential : null;
  try {
    return await enrollOwner(request, credential);
  } catch (error) {
    return privateFailure(error);
  }
}
