import { createHash } from "node:crypto";
import { getFirestore } from "firebase-admin/firestore";
import type { NextRequest } from "next/server";
import { invitationFirebase } from "@/lib/firebase/admin";
import { privateJson, setPrivateCookie } from "./http";
import { readSignedCookie, signCookie } from "./signed-cookie";

const cookie = "omar-reem-keepsake-owner";

async function ownerGrant(id: string) {
  const db = getFirestore(invitationFirebase());
  const grant = await db.collection("keepsakeOwnerGrants").doc(id).get();
  const expiresAt = grant.get("expiresAt")?.toMillis();
  return grant.get("active") === true && typeof expiresAt === "number" && expiresAt > Date.now()
    ? { id, expiresAt }
    : null;
}

export async function enrolledOwner(request: NextRequest) {
  const id = readSignedCookie(request, cookie);
  return id ? ownerGrant(id) : null;
}

export async function enrollOwner(request: NextRequest, credential: unknown) {
  if (typeof credential !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(credential)) {
    return privateJson({ code: "accessRequired" }, 403);
  }
  const id = createHash("sha256").update(credential).digest("base64url");
  const grant = await ownerGrant(id);
  if (!grant) return privateJson({ code: "accessRequired" }, 403);
  return setPrivateCookie(request, privateJson({ enrolled: true }), cookie, signCookie(cookie, id), grant.expiresAt);
}
