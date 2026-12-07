# Omar & Reem

An interactive wedding invitation built with Next.js, React, TypeScript, Tailwind CSS and Motion. The preview opens from an embossed envelope into the full invitation and works locally without accounts or cloud credentials.

## Local preview

Use Node.js 22 or newer.

```sh
npm ci
npm run dev
```

Open [the local invitation](http://localhost:3000). The wedding date, location, schedule, dress code and copy are samples. The demo RSVP validates the form and returns a preview confirmation. The default soundtrack is an original preview track.

All wedding information lives in [src/config/wedding.ts](src/config/wedding.ts). Use explicit timezone offsets in ISO timestamps and keep `weddingTimezone` aligned with the venue. Set both the start and end timestamps to enable the calendar action. If you set an RSVP deadline, its timestamp controls the cutoff and its date is displayed to guests.

## Live setup

1. Create a dedicated Firebase project for Omar & Reem. Enable Firestore and Cloud Storage and deploy this repository’s Firestore and Storage rules to the dedicated project. The rules block direct client access to RSVP records. The Node.js API validates replies and writes them through the Admin SDK to `rsvps/{requestId}`.
2. Configure the server-only variables from [.env.example](.env.example) in `.env.local` for development or in Vercel for the appropriate deployment environment. Use a service account from the dedicated project with access to write Firestore documents and read the configured media objects.
3. Upload licensed guest-facing media to an `invitation/` prefix in the dedicated bucket. Set `musicStoragePath` to the desired object, such as `invitation/music/wedding.mp3`. The object needs a Firebase download token, which Firebase provisions for uploads made in its console. The music endpoint redirects the native audio element to the configured object’s download URL.
4. Replace the sample data in the wedding config and set `previewMode` to `false` when those details are confirmed. Import the GitHub repository in Vercel with the Next.js preset and use its HTTPS URL.

## Verification

```sh
npm run typecheck
npm run build
npm start
```

Test installation and offline viewing from the production build. On iPhone, open the HTTPS URL in Safari and use Share → Add to Home Screen. The service worker caches the stationery and app shell after an online visit. Sending an RSVP, opening external links and streaming music require a connection.

For a local Firebase integration test, use a `demo-` project ID and the emulator suite. The included `firebase.json` starts Firestore on port 8080 and Storage on port 9199. Set `FIREBASE_PROJECT_ID`, `FIRESTORE_EMULATOR_HOST`, `FIREBASE_STORAGE_BUCKET` and `FIREBASE_STORAGE_EMULATOR_HOST` to match the emulator. Temporarily turn off preview mode in an isolated test copy to exercise Firestore writes.

- [Reference observations and capture details](docs/reference-analysis.md)
- [Asset provenance and ImageGen prompts](docs/asset-inventory.md)
- [Anthurium update and visual comparisons](docs/floral-update.md)
# OmarAndReem
