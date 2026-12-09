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

`tests/browser-smoke.mjs` uses Playwright 1.65.2 and intercepts all RSVP requests. Set `INVITATION_URL`, install Playwright with Chromium and WebKit, and run `node --test --test-timeout=110000 tests/browser-smoke.mjs`. `PLAYWRIGHT_ENTRY` can point to an isolated Playwright installation. `CHROME_BIN` can select a locally installed Chrome binary. Set `PLAYWRIGHT_FIREFOX=1` to include the desktop Firefox check when that engine is installed.

## Issues corrected

| Issue | Severity | Root cause | Resolution | Verification |
|---|---|---|---|---|
| A date-based PIN alone authorized a viewer | High | Five taps exposed a lock whose PIN could be inferred from public event information | Added revocable, browser-specific enrollment and associated every viewer session with its grant | Production enrollment, rejection with a PIN alone, fixture exclusion, relock and grant revocation. Emulator expiration, wrong PIN and 429 cooldown |
| Concurrent RSVP recovery could update the wrong reply or stop at an unreadable record | High | Sheet-result writes used the guest identity alone, and one rejected task could abort the batch | Match the submission UUID inside transactions and settle each recovery independently | Live concurrent writes, immutable receipts and authorized cron recovery after a locally simulated Sheets outage |
| Chapter indicators were passive | Medium | The rail contained decorative markers only | Made the markers keyboard and touch controls with localized labels and a current-step announcement | Reduced-motion Chromium and WebKit browser checks and Chromium mobile gesture checks |
| Offline bundles could lag worker activation | Medium | The page posted its bundle list once, and a previous cache could serve an older shell during a worker update | Cache the bundle list on controller change, scope offline document lookups to the active version and keep online responses available if the cache is unavailable | Production worker activation, cached app bundles, new offline tab and private cache exclusions |
| Countdown could finish before the exact start and keep its interval running afterward | Low | The countdown rounded remaining fractions down and only stopped the interval on a later visibility change | Round up and stop at zero | Fixed-clock English and Arabic browser tests |
| Device playback controls relied on browser defaults | Low | The media session included metadata but no explicit actions | Connected device play and pause to the persistent player | Chrome and WebKit web playback and language/navigation continuity. Physical lock-screen controls remain unverified |
| Arabic calendar file used an inconsistent location separator | Low | The export joined Arabic location components with an ASCII comma | Use the Arabic separator; keep both calendar start times tied to the confirmed instant | Downloaded files validated for start, timezone, UTF-8 byte folding and absent end time |

## Functional results

| Area | Status | Evidence |
|---|---|---|
| Envelope, ribbon, physical opening | Passed | Emulated mobile Chrome and WebKit. Screen captures and guest recordings |
| Chapter scrolling | Passed | Slow, fast, partial, reverse, interrupted touch; calendar dialog, keyboard activation, focus and form keyboard-height simulation |
| English and Arabic | Passed | Text, direction, chapter bounds, language transition, unchanged draft fields and localized confirmation |
| Countdown and calendars | Passed | Fixed pre-start and start time, both downloads, Google Calendar template values and timezone |
| Maqam Cairo | Partially verified | The exact confirmed URL and Google Maps popup target were preserved. Native Maps handoff was unavailable |
| RSVP, inline confirmation, duplicate enforcement | Passed within the chosen policy | Real attending and declining paths; same-guest concurrent submission; second browser; same display name across distinct links; reload; simulated error and retry |
| Firebase and Sheets | Passed | Six tagged production test replies, one row per UUID, matching attendance, optional text, Arabic, Cairo timestamps and literal spreadsheet cell type |
| Background music | Passed on the web | Exact 3,821,328-byte copy of the supplied piano recording. HTTP 206 for a byte range. Same element remained active through language switching and keepsake navigation |
| Secret activation and PIN | Passed | Four taps left the invitation open; the fifth revealed the lock. Both Arabic digit families, cooldown, expiration and lock behavior checked |
| Private messages and letter actions | Passed | Authorized production message read and fixture exclusion. Synthetic Chrome/WebKit extraction, turns, scrolling, fold, surprise, read-all, focus restoration and return |
| PWA | Partially verified | Manifest and public offline cache checked in Chrome. Private responses are excluded. Physical installation and standalone mode remain unverified |

## Data integrity and security

One genuine RSVP existed at the start and remained present after verification. Its Firestore and Sheet1 fields matched. The audit found zero duplicate IDs, pending mirrors, mismatches or orphan rows after cleanup. The six explicitly marked fixtures were removed from Firestore and cleared from the existing Sheet1 cells while preserving their formatting. Their Sheets idempotency markers and associated fixture links were removed. The disposable keepsake grant was revoked. Production RSVP testing remained off. Anonymous Sheets CSV export returned 401. [Redacted cleanup manifest](test-cleanup-manifest.json)

The review covered tracked files and history for credential filenames, the public bundle boundary, service-account usage, Firestore and Storage rules, no-store headers, input size/type validation, origin checks and signed session cookies. Production requests without an owner grant could not fetch letters. A retained pre-revision deployment URL redirected unauthenticated users to Vercel SSO. A shared public RSVP link relies on browser identity, so a new browser or cleared cookies can reply again. Full cross-device guest enforcement requires distributing named links. An owner who shares their private enrollment link also shares the ability to enroll a device, which still requires the PIN.

## Quality and remaining coverage

- Lint, TypeScript, production build and nine unit tests passed. Three read-only live API checks and three browser regression journeys passed. npm’s audit reported zero known vulnerabilities during the review.
- Chromium and WebKit passed the chapter bounds matrix at 320 × 568, 375 × 667, 390 × 844, 393 × 852, 430 × 932, 768 × 1024, 1024 × 768, 1440 × 900 and 1920 × 1080 in both languages. At narrow widths, the attendance buttons and labels stayed within the layout. Desktop Firefox passed the envelope, navigation, fixed-clock countdown, language-switching and mocked RSVP journey. The review checked focus and reduced motion with browser automation.
- One fresh production Chrome run measured 1.14 s LCP and zero unexpected layout shifts across the opened invitation and three slow swipes. The more aggressive gesture recording showed transient viewport-position shifts, with no long tasks and 16.8 ms p95 frame intervals. The synthetic keepsake run showed 16.7 ms p95 frame intervals over 691 samples and zero observed long tasks. These are laptop and browser-emulation measurements.
- Production logs showed an SDK credentials-constructor deprecation warning. Authorized operations and real RSVP writes succeeded. The browser trace showed a canceled Firebase range request during normal audio playback, with no uncaught browser errors or HTTP errors in the public journey.
- Physical iPhone and Android devices, native calendar and Maps handoffs, standalone installation, in-app browsers, screen readers and hardware media controls were unavailable. A local app instance simulated a Sheets outage while production dependencies stayed online. A lost reply after Sheets commits and a full Firestore outage were not independently injected in production.

## Review media

- [English invitation and RSVP](recordings/en-chapter-walkthrough.mp4)
- [Arabic invitation, language transition and RSVP](recordings/ar-chapter-walkthrough.mp4)
- [Private keepsake with synthetic letters](recordings/keepsake-synthetic.mp4)
- [Interaction reliability](recordings/interaction-reliability.mp4)
- [Bilingual screenshots](screenshots/public-overview.png)

The video files capture the screen. Browser playback and exact soundtrack content were verified independently. Only synthetic names and messages are visible in the review media. These local media files are excluded from Git.
