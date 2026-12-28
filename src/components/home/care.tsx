import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { getTreatments } from "@/lib/content";
import { text } from "@/lib/localize";

export async function CareSteps() {
  const t = await getTranslations("care");
  return (
    <section aria-labelledby="care-title" className="container-page pb-16 lg:pb-28">
      <h2 id="care-title" className="border-t border-line pt-16 lg:pt-28">{t("title")}</h2>
      <ol className="mt-10 lg:grid lg:grid-cols-4 lg:gap-8">
        {(["assess", "plan", "treat", "follow"] as const).map((step, i) => (
          <li key={step} className="relative border-l border-tulsi pb-9 pl-8 last:pb-0 lg:border-t lg:border-l-0 lg:pt-8 lg:pb-0 lg:pl-0">
            <span aria-hidden className="absolute top-0 -left-[1.125rem] flex size-9 items-center justify-center rounded-full bg-tulsi font-bold text-white lg:-top-[1.125rem] lg:left-0">{i + 1}</span>
            <h3>{t(`steps.${step}.title`)}</h3>
            <p className="mt-2 text-muted">{t(`steps.${step}.text`)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export async function Panchakarma() {
  const [t, locale, treatments] = await Promise.all([getTranslations("panchakarma"), getLocale(), getTreatments()]);
  return (
    <section aria-labelledby="panchakarma-title" className="on-dark section-space bg-neem text-sage">
      <div className="container-page grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div>
          <h2 id="panchakarma-title">{t("title")}</h2>
          <p className="mt-5 text-h3 leading-[1.7]">{t("lead")}</p>
          <Button asChild variant="light" className="mt-8"><Link href="/packages">{t("link")}<ArrowRight aria-hidden /></Link></Button>
        </div>
        <div>
          <dl className="space-y-7">
            {(["first", "prepare", "medicine"] as const).map((point) => (
              <div key={point} className="border-l-2 border-haldi pl-5">
                <dt className="font-heading text-h3 leading-snug text-rice">{t(`points.${point}.title`)}</dt>
                <dd className="mt-1">{t(`points.${point}.text`)}</dd>
              </div>
            ))}
          </dl>
          {/* Empty until the doctor confirms and approves the therapies. */}
          {treatments.length > 0 && (
            <>
              <h3 className="mt-10">{t("available")}</h3>
              <ul className="mt-3 flex flex-wrap gap-x-6">
                {treatments.map((item) => (
                  <li key={item.slug}><Link href={`/treatments/${item.slug}`} className="inline-flex min-h-12 items-center underline underline-offset-4">{text(item.name, locale)}</Link></li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export async function Prakriti() {
  const t = await getTranslations("prakriti");
  return (
    <section aria-labelledby="prakriti-title" className="section-space">
      <div className="container-page text-center">
        <h2 id="prakriti-title">{t("title")}</h2>
        <p className="mx-auto mt-5">{t("text")}</p>
        <ul className="mx-auto mt-8 grid max-w-2xl grid-cols-3 divide-x divide-line border-y border-line py-5">
          {(["vata", "pitta", "kapha"] as const).map((dosha) => (
            <li key={dosha} className="px-2">
              <span className="block font-heading text-h2 leading-snug text-neem">{t(dosha)}</span>
              <span className="block text-small leading-snug text-muted">{t(`${dosha}Text`)}</span>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-6">{t("note")}</p>
        <Button asChild className="mt-6"><Link href="/prakriti">{t("link")}</Link></Button>
      </div>
    </section>
  );
}
