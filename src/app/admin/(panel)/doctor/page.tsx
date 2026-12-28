import Image from "next/image";
import { saveDoctor } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { Check, Input, LocalizedInput, Note, Section } from "@/components/admin/parts";
import { PhotoForm } from "@/components/admin/photo-form";
import { adminPage } from "@/lib/admin/page";
import { getDoctor } from "@/lib/content";

export default async function DoctorPage() {
  const { t } = await adminPage("publish");
  const doctor = await getDoctor();
  return (
    <>
      <h1>{t.doctor}</h1>
      <div className="mt-4 max-w-3xl"><Note>{t.unconfirmed}</Note></div>
      <ActionForm action={saveDoctor} labels={t} className="mt-6 max-w-3xl">
        <LocalizedInput name="name" label={t.profileName} value={doctor.name} required t={t} />
        <LocalizedInput name="title" label={t.title} value={doctor.title} required t={t} />
        <Input label={t.qualifications} name="qualifications" defaultValue={doctor.qualifications} maxLength={120} />
        <div className="grid gap-5 sm:grid-cols-2"><Input label={t.council} name="council" defaultValue={doctor.council} maxLength={120} /><Input label={t.registrationNo} name="registrationNo" defaultValue={doctor.registrationNo} maxLength={60} /></div>
        <LocalizedInput name="experience" label={t.experience} value={doctor.experienceText} t={t} />
        <div className="grid gap-5 sm:grid-cols-2"><Input label={t.languages} name="languages" defaultValue={doctor.languages?.join(", ")} maxLength={120} /><Input label={t.fee} name="fee" type="number" min={0} max={100000} defaultValue={doctor.fee} /></div>
        <fieldset><legend className="font-medium">{t.videoDays}</legend><div className="grid grid-cols-2 sm:grid-cols-4">{t.weekdays.map((day, i) => <Check key={day} label={day} name={`video.${i}`} defaultChecked={doctor.videoDays?.includes(i)} />)}</div></fieldset>
      </ActionForm>
      <Section title={t.photo}>
        {doctor.photo && <Image src={doctor.photo} alt={t.photo} width={200} height={200} className="mb-4 size-50 rounded-card object-cover" />}
        <PhotoForm labels={{ photo: t.photo, help: t.photoHelp, upload: t.upload, working: t.working, saved: t.saved, errors: t.errors }} />
      </Section>
    </>
  );
}
