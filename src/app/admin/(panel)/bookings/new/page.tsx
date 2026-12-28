import { addBooking } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Check, Input, Select } from "@/components/admin/parts";
import { TimeField } from "@/components/admin/time-field";
import { adminPage } from "@/lib/admin/page";
import { pickerLabels } from "@/lib/admin/picker-labels";
import { OTHER_CONCERN } from "@/lib/booking/schema";
import { getConcerns } from "@/lib/content";

export default async function NewBookingPage() {
  const { lang, t } = await adminPage("bookings");
  const concerns = await getConcerns();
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
        <fieldset><legend className="mb-3 font-medium">{t.pickTime}</legend><TimeField lang={lang} chosen={t.chosen} picker={pickerLabels(lang)} /></fieldset>
        <Check label={t.agreed} name="consent" required />
      </ActionForm>
    </>
  );
}
