import { NextResponse } from "next/server";
import { wedding } from "@/config/wedding";
import { FirebaseConfigurationError } from "@/lib/firebase/admin";
import { saveRsvp } from "@/lib/firebase/firestore";
import { parseRsvp } from "@/lib/rsvp";

export const runtime = "nodejs";
export const maxDuration = 15;

export async function POST(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json({ error: "Reply from the invitation page.", code: "crossSite" }, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > 8192) {
    return NextResponse.json({ error: "This reply is too long.", code: "tooLong" }, { status: 413 });
  }

  const reply = parseRsvp(await request.json().catch(() => null));
  if (!reply) return NextResponse.json({ error: "Please enter a valid name and attendance choice.", code: "invalid" }, { status: 400 });

  if (!wedding.enabledSections.rsvp) {
    return NextResponse.json({ error: "Replies are currently closed.", code: "closed" }, { status: 403 });
  }
  if (wedding.previewMode) return NextResponse.json({ preview: true });
  if (wedding.rsvpDeadline && Date.now() > new Date(wedding.rsvpDeadline).getTime()) {
    return NextResponse.json({ error: "The RSVP deadline has passed.", code: "deadline" }, { status: 403 });
  }

  try {
    await saveRsvp(reply);
    return NextResponse.json({ preview: false });
  } catch (error) {
    if (error instanceof FirebaseConfigurationError) {
      console.error(error.message);
      return NextResponse.json({ error: "Replies are temporarily unavailable.", code: "unavailable" }, { status: 503 });
    }
    console.error("Unable to save invitation RSVP.", error instanceof Error ? error.name : undefined);
    return NextResponse.json({ error: "Your reply couldn’t be saved. Please try again.", code: "saveFailed" }, { status: 502 });
  }
}
