import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { invitationFirebase } from "./admin";
import type { RsvpReply } from "@/lib/rsvp";

export async function saveRsvp({ requestId, name, attending, message }: RsvpReply) {
  const replies = getFirestore(invitationFirebase()).collection("rsvps");
  try {
    await replies.doc(requestId).create({
      name,
      attending,
      message,
      submittedAt: FieldValue.serverTimestamp(),
    });
  } catch (error) {
    // A retry after a dropped response should acknowledge the existing reply.
    if ((error as { code?: number }).code !== 6) throw error;
  }
}
