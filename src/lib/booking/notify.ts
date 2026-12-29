import "server-only";
import { signToken } from "@/lib/crypto";
import { formatTime } from "@/lib/hours";
import { SITE_URL } from "@/lib/site";
import { formatDate, indiaDate, indiaTime } from "@/lib/time";
import { MessageModel, PatientModel, type Appointment, type MessageRecord } from "@/models/booking";
import { deliver, type Channel } from "./messaging";
import type { MessageKind } from "./templates";

/** Video consultations have their own wording: nobody should come to the clinic for one. */
const VIDEO_KINDS: Partial<Record<MessageRecord["kind"], MessageKind>> = { confirmation: "videoConfirmation", reminder: "videoReminder" };

export const manageToken = (a: Pick<Appointment, "_id" | "tokenVersion">) => signToken("manage", a._id.toString(), a.tokenVersion);

/** Sends one message about an appointment and records the result. It never throws: a booking must not fail because of a message. */
export async function notify(kind: MessageRecord["kind"], appointment: Appointment, { attempt = 1, channels }: { attempt?: number; channels?: Channel[] } = {}) {
  let channel: string | null = null;
  try {
    const patient = await PatientModel.findById(appointment.patientId).lean<{ name: string; mobileE164: string }>();
    if (patient) {
      const { locale, reference, startAt } = appointment;
      const link = `${SITE_URL}/${locale}/booking/${manageToken(appointment)}`;
      channel = await deliver({
        to: patient.mobileE164, locale,
        kind: (appointment.mode === "video" && VIDEO_KINDS[kind]) || kind,
        values: {
          name: patient.name, reference,
          date: formatDate(indiaDate(startAt), locale), time: formatTime(indiaTime(startAt), locale),
          link,
          // Until staff add the meeting link, the patient's own page is where it will appear.
          meeting: appointment.videoLink ?? link,
        },
      }, channels);
    }
    await MessageModel.create({ appointmentId: appointment._id, kind, attempt, state: channel ? "sent" : "failed", channel: channel ?? undefined });
  } catch (error) {
    console.error(`A ${kind} message failed:`, error instanceof Error ? error.name : "unknown error");
  }
  return channel !== null;
}
