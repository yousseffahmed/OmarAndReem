# Omar & Reem stationery system

## Design audit

The original floral envelope, silk deformation, wax seal and layered pocket had the strongest physical finish. The earlier handoff faded separate lettering and paper simultaneously. In the opened invitation, framed countdown tiles, a standalone instruction page, a solid form button and section separators made the design read like separate web panels. Desktop and the smallest phone widths needed different amounts of breathing room, particularly around the fixed controls.

The redesign retains the photographic envelope arrangement as its own artwork. Behind it, the opened invitation and thank-you card now share a viewport-wide warm paper surface with washed embossing. The compact introduction allows the names to meet the extracted card closer to its resting position. The date was recomposed as a type lockup and one framed countdown. The guest note was folded into the guestbook without dropping the punctuality request. Attendance remains a native, initially unselected radio group within paper-style labels.

## Tokens and composition

- `src/config/stationery.ts` sets the warm paper color used on the shared canvas, in the browser theme, and in the PWA manifest. `src/app/globals.css` defines the embossing wash, ink colors, warm rules, page width, reading width, and minimum control height.
- Great Vibes and Aref Ruqaa are used for names and emotional headings. Cormorant Garamond and Amiri carry the readable text. The Arabic treatments use their natural spacing and the names stay intact during the reveal.
- Original envelope imagery stays on the cover. Large existing Anthuriums frame the announcement, while smaller stems and open space protect the date and guestbook. The venue layers use the existing generated courtyard and a separate foreground. The source photo verifies the sandstone entry, arch, fanlight and doors. The extended courtyard, tower, vaulted arrangement, lattice and pergola remain an artistic interpretation. See the [artwork inventory](../asset-inventory.md).
- The line-drawn O&R monogram appears in the vinyl control, the language-door medallion, thank-you card, share art and app icons. The wax seal retains its original embossed artwork.
- Inputs use a rule and a lined writing area. Native labels, focus outlines, a deliberate attendance choice, and 44-pixel interactive controls remain usable without animation.

## Motion and delivery

The existing envelope timeline aligns the real card lettering to the announcement. A paper layer behind the card expands from its measured presentation bounds as the cover recedes. The real announcement is revealed while the card is still visible. The ink reveal follows the selected reading direction. Smaller type and ornaments settle on the subsequent chapters. Scrolling stays native, with proximity snapping only on chapters that fit. The form relaxes snapping while focused. Eight flowers stay near the edges and the vinyl spins only during playback. Reduced motion removes the continuous decorative animations and uses the shorter paper reveal.

The native calendar file uses 14:00 UTC, equivalent to 4:00 PM in Cairo, with an Egypt venue and the existing Maps URL. The file omits an end time because none was confirmed. The Google Calendar shortcut supplies the same start and end instant to satisfy its range format.

The production recordings are captured with an iPhone-sized browser viewport. The recording itself has no audio track. Playback was checked independently in the browser. Screen recordings and screenshots are saved locally alongside these notes.

## Performance observations

In a local 390 × 844 opening run at desktop browser emulation scale, the median sampled animation-frame interval was 16.7 ms in Chromium and 17 ms in WebKit. The 95th percentiles were 33 ms and 41 ms, respectively. Those samples included screenshot capture and are indicative of the emulated run. Actual device rendering will vary. The redesign adds no packages, keeps the existing image assets, uses eight floating elements instead of twelve, and stops countdown updates when it is offscreen.
