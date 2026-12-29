import { addBooking } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Check, Input, Select } from "@/components/admin/parts";
import { TimeField } from "@/components/admin/time-field";
import { adminPage } from "@/lib/admin/page";
import { pickerLabels } from "@/lib/admin/picker-labels";
import { OTHER_CONCERN } from "@/lib/booking/schema";
import { isVideoOffered } from "@/lib/booking/video";
import { getConcerns, getDoctor, getSettings } from "@/lib/content";

export default async function NewBookingPage() {
  const { lang, t } = await adminPage("bookings");
  const [concerns, settings, doctor] = await Promise.all([getConcerns(), getSettings(), getDoctor()]);
  return (
    <>
      <h1 className="mb-6">{t.addBooking}</h1>
      <ActionForm action={addBooking} labels={t} next="/admin/bookings/{value}" className="max-w-2xl">
        <Select label={t.how} name="source" options={[["phone", t.phone], ["walk_in", t.walk_in]]} />
        <Input label={t.patient} name="patientName" required minLength={2} maxLength={80} autoComplete="off" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label={t.age} name="age" type="number" min={0} max={120} required inputMode="numeric" />
          <Input label={t.mobile} name="mobile" type="tel" required autoComplete="off" />
        </div>
        <Input label={t.adult} name="accompanyingAdult" maxLength={80} autoComplete="off" />
        <div className="grid gap-5 sm:grid-cols-2">
          <Select label={t.concern} name="concern" options={[...concerns.map((c): [string, string] => [c.slug, c.name[lang] || c.name.mr]), [OTHER_CONCERN, t.other]]} />
          <Select label={t.messageLang} name="locale" options={[["mr", t.marathi], ["hi", t.hindi], ["en", t.english]]} />
        </div>
        <fieldset><legend className="mb-3"><h2 className="font-sans text-body! font-medium">{t.pickTime}</h2></legend><TimeField
          lang={lang} chosen={t.chosen} picker={pickerLabels(lang)}
          choice={isVideoOffered(settings, doctor) ? { label: t.mode, clinic: t.modeClinic, video: t.modeVideo, extra: <><Check label={t.videoAgreed} name="videoConsent" required /><Input label={t.meetingLink} name="videoLink" type="url" pattern="https://.*" /></> } : undefined}
        /></fieldset>
        <Check label={t.agreed} name="consent" required />
      </ActionForm>
    </>
  );
}
