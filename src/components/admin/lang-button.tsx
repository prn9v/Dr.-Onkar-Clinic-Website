import { setAdminLang } from "@/app/admin/actions";
import type { AdminLang, AdminText } from "@/messages/admin";

export function LangButton({ lang, t }: { lang: AdminLang; t: AdminText }) {
  const other = lang === "en" ? "mr" : "en";
  return (
    <form action={setAdminLang.bind(null, other)}>
      <button lang={other} className="min-h-12 px-2 underline underline-offset-4">{t.otherLang}</button>
    </form>
  );
}
