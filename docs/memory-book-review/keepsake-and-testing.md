# Omar & Reem’s memory book

Open the invitation envelope and tap the couple’s names five times within five seconds. The glow leads to the lock screen. The same gesture works on the Arabic names. Use the couple’s PIN to open the book. Use **Lock Our Little Secret** to end access on the device or **Back to Our Invitation** to return to the open invitation.

The collection shows a count of letters. Guests with more than one eligible message can contribute more than one letter. The couple can unfold individual notes, read all letters, or ask for a random unread letter. Refresh checks for new messages, and the open book also checks once a minute while visible.

## Retrieval and protection

The server checks the PIN using a peppered HMAC verifier and a constant-time comparison. The raw PIN stays outside the source, browser, and Vercel settings. Firestore transactions count the failed attempts across instances, with five attempts per network and an additional global budget in a 15-minute window. An authenticated 45-minute session uses a signed, Secure, HttpOnly, SameSite=Strict cookie backed by a revocable Firestore record. The API validates the session every time it serves messages. The lock action revokes that record, discards active client data, and notifies open tabs.

The wedding date is public and makes the PIN guessable. These controls limit repeated guesses and protect session handling. The same lock screen can use a less predictable private PIN by rotating its server-side verifier.

Firestore is the source of truth. The reader uses only the name, original message, optional date, and a derived letter identifier. The Google Sheets fallback considers legacy rows from before the identity-based RSVP rollout. It excludes rows with Firestore counterparts and later synchronization copies. Empty messages, drafts, deleted records, and explicitly marked test messages are excluded. Responses from attending and declining guests qualify.

Guest text is rendered as plain text with its original language, line breaks, and punctuation. The private routes and APIs opt out of indexing and caching. Static page markup holds the empty lock shell and design assets. The service worker bypasses the private routes and API calls.

## Enable a private testing window

Run these commands from the existing project checkout with the authorized Firebase Admin credentials. The script uses Application Default Credentials or the existing local service-account file. The commands update a private Firestore control, so changes take effect without a deployment.

1. Run `npm run rsvp:test:enable`. This creates a two-hour window and writes a single-use access link to `~/.config/omar-reem-invitation/rsvp-testing-link.txt`. The link is valid for 30 minutes and the file is readable only by its owner. You can provide a different private output path after `--`.
2. Open that link in a separate browser profile and choose **Test the Invitation**. The guestbook identifies the testing session. Submit a reply, choose **Test another reply** in the inline confirmation, and repeat.
3. Open **RSVP Testing** from the testing banner, then choose **Preview Test Letters**. This preview displays only messages sent through that individual tester session.
4. Run `npm run rsvp:test:disable` to revoke all tester grants and sessions. Run `npm run rsvp:test:status` to confirm the switch is off. If you used a custom link file, pass the same path after `--` to remove it safely.

The server requires the authorized tester cookie and a binding issued to the test form. It stores repeatable replies under a dedicated Firestore test run, marks them as test data, and deduplicates request retries. Genuine replies continue to use the existing one-time identity and Sheets synchronization throughout the testing window. A stale test form fails closed when the window ends.

## Artwork and review

The built-in image generator created a front-facing antique champagne-brass padlock with an engraved olive sprig and heart-shaped keyhole on transparent alpha. Its two optimized layers are `public/assets/keepsake/lock-body.webp` and `public/assets/keepsake/lock-shackle.webp`. The shackle moves independently of the lock body. Screenshots and recordings of letter content use synthetic review data.
