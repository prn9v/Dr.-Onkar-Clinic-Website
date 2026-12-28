"use client";

import { useLocale } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const NAMES = { mr: "मराठी", hi: "हिंदी", en: "English" };

export function LanguageSwitch({ label, className }: { label: string; className?: string }) {
  const current = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex items-center divide-x divide-line">
        {routing.locales.map((locale) => (
          <li key={locale}>
            <Link
              href={pathname} locale={locale} lang={`${locale}-IN`} hrefLang={`${locale}-IN`} prefetch={false}
              aria-current={locale === current ? "true" : undefined}
              className={cn(
                "flex min-h-12 min-w-12 items-center justify-center px-2.5 text-small",
                locale === current ? "font-bold text-neem" : "text-muted hover:text-tulsi",
              )}
            >
              {NAMES[locale]}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
