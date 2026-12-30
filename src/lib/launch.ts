import type { Concern, Doctor, PatientVideo, Settings, Treatment } from "./types";
import { hasCredentials } from "./booking/video";
import { isTreatmentPublic, isVideoCleared } from "./publishing";

export interface LaunchFacts {
  settings?: Settings | null;
  doctor?: Doctor | null;
  concerns: Concern[];
  treatments: Treatment[];
  videos: PatientVideo[];
  owners: number;
  doctors: number;
  quizApproved: boolean;
}

/** "must" stops the launch. "should" is a gap that the site hides or labels by itself. */
export function launchProblems(env: Record<string, string | undefined>, facts: LaunchFacts) {
  const must: string[] = [];
  const should: string[] = [];
  const url = env.NEXT_PUBLIC_SITE_URL ?? "";
  if (!/^https:\/\/[^/]+$/.test(url) || /localhost|127\.0\.0\.1/.test(url)) must.push("NEXT_PUBLIC_SITE_URL must be the public https:// address, without a slash at the end.");
  for (const key of ["APP_SECRET", "CRON_SECRET"]) if ((env[key] ?? "").length < 32) must.push(`${key} must be random text of at least 32 characters.`);
  if (env.APP_SECRET && env.APP_SECRET === env.CRON_SECRET) must.push("APP_SECRET and CRON_SECRET must be different.");
  if (env.BOOKING_DEMO) must.push("BOOKING_DEMO must not be set. It shows the OTP to everyone.");
  if (env.WHATSAPP_TEST_TEXT) must.push("WHATSAPP_TEST_TEXT must not be set. Patients would get no messages.");
  const hasWhatsApp = Boolean(env.WHATSAPP_ACCESS_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID);
  const { settings, doctor } = facts;
  if (!settings || !doctor) must.push("The database has no first records. Run: npm run db:seed");
  if (!facts.owners) must.push("There is no owner login. Run: npm run admin:create");
  if (settings?.features.video && !(doctor && hasCredentials(doctor))) must.push("Video is switched on without the doctor's degree and registration number.");

  should.push(env.BOOKING_MODE !== "otp"
    ? `Booking is open without an OTP. Patients write to ${settings?.phoneDisplay ?? "the clinic's number"}, so that number must be on WhatsApp.`
    : hasWhatsApp ? "Check that Meta has approved every template: npm run whatsapp -- templates"
    : "WhatsApp is not connected, so online booking stays closed and the site offers phone and WhatsApp chat. See docs/WHATSAPP_SETUP.md.");
  if (!facts.doctors) should.push("No login belongs to a doctor, so nobody can approve medical text.");
  if (doctor && !hasCredentials(doctor)) should.push("The doctor's degree or registration number is missing.");
  if (!settings?.googleReviewsUrl) should.push("No Google reviews link, so the reviews section is hidden.");
  if (settings?.googlePlaceId && !env.GOOGLE_PLACES_API_KEY) should.push("A Place ID is saved, but GOOGLE_PLACES_API_KEY is not set.");
  const unread = facts.concerns.filter((c) => c.status === "published" && !c.reviewedBy).length;
  if (unread) should.push(`${unread} public concern pages say that the doctor has not reviewed them.`);
  if (!facts.quizApproved) should.push("The prakriti quiz says that it awaits the doctor's approval.");
  if (!facts.treatments.some(isTreatmentPublic)) should.push("No treatment is public yet.");
  if (!facts.videos.some(isVideoCleared)) should.push("No patient video has recorded consent, so none is shown.");
  return { must, should };
}
