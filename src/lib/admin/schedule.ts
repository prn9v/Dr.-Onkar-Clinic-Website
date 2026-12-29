import "server-only";
import type { Types } from "mongoose";
import { z } from "zod";
import { dayGrid, slotMinutesOn } from "@/lib/booking/slots";
import { getDoctor, getSettings } from "@/lib/content";
import { addDays, fromIndia, indiaDate, indiaTime } from "@/lib/time";
import type { BookingRules, OpeningHours } from "@/lib/types";
import { AppointmentModel, ClosureModel, type Appointment, type Closure } from "@/models/booking";
import { SettingsModel } from "@/models/content";
import { audit } from "./audit";
import { AdminError, assertCan } from "./errors";
import type { Actor } from "./roles";

export type ClosureRow = Closure & { _id: Types.ObjectId };

/** One line for each booking that a change would affect. */
export const describeBookings = (list: Appointment[]) => list.map((a) => `${indiaDate(a.startAt)} ${indiaTime(a.startAt)}, ${a.reference}`);

export const activeBookings = async (filter: object, now: Date) =>
  AppointmentModel.find({ ...filter, occupiesSlot: true, $or: [{ status: { $in: ["pending", "confirmed"] } }, { status: "held", holdExpiresAt: { $gt: now } }] }).sort({ startAt: 1 }).lean<Appointment[]>();

export function listClosures(actor: Actor, now = new Date()) {
  assertCan(actor, "bookings");
  return ClosureModel.find({ endAt: { $gt: now } }).sort({ startAt: 1 }).lean<ClosureRow[]>();
}

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const leave = z.object({
  from: z.iso.date(), to: z.union([z.literal(""), z.iso.date()]).default(""),
  start: z.union([z.literal(""), time]).default(""), end: z.union([z.literal(""), time]).default(""),
  reason: z.string().trim().max(120).default(""),
});

/** Blocks whole days, or some hours of one day. Bookings are not cancelled: staff see the list first and call the patients. */
export async function addClosure(actor: Actor, data: FormData, now = new Date()) {
  assertCan(actor, "bookings");
  const { from, to, start, end, reason } = leave.parse(Object.fromEntries(data));
  const partOfDay = Boolean(start || end);
  if (partOfDay && (!start || !end || (to && to !== from))) throw new AdminError("invalid");
  const startAt = fromIndia(from, start || "00:00");
  const endAt = partOfDay ? fromIndia(from, end) : fromIndia(addDays(to || from, 1));
  if (endAt <= startAt || endAt <= now || endAt.getTime() - startAt.getTime() > 92 * 86_400_000) throw new AdminError("invalid");
  const affected = await activeBookings({ startAt: { $lt: endAt }, endAt: { $gt: startAt } }, now);
  if (affected.length && data.get("confirmed") !== "yes") throw new AdminError("affected", describeBookings(affected));
  await ClosureModel.create({ doctorId: null, startAt, endAt, reason: reason || undefined });
  await audit(actor, "leave", partOfDay ? `${from} ${start}-${end}` : `${from}${to && to !== from ? ` - ${to}` : ""}`);
}

export async function removeClosure(actor: Actor, closureId: unknown) {
  assertCan(actor, "bookings");
  const removed = await ClosureModel.findByIdAndDelete(z.string().regex(/^[a-f0-9]{24}$/).parse(closureId)).lean<ClosureRow>();
  if (!removed) throw new AdminError("notFound");
  await audit(actor, "removeLeave", indiaDate(removed.startAt));
}

const rulesInput = z.object({
  slotMinutes: z.coerce.number().int().min(10).max(120), slotFrom: z.union([z.literal(""), z.iso.date()]).default(""),
  minNoticeHours: z.coerce.number().int().min(0).max(72), daysAhead: z.coerce.number().int().min(1).max(60), changeCutoffHours: z.coerce.number().int().min(0).max(72),
});

function readRanges(data: FormData, name: "hours" | "break"): OpeningHours[] {
  return [0, 1, 2, 3, 4, 5, 6].flatMap((day) => {
    const open = data.get(`${name}.${day}.open`) || "";
    const close = data.get(`${name}.${day}.close`) || "";
    if (!open && !close) return [];
    const range = { day, open: time.parse(open), close: time.parse(close) };
    if (range.open >= range.close) throw new AdminError("invalid");
    return [range];
  });
}

/** Weekly hours, breaks and slot length. A new slot length can start only on a date with no bookings from then on. */
export async function saveHours(actor: Actor, data: FormData, now = new Date()) {
  assertCan(actor, "manage");
  const weeklyHours = readRanges(data, "hours");
  const breaks = readRanges(data, "break");
  const { slotMinutes, slotFrom, ...limits } = rulesInput.parse(Object.fromEntries(data));
  const today = indiaDate(now);
  const { booking: old } = await getSettings();
  const current = slotMinutesOn(old, today);
  // A change that has already begun becomes the ordinary length.
  const pending = old.nextSlotLength && old.nextSlotLength.from > today ? old.nextSlotLength : undefined;
  const booking: BookingRules = { ...limits, breaks, slotMinutes: current, nextSlotLength: slotMinutes === current ? undefined : pending };
  const future = await activeBookings({ doctorId: (await getDoctor()).slug, startAt: { $gt: now } }, now);
  if (slotMinutes !== current && slotMinutes !== pending?.minutes) {
    const last = future.at(-1);
    const earliest = last ? addDays(indiaDate(last.startAt), 1) : today;
    if (!slotFrom || slotFrom < earliest) throw new AdminError("slotDate", [earliest]);
    booking.nextSlotLength = { minutes: slotMinutes, from: slotFrom };
  }
  const affected = future.filter((a) => !dayGrid(indiaDate(a.startAt), weeklyHours, booking).some((slot) => slot.startAt.getTime() === a.startAt.getTime()));
  if (affected.length && data.get("confirmed") !== "yes") throw new AdminError("affected", describeBookings(affected));
  await SettingsModel.updateOne({ key: "clinic" }, { $set: { weeklyHours, booking } }, { runValidators: true });
  await audit(actor, "hours");
}
