# Wedding details and bilingual customization

Omar & Reem’s wedding starts Friday, 22 January 2027 at 3:00 PM at Maqam Cairo, Orabi, Obour, Egypt. The single event timestamp in [wedding.ts](../src/config/wedding.ts) is `2027-01-22T15:00:00+02:00`, equivalent to `2027-01-22T13:00:00Z`, with `Africa/Cairo` presentation. The configuration also holds the names, venue and country in both languages and the exact supplied Maps destination. The venue button and the directions link in the Google Calendar event use that destination.

No end time was supplied. Google Calendar receives the start timestamp in both fields until `weddingEndDate` is configured. The countdown uses the start instant independently of the guest’s browser timezone. The Order of Day section, schedule data and timeline styles have been removed.

## Language and typography

Edit [English copy](../src/i18n/en.ts) and [Arabic copy](../src/i18n/ar.ts) together. The Arabic dictionary is checked against the English keys. Keep event data in the wedding configuration. The language selector stores an origin-local preference in the `invitation-language` cookie. The server uses it to render language, direction and metadata on repeat visits. The provider updates the same mounted invitation on a switch, including the RSVP messages and accessible labels. RSVP attendance remains a boolean.

English keeps Cormorant Garamond and Great Vibes. Arabic uses Aref Ruqaa for the couple names and Amiri for headings, text and controls. Locally hosted Arabic-subset WOFF2 files and OFL notices are in `public/assets/fonts/`. Arabic sets the document to RTL, and forms use logical alignment and automatic direction for guest-entered text. Art stays positioned through physical coordinates. Arabic dates are Gregorian and the countdown uses Arabic-Indic numerals.

## Ribbon and cache

The olive ribbon and bilingual transition are documented in [Cinematic invitation motion](cinematic-motion.md). The PWA precaches the ribbon and Arabic fonts and clears earlier invitation cache versions when activated.

Production RSVP uses the dedicated Firebase project and private worksheet. A local development instance can run in preview mode. The provided piano recording is the [official soundtrack](physical-envelope-and-music.md).

## Verification and screenshots

Lint, TypeScript and the production build passed. Both languages passed Chromium checks at 375 × 667, 390 × 844, 393 × 852, 430 × 932, 768 × 1024 and 1440 × 900. WebKit passed at an emulated iPhone viewport of 390 × 844. Browser checks covered switching before, during and after opening, switching during playback and while editing RSVP, preference persistence on refresh, RTL overflow, exact Maps and calendar values, and preview RSVP submission. Chromium reopened the invitation and switched languages from its offline production cache. The countdown held at zero in both languages after the wedding start.

The local `docs/bilingual-screenshots/` directory contains the English and Arabic envelope, ribbon, opened invitation, countdown and venue captures. `bilingual-mobile.jpg` presents the mobile comparisons. Physical devices, installed mode on an iPhone, and WhatsApp’s in-app browser were outside this verification.
