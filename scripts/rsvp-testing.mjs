import { createHash, randomBytes } from "node:crypto";
import { mkdir, open, readFile, unlink } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import { applicationDefault, cert, initializeApp } from "firebase-admin/app";
import { getFirestore, Timestamp } from "firebase-admin/firestore";

const [command, outputArgument] = process.argv.slice(2);
const project = process.env.FIREBASE_PROJECT_ID || "omar-and-reem";
const emulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
if (!(emulator ? project.startsWith("demo-") : project === "omar-and-reem")) {
  console.error("Select the wedding Firebase project, or a demo project with the emulator.");
  process.exit(1);
}
const folder = join(homedir(), ".config", "omar-reem-invitation");
const output = outputArgument || join(folder, "rsvp-testing-link.txt");
const origin = emulator ? process.env.RSVP_TEST_ORIGIN || "http://localhost:3042" : "https://omar-reem-invitation.vercel.app";
const sha = input => createHash("sha256").update(input).digest("hex");

async function connect() {
  if (emulator) return getFirestore(initializeApp({ projectId: project }));
  const stored = await readFile(join(folder, "production-service-account.json"), "utf8").catch(error => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  const credential = process.env.GOOGLE_APPLICATION_CREDENTIALS || !stored ? applicationDefault() : cert(JSON.parse(stored));
  return getFirestore(initializeApp({ projectId: project, credential }));
}

async function enable(db, control) {
  const now = Date.now();
  const version = randomBytes(24).toString("base64url");
  const grant = randomBytes(32).toString("base64url");
  if (!outputArgument) await mkdir(folder, { recursive: true, mode: 0o700 });
  const file = await open(output, "wx", 0o600);
  try {
    await file.writeFile(`${origin}/rsvp-testing#access=${grant}\n`);
    await file.sync();
  } finally {
    await file.close();
  }
  const batch = db.batch();
  batch.set(control, { enabled: true, version, expiresAt: Timestamp.fromMillis(now + 2 * 60 * 60 * 1000) });
  batch.create(db.collection("rsvpTestGrants").doc(sha(grant)), {
    version, expiresAt: Timestamp.fromMillis(now + 30 * 60 * 1000),
  });
  await batch.commit();
  console.log(`Tester-only RSVP mode is enabled for two hours. Open the single-use link stored in ${output} within 30 minutes.`);
}

try {
  const db = await connect();
  const control = db.doc("invitationControls/rsvpTesting");
  if (command === "enable") {
    await enable(db, control);
  } else if (command === "disable") {
    await control.set({ enabled: false, expiresAt: Timestamp.fromMillis(0) });
    const link = await readFile(output, "utf8").catch(error => {
      if (error.code === "ENOENT") return "";
      throw error;
    });
    const prefix = `${origin}/rsvp-testing#access=`;
    if (link.startsWith(prefix) && /^[\w-]{43}$/.test(link.slice(prefix.length).trim())) await unlink(output);
    console.log("Tester-only RSVP mode is off. All active tester grants and sessions are revoked.");
  } else if (command === "status") {
    const state = await control.get();
    const expiry = state.get("expiresAt")?.toMillis();
    console.log(state.get("enabled") === true && expiry > Date.now()
      ? "Authorized testing is available. Genuine RSVP enforcement is active."
      : "Authorized testing is off. Genuine RSVP enforcement is active.");
  } else {
    throw new TypeError("Choose enable, disable, or status.");
  }
} catch (error) {
  if (error.code === "EEXIST") console.error("The private link file already exists. Choose a different path or disable the previous test window first.");
  else console.error("The testing command stopped.", error instanceof Error ? error.name : undefined);
  process.exitCode = 1;
}
