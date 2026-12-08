import { createHash } from "node:crypto";
import { JWT } from "google-auth-library";
import { wedding } from "@/config/wedding";
import type { RsvpReply } from "@/lib/rsvp";

const metadataKey = "omar-reem-rsvp";
const scope = "https://www.googleapis.com/auth/spreadsheets";
const submissionClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: wedding.weddingTimezone, year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});

let auth: JWT | undefined;
let worksheetId: number | undefined;

export class RsvpSheetConfigurationError extends Error {}

export function checkRsvpSheetConfiguration() {
  if (!process.env.GOOGLE_SHEETS_SPREADSHEET_ID || !process.env.GOOGLE_SHEETS_WORKSHEET_NAME ||
      !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
    throw new RsvpSheetConfigurationError("Configure the invitation RSVP spreadsheet.");
  }
}

async function sheetRequest(path: string, body?: unknown) {
  auth ??= new JWT({
    email: process.env.FIREBASE_CLIENT_EMAIL,
    key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    scopes: [scope],
  });
  const { access_token } = await auth.authorize();
  return fetch(`https://sheets.googleapis.com/v4/spreadsheets/${process.env.GOOGLE_SHEETS_SPREADSHEET_ID}${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(5500),
  });
}

async function getWorksheetId() {
  if (worksheetId !== undefined) return worksheetId;
  const response = await sheetRequest("?fields=sheets(properties(sheetId,title))");
  if (!response.ok) throw new Error(`RSVP worksheet lookup returned ${response.status}`);
  const { sheets } = await response.json() as { sheets: { properties: { title: string; sheetId: number } }[] };
  const target = sheets.find(({ properties }) => properties.title === process.env.GOOGLE_SHEETS_WORKSHEET_NAME);
  if (!target) throw new RsvpSheetConfigurationError("The configured RSVP worksheet was not found.");
  worksheetId = target.properties.sheetId;
  return worksheetId;
}

export async function appendRsvpRow(reply: RsvpReply, submittedAt: Date) {
  const sheetId = await getWorksheetId();
  const local = Object.fromEntries(submissionClock.formatToParts(submittedAt).map(({ type, value }) => [type, value]));
  const values = [
    reply.requestId, `${local.year}-${local.month}-${local.day}`,
    `${local.hour}:${local.minute}:${local.second}`, reply.name,
    reply.attending ? "Attending" : "Not Attending", "", reply.message, reply.language,
  ].map(stringValue => ({ userEnteredValue: { stringValue } }));

  // Sheets applies the two requests atomically. An existing metadata ID prevents
  // a second append even when the first response was lost or requests overlap.
  const candidates = createHash("sha256").update(reply.requestId).digest();
  for (let offset = 0; offset < candidates.length; offset += 4) {
    const metadataId = (candidates.readUInt32BE(offset) & 0x7fff_ffff) || 1;
    const response = await sheetRequest(":batchUpdate", { requests: [
      { createDeveloperMetadata: { developerMetadata: {
        metadataId, metadataKey, metadataValue: reply.requestId,
        location: { sheetId }, visibility: "PROJECT",
      } } },
      { appendCells: { sheetId, rows: [{ values }], fields: "userEnteredValue" } },
    ] }).catch(() => null);
    if (response?.ok) return;
    const lookup = await sheetRequest(`/developerMetadata/${metadataId}`);
    if (!lookup.ok) throw new Error(`RSVP append returned ${response?.status ?? "no response"}`);
    const existing = await lookup.json() as { metadataKey: string; metadataValue: string; location: { sheetId: number } };
    if (existing.metadataKey === metadataKey && existing.metadataValue === reply.requestId && existing.location.sheetId === sheetId) return;
    // A different response can share a hash slot. Try its next deterministic slot.
  }
  throw new Error("All RSVP metadata IDs collided.");
}

export async function readLegacyRsvpRows() {
  checkRsvpSheetConfiguration();
  const tab = `'${process.env.GOOGLE_SHEETS_WORKSHEET_NAME!.replaceAll("'", "''")}'`;
  const params = new URLSearchParams({
    valueRenderOption: "UNFORMATTED_VALUE",
    fields: "valueRanges(values)",
  });
  params.append("ranges", `${tab}!A2:D`);
  params.append("ranges", `${tab}!G2:G`);
  const response = await sheetRequest(`/values:batchGet?${params}`);
  if (!response.ok) throw new Error("Historical letters are temporarily unavailable.");
  const { valueRanges } = await response.json() as { valueRanges?: { values?: unknown[][] }[] };
  const [headers, messages] = valueRanges ?? [];
  return (headers?.values ?? []).map((row, index) => [row[0], row[1], row[2], row[3], messages?.values?.[index]?.[0]]);
}
