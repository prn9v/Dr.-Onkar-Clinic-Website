import { z } from "zod";
import { mobileNumber } from "@/lib/enquiry";

export const ADULT_AGE = 18;
export const OTHER_CONCERN = "other";

const name = z.string().trim().min(2).max(80);
const optionalName = z.string().trim().max(80);

/** The details screen. The server checks the same rules again. There is no field for a health problem. */
export const detailsSchema = z
  .object({
    patientName: name,
    age: z.string().trim().regex(/^\d{1,3}$/).transform(Number).pipe(z.number().max(120)),
    mobile: mobileNumber,
    forSomeoneElse: z.boolean(),
    bookedBy: optionalName,
    accompanyingAdult: optionalName,
    marketing: z.boolean(),
    mode: z.enum(["clinic", "video"]).default("clinic"),
    videoConsent: z.boolean().default(false),
    website: z.string().max(200),
  })
  // "when" makes these three run even while another field is wrong, so that all messages appear together.
  .refine((d) => !d.forSomeoneElse || (d.bookedBy ?? "").trim().length >= 2, { path: ["bookedBy"], when: () => true })
  .refine((d) => !(Number(d.age) < ADULT_AGE) || (d.accompanyingAdult ?? "").trim().length >= 2, { path: ["accompanyingAdult"], when: () => true })
  .refine((d) => d.mode !== "video" || d.videoConsent === true, { path: ["videoConsent"], when: () => true });

export type DetailsInput = z.input<typeof detailsSchema>;

export const holdSchema = z.object({
  concern: z.string().max(80),
  startAt: z.iso.datetime(),
  locale: z.enum(["mr", "hi", "en"]),
  details: detailsSchema,
  /** The hold this one replaces, when the patient went back and changed something. */
  previousHold: z.string().max(100).optional(),
});

export type HoldInput = z.input<typeof holdSchema>;
