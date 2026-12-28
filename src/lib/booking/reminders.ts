import "server-only";
import { connectDb } from "@/lib/db";
import { addDays, DAY, fromIndia, indiaDate } from "@/lib/time";
import { AppointmentModel, OtpChallengeModel, PatientModel, type Appointment } from "@/models/booking";
import type { Channel } from "./messaging";
import { notify } from "./notify";

const MAX_ATTEMPTS = 3;

/**
 * Sends a reminder for every confirmed appointment tomorrow. Each one is claimed in the database before it is sent,
 * so two runs, even at the same moment, cannot send it twice. A failed one is claimed again, up to three times.
 */
export async function sendReminders(now = new Date(), channels?: Channel[]) {
  await connectDb();
  const startAt = fromIndia(addDays(indiaDate(now), 1));
  const tomorrow = { $gte: startAt, $lt: new Date(startAt.getTime() + DAY) };
  const total = { sent: 0, failed: 0 };
  for (;;) {
    const claimed = await AppointmentModel.findOneAndUpdate(
      { status: "confirmed", startAt: tomorrow, "reminder.state": { $in: ["pending", "failed"] }, "reminder.attempts": { $lt: MAX_ATTEMPTS } },
      { $set: { "reminder.state": "sending", "reminder.claimedAt": now }, $inc: { "reminder.attempts": 1 } },
      { sort: { "reminder.attempts": 1, startAt: 1 }, returnDocument: "after" },
    ).lean<Appointment>();
    if (!claimed) return total;
    const ok = await notify("reminder", claimed, { attempt: claimed.reminder.attempts, channels });
    // Matching the state leaves the record alone if the patient moved the appointment in the meantime.
    await AppointmentModel.updateOne(
      { _id: claimed._id, "reminder.state": "sending" },
      { $set: ok ? { "reminder.state": "sent", "reminder.sentAt": new Date() } : { "reminder.state": "failed" } },
    );
    if (ok) total.sent++;
    else if (claimed.reminder.attempts >= MAX_ATTEMPTS) total.failed++;
  }
}

/** Deletes the details of people who never finished a booking, one day after the attempt. */
export async function deleteAbandonedHolds(now = new Date()) {
  await connectDb();
  const old = await AppointmentModel.find({
    status: { $in: ["held", "expired"] }, holdExpiresAt: { $lt: new Date(now.getTime() - DAY) },
  }).select("patientId").lean();
  const ids = old.map((a) => a._id);
  await PatientModel.deleteMany({ _id: { $in: old.map((a) => a.patientId) } });
  await OtpChallengeModel.deleteMany({ appointmentId: { $in: ids } });
  await AppointmentModel.deleteMany({ _id: { $in: ids } });
  return ids.length;
}
