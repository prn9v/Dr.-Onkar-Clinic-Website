# Shri Vishwamitra Ayurved & Panchakarma Clinic

Website for the clinic in Yavatmal, in Marathi (default), Hindi and English.
Next.js App Router, TypeScript, Tailwind CSS, next-intl and MongoDB.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. No database or API key is needed: without `MONGODB_URI` the site reads the seed data in `src/data`.

Booking needs a database. To try it without setting one up, run `npm run demo`: the whole site with a temporary database, and everything thrown away when you stop it.

To use MongoDB, copy `.env.example` to `.env.local`, fill in `MONGODB_URI` and `APP_SECRET`, and run `npm run db:seed`.
The seed adds missing records only. It never overwrites existing ones.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Local site |
| `npm run demo` | Local site with booking and a temporary database |
| `npm run check` | Type-check, lint, tests and production build |
| `npm test` | Tests. The first run downloads a MongoDB binary for the database tests |
| `npm run test:e2e` | Booking, video, the admin panel and automatic accessibility checks, in Chrome. Run `npm run build` first |
| `npm run admin:create` | Add the first owner of the admin panel |
| `npm run whatsapp -- check` | Shows the connected WhatsApp number. `templates` creates the message templates and shows their status, `register` registers a real number |
| `npm run launch:check` | Lists what is missing before launch. Changes nothing |
| `npm run db:seed` | Add missing seed records to MongoDB |

## Admin panel

The panel is at `/admin`, in Marathi and English. How to use it: [मराठी](docs/ADMIN_GUIDE.mr.md), [English](docs/ADMIN_GUIDE.en.md).

- To look around, run `npm run demo`. The terminal prints a login for each role.
- For the real site, set `MONGODB_URI`, `APP_SECRET` and `NEXT_PUBLIC_SITE_URL`, then run `npm run admin:create` to add the first owner. It asks for the password in the terminal. The owner adds everyone else in the panel.
- Roles are in `src/lib/admin/roles.ts`. Every server action checks the login and the role again, so hiding a button is never the only protection.
- Editing saves a draft next to the live text. The doctor approves one exact version, and any later edit needs a new approval.
- The claim checker is a word list in `src/lib/admin/claims.ts`. It helps the doctor, but it cannot judge meaning.
- The doctor's photo is stored in MongoDB, because no Cloudinary account exists yet.
- The log records who changed what. It never holds a patient's name, mobile number or concern.

## Where things are

| Path | Contents |
| --- | --- |
| `src/data` | Seed facts, concerns and drafts |
| `src/messages` | Interface text in three languages. A missing key is a type error |
| `src/lib/content.ts` | The only way public pages read content. Returns cleared records only |
| `src/lib/publishing.ts` | The rule for what is public |
| `src/lib/nav.ts` | Menu links |
| `src/app/globals.css` | Colours, type sizes and motion |

## Enquiries

- The contact and package forms save to the `enquiries` collection. Staff read them in the admin panel. **Nobody is notified of a new one yet,** so open the panel every day.
- Without `MONGODB_URI`, `npm run dev` accepts an enquiry and discards it. In production the form shows an error and asks the visitor to call.
- Each mobile can send three an hour and each IP address ten. The IP address comes from `x-real-ip` or `x-forwarded-for`, so host the site where the platform sets these itself, as Vercel does.

## Booking

- **Two modes.** `BOOKING_MODE` empty: no OTP and no Meta account. The patient's own WhatsApp opens with the request, staff approve or reject it in the admin, and staff's WhatsApp opens with the answer. A person always presses send. `BOOKING_MODE=otp`: everything below about OTPs and the `WHATSAPP_` settings applies.
- Without an OTP nobody has checked the mobile number. One number can have three open requests, and one IP address can make ten an hour.
- In OTP mode, without a database, `APP_SECRET` and a way to send the OTP, `/book` shows the clinic's phone and WhatsApp instead. So a public site cannot open booking by accident while messages are mocked.
- **OTPs and messages go out on WhatsApp only.** Without the `WHATSAPP_` settings they are mocked: the OTP is shown on the screen and messages are only noted in the terminal. How to connect it: [docs/WHATSAPP_SETUP.md](docs/WHATSAPP_SETUP.md).
- A slot is held for 10 minutes while the patient enters the OTP. A unique index in MongoDB makes a double booking impossible.
- Hours, slot length, breaks, notice and the number of days are in the `settings` record (first values in `src/data/clinic.ts`). Leave is a record in `closures`. Staff change both in the admin panel.
- Patients can move or cancel from their private link until two hours before. Opening the link never changes anything.
- `vercel.json` calls `/api/cron/reminders` every day at 10:00 in India for the next day's appointments. It needs `CRON_SECRET`. The same job deletes the details of people who did not finish booking, after a day.

## Video, reviews and blog

- **Video** is offered only when it is switched on, the doctor's degree and registration number are saved, and at least one weekday is chosen. The calls take place on an outside service; staff paste the link.
- **Reviews** come from Google when a visitor taps, and are never stored, as Google's terms require. Reviews that the claim checker flags are left out, and the page says so.
- **Articles** are written in the admin and need the doctor's approval. `/blog` is linked and listed for search engines only once there is one.

## Going live

Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). What was checked for security, and what is still open: [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md).

## Publishing rules

- A record is public only when `status` is `published` **and** `legalStatus` is `publish`.
- `HOLD` conditions from the flyer are stored as drafts. Do not publish one without written approval from the doctor and a lawyer.
- A treatment also needs "who should avoid it", `reviewedBy` and `reviewedAt`. A package needs "who should avoid it" and must not be a sample.
- `npm run dev` shows unconfirmed treatments and packages with a "Draft" label. `HOLD` items never show, even there.
- Patient videos are hidden in production until consent and a content check are recorded in `/admin`, **Reviews**. They are not in Git, because this repository is public.
- Facts the clinic still has to supply are in [docs/CONTENT_NEEDED.md](docs/CONTENT_NEEDED.md).

## Progress

- [x] Phase 1, Foundation: tokens, fonts, languages, database, seed data, header, footer, bottom bar, home page
- [x] Phase 2, Content: treatments, concerns, doctor, clinic, contact, packages, quiz, SEO
- [x] Phase 3, Booking: slots, holds, OTP, manage link, reminders (on WhatsApp)
- [x] Phase 4, Admin: login, roles, bookings, leave, content with approval, claim checker, settings, users, log
- [x] Phase 5, Launch: video consultation, reviews, blog, accessibility, performance, security review, deployment guide
