import { NextResponse } from "next/server";
import { wedding } from "@/config/wedding";
import { FirebaseConfigurationError } from "@/lib/firebase/admin";
import { invitationMediaUrl, MissingMediaTokenError } from "@/lib/firebase/storage";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 15;

const headers = { "Cache-Control": "no-store" };

export async function GET() {
  if (!wedding.musicEnabled || !wedding.musicStoragePath) {
    return new Response(null, { status: 404, headers });
  }

  try {
    const url = await invitationMediaUrl(wedding.musicStoragePath);
    return NextResponse.redirect(url, { headers });
  } catch (error) {
    const code = Number((error as { code?: number | string })?.code);
    const status = error instanceof MissingMediaTokenError ? 424
      : error instanceof FirebaseConfigurationError ? 503
      : [401, 403, 404].includes(code) ? code : 502;
    console.error("Wedding music storage request failed with status %d.", status);
    return new Response(null, { status, headers });
  }
}

export async function HEAD() {
  return GET();
}
