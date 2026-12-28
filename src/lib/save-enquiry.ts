import "server-only";
import { PRIVACY_NOTICE_VERSION } from "@/data/policies";
import { EnquiryModel } from "@/models/enquiry";
import { getPackages } from "./content";
import { connectDb } from "./db";
import { enquirySchema, type EnquiryResult } from "./enquiry";
import { allowAttempt } from "./rate-limit";

const HOUR = 60 * 60 * 1000;

export async function saveEnquiry(input: unknown, ip: string): Promise<EnquiryResult> {
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { website, mobile, city, startDate, packageSlug, kind, name } = parsed.data;
  if (website) return { ok: true }; // a bot: say nothing useful and store nothing
  if (packageSlug && !(await getPackages()).some((p) => p.slug === packageSlug)) return { ok: false, error: "invalid" };

  if (!process.env.MONGODB_URI) {
    // In production an enquiry must never look sent when nobody will receive it.
    if (process.env.NODE_ENV === "production") return { ok: false, error: "unavailable" };
    console.info("[mock] Enquiry accepted but not stored, because MONGODB_URI is not set.");
    return { ok: true };
  }

  try {
    const allowed = await Promise.all([
      allowAttempt("enquiry-ip", ip, 10, HOUR),
      allowAttempt("enquiry-mobile", mobile, 3, HOUR),
    ]);
    if (allowed.includes(false)) return { ok: false, error: "rate" };
    await connectDb();
    await EnquiryModel.create({
      kind, name, mobileE164: mobile, city: city || undefined, startDate: startDate || undefined, packageSlug: packageSlug || undefined,
      consents: [{ purpose: "contact", granted: true, noticeVersion: PRIVACY_NOTICE_VERSION, at: new Date() }],
    });
    return { ok: true };
  } catch (error) {
    // The error's name only: a database message can contain the patient's details.
    console.error("Enquiry could not be saved:", error instanceof Error ? error.name : "unknown error");
    return { ok: false, error: "unavailable" };
  }
}
