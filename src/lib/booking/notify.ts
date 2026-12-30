import "server-only";
import { signToken } from "@/lib/crypto";
import { formatTime } from "@/lib/hours";
import { SITE_URL } from "@/lib/site";
import { formatDate, indiaDate, indiaTime } from "@/lib/time";
import { MessageModel, PatientModel, type Appointment, type MessageRecord, type Patient } from "@/models/booking";
import { answerTexts, chatLink, fillText, isManual, requestText, videoRequestText } from "./manual";
import { deliver, type Channel } from "./messaging";
import { renderTemplate, type MessageKind } from "./templates";

/** Video consultations have their own wording: nobody should come to the clinic for one. */
const VIDEO_KINDS: Partial<Record<MessageRecord["kind"], MessageKind>> = { confirmation: "videoConfirmation", reminder: "videoReminder" };

export const manageToken = (a: Pick<Appointment, "_id" | "tokenVersion">) => signToken("manage", a._id.toString(), a.tokenVersion);

const templateOf = (kind: MessageRecord["kind"], appointment: Appointment): MessageKind => (appointment.mode === "video" && VIDEO_KINDS[kind]) || kind;

function valuesOf(appointment: Appointment, patient: Pick<Patient, "name">) {
  const { locale, reference, startAt } = appointment;
  const link = `${SITE_URL}/${locale}/booking/${manageToken(appointment)}`;
  return {
    name: patient.name, reference,
    date: formatDate(indiaDate(startAt), locale), time: formatTime(indiaTime(startAt), locale),
    link,
    // Until staff add the meeting link, the patient's own page is where it will appear.
    meeting: appointment.videoLink ?? link,
  };
}

/** Manual mode: opens the clinic's chat with the patient's request already written. */
export const requestLink = (clinicMobile: string, appointment: Appointment, patient: Pick<Patient, "name">) =>
  chatLink(clinicMobile, fillText((appointment.mode === "video" ? videoRequestText : requestText)[appointment.locale], valuesOf(appointment, patient)));

/** Manual mode: opens the patient's chat with the clinic's message already written. */
export function staffLink(kind: MessageRecord["kind"], appointment: Appointment, patient: Pick<Patient, "name" | "mobileE164">) {
  const values = valuesOf(appointment, patient);
  const own = appointment.mode === "video" && VIDEO_KINDS[kind] ? undefined : answerTexts[kind]?.[appointment.locale];
  return chatLink(patient.mobileE164, own ? fillText(own, values) : renderTemplate(templateOf(kind, appointment), appointment.locale, values));
}

/**
 * Sends one message about an appointment and records the result. It never throws: a booking must not fail because of a message.
 * In manual mode it only puts the message on the staff's list, because a person has to press send.
 */
export async function notify(kind: MessageRecord["kind"], appointment: Appointment, { attempt = 1, channels }: { attempt?: number; channels?: Channel[] } = {}) {
  let channel: string | null = null;
  try {
    if (isManual()) {
      await MessageModel.create({ appointmentId: appointment._id, kind, attempt, state: "toSend" });
      return true;
    }
    const patient = await PatientModel.findById(appointment.patientId).lean<{ name: string; mobileE164: string }>();
    if (patient) channel = await deliver({ to: patient.mobileE164, locale: appointment.locale, kind: templateOf(kind, appointment), values: valuesOf(appointment, patient) }, channels);
    await MessageModel.create({ appointmentId: appointment._id, kind, attempt, state: channel ? "sent" : "failed", channel: channel ?? undefined });
  } catch (error) {
    console.error(`A ${kind} message failed:`, error instanceof Error ? error.name : "unknown error");
  }
  return channel !== null;
}
