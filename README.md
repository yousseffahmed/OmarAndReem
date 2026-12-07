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
