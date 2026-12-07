import { createHash, randomBytes } from "node:crypto";
import { open, readFile, rename, unlink } from "node:fs/promises";
import { dirname, basename, join } from "node:path";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error("Supply an input JSON array of stable guest or household references and a private output path.");
  process.exit(1);
}

const project = process.env.FIREBASE_PROJECT_ID;
if (project !== "omar-and-reem" || process.env.FIRESTORE_EMULATOR_HOST) {
  console.error("Select the dedicated omar-and-reem Firebase project before provisioning.");
  process.exit(1);
}

const sha = value => createHash("sha256").update(value).digest("hex");
const db = getFirestore(initializeApp({ projectId: project, credential: applicationDefault() }));
const tempOutput = join(dirname(output), `.${basename(output)}-${randomBytes(8).toString("hex")}.pending`);
let hasClaims = false;

try {
  const references = JSON.parse(await readFile(input, "utf8"));
  if (!Array.isArray(references) || references.length < 1 || references.length > 200 ||
      references.some(value => typeof value !== "string" || value.length > 100 || !value.trim()) ||
      new Set(references.map(value => value.trim())).size !== references.length) {
    throw new TypeError("Provide 1–200 distinct, nonblank references.");
  }

  // Reserve the output path before writing claims so no existing list is overwritten.
  const reservation = await open(output, "wx", 0o600);
  await reservation.close();
  const batch = db.batch();
  const links = references.map(value => {
    const reference = value.trim();
    const token = randomBytes(32).toString("base64url");
    const id = `i_${sha(token)}`;
    batch.create(db.collection("rsvpInvitations").doc(id), { active: true, createdAt: FieldValue.serverTimestamp() });
    batch.create(db.collection("rsvpInvitationRefs").doc(sha(reference)), { id });
    return { reference, url: `https://omar-reem-invitation.vercel.app/#invite=${token}` };
  });
  const pending = await open(tempOutput, "wx", 0o600);
  try {
    await pending.writeFile(JSON.stringify(links, null, 2));
    await pending.sync();
  } finally {
    await pending.close();
  }
  try {
    await batch.commit();
    hasClaims = true;
  } catch {
    // A lost response may mean the batch committed. Check the issued identity before cleanup.
    const id = `i_${sha(links[0].url.split("#invite=")[1])}`;
    hasClaims = await db.collection("rsvpInvitations").doc(id).get()
      .then(snapshot => snapshot.exists, () => true);
    if (!hasClaims) {
      await unlink(tempOutput);
      await unlink(output);
      console.error("No links were issued. Check for a guest reference already in use.");
      process.exit(1);
    }
    console.error("The write was ambiguous. The private pending file was retained for recovery.");
    process.exit(1);
  }
  await rename(tempOutput, output);
  console.log(`Issued ${links.length} private invitation links.`);
} catch (error) {
  console.error("Invitation provisioning stopped.", error instanceof Error ? error.name : "Error");
  if (hasClaims) console.error("Issued tokens are still available in the private pending file.");
  process.exitCode = 1;
}
