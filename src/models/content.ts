import mongoose, { Schema, type Model, type SchemaDefinition } from "mongoose";
import type { CarePackage, Concern, Doctor, PatientVideo, Settings, Treatment } from "@/lib/types";

const localized = (required = false) => ({
  _id: false,
  type: new Schema({ mr: { type: String, required }, hi: String, en: String }, { _id: false }),
  required,
});

const slug = { type: String, required: true, unique: true, trim: true };
const publishable = {
  slug,
  // Both default to the safe value, so that a new record is never public by accident.
  status: { type: String, enum: ["draft", "published"], default: "draft", required: true },
  legalStatus: { type: String, enum: ["publish", "hold", "confirm"], default: "hold", required: true },
  reviewedBy: String,
  reviewedAt: Date,
};

// Next.js reloads modules in development, and Mongoose refuses to define a model twice.
const model = <T>(name: string, definition: SchemaDefinition) =>
  (mongoose.models[name] ?? mongoose.model(name, new Schema(definition, { timestamps: true }))) as unknown as Model<T>;

export const ConcernModel = model<Concern>("Concern", {
  ...publishable,
  name: localized(true),
  covers: localized(),
  plant: { type: String, enum: ["nirgundi", "triphala", "neem", "bhringraj"] },
  order: { type: Number, default: 0 },
});

export const TreatmentModel = model<Treatment>("Treatment", {
  ...publishable,
  name: localized(true),
  whoShouldAvoid: localized(),
  order: { type: Number, default: 0 },
});

export const PackageModel = model<CarePackage>("Package", {
  ...publishable,
  name: localized(true),
  days: { type: Number, required: true, min: 1 },
  isSample: { type: Boolean, default: false },
});

export const DoctorModel = model<Doctor>("Doctor", {
  slug,
  name: localized(true),
  title: localized(true),
  photo: String,
  qualifications: String,
  council: String,
  registrationNo: String,
  experienceText: localized(),
  languages: { type: [String], default: undefined },
  fee: Number,
});

export const PatientVideoModel = model<PatientVideo>("PatientVideo", {
  slug,
  src: { type: String, required: true },
  poster: { type: String, required: true },
  consentOnFile: { type: Boolean, default: false },
  contentReviewed: { type: Boolean, default: false },
});

export const SettingsModel = model<Settings & { key: string }>("Settings", {
  key: { type: String, required: true, unique: true },
  phoneE164: { type: String, required: true },
  phoneDisplay: { type: String, required: true },
  whatsappUrl: { type: String, required: true },
  email: { type: String, required: true },
  instagramClinic: String,
  instagramDoctor: String,
  address: localized(true),
  mapQuery: { type: String, required: true },
  weeklyHours: [{ _id: false, day: { type: Number, min: 0, max: 6 }, open: String, close: String }],
  holidayNotice: localized(),
  openingOffer: { enabled: { type: Boolean, default: false }, startsAt: Date, endsAt: Date, text: localized() },
  features: { payments: { type: Boolean, default: false }, video: { type: Boolean, default: false } },
});
