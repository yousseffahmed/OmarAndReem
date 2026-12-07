# Physical envelope and official soundtrack

The opened invitation has fuller Anthurium corners around the introduction and closing, small edge sprays near the date and venue, and a new floral accent on the guest-notes chapter. The composition reuses the existing transparent artwork. Motifs remain outside the central reading and form column.

## Opening sequence

[Envelope layers](../src/components/invitation/envelope/envelope.tsx) share the original cover artwork and envelope coordinate system. The back and lined interior sit behind the card. The clipped front pocket and folded edges occlude the card as it rises. The hinge holds separate front and back paper faces. The seal is the accessible opening button.

The [opening timeline](../src/components/invitation/envelope/use-envelope-opening.ts) uses one coordinated Web Animations clock. The tap compresses the seal briefly. The existing silk canvas then loosens the ribbon in two continuously deforming halves. The wax lifts, tips and moves aside. The top flap rotates around its hinge with a perspective and angle sized to the viewport. The card emerges behind the pocket, clears it and moves forward. Its name placement guides the paper-to-page handoff into the first invitation chapter. The opening completes in about 3.65 seconds, independent of audio readiness. Reduced motion uses a 220 ms cover reveal.

Completed layers hold their last keyframe through the reveal. The same opening keeps running if the guest switches languages over it. The timing and ribbon controls are in [animations.ts](../src/config/animations.ts). The PWA asset cache is now `omar-reem-v6`.

## Local playback

The supplied `Addash kan fi nass (Piano Solo) - قديش كان في ناس بيانو صولو.mp3` is 3,821,328 bytes, with stereo MP3 audio at 44.1 kHz and a duration of 159.15 seconds. The local fallback is a byte-for-byte copy at `public/audio/addash-kan-fi-nass-piano-solo.mp3`. To prepare it on a fresh checkout, run the following from the project root with the supplied original present.

```sh
mkdir -p public/audio
cp 'Addash kan fi nass (Piano Solo) - قديش كان في ناس بيانو صولو.mp3' public/audio/addash-kan-fi-nass-piano-solo.mp3
npm run dev
```

For the local production build, run `npm run build` and then `INVITATION_LOCAL_AUDIO=1 npm start`. Both copies are ignored by Git. The Vercel build uses the Firebase path.

One native audio element requests metadata before interaction, which also resolves the Firebase redirect when configured. The seal handler calls native `play()` directly. The audio fades in over 1.4 seconds to 70% on browsers that support setting volume. The music control pauses and resumes the same player, and looping is native. The player retains its state through scrolling, language changes and form interactions. Browser playback blocks leave the play control available. Media errors are distinguished from Storage setup, missing objects, permission issues and download-token errors without stopping the invitation.

## Production audio

The official recording lives in the `omar-and-reem.firebasestorage.app` bucket at `invitation/music/addash-kan-fi-nass-piano-solo.mp3`. Its SHA-256 is `1d02c0ab4c6fc17bde7d9ff02ccc1c82ab469bd7e849d45be1b093537d5234c2`.

The Vercel Node.js route at `/api/music` reads the object's metadata using the server-only Firebase configuration and returns a 307 redirect with `Cache-Control: no-store`. Firebase serves the recording as `audio/mpeg` and returns HTTP 206 for valid byte-range requests. The service worker excludes the route and recording.

The project uses a Firebase download token for the guest audio URL. [Firebase Cloud Storage download documentation](https://firebase.google.com/docs/storage/web/download-files)

## Verification and recordings

Lint, TypeScript and the production build passed. Chromium covered 375 × 667, 390 × 844, 393 × 852, 430 × 932, 768 × 1024 and 1440 × 900. WebKit covered 375 × 667, 390 × 844 and 1440 × 900, including a reduced-motion check. Timed captures and slow motion frames were used to verify that the wax and silk stay released, and that the pocket hides both the front and the bottom of the card until it clears. Chromium opened the invitation from the production PWA cache with networking disabled.

Browser tests of the local invitation verified early playback, a single audio instance, uninterrupted playback during a language change, pause and resume at the same position, looping, manual recovery after an autoplay block, and the invitation opening when audio failed. The Storage emulator returned the same MP3 checksum and an HTTP 206 range response.

The local `docs/physical-envelope-preview/` directory contains `physical-envelope-storyboard.jpg` and `physical-letter-opening.mp4`. The recording captures browser visuals without an audio track.
