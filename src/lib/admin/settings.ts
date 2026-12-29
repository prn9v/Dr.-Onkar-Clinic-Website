import "server-only";
import { z } from "zod";
import { doctor as seedDoctor } from "@/data/clinic";
import { getDoctor } from "@/lib/content";
import { hasCredentials } from "@/lib/booking/video";
import { addDays, fromIndia, indiaDate, weekday } from "@/lib/time";
import { DoctorModel, SettingsModel } from "@/models/content";
import { audit } from "./audit";
import { findClaims } from "./claims";
import { AdminError, assertCan } from "./errors";
import { can, type Actor } from "./roles";
import { activeBookings, describeBookings } from "./schedule";

/** Video bookings that a change would leave without a video day. Nothing is cancelled: staff call the patients. */
async function checkVideoBookings(videoDays: number[], confirmed: FormDataEntryValue | null, now = new Date()) {
  const affected = (await activeBookings({ mode: "video", startAt: { $gt: now } }, now)).filter((a) => !videoDays.includes(weekday(indiaDate(a.startAt))));
  if (affected.length && confirmed !== "yes") throw new AdminError("affected", describeBookings(affected));
}

/** For short public texts outside the content editor: the same rule, a doctor and a recorded reason. Returns the note for the log. */
function checkClaims(actor: Actor, texts: (string | undefined)[], reason: FormDataEntryValue | null) {
  const claims = findClaims(texts);
  if (!claims.length) return undefined;
  if (!can(actor, "approve")) throw new AdminError("flaggedDoctor", claims);
  const why = typeof reason === "string" ? reason.trim().slice(0, 500) : "";
  if (why.length < 10) throw new AdminError("flagged", claims);
  return `${claims.join(", ")}: ${why}`;
}

const text = (max: number) => z.string().trim().max(max).default("");
const required = (max: number) => z.string().trim().min(2).max(max);
const day = z.union([z.literal(""), z.iso.date()]).default("");
const link = (pattern: RegExp) => z.string().trim().regex(pattern);

const localized = (values: Record<string, string>, name: string) => {
  const mr = values[`${name}.mr`];
  return mr ? { mr, ...(values[`${name}.hi`] && { hi: values[`${name}.hi`] }), ...(values[`${name}.en`] && { en: values[`${name}.en`] }) } : undefined;
};

const settingsInput = z.object({
  phoneDisplay: z.string().trim().regex(/^\+\d[\d ]{9,18}$/),
  whatsappUrl: link(/^https:\/\/(wa\.me|api\.whatsapp\.com)\/\S+$/),
  email: z.email(),
  instagramClinic: z.string().trim().regex(/^[\w.]{1,30}$/), instagramDoctor: z.string().trim().regex(/^[\w.]{1,30}$/),
  "address.mr": required(200), "address.hi": text(200), "address.en": text(200), mapQuery: required(200),
  "notice.mr": text(300), "notice.hi": text(300), "notice.en": text(300),
  "offer.mr": text(300), "offer.hi": text(300), "offer.en": text(300), offerFrom: day, offerTo: day,
});

export async function saveSettings(actor: Actor, data: FormData) {
  assertCan(actor, "manage");
  const input = settingsInput.parse(Object.fromEntries(data));
  const values = input as unknown as Record<string, string>;
  const note = checkClaims(actor, ["notice", "offer"].flatMap((n) => ["mr", "hi", "en"].map((l) => values[`${n}.${l}`])), data.get("reason"));
  const { offerFrom, offerTo } = input;
  const offerOn = data.get("offerOn") === "on";
  const offerText = localized(values, "offer");
  if (offerOn && (!offerFrom || !offerTo || !offerText || offerTo < offerFrom)) throw new AdminError("offerDates");
  const videoOn = data.get("video") === "on";
  if (videoOn && !hasCredentials(await getDoctor())) throw new AdminError("registration");
  if (!videoOn) await checkVideoBookings([], data.get("confirmed"));
  const holidayNotice = localized(values, "notice");
  const { phoneDisplay, whatsappUrl, email, instagramClinic, instagramDoctor, mapQuery } = input;
  await SettingsModel.updateOne({ key: "clinic" }, {
    $set: {
      phoneDisplay, phoneE164: phoneDisplay.replaceAll(" ", ""), whatsappUrl, email, instagramClinic, instagramDoctor, mapQuery, address: localized(values, "address"),
      openingOffer: { enabled: offerOn, ...(offerFrom && { startsAt: fromIndia(offerFrom) }), ...(offerTo && { endsAt: fromIndia(addDays(offerTo, 1)) }), ...(offerText && { text: offerText }) },
      "features.video": videoOn,
      ...(holidayNotice && { holidayNotice }),
    },
    ...(!holidayNotice && { $unset: { holidayNotice: 1 } }),
  }, { runValidators: true });
  await audit(actor, "settings", undefined, note);
}

export async function saveReviewsLink(actor: Actor, data: FormData) {
  assertCan(actor, "publish");
  const url = z.union([z.literal(""), link(/^https:\/\/(www\.google\.[a-z.]+|maps\.google\.[a-z.]+|google\.com|g\.page|maps\.app\.goo\.gl|share\.google|search\.google\.com)\/\S+$/)]).parse(String(data.get("url") ?? "").trim());
  const placeId = z.union([z.literal(""), z.string().regex(/^[\w-]{20,300}$/)]).parse(String(data.get("placeId") ?? "").trim());
  if (placeId && !url) throw new AdminError("invalid"); // Google requires a way to its own page
  const fields = { googleReviewsUrl: url, googlePlaceId: placeId };
  const keep = (filled: boolean) => Object.fromEntries(Object.entries(fields).filter(([, value]) => Boolean(value) === filled));
  await SettingsModel.updateOne({ key: "clinic" }, { $set: keep(true), $unset: keep(false) });
  await audit(actor, "reviews");
}

const doctorInput = z.object({
  "name.mr": required(80), "name.hi": text(80), "name.en": required(80), "title.mr": required(120), "title.hi": text(120), "title.en": text(120),
  qualifications: text(120), council: text(120), registrationNo: text(60),
  "experience.mr": text(120), "experience.hi": text(120), "experience.en": text(120), languages: text(120),
  fee: z.union([z.literal(""), z.coerce.number().int().min(0).max(100_000)]).default(""),
});

export async function saveDoctor(actor: Actor, data: FormData) {
  assertCan(actor, "publish");
  const input = doctorInput.parse(Object.fromEntries(data));
  const values = input as unknown as Record<string, string>;
  const note = checkClaims(actor, [input.qualifications, ...["title", "experience"].flatMap((n) => ["mr", "hi", "en"].map((l) => values[`${n}.${l}`]))], data.get("reason"));
  const fields: Record<string, unknown> = {
    name: localized(values, "name"), title: localized(values, "title"), experienceText: localized(values, "experience"),
    qualifications: input.qualifications, council: input.council, registrationNo: input.registrationNo,
    languages: input.languages ? input.languages.split(",").map((l) => l.trim()).filter(Boolean) : undefined,
    fee: input.fee === "" ? undefined : input.fee,
    videoDays: [0, 1, 2, 3, 4, 5, 6].filter((d) => data.get(`video.${d}`) === "on"),
  };
  const canVideo = hasCredentials(input);
  await checkVideoBookings(canVideo ? (fields.videoDays as number[]) : [], data.get("confirmed"));
  const isEmpty = (value: unknown) => value === undefined || value === "";
  const split = (empty: boolean) => Object.entries(fields).filter(([, value]) => isEmpty(value) === empty);
  await DoctorModel.updateOne({ slug: seedDoctor.slug }, { $set: Object.fromEntries(split(false)), $unset: Object.fromEntries(split(true).map(([key]) => [key, 1])) }, { runValidators: true });
  if (!canVideo) await SettingsModel.updateOne({ key: "clinic" }, { $set: { "features.video": false } });
  await audit(actor, "doctor", undefined, note);
}
