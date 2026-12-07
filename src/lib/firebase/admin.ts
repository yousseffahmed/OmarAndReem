import { cert, getApp, getApps, initializeApp } from "firebase-admin/app";

export class FirebaseConfigurationError extends Error {}

export function invitationFirebase() {
  if (getApps().some(({ name }) => name === "reem-omar-invitation")) {
    return getApp("reem-omar-invitation");
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET;
  if (!projectId) throw new FirebaseConfigurationError("Set FIREBASE_PROJECT_ID for the invitation project.");

  if (process.env.FIRESTORE_EMULATOR_HOST) {
    if (!projectId.startsWith("demo-")) throw new FirebaseConfigurationError("Use a demo Firebase project ID for emulator tests.");
    return initializeApp({ projectId, storageBucket }, "reem-omar-invitation");
  }

  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!clientEmail || !privateKey) throw new FirebaseConfigurationError("Configure the invitation Firebase service account.");

  return initializeApp({
    projectId,
    storageBucket,
    credential: cert({ projectId, clientEmail, privateKey }),
  }, "reem-omar-invitation");
}
