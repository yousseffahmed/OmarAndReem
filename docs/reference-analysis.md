# Pearl Peony reference analysis

Inspected the public [Pearl Peony sample](https://mithaq-invitation.com/preview-sample/pearl-peony) on December 7, 2026 with Playwright and Chromium. The site’s browser check completed through ordinary navigation. The first page observed was the browser check. An invitation-owned loading screen could not be verified.

## Closed envelope and opening

- The closed design is a narrow, centered portrait composition. At 1440 × 900, it occupies about 500 × 900 px with plain warm-ivory gutters. At 390 × 844 it reaches the viewport edges, with the envelope artwork starting around y=221 and ending around y=596. The seal is centered horizontally at about y=452–463.
- Cream peonies, blush centers, small white flowers, olive leaves and pearls frame the upper left and lower right. Warm linen and lace fill the other areas. The envelope has a wide embossed triangular flap, subtle paper shadows, a broad sage ribbon and an ivory circular monogram seal. Welcome copy sits above it, the script names and date sit on the flap, and the opening instruction sits below the ribbon tails.
- The seal has a repeating glow and ring. The computed glow animation was 2.6 seconds with a 1.2-second delay and ease-in-out. Tapping near the seal starts the transition and native audio. The cover copy fades over approximately 0.5 seconds. A computed background opacity transition was 0.9 seconds with a 0.35-second delay.
- The invitation becomes visible behind the envelope as the cover background dissolves. Around 850 ms the envelope has moved downward while the invitation is partly visible. The paper, ribbon and seal exit together. The sampled frames showed no independent flap lift, unfurling ribbon, or detached seal. The cover was gone at about 2 seconds and the invitation reached full opacity around 2.2 seconds. The exact easing curve for the envelope translation was not verified.
- After opening, the page scrolls normally. Small petals and blossoms drift over the sheet. Text blocks enter with a soft fade and slight vertical movement when scrolled into view. Exact per-element entrance curves and delays were not verified.

## Scroll sequence

Dimensions below are measured around 390 × 844. The desktop invitation retains a centered paper column about 480 px wide. The observed palette uses cream paper, deep sage-green headings near `#2d4a35`, more muted botanical ornaments, and pastel fabric swatches. The Latin headings use Cormorant Garamond around 37 px and weight 600 on mobile. The opening invitation’s names use Pinyon Script around 52 px. Text is predominantly centered except in the timeline and RSVP controls.

| Order | Section | Approx. height | Observed layout and behavior |
| --- | --- | --- | --- |
| 1 | Introduction | 843 px | Floral corner, italic family line, centered announcement, script couple names, botanical rule, invitation copy and date. |
| 2 | Save the date | 811 px | Day in oversized type with month and year stacked below. Time, four live countdown cells and a Google Calendar link. |
| 3 | Order of the evening | 716 px | Four time-and-label rows with a thin vertical line, pearl markers, and event illustrations on the right. |
| 4 | Venue | 667 px | Floral map pin in a light arch with the venue name, address and a sage map action. The sample link resolves to a Google Maps search for Cairo. |
| 5 | Dress code | 670 px | Five circular silk swatches in sage, blush, lavender, sky and peach, laid out in rows of three and two. |
| 6 | Guest notes | 788 px | Centered notes separated by small ornaments within generous paper margins. |
| 7 | RSVP and close | 997 px | Full name, two mutually exclusive attendance choices, optional note and a sage send button. The closing line and flowers finish the page. |

The music control appears at the lower left after opening. Pause and resume were both verified. The RSVP selection changes between acceptance and decline. Pressing send with the name empty displayed an inline validation message. Valid submission and downstream persistence were not tested on the reference. Calendar and map destinations were verified from the rendered links. Third-party interactions after following those links were outside the inspection. The source includes vendor catalog and share controls around the sample, which belong to the preview site.

## Local captures

`docs/reference-screenshots/` holds closed layouts at 375 × 667, 390 × 844, 393 × 852, 430 × 932, 768 × 1024 and 1440 × 900. It also holds the browser check, the 390 px opening sequence, open layouts at four sizes, each section, and both RSVP choices. These captures are local development references. The directory is excluded from Git and is outside the application’s public assets.

## Independent implementation

This paragraph records the initial invitation design. The [Anthurium update](floral-update.md) documents the subsequent floral artwork.

Omar & Reem uses original floral photography-style artwork, new embossing and ribbon details, a Great Vibes name treatment, and a hand-built wax seal. The floral cover is composed with its largest clusters in the opposite corners. The invitation retains the observed section order, stationery palette, downward envelope exit, timeline, calendar and map actions, dress swatches, RSVP fields and music control. The broader bow, typography, floral placement, map ornament and closing signature give this invitation its own appearance. Actual wedding details beyond the couple’s names are pending.
