import { NextResponse } from "next/server";
import { wedding } from "@/config/wedding";
import { invitationMediaUrl } from "@/lib/firebase/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 15;

export async function GET() {
  if (!wedding.musicEnabled || !wedding.musicStoragePath) {
    return new Response(null, { status: 404 });
  }

  try {
    const url = await invitationMediaUrl(wedding.musicStoragePath);
    return NextResponse.redirect(url, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return new Response(null, { status: 503 });
  }
}
