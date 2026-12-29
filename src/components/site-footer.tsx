import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPosts, getSettings } from "@/lib/content";
import { text } from "@/lib/localize";
import { NAV_LINKS } from "@/lib/nav";

export async function SiteFooter() {
  const [t, locale, settings, posts] = await Promise.all([getTranslations(), getLocale(), getSettings(), getPosts()]);
  const link = "inline-flex min-h-12 items-center underline-offset-4 hover:underline";
  return (
    <footer className="on-dark bg-neem text-sage">
      <div className="container-page py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-heading text-h3 leading-snug text-rice">{t("clinic.name")}</p>
            <p>{t("clinic.type")}</p>
            <address className="mt-4 max-w-xs not-italic">{text(settings.address, locale)}</address>
          </div>
          <nav aria-labelledby="footer-pages">
            <h2 id="footer-pages" className="text-h3!">{t("footer.pages")}</h2>
            <ul className="mt-2">
              {NAV_LINKS.map(({ key, href }) => <li key={key}><Link href={href} className={link}>{t(`nav.${key}`)}</Link></li>)}
              <li><Link href="/clinic" className={link}>{t("clinicPage.title")}</Link></li>
              <li><Link href="/prakriti" className={link}>{t("quiz.title")}</Link></li>
              {posts.length > 0 && <li><Link href="/blog" className={link}>{t("blog.short")}</Link></li>}
              <li><Link href="/privacy" className={link}>{t("footer.privacy")}</Link></li>
              <li><Link href="/terms" className={link}>{t("footer.terms")}</Link></li>
            </ul>
          </nav>
          <div>
            <h2 className="text-h3!">{t("footer.contact")}</h2>
            <ul className="mt-2">
              <li><a href={`tel:${settings.phoneE164}`} className={link}>{settings.phoneDisplay}</a></li>
              <li><a href={settings.whatsappUrl} className={link}>{t("actions.whatsapp")}</a></li>
              <li><a href={`mailto:${settings.email}`} className={`${link} break-all`}>{settings.email}</a></li>
              <li><a href={`https://www.instagram.com/${settings.instagramClinic}/`} className={link}>{t("footer.instagram")}</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 border-t border-tulsi pt-6 text-rice"><p>{t("footer.disclaimer")}</p></div>
      </div>
    </footer>
  );
}
