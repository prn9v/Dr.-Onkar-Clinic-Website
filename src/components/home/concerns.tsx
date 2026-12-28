import { ArrowRight } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Botanical } from "@/components/botanical";
import { Link } from "@/i18n/navigation";
import { getConcerns } from "@/lib/content";

export async function Concerns() {
  const [t, locale, concerns] = await Promise.all([getTranslations("concerns"), getLocale(), getConcerns()]);
  const rows = [
    ...concerns.map((c) => ({ href: `/concerns/${c.slug}`, plant: c.plant ?? ("tulsi" as const), name: c.name[locale], text: c.covers?.[locale] })),
    { href: "/book", plant: "tulsi" as const, name: t("otherName"), text: t("otherText") },
  ];
  return (
    <section aria-labelledby="concerns-title" className="section-space bg-sage">
      <div className="container-page grid gap-8 lg:grid-cols-[1fr_2.2fr] lg:gap-16">
        <h2 id="concerns-title">{t("title")}</h2>
        <ul className="border-t border-tulsi/40">
          {rows.map((row) => (
            <li key={row.name} className="border-b border-tulsi/40">
              <Link href={row.href} className="group grid grid-cols-[4rem_1fr_1.5rem] items-center gap-4 py-5 lg:grid-cols-[6rem_1fr_2rem] lg:gap-7">
                <Botanical plant={row.plant} className="w-full text-tulsi" />
                <span>
                  <span className="block font-heading text-h3 leading-snug text-neem group-hover:text-tulsi">{row.name}</span>
                  {row.text && <span className="mt-1 block text-base text-muted">{row.text}</span>}
                </span>
                <ArrowRight aria-hidden className="text-tulsi" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
