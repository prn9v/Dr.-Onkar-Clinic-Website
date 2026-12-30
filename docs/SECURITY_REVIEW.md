# Security review

Done on 29 December 2026 by the developer (Claude), on the code and a local production build. It is not an outside penetration test, and the live host has not been checked.

## In place

| Risk | Protection | Tested |
| --- | --- | --- |
| Foreign scripts | A content security policy on every page. Booking and admin pages use a new nonce for each request | Yes |
| Staff acting beyond their role | Every action and route checks the session **and** the role on the server | Yes |
| Password guessing | Argon2 hashes, 10 tries per login and 30 per IP address in 15 minutes | Yes |
| OTP guessing and message flooding | Hashed OTPs, few tries, limits by mobile and IP address | Yes |
| Fake requests without an OTP | Three open requests per mobile and ten an hour per IP address. Staff see that the number is unchecked and wait for the patient's WhatsApp message. Somebody determined can still block times | Yes |
| Guessing a booking link | The link is signed with `APP_SECRET`. A changed link shows nothing | Yes |
| Double booking | A unique index in the database | Yes |
| Held conditions or drafts going public | One filter for all public reads. Drafts are kept apart from live text | Yes |
| Personal details leaking | None in logs, page titles or the staff log. Booking pages send no referrer and are never cached | Yes |
| Dangerous links typed by staff | Meeting and reviews links must be `https://`. Text is shown as text, never as HTML | Yes |
| Bad uploads | 4 MB limit, real image check, converted to WebP | Yes |
| Google reviews | The key stays on the server, with limits per visitor and per day | Partly: with made-up answers from Google |
| Known holes in packages | `npm audit` reports none on the day of the review | Yes |

## Found and fixed in this review

- There was no content security policy.
- Video needed only the registration number. It now needs the degree too, because patients must see both first.
- The form checker tried to run code from text, which the new policy blocks. It is switched off.

## Accepted for now

- **Public pages allow inline scripts.** They are cached for speed, and a nonce cannot be cached. They show no personal data and no text typed by visitors.
- **Anyone can ask for free times** without a limit. The answer holds no personal data. Use the host's firewall if someone abuses it.
- **No second step at staff login.** Good passwords and separate logins matter.
- **A booking link works for whoever holds it.** It shows the time and reference, and allows moving or cancelling, but no name, mobile or health problem.

## Open before real patients use it

- [ ] A way to delete or export one patient's data on request. Today a developer has to do it in the database.
- [ ] How long appointments and enquiries are kept. The clinic and a lawyer decide, then automatic deletion can be added.
- [ ] A lawyer reads the privacy and terms pages.
- [ ] Database access, backups and secrets are set up as in [DEPLOYMENT.md](DEPLOYMENT.md).
- [ ] WhatsApp is tried with a real number. The sender is tested only with made-up answers from Meta. Its token stays on the server, and logs hold only Meta's error number.
