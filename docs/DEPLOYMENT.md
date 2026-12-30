# Putting the site online

Written for Vercel and MongoDB Atlas. Any other host works if it runs Node.js, sets `x-real-ip` itself and can call one address a day.

**What works on the first day:** everything, online booking included. Patients and staff send the booking messages in their own WhatsApp app, see step 7.

The clinic should own every account below: domain, Vercel, MongoDB Atlas, Google Cloud, WhatsApp Business.

## 1. Database

1. In MongoDB Atlas, create a cluster in AWS **Mumbai (ap-south-1)**.
2. Choose a paid tier with backups. The site will hold patients' names and mobile numbers, and backups on the free tier are only a preview feature.
3. Add a database user that can read and write **this database only**, with a long generated password.
4. Under network access, allow the host's addresses. Vercel has no fixed address on its ordinary plans, so `0.0.0.0/0` is the usual setting there. The password is then the only lock, so keep it long and private.
5. Copy the connection string and add the database name: `...mongodb.net/clinic?...`

## 2. Settings

Create `.env.launch` on your own computer. Git ignores it, and the local site does not read it. Never send it by chat or email.

| Name | Value |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://` and the domain, no slash at the end |
| `MONGODB_URI` | From step 1 |
| `APP_SECRET` | Random, see below. **Changing it later breaks every patient's booking link and signs out all staff** |
| `CRON_SECRET` | Random, and different from `APP_SECRET` |
| `GOOGLE_PLACES_API_KEY` | Optional, see step 6 |

Do not set `BOOKING_DEMO`. Make each random value with:

```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 3. First records and first login

Do this before the first deployment, because the build reads the pages from the database.
```
npm run db:seed -- .env.launch
npm run admin:create -- .env.launch
npm run launch:check -- .env.launch
```

`launch:check` changes nothing. It lists what must be fixed and what is still open.

## 4. Host

1. In Vercel, import the GitHub repository. Plan for the paid **Pro** plan: Hobby is meant for personal projects. Check its current terms before you rely on it for a clinic.
2. Add the values from step 2 for **Production** only. Preview deployments must not reach the real database.
3. Deploy. `vercel.json` already runs the server in Mumbai (`bom1`) and calls the reminder job daily at 10:00 am in India.
4. Add the domain and follow Vercel's DNS instructions. HTTPS is automatic. The site then tells browsers to use HTTPS only, for two years, on **all** subdomains too.

## 5. Check the live site

- [ ] The three languages, on a real phone with mobile data
- [ ] Phone, WhatsApp, Instagram and directions links
- [ ] Send one enquiry, and find it in `/admin`
- [ ] Publish a small change in `/admin`, and see it on the site
- [ ] Vercel, Cron Jobs: run the job once. While booking is closed it answers 503 "Booking is not set up"
- [ ] `/sitemap.xml` shows the real domain. Submit it in Google Search Console
- [ ] [PageSpeed Insights](https://pagespeed.web.dev), mobile: 90 or more in each category. `/book` scores lower for SEO while booking is closed, because it is hidden from search engines on purpose

## 6. Google reviews (optional)

1. The owner confirms which Google listing is the right one. Save its link in `/admin`, **Google reviews**. This alone shows the section with a link.
2. To let visitors read reviews on the site as well: in Google Cloud, enable **Places API (New)**, create a key restricted to that API, and set a daily quota and a budget alert. Google charges for requests.
3. Set `GOOGLE_PLACES_API_KEY` in Vercel, redeploy, and save the Place ID in the admin panel.

Google does not allow storing reviews, so the site cannot offer hand-picked ones.

## Patient videos (optional)

The two videos are not in the public GitHub repository, so the host does not have them.

1. Put the files in `public/media/patients` on your computer (see the README there).
2. Run `npm run videos:upload -- .env.launch`. It copies them to the clinic's database, about 19 MB. Nobody can see them yet.
3. When there is written consent from every person and somebody has listened to each video, tick both boxes in `/admin`, **Reviews**. See [CONTENT_NEEDED.md](CONTENT_NEEDED.md).

## 7. Opening online booking

The clinic's phone number in `/admin`, **Settings**, must be on WhatsApp, because patients' requests go there. Test one booking: request, **Approve**, press send. To close booking, add leave.

The rest of this step is only for automatic messages with an OTP. Set `BOOKING_MODE` to `otp` first.

1. Follow part 2 of [WHATSAPP_SETUP.md](WHATSAPP_SETUP.md): the clinic's number, business verification and approved templates.
2. Set `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` in Vercel for **Production** and redeploy. Booking opens by itself.
3. Test with your own mobile: OTP, request, approving and rejecting in `/admin`, moving, cancelling, and the reminder the next morning.
4. For video: enter the degree and registration number and choose the video days on the **Doctor** page, then switch video on in **Settings**.

## Later

- **Updates:** a push to `main` deploys. Run `npm run check` and `npm run test:e2e` first. In Vercel, **Instant Rollback** returns to the previous version.
- **Backups:** once every three months, restore a backup into a test cluster to be sure that it works.
- **Dependencies:** run `npm audit` and `npm outdated` every month.
- **Someone leaves:** untick **May sign in** for them. If they knew the settings above, change the database password and `CRON_SECRET`.
- **A secret leaks:** change it at once. For `APP_SECRET`, also send new links to patients with coming appointments.
