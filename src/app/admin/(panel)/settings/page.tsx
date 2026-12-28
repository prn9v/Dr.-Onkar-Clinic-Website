import { saveSettings } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Check, Input, LocalizedInput } from "@/components/admin/parts";
import { adminPage } from "@/lib/admin/page";
import { getSettings } from "@/lib/content";
import { addDays, indiaDate } from "@/lib/time";

export default async function SettingsPage() {
  const { t } = await adminPage("manage");
  const s = await getSettings();
  const { startsAt, endsAt, enabled, text } = s.openingOffer;
  return (
    <>
      <h1 className="mb-6">{t.settings}</h1>
      <ActionForm action={saveSettings} labels={t} className="max-w-3xl">
        <h2>{t.contact}</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label={t.phone} name="phoneDisplay" type="tel" pattern="\+[0-9][0-9 ]{9,18}" placeholder="+91 98765 43210" required defaultValue={s.phoneDisplay} /><Input label={t.email} name="email" type="email" required defaultValue={s.email} />
          <Input label={t.instagramClinic} name="instagramClinic" required defaultValue={s.instagramClinic} /><Input label={t.instagramDoctor} name="instagramDoctor" required defaultValue={s.instagramDoctor} />
        </div>
        <Input label={t.whatsappLink} name="whatsappUrl" type="url" required defaultValue={s.whatsappUrl} />
        <LocalizedInput name="address" label={t.address} value={s.address} required t={t} />
        <Input label={t.mapQuery} name="mapQuery" required defaultValue={s.mapQuery} />
        <h2 className="pt-6">{t.holidayNotice}</h2>
        <p>{t.holidayHelp}</p>
        <LocalizedInput name="notice" label={t.holidayNotice} value={s.holidayNotice} t={t} />
        <h2 className="pt-6">{t.offer}</h2>
        <LocalizedInput name="offer" label={t.offer} value={text} t={t} />
        <div className="grid gap-5 sm:grid-cols-2">
          <Input label={t.firstDay} name="offerFrom" type="date" defaultValue={startsAt && indiaDate(startsAt)} /><Input label={t.lastDay} name="offerTo" type="date" defaultValue={endsAt && addDays(indiaDate(endsAt), -1)} />
        </div>
        <Check label={t.offerOn} name="offerOn" defaultChecked={enabled} />
        <h2 className="pt-6">{t.switches}</h2>
        <Check label={t.videoSwitch} name="video" defaultChecked={s.features.video} />
      </ActionForm>
    </>
  );
}
