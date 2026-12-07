import { timingSafeEqual } from "node:crypto";
import { reconcileRsvps } from "@/lib/firebase/firestore";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret ?? ""}`);
  if (!secret || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return new Response(null, { status: 401 });
  }
  if (process.env.RSVP_LIVE !== "1") return new Response(null, { status: 204 });
  const result = await reconcileRsvps();
  return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
