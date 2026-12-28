import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { NAV_LINKS } from "@/lib/nav";
import { LanguageSwitch } from "./language-switch";
import { MobileMenu } from "./mobile-menu";
import { Button } from "./ui/button";

export async function SiteHeader() {
  const t = await getTranslations();
  const links = NAV_LINKS.map(({ key, href }) => ({ href, label: t(`nav.${key}`) }));
  return (
    <header className="relative z-30 sm:sticky sm:top-0 border-b border-line bg-rice">
      <div className="container-page flex min-h-16 flex-wrap items-center justify-between gap-x-4 lg:min-h-20 lg:flex-nowrap">
        {/* The original logo file is MISSING, so the name is shown as text. */}
        <Link href="/" className="flex min-h-12 flex-col justify-center py-2">
          <span className="font-heading text-h3 leading-tight text-neem">{t("clinic.name")}</span>
          <span className="text-small leading-snug text-muted">{t("clinic.type")}</span>
        </Link>
        <nav aria-label={t("nav.main")} className="hidden xl:block">
          <ul className="flex items-center gap-6">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="flex min-h-12 items-center whitespace-nowrap text-base hover:text-tulsi">{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitch label={t("nav.language")} className="hidden sm:block" />
          <Button asChild className="hidden whitespace-nowrap px-5 lg:inline-flex"><Link href="/book">{t("actions.bookShort")}</Link></Button>
          <MobileMenu links={links} labels={{ title: t("nav.main"), open: t("nav.openMenu"), close: t("nav.closeMenu") }} />
        </div>
        <LanguageSwitch label={t("nav.language")} className="-mx-2.5 w-full border-t border-line sm:hidden" />
      </div>
    </header>
  );
}
