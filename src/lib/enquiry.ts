import { z } from "zod";

// Otherwise Zod tries eval() in the browser, which the content security policy blocks and reports.
z.config({ jitless: true });

/** Accepts 98346 46594, 09834646594 and +91 98346-46594, and returns +919834646594. */
export const mobileNumber = z
  .string()
  .transform((value) => value.replace(/[\s()-]/g, "").replace(/^(\+91|0091|91(?=\d{10}$)|0)/, ""))
  .pipe(z.string().regex(/^[6-9]\d{9}$/))
  .transform((digits) => `+91${digits}`);

/** Used by the form in the browser and again on the server. There is deliberately no field for a health problem. */
export const enquirySchema = z.object({
  kind: z.enum(["general", "package"]),
  name: z.string().trim().min(2).max(80),
  mobile: mobileNumber,
  city: z.string().trim().max(60),
  startDate: z.union([z.literal(""), z.iso.date()]),
  packageSlug: z.string().max(80),
  consent: z.literal(true),
  /** Hidden from people. Only bots fill it in. */
  website: z.string().max(200),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type EnquiryResult = { ok: true } | { ok: false; error: "invalid" | "rate" | "unavailable" };
