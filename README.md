# Shri Vishwamitra Ayurved & Panchakarma Clinic

Website for the clinic in Yavatmal, in Marathi (default), Hindi and English.
Next.js App Router, TypeScript, Tailwind CSS, next-intl and MongoDB.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3000. No database or API key is needed: without `MONGODB_URI` the site reads the seed data in `src/data`.

To use MongoDB, copy `.env.example` to `.env.local`, fill in `MONGODB_URI` and `APP_SECRET`, and run `npm run db:seed`.
The seed adds missing records only. It never overwrites existing ones.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Local site |
| `npm run check` | Type-check, lint, tests and production build |
| `npm test` | Tests. The first run downloads a MongoDB binary for the database tests |
| `npm run db:seed` | Add missing seed records to MongoDB |

## Where things are

| Path | Contents |
| --- | --- |
| `src/data` | Seed facts, concerns and drafts |
| `src/messages` | Interface text in three languages. A missing key is a type error |
| `src/lib/content.ts` | The only way public pages read content. Returns cleared records only |
| `src/lib/publishing.ts` | The rule for what is public |
| `src/lib/nav.ts` | Menu links, and the routes that still show "being prepared" |
| `src/app/globals.css` | Colours, type sizes and motion |

## Enquiries

- The contact and package forms save to the `enquiries` collection. Until the admin panel exists (phase 4), read them in MongoDB Atlas. **Nobody is notified of a new one yet.**
- Without `MONGODB_URI`, `npm run dev` accepts an enquiry and discards it. In production the form shows an error and asks the visitor to call.
- Each mobile can send three an hour and each IP address ten. The IP address comes from `x-real-ip` or `x-forwarded-for`, so host the site where the platform sets these itself, as Vercel does.

## Publishing rules

- A record is public only when `status` is `published` **and** `legalStatus` is `publish`.
- `HOLD` conditions from the flyer are stored as drafts. Do not publish one without written approval from the doctor and a lawyer.
- A treatment also needs "who should avoid it", `reviewedBy` and `reviewedAt`. A package needs "who should avoid it" and must not be a sample.
- `npm run dev` shows unconfirmed treatments and packages with a "Draft" label. `HOLD` items never show, even there.
- Patient videos are hidden in production until consent and a content check are recorded. They are not in Git, because this repository is public.
- Facts the clinic still has to supply are in [docs/CONTENT_NEEDED.md](docs/CONTENT_NEEDED.md).

## Progress

- [x] Phase 1, Foundation: tokens, fonts, languages, database, seed data, header, footer, bottom bar, home page
- [x] Phase 2, Content: treatments, concerns, doctor, clinic, contact, packages, quiz, SEO
- [ ] Phase 3, Booking: slots, holds, OTP, manage link, reminders
- [ ] Phase 4, Admin
- [ ] Phase 5, Launch: video consultation, reviews, blog, accessibility, performance and security review
