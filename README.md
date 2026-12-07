# Omar & Reem

An interactive wedding invitation built with Next.js, React, TypeScript, Tailwind CSS and Motion. The preview opens from an embossed envelope into the full invitation and works locally without accounts or cloud credentials.

## Local preview

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open [the local invitation](http://localhost:3000). The invitation shows the confirmed date and venue in English and Arabic. RSVP remains in preview mode. The [wedding soundtrack guide](docs/physical-envelope-and-music.md) explains local playback and the dedicated Firebase upload.

All wedding information lives in [src/config/wedding.ts](src/config/wedding.ts). Use explicit timezone offsets in ISO timestamps and keep `weddingTimezone` aligned with the venue. The calendar action uses the confirmed start time for both fields until an end time is supplied. If you set an RSVP deadline, its timestamp controls the cutoff and its date is displayed to guests.

## Live setup

The invitation uses the dedicated Firebase project for Firestore and Cloud Storage. The existing soundtrack is described in the [production audio notes](docs/physical-envelope-and-music.md#production-audio).

Live RSVP uses the server-only variables in [.env.example](.env.example). With `RSVP_LIVE=1`, the Node.js route validates and rate-limits submissions, records them in the private `rsvps/{requestId}` collection and appends a row to the configured worksheet. The Firebase service account needs Writer access to that sheet. Keep the spreadsheet restricted to the couple and the service account. Use `RSVP_LIVE` only after verifying that the server can append to the private worksheet.

The sheet stores submission ID, Cairo date, Cairo time, guest name, attendance, optional message and language. The Number of Guests column stays blank. The API acknowledges success once Firestore and Sheets both record it. A failed sheet write leaves the Firestore record marked `failed` and the guest can retry the same submission. To recover an abandoned reply, read the pending or failed record via the Firebase Admin SDK and resubmit its original ID, name, attendance, message and language to `/api/rsvp`. The append and its idempotency marker are atomic, so replaying a request cannot append a duplicate row.

## Verification

```sh
npm run lint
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

## One reply and the thank-you card

The public invitation uses a signed, HttpOnly browser session. Firestore atomically creates one reply per session and never rewrites the original guest input. A browser can reopen its card after a reload using that same session. The public link cannot identify a person across browsers or after browser data is cleared, and replies received before the session feature was introduced stay in Sheets and Firestore without a browser link.

For cross-device enforcement, issue each person or household a private link. Pass a JSON array of unique, stable guest references, such as `["guest-032","household-081"]`, and a new output path outside the repository to `node scripts/provision-rsvp-links.mjs`. Use the existing authorized Firebase credentials via Application Default Credentials and set `FIREBASE_PROJECT_ID=omar-and-reem`. The tool generates unguessable links in a private file, writes only hashes of the link tokens to Firestore, and prevents a second issuance for the same reference. Send each link privately to its intended guest. Set `RSVP_REQUIRE_INVITE=1` in production and redeploy only after guests have their links and older replies have been reconciled with those identities. Test links separately. A valid link can reopen its original thank-you card on another device.

To correct a response, an authorized organizer can use the Firestore console and the private Sheet1. Identify the exact reply by its `submissionId` (or the document ID for older replies) and update the matching row and Firestore document while retaining the submission ID and Sheets metadata. For an unsynced response, update the Firestore copy first and let reconciliation write it. Do not create a replacement row or share an invitation token in the sheet.

The card opens only after Sheets confirms the write. A Firestore reply pending synchronization stays locked and guests can retry that original reply. Vercel also runs the authenticated reconciliation job once daily, so recovery does not depend on the guest returning.
