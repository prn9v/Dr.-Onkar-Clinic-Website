import "server-only";
import { randomInt } from "node:crypto";
import { PRIVACY_NOTICE_VERSION } from "@/data/policies";
import { getConcerns, getDoctor, getSettings } from "@/lib/content";
import { keyedHash, readToken, safeEqual, signToken } from "@/lib/crypto";
import { connectDb } from "@/lib/db";
import { allowAttempt } from "@/lib/rate-limit";
import { HOUR, MINUTE, weekday } from "@/lib/time";
import { AppointmentModel, ClosureModel, OtpChallengeModel, PatientModel, type Appointment, type Patient } from "@/models/booking";
import { isManual } from "./manual";
import { deliver, isBookingReady, isTestMode } from "./messaging";
import { manageToken, notify, requestLink } from "./notify";
import { holdSchema, OTHER_CONCERN } from "./schema";
import { bookingRange, buildAvailability, nearestSlots, slotMinutesOn, type DayView, type SlotView } from "./slots";
import { videoDaysOf } from "./video";

const HOLD_MS = 10 * MINUTE;
const OTP_MS = 5 * MINUTE;
const OTP_ATTEMPTS = 5;
export const RESEND_MS = 30_000;
/** Without an OTP, one number must not be able to fill the calendar. Three are enough for a family. */
const OPEN_REQUESTS = 3;

type Fail<E extends string> = { ok: false; error: E };
type Taken = { ok: false; error: "taken"; alternatives: SlotView[] };
/** "token" means that the request is already with the clinic, because no OTP is needed. */
export type HoldResult = { ok: true; hold: string; testCode?: string } | { ok: true; token: string } | Taken | Fail<"invalid" | "rate" | "unavailable">;
export type ResendResult = { ok: true; testCode?: string } | Fail<"wait" | "rate" | "expired" | "unavailable">;
export type ConfirmResult = { ok: true; token: string } | { ok: false; error: "wrong"; left: number } | Fail<"locked" | "expired" | "unavailable">;
export type ChangeResult = { ok: true } | Taken | Fail<"late" | "gone" | "unavailable">;

const fail = <E extends string>(error: E): Fail<E> => ({ ok: false, error });
export const isDuplicate = (error: unknown, field: string) => {
  const e = error as { code?: number; keyPattern?: Record<string, unknown> };
  return e?.code === 11000 && Boolean(e.keyPattern && field in e.keyPattern);
};

async function ready() {
  await connectDb();
  // The unique index must exist before the first booking.
  await AppointmentModel.init();
}

interface View {
  /** A booking whose own slot counts as free, because it is about to move. */
  except?: string;
  /** Staff can use the slot that is running now, and look further ahead. */
  staff?: boolean;
  /** Video consultations only take place on the days that the doctor chose. */
  mode?: Appointment["mode"];
}

export async function getAvailability(now = new Date(), { except, staff, mode }: View = {}): Promise<DayView[]> {
  await ready();
  const [settings, doctor] = await Promise.all([getSettings(), getDoctor()]);
  const rules = staff ? { ...settings.booking, minNoticeHours: -settings.booking.slotMinutes / 60, daysAhead: Math.max(30, settings.booking.daysAhead) } : settings.booking;
  const range = bookingRange(now, rules);
  const inRange = { startAt: { $lt: range.endAt }, endAt: { $gt: range.startAt } };
  const [closures, booked] = await Promise.all([
    ClosureModel.find({ ...inRange, doctorId: { $in: [null, doctor.slug] } }).lean(),
    AppointmentModel.find({
      ...inRange, doctorId: doctor.slug, occupiesSlot: true, ...(except && { _id: { $ne: except } }),
      $or: [{ status: { $ne: "held" } }, { holdExpiresAt: { $gt: now } }],
    }).select("startAt endAt").lean(),
  ]);
  const days = buildAvailability({ now, hours: settings.weeklyHours, rules, closures, booked });
  if (mode !== "video") return days;
  const videoDays = videoDaysOf(settings, doctor);
  return days.map((day) => (day.state === "closed" || videoDays.includes(weekday(day.date)) ? day : { ...day, state: "noVideo", slots: [] }));
}

const releaseHold = (id: string) =>
  AppointmentModel.updateOne({ _id: id, status: "held" }, { status: "expired", occupiesSlot: false });

/** An expired hold still sits in the unique index until this runs. */
export const freeExpiredHold = (doctorId: string, startAt: Date, now: Date) =>
  AppointmentModel.updateMany({ doctorId, startAt, status: "held", holdExpiresAt: { $lte: now } }, { status: "expired", occupiesSlot: false });

/** Finds the slot in the live list, which checks the grid, the notice, leave and overlaps in one place. */
export async function findSlot(startAt: string, now: Date, view?: View) {
  const iso = new Date(startAt).toISOString();
  const [days, settings] = await Promise.all([getAvailability(now, view), getSettings()]);
  const day = days.find((d) => d.slots.some((s) => s.startAt === iso));
  if (!day) return { days, slot: null };
  const start = new Date(iso);
  return { days, slot: { startAt: start, endAt: new Date(start.getTime() + slotMinutesOn(settings.booking, day.date) * MINUTE) } };
}

const taken = async (startAt: string, now: Date, view?: View): Promise<Taken> =>
  ({ ok: false, error: "taken", alternatives: nearestSlots(await getAvailability(now, view), startAt) });

export const newReference = () => `SV-${Array.from({ length: 6 }, () => "23456789ABCDEFGHJKMNPQRSTUVWXYZ"[randomInt(31)]).join("")}`;

async function openRequests(mobileE164: string, now: Date) {
  const patients = await PatientModel.find({ mobileE164 }).select("_id").lean();
  return AppointmentModel.countDocuments({ patientId: { $in: patients.map((p) => p._id) }, status: "pending", startAt: { $gt: now } });
}

/** Manual mode has no OTP step, so the request goes to the clinic at once. */
export async function createHold(input: unknown, ip: string, now = new Date()): Promise<HoldResult> {
  if (!isBookingReady()) return fail("unavailable");
  const parsed = holdSchema.safeParse(input);
  if (!parsed.success || parsed.data.details.website) return fail("invalid");
  const { concern, startAt, locale, details, previousHold } = parsed.data;
  if (concern !== OTHER_CONCERN && !(await getConcerns()).some((c) => c.slug === concern)) return fail("invalid");

  await ready();
  const allowed = await Promise.all([
    allowAttempt("hold-ip", ip, isManual() ? 10 : 30, HOUR, now.getTime()),
    allowAttempt("hold-mobile", details.mobile, 6, HOUR, now.getTime()),
  ]);
  if (allowed.includes(false)) return fail("rate");
  if (isManual() && (await openRequests(details.mobile, now)) >= OPEN_REQUESTS) return fail("rate");

  const previous = readToken("hold", previousHold);
  if (previous) await releaseHold(previous.id);

  const { slug: doctorId } = await getDoctor();
  const { mode } = details;
  const { slot } = await findSlot(startAt, now, { mode });
  if (!slot) return taken(startAt, now, { mode });
  await freeExpiredHold(doctorId, slot.startAt, now);

  const consent = (purpose: string, granted: boolean) => ({ purpose, granted, noticeVersion: PRIVACY_NOTICE_VERSION, at: now });
  const patient = await PatientModel.create({
    name: details.patientName, mobileE164: details.mobile, age: details.age, ageRecordedAt: now,
    consents: [consent("booking", true), consent("marketing", details.marketing), ...(mode === "video" ? [consent("video", true)] : [])],
  });

  const insert = () => AppointmentModel.create({
    ...slot, reference: newReference(), doctorId, patientId: patient._id, concernId: concern, mode, locale,
    bookedBy: details.forSomeoneElse ? details.bookedBy : undefined,
    accompanyingAdult: details.accompanyingAdult || undefined,
    occupiesSlot: true, ...(isManual() ? { status: "pending" } : { status: "held", holdExpiresAt: new Date(now.getTime() + HOLD_MS) }),
  });
  try {
    const held = await insert().catch((error: unknown) => {
      if (isDuplicate(error, "reference")) return insert();
      throw error;
    });
    if (isManual()) return { ok: true, token: manageToken(held) };
    const id = held._id.toString();
    const sent = await sendOtp(id, details.mobile, locale, now);
    if (!sent.ok) {
      await releaseHold(id);
      return fail(sent.error === "rate" ? "rate" : "unavailable");
    }
    return { ok: true, hold: signToken("hold", id), testCode: sent.testCode };
  } catch (error) {
    if (!isDuplicate(error, "startAt")) throw error;
    await PatientModel.deleteOne({ _id: patient._id });
    return taken(startAt, now, { mode });
  }
}

async function sendOtp(appointmentId: string, mobile: string, locale: Appointment["locale"], now: Date): Promise<ResendResult> {
  if (!(await allowAttempt("otp-mobile", mobile, 8, HOUR, now.getTime()))) return fail("rate");
  const code = String(randomInt(1_000_000)).padStart(6, "0");
  await OtpChallengeModel.init();
  try {
    // With a recent code the filter finds nothing, the insert hits the unique index, and the caller has to wait.
    await OtpChallengeModel.updateOne(
      { appointmentId, lastSentAt: { $lte: new Date(now.getTime() - RESEND_MS) } },
      { $set: {
        purpose: "booking", mobileHash: keyedHash("mobile", mobile), codeHash: keyedHash("otp", `${appointmentId}:${code}`),
        attempts: 0, lastSentAt: now, expiresAt: new Date(now.getTime() + OTP_MS),
      } },
      { upsert: true },
    );
  } catch (error) {
    if (isDuplicate(error, "appointmentId")) return fail("wait");
    throw error;
  }
  if (!(await deliver({ to: mobile, kind: "otp", locale, values: { code } }))) return fail("unavailable");
  return { ok: true, testCode: isTestMode() ? code : undefined };
}

export async function resendOtp(hold: unknown, ip: string, now = new Date()): Promise<ResendResult> {
  const token = readToken("hold", hold);
  if (!token) return fail("expired");
  await ready();
  if (!(await allowAttempt("otp-ip", ip, 30, HOUR, now.getTime()))) return fail("rate");
  const held = await AppointmentModel.findOne({ _id: token.id, status: "held", holdExpiresAt: { $gt: now } }).lean<Appointment>();
  const patient = held && (await PatientModel.findById(held.patientId).lean<{ mobileE164: string }>());
  if (!held || !patient) return fail("expired");
  return sendOtp(token.id, patient.mobileE164, held.locale, now);
}

export async function confirmHold(hold: unknown, code: unknown, now = new Date()): Promise<ConfirmResult> {
  const token = readToken("hold", hold);
  if (!token) return fail("expired");
  await ready();
  // Count the attempt before looking at the code, so that parallel guesses cannot pass the limit.
  const challenge = await OtpChallengeModel.findOneAndUpdate(
    { appointmentId: token.id, purpose: "booking", expiresAt: { $gt: now }, attempts: { $lt: OTP_ATTEMPTS } },
    { $inc: { attempts: 1 } },
    { returnDocument: "after" },
  ).lean();
  if (!challenge) {
    const locked = await OtpChallengeModel.exists({ appointmentId: token.id, expiresAt: { $gt: now } });
    return fail(locked ? "locked" : "expired");
  }
  if (typeof code !== "string" || !safeEqual(challenge.codeHash, keyedHash("otp", `${token.id}:${code}`))) {
    const left = OTP_ATTEMPTS - challenge.attempts;
    return left > 0 ? { ok: false, error: "wrong", left } : fail("locked");
  }
  // The code only proves the number. The clinic still has to accept the booking.
  const requested = await AppointmentModel.findOneAndUpdate(
    { _id: token.id, status: "held", occupiesSlot: true, holdExpiresAt: { $gt: now } },
    { $set: { status: "pending" }, $unset: { holdExpiresAt: 1 } },
    { returnDocument: "after" },
  ).lean<Appointment>();
  if (!requested) return fail("expired");
  await OtpChallengeModel.deleteOne({ appointmentId: token.id });
  await notify("request", requested);
  return { ok: true, token: manageToken(requested) };
}

export interface BookingView {
  reference: string;
  startAt: string;
  endAt: string;
  status: Exclude<Appointment["status"], "held" | "expired">;
  mode: Appointment["mode"];
  videoLink?: string;
  /** Manual mode: opens WhatsApp with the patient's request, while the clinic has not answered. */
  requestLink?: string;
  /** False once the time for online changes has passed. */
  canChange: boolean;
}

const CHANGEABLE: Appointment["status"][] = ["pending", "confirmed"];
const changeDeadline = async (now: Date) => new Date(now.getTime() + (await getSettings()).booking.changeCutoffHours * HOUR);

/** Only reads. Opening the link changes nothing. */
export async function getBooking(tokenText: unknown, now = new Date()): Promise<BookingView | null> {
  const token = readToken("manage", tokenText);
  if (!token) return null;
  await ready();
  const found = await AppointmentModel.findOne({ _id: token.id, tokenVersion: token.version, status: { $nin: ["held", "expired"] } }).lean<Appointment>();
  if (!found) return null;
  const waiting = found.status === "pending" && found.startAt > now;
  const patient = waiting && isManual() ? await PatientModel.findById(found.patientId).lean<Patient>() : null;
  return {
    requestLink: patient ? requestLink((await getSettings()).phoneE164, found, patient) : undefined,
    reference: found.reference, startAt: found.startAt.toISOString(), endAt: found.endAt.toISOString(),
    // Nobody accepted it in time, so the patient should not go on waiting.
    status: found.status === "pending" && !waiting ? "rejected" : (found.status as BookingView["status"]), mode: found.mode,
    videoLink: found.status === "confirmed" ? found.videoLink : undefined,
    canChange: CHANGEABLE.includes(found.status) && found.startAt > (await changeDeadline(now)),
  };
}

async function changeBooking(tokenText: unknown, now: Date, update: object) {
  const token = readToken("manage", tokenText);
  if (!token) return null;
  return AppointmentModel.findOneAndUpdate(
    { _id: token.id, tokenVersion: token.version, status: { $in: CHANGEABLE }, startAt: { $gt: await changeDeadline(now) } },
    update,
    { returnDocument: "after" },
  ).lean<Appointment>();
}

async function whyUnchanged(token: unknown, now: Date) {
  const booking = await getBooking(token, now);
  return fail(booking && CHANGEABLE.includes(booking.status) ? "late" : "gone");
}

export async function cancelBooking(token: unknown, now = new Date()): Promise<ChangeResult> {
  await ready();
  const cancelled = await changeBooking(token, now, { status: "cancelled", occupiesSlot: false });
  if (!cancelled) return whyUnchanged(token, now);
  // In manual mode staff would have to write to somebody who already knows.
  if (!isManual()) await notify("cancellation", cancelled);
  return { ok: true };
}

/** One update of the same record: if the new slot is taken, nothing changes and the old one stays. The clinic has to accept the new time. */
export async function rescheduleBooking(tokenText: unknown, startAt: unknown, now = new Date()): Promise<ChangeResult> {
  await ready();
  const id = readToken("manage", tokenText)?.id;
  if (!id || typeof startAt !== "string" || Number.isNaN(Date.parse(startAt))) return fail("gone");
  const view = { except: id, mode: (await AppointmentModel.findById(id).select("mode").lean<Appointment>())?.mode };
  const { slot } = await findSlot(startAt, now, view);
  if (!slot) return taken(startAt, now, view);
  await freeExpiredHold((await getDoctor()).slug, slot.startAt, now);
  try {
    const moved = await changeBooking(tokenText, now, { $set: { ...slot, status: "pending", reminder: { state: "pending", attempts: 0 } } });
    if (!moved) return whyUnchanged(tokenText, now);
    if (!isManual()) await notify("request", moved);
    return { ok: true };
  } catch (error) {
    if (isDuplicate(error, "startAt")) return taken(startAt, now, view);
    throw error;
  }
}
