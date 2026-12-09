# Omar & Reem production review

The public invitation is served from the existing Vercel project. The wedding starts at **3:00 PM Cairo time on Friday, 22 January 2027** at Maqam Cairo, Orabi, Obour, Egypt. The site keeps the standalone time and the title-only attendance choices in English and Arabic. [Live invitation](https://omar-reem-invitation.vercel.app)

The public and private views share an invitation shell and audio element. The App Router renders the bilingual chapters from `src/config/wedding.ts` and the translation dictionaries. Browser motion handles the physical envelope and chapter transitions. The service worker caches the public shell and static assets. Private reads, submissions and streamed audio require a network connection.

## Data and access

- RSVP creates one immutable Firestore reply per browser session or issued guest identity. The Sheets write records the same submission UUID with a project-visible idempotency marker. The confirmation appears inline after the mirror succeeds. The authenticated cron retries pending or failed mirroring at 05:00 UTC daily.
- The shared invitation supports one reply per signed browser session. To enforce one reply across browsers for each guest or household, issue named links and turn on the invitation requirement after distribution and reconciliation. The shared URL remains open to guests and the original reply remains available to organizers.
- The private owner link enrolls a browser. The secret gesture and PIN grant a 45-minute viewing session on that browser. The owner links expire after one year and may be revoked independently. Server responses use `no-store`, and the application returns only the fields needed to display letters. RSVP fixtures are excluded by source metadata.
- The prior GitHub production commit was `73051d1`, with deployment `dpl_6j5anjALsr4MsPDXqpeaXpGiC6te`. Use it to recover previous public visual code. Preserve the new server-side owner check during any rollback or forward fix. Re-promoting that earlier deployment would restore PIN-only keepsake access.

## Reproducing the checks

Run `npm test`, `npm run lint`, `npm run build`, and `npm run typecheck`. The deployed API smoke tests use `INVITATION_URL=https://omar-reem-invitation.vercel.app node --test tests/smoke.mjs`. The smoke run is read-only. Use emulator records or explicitly tagged fixtures for any check that submits an RSVP or displays letters. See the project README for the owner and guest link workflows.
