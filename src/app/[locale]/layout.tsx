import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Mukta, Tiro_Devanagari_Hindi, Tiro_Devanagari_Marathi } from "next/font/google";
import { notFound } from "next/navigation";
import { BottomBar } from "@/components/bottom-bar";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { routing } from "@/i18n/routing";
import { getSettings } from "@/lib/content";
import { SITE_URL } from "@/lib/seo";
import "../globals.css";

// Only the default language's heading font is preloaded, to save data on slow connections.
const tiroMarathi = Tiro_Devanagari_Marathi({ weight: "400", subsets: ["devanagari", "latin"], variable: "--font-tiro-marathi" });
const tiroHindi = Tiro_Devanagari_Hindi({ weight: "400", subsets: ["devanagari", "latin"], variable: "--font-tiro-hindi", preload: false });
const mukta = Mukta({ weight: ["400", "500", "700"], subsets: ["devanagari", "latin"], variable: "--font-mukta", preload: false });

// Content edited in the database appears within five minutes.
export const revalidate = 300;

export const viewport: Viewport = { themeColor: "#faf9f4", viewportFit: "cover" };

export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "meta" });
  return { metadataBase: new URL(SITE_URL), title: t("title"), description: t("description"), formatDetection: { telephone: false } };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const [t, settings] = await Promise.all([getTranslations(), getSettings()]);
  return (
    <html lang={`${locale}-IN`} className={`${tiroMarathi.variable} ${tiroHindi.variable} ${mukta.variable}`}>
      <body>
        {/* Client components receive their text as props, so no messages are sent to the browser. */}
        <NextIntlClientProvider messages={null}>
          <a href="#main" className="sr-only z-50 rounded-control bg-tulsi px-5 py-3 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">{t("nav.skip")}</a>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <SiteFooter />
          <BottomBar
            phone={settings.phoneE164} whatsappUrl={settings.whatsappUrl}
            labels={{ region: t("actions.quick"), call: t("actions.call"), whatsapp: t("actions.whatsapp"), book: t("actions.bookShort") }}
          />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
