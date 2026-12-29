import "server-only";
import { z } from "zod";
import type { PatientVideo } from "@/lib/types";
import { PatientVideoModel } from "@/models/content";
import { audit } from "./audit";
import { AdminError, assertCan } from "./errors";
import type { Actor } from "./roles";

export function listPatientVideos(actor: Actor) {
  assertCan(actor, "publish");
  return PatientVideoModel.find().sort({ slug: 1 }).lean<PatientVideo[]>();
}

/** Both answers are needed before the public sees a video. Taking one back hides it again. */
export async function saveVideoChecks(actor: Actor, slug: unknown, data: FormData) {
  assertCan(actor, "publish");
  const checks = { consentOnFile: data.get("consentOnFile") === "on", contentReviewed: data.get("contentReviewed") === "on" };
  const saved = await PatientVideoModel.findOneAndUpdate({ slug: z.string().max(80).parse(slug) }, checks).lean<PatientVideo>();
  if (!saved) throw new AdminError("notFound");
  await audit(actor, "patientVideo", saved.slug, `consent: ${checks.consentOnFile ? "yes" : "no"}, content: ${checks.contentReviewed ? "yes" : "no"}`);
}
