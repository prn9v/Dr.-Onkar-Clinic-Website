import Link from "next/link";
import { saveEnquiry } from "@/app/admin/actions";
import { ActionForm } from "@/components/admin/action-form";
import { ContactLinks, Select } from "@/components/admin/parts";
import { controlStyle } from "@/components/ui/field";
import { ENQUIRY_STATUSES, listEnquiries } from "@/lib/admin/enquiries";
import { adminPage } from "@/lib/admin/page";
import { formatDate, indiaDate } from "@/lib/time";
import { cn } from "@/lib/utils";

export default async function EnquiriesPage({ searchParams }: PageProps<"/admin/enquiries">) {
  const { actor, lang, t } = await adminPage("bookings");
  const asked = (await searchParams).status;
  const status = ENQUIRY_STATUSES.find((s) => s === asked) ?? "new";
  const enquiries = await listEnquiries(actor, status);
  return (
    <>
      <h1>{t.enquiries}</h1>
      <ul className="mt-5 flex flex-wrap gap-3">
        {ENQUIRY_STATUSES.map((s) => <li key={s}><Link href={`/admin/enquiries?status=${s}`} aria-current={s === status ? "page" : undefined} className="inline-flex min-h-12 items-center rounded-control border border-line px-4 aria-[current=page]:border-tulsi aria-[current=page]:bg-sage aria-[current=page]:font-bold">{t[s]}</Link></li>)}
      </ul>
      {!enquiries.length && <p className="mt-8 text-muted">{t.none}</p>}
      <ul className="mt-6 space-y-5">
        {enquiries.map((e) => {
          const id = e._id.toString();
          return (
            <li key={id} className="max-w-2xl rounded-card border border-line p-5">
              <h2 className="text-h3!">{e.name}</h2>
              <p className="text-base text-muted">{[formatDate(indiaDate(e.createdAt), lang), e.city, e.packageSlug, e.startDate && `${t.startDate}: ${formatDate(e.startDate, lang)}`].filter(Boolean).join(", ")}</p>
              <ContactLinks mobile={e.mobileE164} t={t} />
              <ActionForm action={saveEnquiry.bind(null, id)} labels={t} variant="outline" className="mt-3">
                <Select id={`status-${id}`} label={t.status} name="status" defaultValue={e.status} options={ENQUIRY_STATUSES.map((s) => [s, t[s]])} />
                <div><label htmlFor={`notes-${id}`} className="font-medium">{t.notes}</label><textarea id={`notes-${id}`} name="notes" defaultValue={e.notes} maxLength={1000} className={cn(controlStyle, "field-sizing-content min-h-20 py-2")} /></div>
              </ActionForm>
            </li>
          );
        })}
      </ul>
    </>
  );
}
