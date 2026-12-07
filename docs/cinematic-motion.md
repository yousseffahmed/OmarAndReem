# Cinematic invitation motion

The cover, language transition and chapter animations use the existing floral photography and stationery. Their interaction code lives in `src/components/invitation/animation/`, with styles in `src/app/invitation-motion.css` and timings in [animations.ts](../src/config/animations.ts).

## Ribbon

The brief’s five warm olive samples, from `#493B14` through `#B29D6B`, guided a continuous luminance remap of the existing ribbon. The source is 750 × 407 pixels. The resulting WebP retains its exact alpha values and uses the same placement and fold detail. The supplied brief contained the swatches but no separate reference image was attached.

`RibbonWind` fixes the wrapped portion and knot in place. It deforms each loose tail in horizontal strips, using independent phase offsets and two traveling waves to vary sway, curvature and twist toward the tips. A small lighting variation stays inside the existing alpha. The effect uses one canvas and advances without per-frame React updates. The canvas stays mounted through [the physical ribbon release](physical-envelope-and-music.md), pauses behind closed language panels and in a hidden tab, and is removed with the envelope. The WebP is the static reduced-motion rendering and initial fallback.

## Language switch

One button covers the entire toggle. It starts the sliding indicator immediately, then locks repeated activation while a root-level overlay closes. The 510 ms inward move, 130 ms covered hold and 530 ms outward move use separate curves. The controller commits the locale while covered, allows the selected calligraphy font to load, and restores the guest’s relative position in the same chapter. The underlying envelope, countdown, audio element and RSVP form keep their React identities. The reduced-motion path uses a brief paper fade and the same state changes.

## Chapters and scrolling

`AnimatedSection` starts each chapter once when it approaches the viewport. The paper wash and floral movement lead, with distinct animation treatments for the names, date, venue arch, countdown cells, notes and form. The closing signature and its flowers get a separate viewport-triggered reveal. Playing animations are independent of countdown ticks. Chapter observation pauses during the language transition. Chapters use viewport-aware minimum heights and native proximity snapping. Snapping is disabled around form focus, during a language switch and for reduced motion. Scroll-driven depth is limited to two floral layers on engines that support it and desktop-style pointers.

| Parameter | Location | Current value |
| --- | --- | --- |
| Door inward, hold and outward | `animation.language` | 510, 130 and 530 ms |
| Reduced-motion fade per direction | `animation.language.reducedFade` | 155 ms |
| Scroll anchor | `animation.language.viewportAnchor` | 34% of the visible viewport |
| Chapter entrance trigger | `animation.chapter.entryMargin` | Bottom inset of 8% |
| Chapter animation and stagger | `animation.chapter` | 680 and 105 ms |
| Optional floral depth | `animation.chapter.depth` | ±8 px |
| Wind cycles and tail amplitude | `animation.ribbon` | 6.7 and 3.45 s, up to 17 source pixels of sway |
| Easing and individual layer choreography | `src/app/invitation-motion.css` | Paper, flowers, ink, arch, tiles and form |

The service worker precaches the olive WebP in `omar-reem-v6` and clears previous invitation cache versions when it activates.

## Local review

The untracked `docs/cinematic-preview/` directory contains both language directions, the closed and opened invitation, ribbon frames, scene captures and the recorded mobile demonstration. `cinematic-storyboard.jpg` shows the transition stages and `invitation-motion.mp4` is the screen recording. The video has no audio track.

Lint, TypeScript and the production build passed. Playwright exercised both directions at 375 × 667, 390 × 844, 393 × 852, 430 × 932, 768 × 1024 and 1440 × 900 in Chromium, plus 390 × 844 and 1440 × 900 in WebKit. Checks covered switching during envelope opening and playback, repeated presses, keyboard activation, scroll restoration, rapid and reverse scrolling, and preserving entered RSVP values. Reduced motion passed in both engines. Chromium also opened the ribbon and completed a language transition from the offline cache. The iPhone and Android checks used browser emulation. Physical hardware, installed app mode on a phone, and in-app browsers were outside the checks.
