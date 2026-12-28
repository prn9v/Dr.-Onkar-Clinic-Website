import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getDoctor } from "@/lib/content";
import { text } from "@/lib/localize";

/** The portrait is in the hero just above, so this section gives the space to the introduction. */
export async function DoctorIntro() {
  const [t, locale, doctor] = await Promise.all([getTranslations("doctor"), getLocale(), getDoctor()]);
  // A row appears only after the clinic has confirmed the fact.
  const facts = [
    [t("qualifications"), doctor.qualifications],
    [t("registration"), doctor.registrationNo && [doctor.council, doctor.registrationNo].filter(Boolean).join(", ")],
    [t("languages"), doctor.languages?.join(", ")],
    [t("fee"), doctor.fee && `₹${doctor.fee}`],
  ].filter(([, value]) => value);
  return (
    <section aria-labelledby="doctor-title" className="section-space">
      <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
        <div>
          <h2 id="doctor-title">{t("title")}</h2>
          <p className="mt-3 text-muted">{text(doctor.title, locale)}</p>
        </div>
        <div>
          <p className="text-h3 leading-[1.7]">{t("intro")}</p>
          <p className="mt-5 text-muted">{t("background")}</p>
          {facts.length > 0 && (
            <dl className="mt-6 border-t border-line">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-6 border-b border-line py-3"><dt className="text-muted">{label}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          )}
          <Button asChild variant="outline" className="mt-8"><Link href={`/doctors/${doctor.slug}`}>{t("more")}<ArrowRight aria-hidden /></Link></Button>
        </div>
      </div>
    </section>
  );
}
