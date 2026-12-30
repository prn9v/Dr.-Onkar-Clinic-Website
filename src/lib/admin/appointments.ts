import "server-only";
import type { QueryFilter } from "mongoose";
import { z } from "zod";
import { PRIVACY_NOTICE_VERSION } from "@/data/policies";
import { isManual } from "@/lib/booking/manual";
import { notify, staffLink } from "@/lib/booking/notify";
import { ADULT_AGE, OTHER_CONCERN } from "@/lib/booking/schema";
import { findSlot, freeExpiredHold, isDuplicate, newReference } from "@/lib/booking/service";
import { getDoctor } from "@/lib/content";
import { mobileNumber } from "@/lib/enquiry";
import { DAY, fromIndia } from "@/lib/time";
import { AppointmentModel, MessageModel, PatientModel, type Appointment, type MessageRecord, type Patient } from "@/models/booking";
import { ConcernModel } from "@/models/content";
import { audit } from "./audit";
import { AdminError, assertCan } from "./errors";
import type { Actor } from "./roles";

export type BookingRow = Appointment & { patient: Patient | null; concernName?: { mr: string; en?: string } };

const id = z.string().regex(/^[a-f0-9]{24}$/);
const VISIBLE: QueryFilter<Appointment> = { status: { $nin: ["held", "expired"] } };

async function withPatients(appointments: Appointment[]): Promise<BookingRow[]> {
  const [patients, concerns] = await Promise.all([
    PatientModel.find({ _id: { $in: appointments.map((a) => a.patientId) } }).lean<Patient[]>(),
    ConcernModel.find({ slug: { $in: appointments.map((a) => a.concernId) } }).select("slug name").lean(),
  ]);
  return appointments.map((a) => ({
    ...a, patient: patients.find((p) => p._id.equals(a.patientId)) ?? null, concernName: concerns.find((c) => c.slug === a.concernId)?.name,
  }));
}

/** Bookings that start on the given days in India. */
export async function listBookings(actor: Actor, date: string, days = 1) {
  assertCan(actor, "bookings");
  const from = fromIndia(date);
  return withPatients(await AppointmentModel.find({ ...VISIBLE, startAt: { $gte: from, $lt: new Date(from.getTime() + days * DAY) } }).sort({ startAt: 1 }).lean<Appointment[]>());
}

export async function findBooking(actor: Actor, bookingId: string) {
  assertCan(actor, "bookings");
  if (!id.safeParse(bookingId).success) return null;
  const found = await AppointmentModel.findOne({ ...VISIBLE, _id: bookingId }).lean<Appointment>();
  return found ? (await withPatients([found]))[0]! : null;
}

/** Any meeting service, but always a secure web address. */
const meetingLink = z.string().trim().max(500).regex(/^https:\/\/[^\s/@]+\.[^\s/@]+(\/\S*)?$/);

const staffBooking = z.object({
  patientName: z.string().trim().min(2).max(80),
  age: z.coerce.number().int().min(0).max(120),
  mobile: mobileNumber,
  accompanyingAdult: z.string().trim().max(80).default(""),
  concern: z.string().max(80),
  source: z.enum(["phone", "walk_in"]),
  locale: z.enum(["mr", "hi", "en"]),
  startAt: z.iso.datetime(),
  mode: z.enum(["clinic", "video"]).default("clinic"),
  videoLink: z.union([z.literal(""), meetingLink]).default(""),
  // The caller has agreed that the clinic keeps these details and sends messages about the visit.
  consent: z.literal("on"),
});

/** A phone or walk-in booking. No OTP, and the notice period does not apply. The database still refuses a second booking of a slot. */
export async function addBooking(actor: Actor, data: FormData, now = new Date()) {
  assertCan(actor, "bookings");
  const input = staffBooking.parse(Object.fromEntries(data));
  if (input.age < ADULT_AGE && input.accompanyingAdult.length < 2) throw new AdminError("adult");
  const isVideo = input.mode === "video";
  if (isVideo && data.get("videoConsent") !== "on") throw new AdminError("videoConsent");
  if (input.concern !== OTHER_CONCERN && !(await ConcernModel.exists({ slug: input.concern, status: "published" }))) throw new AdminError("invalid");
  const { slot } = await findSlot(input.startAt, now, { staff: true, mode: input.mode });
  if (!slot) throw new AdminError("taken");
  const { slug: doctorId } = await getDoctor();
  await freeExpiredHold(doctorId, slot.startAt, now);
  const patient = await PatientModel.create({
    name: input.patientName, mobileE164: input.mobile, age: input.age, ageRecordedAt: now,
    consents: ["booking", ...(isVideo ? ["video"] : [])].map((purpose) => ({ purpose, granted: true, noticeVersion: PRIVACY_NOTICE_VERSION, at: now })),
  });
  try {
    const booked = await AppointmentModel.create({
      ...slot, reference: newReference(), doctorId, patientId: patient._id, concernId: input.concern, mode: input.mode, videoLink: (isVideo && input.videoLink) || undefined, locale: input.locale,
      source: input.source, accompanyingAdult: input.accompanyingAdult || undefined, status: "confirmed", occupiesSlot: true,
    });
    await audit(actor, "book", booked.reference);
    await notify("confirmation", booked);
    return booked._id.toString();
  } catch (error) {
    await PatientModel.deleteOne({ _id: patient._id });
    if (isDuplicate(error, "startAt")) throw new AdminError("taken");
    throw error;
  }
}

async function change(bookingId: unknown, filter: QueryFilter<Appointment>, update: object) {
  const changed = await AppointmentModel.findOneAndUpdate({ _id: id.parse(bookingId), ...filter }, update, { returnDocument: "after" }).lean<Appointment>();
  if (!changed) throw new AdminError("changed");
  return changed;
}

/** Tells the patient. In manual mode the answer is the address that opens WhatsApp with the message, for staff to send. */
async function tell(kind: MessageRecord["kind"], appointment: Appointment) {
  await notify(kind, appointment);
  const patient = isManual() ? await PatientModel.findById(appointment.patientId).lean<Patient>() : null;
  return patient ? staffLink(kind, appointment, patient) : undefined;
}

/** Website bookings that wait for the clinic. One whose time has passed stays here until somebody rejects it. */
export async function pendingBookings(actor: Actor) {
  assertCan(actor, "bookings");
  return withPatients(await AppointmentModel.find({ status: "pending" }).sort({ startAt: 1 }).lean<Appointment[]>());
}

/** The time is part of the request, because the patient may have moved the booking since staff opened the page. */
const requestAt = (startAt: unknown): QueryFilter<Appointment> => ({ status: "pending", startAt: new Date(z.iso.datetime().parse(startAt)) });

export async function approveBooking(actor: Actor, bookingId: unknown, startAt: unknown, now = new Date()) {
  assertCan(actor, "bookings");
  const request = requestAt(startAt);
  if (request.startAt as Date <= now) throw new AdminError("passed");
  const approved = await change(bookingId, request, { status: "confirmed" });
  await audit(actor, "approveBooking", approved.reference);
  return tell("confirmation", approved);
}

export async function rejectBooking(actor: Actor, bookingId: unknown, startAt: unknown) {
  assertCan(actor, "bookings");
  const rejected = await change(bookingId, requestAt(startAt), { status: "rejected", occupiesSlot: false });
  await audit(actor, "rejectBooking", rejected.reference);
  return tell("rejection", rejected);
}

export async function cancelByStaff(actor: Actor, bookingId: unknown) {
  assertCan(actor, "bookings");
  const cancelled = await change(bookingId, { status: "confirmed" }, { status: "cancelled", occupiesSlot: false });
  await audit(actor, "cancel", cancelled.reference);
  return tell("cancellation", cancelled);
}

export async function moveByStaff(actor: Actor, bookingId: unknown, startAt: unknown, now = new Date()) {
  assertCan(actor, "bookings");
  const current = await AppointmentModel.findById(id.parse(bookingId)).select("mode").lean<Appointment>();
  const { slot } = await findSlot(z.iso.datetime().parse(startAt), now, { staff: true, except: id.parse(bookingId), mode: current?.mode });
  if (!slot) throw new AdminError("taken");
  await freeExpiredHold((await getDoctor()).slug, slot.startAt, now);
  try {
    const moved = await change(bookingId, { status: "confirmed" }, { $set: { ...slot, reminder: { state: "pending", attempts: 0 } } });
    await audit(actor, "move", moved.reference);
    await notify("reschedule", moved);
  } catch (error) {
    if (isDuplicate(error, "startAt")) throw new AdminError("taken");
    throw error;
  }
}

/** Saves the meeting link and sends it to the patient. An empty box removes it. The link itself stays out of the log. */
export async function saveVideoLink(actor: Actor, bookingId: unknown, link: unknown) {
  assertCan(actor, "bookings");
  const videoLink = z.union([z.literal(""), meetingLink]).parse(link);
  const saved = await change(bookingId, { status: "confirmed", mode: "video" }, videoLink ? { $set: { videoLink } } : { $unset: { videoLink: 1 } });
  await audit(actor, "videoLink", saved.reference);
  if (videoLink) await notify("videoLink", saved);
}

/** Video consultations in the next 24 hours, or running now, that patients cannot join yet. */
export async function missingVideoLinks(actor: Actor, now = new Date()) {
  assertCan(actor, "bookings");
  return withPatients(await AppointmentModel.find({ status: "confirmed", mode: "video", videoLink: { $exists: false }, endAt: { $gt: now }, startAt: { $lte: new Date(now.getTime() + DAY) } }).sort({ startAt: 1 }).lean<Appointment[]>());
}

/** Completed and no-show only once the visit should have begun. "confirmed" undoes a wrong tap. */
export async function markBooking(actor: Actor, bookingId: unknown, status: unknown, now = new Date()) {
  assertCan(actor, "bookings");
  const next = z.enum(["completed", "no_show", "confirmed"]).parse(status);
  const filter = next === "confirmed" ? { status: { $in: ["completed", "no_show"] } } : { status: "confirmed", startAt: { $lte: now } };
  const marked = await change(bookingId, filter as QueryFilter<Appointment>, { status: next });
  await audit(actor, "mark", marked.reference, next);
}

export interface OpenMessage { id: string; kind: MessageRecord["kind"]; booking: BookingRow }

/** The answer that each message belongs to. After another change it would tell the patient something wrong. */
const FITS: Record<MessageRecord["kind"], Appointment["status"]> = {
  request: "pending", confirmation: "confirmed", rejection: "rejected", reschedule: "confirmed", cancellation: "cancelled", reminder: "confirmed", videoLink: "confirmed",
};

/** Manual mode: messages that nobody has sent yet, for all bookings or for one. */
export async function messagesToSend(actor: Actor, bookingId?: string, now = new Date()) {
  assertCan(actor, "bookings");
  if (!isManual()) return [];
  return (await openMessages("toSend")).flatMap(({ id: messageId, kind, booking }) => {
    if (bookingId && booking._id.toString() !== bookingId) return [];
    if (!booking.patient || booking.status !== FITS[kind] || (booking.status === "confirmed" && booking.startAt <= now)) return [];
    return [{ id: messageId, kind, booking, link: staffLink(kind, booking, booking.patient) }];
  });
}

/** Messages whose last attempt failed and that nobody has dealt with. */
export async function failedMessages(actor: Actor): Promise<OpenMessage[]> {
  assertCan(actor, "bookings");
  return openMessages("failed");
}

async function openMessages(state: MessageRecord["state"]): Promise<OpenMessage[]> {
  const last = await MessageModel.aggregate<{ _id: { appointmentId: Appointment["_id"]; kind: MessageRecord["kind"] }; id: Appointment["_id"]; state: string; handled?: boolean }>([
    { $match: { createdAt: { $gte: new Date(Date.now() - 14 * DAY) } } },
    { $sort: { createdAt: 1, _id: 1 } },
    { $group: { _id: { appointmentId: "$appointmentId", kind: "$kind" }, id: { $last: "$_id" }, state: { $last: "$state" }, handled: { $last: "$handled" } } },
    { $match: { state, handled: { $ne: true } } },
  ]);
  const rows = await withPatients(await AppointmentModel.find({ _id: { $in: last.map((m) => m._id.appointmentId) } }).lean<Appointment[]>());
  return last.flatMap((m) => {
    const booking = rows.find((row) => row._id.equals(m._id.appointmentId));
    // "We received your request" is wrong once the clinic has answered.
    const outdated = m._id.kind === "request" && booking?.status !== "pending";
    return booking && !outdated ? [{ id: m.id.toString(), kind: m._id.kind, booking }] : [];
  });
}

export async function resendMessage(actor: Actor, messageId: unknown) {
  assertCan(actor, "bookings");
  const message = await MessageModel.findById(id.parse(messageId)).lean();
  const appointment = message && (await AppointmentModel.findById(message.appointmentId).lean<Appointment>());
  if (!message || !appointment) throw new AdminError("notFound");
  await audit(actor, "resend", appointment.reference, message.kind);
  if (!(await notify(message.kind, appointment, { attempt: message.attempt + 1 }))) throw new AdminError("notSent");
}

export async function settleMessage(actor: Actor, messageId: unknown) {
  assertCan(actor, "bookings");
  await MessageModel.updateOne({ _id: id.parse(messageId) }, { handled: true });
}
