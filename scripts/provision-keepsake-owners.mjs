import { createHash, randomBytes } from "node:crypto";
import { open } from "node:fs/promises";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore, Timestamp } from "firebase-admin/firestore";

const [output, ...labels] = process.argv.slice(2);
const projectId = process.env.FIREBASE_PROJECT_ID;
const emulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const origin = emulator ? process.env.OWNER_ACCESS_ORIGIN : "https://omar-reem-invitation.vercel.app";
const correctTarget = emulator
  ? projectId === "demo-omar-reem" && /^http:\/\/(?:127\.0\.0\.1|localhost):\d+$/.test(origin ?? "")
  : projectId === "omar-and-reem";
if (!output || labels.length < 1 || labels.length > 10 || !correctTarget ||
    labels.some(label => !label.trim() || /[\r\n]/.test(label))) {
  console.error("Supply a private output path and 1–10 owner labels for the dedicated project.");
  process.exit(1);
}

const app = initializeApp({ projectId, ...(emulator ? {} : { credential: applicationDefault() }) });
const db = getFirestore(app);
const batch = db.batch();
const expiresAt = Timestamp.fromMillis(Date.now() + 365 * 24 * 60 * 60 * 1000);
const links = labels.map(label => {
  const token = randomBytes(32).toString("base64url");
  const id = createHash("sha256").update(token).digest("base64url");
  batch.create(db.collection("keepsakeOwnerGrants").doc(id), {
    active: true, expiresAt, issuedAt: FieldValue.serverTimestamp(),
  });
  return `${label}: ${origin}/#keepsake=${token}`;
});

let saved = false;
try {
  const file = await open(output, "wx", 0o600);
  try {
    await file.writeFile(links.join("\n") + "\n");
    await file.sync();
    saved = true;
  } finally {
    await file.close();
  }
  await batch.commit();
  console.log(`Issued ${links.length} private keepsake access links.`);
} catch (error) {
  console.error("Owner access provisioning stopped.", error instanceof Error ? error.name : "Error");
  if (saved) console.error("The private recovery file was retained. Confirm the grants in Firestore before using it.");
  process.exitCode = 1;
}
