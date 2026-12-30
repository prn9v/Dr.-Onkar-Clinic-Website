# Information needed from the clinic

Nothing here is guessed on the site. Missing facts are hidden or shown as a labelled placeholder.

## Patient videos: needed before they can go live

Two videos were supplied. They are wired into the home page but hidden in production. For each one:

- [ ] Written consent from **every** person shown, covering use on the website. Appearing on Instagram is not the same consent. Video 1 shows one person, video 2 shows two.
- [ ] Someone listens to the whole video and confirms that nobody promises a cure or talks about a `HOLD` condition. The audio has **not** been checked.
- [ ] The doctor and a lawyer agree that patient testimonials may be used.
- [ ] Original video files. The current ones are screen recordings with Instagram's text and timer on top.

Then run `npm run videos:upload -- .env.launch` (it copies the files to the clinic's private database) and tick both boxes in `/admin`, **Reviews**.

## Doctor

- [ ] Degree, council and registration number (hidden until supplied)
- [ ] What "40 years" on the flyer refers to, and the doctor's own years of experience (not published)
- [ ] Languages spoken
- [ ] Consultation fee, for clinic and for video
- [ ] A clinic portrait in daylight. The current photo was taken in a lounge and is cropped to 560 px
- [ ] Approval of the introduction on the home page

## Clinic

- [ ] Original logo file (the name is shown as text, and the browser tab has a plain green tile)
- [ ] Photos: reception, consulting room, Panchakarma room (names and folder: [public/images/clinic](../public/images/clinic/README.md)), herbs
- [ ] Google Maps pin, Place ID and parking details (the map searches for the address for now)
- [ ] Sunday closure (shown as closed), lunch break and slot length. Booking uses 30 minutes and no break until confirmed
- [ ] Booking rules: 2 hours of notice, 14 days ahead, online changes until 2 hours before
- [ ] Instagram name. The flyer prints `shri_vishwamitra_ayurved`; the clinic's own videos show `shree_vishwamitra_ayurved`. The site uses the second
- [ ] Nagpur and Pune addresses and visiting days, if active
- [ ] Licence position for in-house medicines (mentioned on the home page, no sale)
- [ ] Opening offer: dates and rates (switched off)
- [ ] Domain name, owned by the clinic

## Admin panel

- [ ] Who gets a login, and with which role: owner, doctor or reception
- [ ] Whether the owner is also the doctor. Only a doctor can approve medical text
- [ ] The right Google reviews listing, and its Place ID if reviews should also open on the site
- [ ] Whether to offer video, on which weekdays, and with which meeting service. Needs the degree and registration number first

## Messages: needed before booking can open to the public

- [ ] A WhatsApp Business account, and Meta's approval of the templates in [MESSAGE_TEMPLATES.md](MESSAGE_TEMPLATES.md)
- [ ] A mobile number for the site's messages that is **not** in use on WhatsApp, and the papers for Meta's business verification. See [WHATSAPP_SETUP.md](WHATSAPP_SETUP.md)

## Treatments and conditions

- [ ] Which therapies the clinic offers, with price, duration and who should avoid them (eight drafts stored)
- [ ] Panchakarma package details (three samples stored, unpublished)
- [ ] Decision by the doctor and a lawyer on every `HOLD` condition in `src/data/concerns.ts`
- [ ] Suvarnaprashan: age limits, safety information and dates (`HOLD`, not on the site)
- [ ] Whether to cover stress and sleep, which is not on the flyer

## Doctor's approval needed before launch

- [ ] The four concern pages (`src/data/concern-details.ts`). Each page says that the doctor has not reviewed it until `reviewedBy` and `reviewedAt` are set in `src/data/concerns.ts`
- [ ] The ten quiz questions, descriptions and tips (`src/data/quiz.ts`, then set `QUIZ_APPROVED` to `true`)
- [ ] The short descriptions of the eight therapies (`src/data/clinic.ts`, drafts)

## Lawyer's approval needed before launch

- [ ] Privacy and terms pages (`src/data/policies.ts`), including how long enquiries and appointments are kept, which the text does not say yet

## Text

- [ ] A fluent Marathi and a fluent Hindi reader check `src/messages/mr.json` and `hi.json`, the concern pages, the quiz and the policies
