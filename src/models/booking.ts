import { Schema, type Types } from "mongoose";
import type { Locale } from "@/i18n/routing";
import { model } from "./content";

export interface Patient {
  _id: Types.ObjectId;
  name: string;
  mobileE164: string;
  age: number;
  ageRecordedAt: Date;
  consents: { purpose: string; granted: boolean; noticeVersion: string; at: Date }[];
}

/** Several family members can share one mobile, so it is indexed but never unique. */
export const PatientModel = model<Patient>("Patient", {
  name: { type: String, required: true },
  mobileE164: { type: String, required: true, index: true },
  age: { type: Number, required: true },
  ageRecordedAt: { type: Date, required: true },
  consents: [{ _id: false, purpose: String, granted: Boolean, noticeVersion: String, at: Date }],
});

/** A website booking is "pending" until staff accept it. It keeps its slot while it waits. */
export const STATUSES = ["held", "pending", "confirmed", "rejected", "completed", "cancelled", "no_show", "expired"] as const;

export interface Appointment {
  _id: Types.ObjectId;
  reference: string;
  /** The doctor's slug. */
  doctorId: string;
  patientId: Types.ObjectId;
  bookedBy?: string;
  accompanyingAdult?: string;
  concernId: string;
  mode: "clinic" | "video";
  source: "website" | "phone" | "walk_in";
  locale: Locale;
  startAt: Date;
  endAt: Date;
  status: (typeof STATUSES)[number];
  occupiesSlot: boolean;
  holdExpiresAt?: Date;
  videoLink?: string;
  tokenVersion: number;
  reminder: { state: "pending" | "sending" | "sent" | "failed"; attempts: number; claimedAt?: Date; sentAt?: Date };
}

export const AppointmentModel = model<Appointment>("Appointment", {
  reference: { type: String, required: true, unique: true },
  doctorId: { type: String, required: true },
  patientId: { type: Schema.Types.ObjectId, required: true, index: true },
  bookedBy: String,
  accompanyingAdult: String,
  concernId: { type: String, required: true },
  mode: { type: String, enum: ["clinic", "video"], default: "clinic" },
  source: { type: String, enum: ["website", "phone", "walk_in"], default: "website" },
  locale: { type: String, enum: ["mr", "hi", "en"], default: "mr" },
  startAt: { type: Date, required: true },
  endAt: { type: Date, required: true },
  status: { type: String, enum: STATUSES, required: true },
  occupiesSlot: { type: Boolean, required: true },
  holdExpiresAt: Date,
  videoLink: String,
  tokenVersion: { type: Number, default: 0 },
  reminder: {
    state: { type: String, enum: ["pending", "sending", "sent", "failed"], default: "pending" },
    attempts: { type: Number, default: 0 },
    claimedAt: Date,
    sentAt: Date,
  },
}, (schema) => {
  // The database itself refuses a second booking of one slot, however many requests arrive together.
  schema.index({ doctorId: 1, startAt: 1 }, { unique: true, partialFilterExpression: { occupiesSlot: true } });
  schema.index({ status: 1, startAt: 1 });
});

/** Leave and holidays. doctorId null closes the whole clinic. */
export interface Closure { doctorId: string | null; startAt: Date; endAt: Date; reason?: string }

export const ClosureModel = model<Closure>("Closure", {
  doctorId: { type: String, default: null },
  startAt: { type: Date, required: true },
  endAt: { type: Date, required: true, index: true },
  reason: String,
  publicNotice: { mr: String, hi: String, en: String },
});

export interface OtpChallenge {
  appointmentId: Types.ObjectId;
  mobileHash: string;
  codeHash: string;
  purpose: "booking";
  attempts: number;
  lastSentAt: Date;
  expiresAt: Date;
}

export const OtpChallengeModel = model<OtpChallenge>("OtpChallenge", {
  appointmentId: { type: Schema.Types.ObjectId, required: true, unique: true },
  mobileHash: { type: String, required: true },
  codeHash: { type: String, required: true },
  purpose: { type: String, enum: ["booking"], required: true },
  attempts: { type: Number, default: 0 },
  lastSentAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
});

const MESSAGE_KINDS = ["request", "confirmation", "rejection", "reschedule", "cancellation", "reminder", "videoLink"] as const;

/** What was sent and whether it worked. The text and the mobile number are not kept here. */
export interface MessageRecord {
  appointmentId: Types.ObjectId;
  kind: (typeof MESSAGE_KINDS)[number];
  /** "toSend" waits for a person to press send in WhatsApp. */
  state: "sent" | "failed" | "toSend";
  channel?: string;
  attempt: number;
  /** Staff dealt with a failed message themselves, for example by phone. */
  handled?: boolean;
}

export const MessageModel = model<MessageRecord>("Message", {
  appointmentId: { type: Schema.Types.ObjectId, required: true, index: true },
  kind: { type: String, enum: MESSAGE_KINDS, required: true },
  state: { type: String, enum: ["sent", "failed", "toSend"], required: true, index: true },
  channel: String,
  attempt: { type: Number, default: 1 },
  handled: Boolean,
});
