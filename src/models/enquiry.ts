import { model } from "./content";

export interface Enquiry {
  kind: "general" | "package";
  name: string;
  mobileE164: string;
  city?: string;
  startDate?: string;
  packageSlug?: string;
  status: "new" | "contacted" | "closed";
  notes?: string;
  consents: { purpose: string; granted: boolean; noticeVersion: string; at: Date }[];
}

export const EnquiryModel = model<Enquiry>("Enquiry", {
  kind: { type: String, enum: ["general", "package"], required: true },
  name: { type: String, required: true },
  mobileE164: { type: String, required: true },
  city: String,
  startDate: String,
  packageSlug: String,
  status: { type: String, enum: ["new", "contacted", "closed"], default: "new", index: true },
  notes: String,
  consents: [{ _id: false, purpose: String, granted: Boolean, noticeVersion: String, at: Date }],
});

/** One document for each caller and time window. MongoDB removes it after expiresAt. */
export const RateLimitModel = model<{ key: string; count: number; expiresAt: Date }>("RateLimit", {
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true, expires: 0 },
});
