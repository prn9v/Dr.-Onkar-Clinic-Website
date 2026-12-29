import mongoose, { Schema, type Model, type SchemaDefinition } from "mongoose";
import type { CarePackage, Concern, Doctor, PatientVideo, Post, Settings, Treatment } from "@/lib/types";

const localized = (required = false) => ({
  _id: false,
  type: new Schema({ mr: { type: String, required }, hi: String, en: String }, { _id: false }),
  required,
});

const translated = (definition: SchemaDefinition) => {
  const text = new Schema(definition, { _id: false });
  return new Schema({ mr: { type: text, required: true }, hi: text, en: text }, { _id: false });
};

const concernDetail = translated({
  intro: { type: String, required: true },
  signs: [String],
  options: String,
  routine: [String],
  urgent: { type: [String], required: true },
  faqs: [{ _id: false, q: String, a: String }],
});

const slug = { type: String, required: true, unique: true, trim: true };
const publishable = {
  slug,
  // Both default to the safe value, so that a new record is never public by accident.
  status: { type: String, enum: ["draft", "published"], default: "draft", required: true },
  legalStatus: { type: String, enum: ["publish", "hold", "confirm"], default: "hold", required: true },
  reviewedBy: String,
  reviewedAt: Date,
  /** Unpublished changes, see src/lib/admin/content-fields.ts. The public site never reads this. */
  draft: Schema.Types.Mixed,
};


// Next.js reloads modules in development, and Mongoose refuses to define a model twice.
export function model<T>(name: string, definition: SchemaDefinition, addIndexes?: (schema: Schema) => void) {
  if (mongoose.models[name]) return mongoose.models[name] as unknown as Model<T>;
  const schema = new Schema(definition, { timestamps: true });
  addIndexes?.(schema);
  return mongoose.model(name, schema) as unknown as Model<T>;
}

export const ConcernModel = model<Concern>("Concern", {
  ...publishable,
  name: localized(true),
  covers: localized(),
  plant: { type: String, enum: ["nirgundi", "triphala", "neem", "bhringraj"] },
  detail: concernDetail,
  order: { type: Number, default: 0 },
});

export const TreatmentModel = model<Treatment>("Treatment", {
  ...publishable,
  name: localized(true),
  about: localized(),
  suits: localized(),
  whoShouldAvoid: localized(),
  duration: localized(),
  steps: localized(),
  afterwards: localized(),
  price: localized(),
  relatedConcerns: { type: [String], default: undefined },
  order: { type: Number, default: 0 },
});

export const PackageModel = model<CarePackage>("Package", {
  ...publishable,
  name: localized(true),
  days: { type: Number, required: true, min: 1 },
  isSample: { type: Boolean, default: false },
  suits: localized(),
  whoShouldAvoid: localized(),
  schedule: localized(),
  included: localized(),
  preparation: localized(),
  aftercare: localized(),
  price: localized(),
});

export const PostModel = model<Post>("Post", { ...publishable, name: localized(true), summary: localized(), body: localized() });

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
  videoDays: { type: [Number], default: undefined },
});

export const PatientVideoModel = model<PatientVideo>("PatientVideo", {
  slug,
  src: { type: String, required: true },
  poster: { type: String, required: true },
  consentOnFile: { type: Boolean, default: false },
  contentReviewed: { type: Boolean, default: false },
});

/** One part of a patient video or its picture. "start" is the position of the part in the file. */
export const PatientFileModel = model<{ file: string; start: number; size: number; data: Buffer }>("PatientFile", {
  file: { type: String, required: true },
  start: { type: Number, required: true },
  size: { type: Number, required: true },
  data: { type: Buffer, required: true },
}, (schema) => { schema.index({ file: 1, start: 1 }, { unique: true }); });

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
  googleReviewsUrl: String,
  googlePlaceId: String,
  weeklyHours: [{ _id: false, day: { type: Number, min: 0, max: 6 }, open: String, close: String }],
  booking: {
    slotMinutes: { type: Number, min: 5 },
    nextSlotLength: { type: new Schema({ minutes: Number, from: String }, { _id: false }) },
    minNoticeHours: Number,
    daysAhead: Number,
    changeCutoffHours: Number,
    breaks: { type: [{ _id: false, day: Number, open: String, close: String }], default: undefined },
  },
  holidayNotice: localized(),
  openingOffer: { enabled: { type: Boolean, default: false }, startsAt: Date, endsAt: Date, text: localized() },
  features: { payments: { type: Boolean, default: false }, video: { type: Boolean, default: false } },
});
