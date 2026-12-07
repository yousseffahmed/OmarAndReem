import { getStorage } from "firebase-admin/storage";
import { FirebaseConfigurationError, invitationFirebase } from "./admin";

export class MissingMediaTokenError extends Error {}

export async function invitationMediaUrl(path: string) {
  if (!path.startsWith("invitation/")) throw new FirebaseConfigurationError("Invitation media paths must start with invitation/.");

  if (!process.env.FIREBASE_STORAGE_BUCKET) throw new FirebaseConfigurationError("Set FIREBASE_STORAGE_BUCKET for the invitation.");

  const bucket = getStorage(invitationFirebase()).bucket();
  const [metadata] = await bucket.file(path).getMetadata();
  const tokens = metadata.metadata?.firebaseStorageDownloadTokens;
  const token = typeof tokens === "string" ? tokens.split(",")[0] : undefined;
  if (!token) throw new MissingMediaTokenError("Create a download token for the configured invitation media.");

  const emulator = process.env.FIREBASE_STORAGE_EMULATOR_HOST;
  const host = emulator ? `http://${emulator}` : "https://firebasestorage.googleapis.com";
  const url = new URL(`/v0/b/${bucket.name}/o/${encodeURIComponent(path)}`, host);
  url.searchParams.set("alt", "media");
  url.searchParams.set("token", token);
  return url.toString();
}
