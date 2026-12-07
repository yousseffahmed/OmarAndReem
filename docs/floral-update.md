# Anthurium floral update

The attached floral mood image guided the choice of glossy blush pink Anthurium spathes, creamy spadices, small pistachio Anthuriums, airy ivory blossoms, baby's breath and muted foliage. The cover flat lay and blind embossing were edited from the project's previous original artwork. Separate alpha WebP cutouts supply the corner arrangements, venue cascade, sprays, dividers and falling flowers. The invitation remains live text and interactive components.

| Area | Artwork |
| --- | --- |
| Closed cover | Pink and pale green Anthurium clusters in the existing corner positions around linen, lace and pearls. |
| Envelope and invitation sheet | Ivory-on-ivory Anthurium and baby's-breath embossing. |
| Introduction and date | Distinct asymmetric upper corner bouquets. |
| Schedule and notes | Fine baby's-breath branches. |
| Venue | Narrow Anthurium cascade and a baby's-breath curve on the map ornament. |
| Dress code and RSVP | Pink, pistachio and ivory corner arrangements. |
| Dividers and falling accents | Reduced photographic cutouts for the small display sizes. |

The cover and paper are preloaded. The PWA precaches the new asset URLs in the current cache version. See the [asset inventory](asset-inventory.md) for the saved files and image prompts.

## Comparison captures

The local `docs/floral-comparison/before/` and `docs/floral-comparison/after/` directories hold closed and opened views at the six requested sizes, plus opening and section-by-section captures at representative mobile and desktop widths. The `mobile-comparison.jpg` and `desktop-comparison.jpg` contact sheets show pairs from those captures. The images are excluded from Git.

## Verification

Next.js ESLint checks, TypeScript validation and the production build passed. Chromium passed at 375 × 667, 390 × 844, 393 × 852, 430 × 932, 768 × 1024 and 1440 × 900. WebKit passed with an emulated 390 × 844 iPhone viewport. The browser checks exercised the seal, section scroll, music controls, live countdown, calendar and map links, and preview RSVP. Chromium also reopened the production build offline from the new PWA cache. Installed mode on a physical iPhone was outside the browser checks.
