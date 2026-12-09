# Omar & Reem

An interactive wedding invitation built with Next.js, React, TypeScript, Tailwind CSS and Motion. The preview opens from an embossed envelope into the full invitation and works locally without accounts or cloud credentials.

## Local preview

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open [the local invitation](http://localhost:3000). The invitation shows the confirmed date and venue in English and Arabic. RSVP remains in preview mode. The [wedding soundtrack guide](docs/physical-envelope-and-music.md) explains local playback and the dedicated Firebase upload.

The wedding starts Friday, 22 January 2027 at 3:00 PM Cairo time at Maqam Cairo in Orabi, Obour, Egypt. [The wedding configuration](src/config/wedding.ts) provides the date, timezone and Maps link. The Calendar File omits the end time. The Google Calendar link uses the start as both timestamps until an official end time is supplied.

## Live setup

The invitation uses the dedicated Firebase project for Firestore and Cloud Storage. The existing soundtrack is described in the [production audio notes](docs/physical-envelope-and-music.md#production-audio).

Live RSVP uses the server-only variables in [.env.example](.env.example). With `RSVP_LIVE=1`, the Node.js route validates and rate-limits submissions, records them in the private `rsvps/{identity}` collection and appends a row to the configured worksheet. The Firebase service account needs Writer access. Keep the spreadsheet restricted to the organizers and the service account.

The sheet stores submission ID, Cairo date, Cairo time, guest name, attendance, optional message and language. The Number of Guests column stays blank. The API confirms a reply once Firestore and Sheets both record it. Guests can retry the same response if the sheet write fails. The authenticated Vercel reconciliation job also retries due writes. The Sheets append and its idempotency marker are atomic.

## Verification

```sh
npm run lint
npm test
npm run typecheck
npm run build
npm start
```

Test installation and offline viewing from the production build. On iPhone, open the HTTPS URL in Safari and use Share → Add to Home Screen. The service worker caches the stationery and app shell after an online visit. Sending an RSVP, opening external links and streaming music require a connection.

For a local Firebase integration test, use a `demo-` project ID and the emulator suite. The included `firebase.json` starts Firestore on port 8080 and Storage on port 9199. Set `FIREBASE_PROJECT_ID`, `FIRESTORE_EMULATOR_HOST`, `FIREBASE_STORAGE_BUCKET` and `FIREBASE_STORAGE_EMULATOR_HOST` to match the emulator.

- [Reference observations and capture details](docs/reference-analysis.md)
- [Asset provenance and ImageGen prompts](docs/asset-inventory.md)
- [Anthurium update and visual comparisons](docs/floral-update.md)
- [Wedding details and bilingual customization](docs/wedding-and-languages.md)
- [Cinematic invitation motion and tuning](docs/cinematic-motion.md)
- [Physical envelope, floral accents and official music](docs/physical-envelope-and-music.md)

Run `INVITATION_URL=https://omar-reem-invitation.vercel.app node --test tests/smoke.mjs` to check the live calendar export, access boundaries and soundtrack without writing production data.

## One reply and the inline confirmation

The public invitation uses a signed, HttpOnly browser session. Firestore atomically creates one reply per session, and the guest sees an inline confirmation in the RSVP section after reloading in the same browser. The shared link cannot identify a person across browsers or after browser data is cleared. Replies received before this feature remain in the original data stores.

For cross-device enforcement, issue each person or household a private link. Pass a JSON array of unique, stable guest references, such as `["guest-032","household-081"]`, and a new output path outside the repository to `node scripts/provision-rsvp-links.mjs`. Use Application Default Credentials for the dedicated Firebase project and set `FIREBASE_PROJECT_ID=omar-and-reem`. The tool creates private links, writes only hashes of the link tokens to Firestore and prevents a second issuance for the same reference. Send each link privately to its intended guest. Enable `RSVP_REQUIRE_INVITE=1` only after guests receive links and older replies have been reconciled with those identities. A valid link reopens its original inline confirmation on another device.

To correct a response, an authorized organizer can use the Firestore console and the private Sheet1. Identify the exact reply by its `submissionId` (or the document ID for older replies) and update the matching row and Firestore document while retaining the submission ID and Sheets metadata. For an unsynced response, update the Firestore copy first and let reconciliation write it. Do not create a replacement row or share an invitation token in the sheet.

## Private keepsake access

Open the private owner link in the browser to enroll it. After opening the envelope, tap the couple’s names five times and enter the PIN. Open the same private link to enroll another browser. The owner grant expires after one year, and a successful PIN unlock opens a 45-minute viewing session. The server checks both on every private message request.

Organizers can issue or replace links with `FIREBASE_PROJECT_ID=omar-and-reem node scripts/provision-keepsake-owners.mjs /private/path/owner-links.txt Omar Reem` using the dedicated project credentials through Application Default Credentials. Keep the output file and the PIN private. To revoke a link and invalidate its open viewer sessions, set `active` to `false` on its `keepsakeOwnerGrants` document. The document ID is the SHA-256 digest of the link’s token encoded as base64url.

[Final production review](docs/final-production-review/README.md)
