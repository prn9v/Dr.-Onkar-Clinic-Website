import { redirect } from "next/navigation";
import { LangButton } from "@/components/admin/lang-button";
import { LoginForm } from "@/components/admin/login-form";
import { getActor, isAdminReady } from "@/lib/admin/auth";
import { adminLang } from "@/lib/admin/page";
import { adminText } from "@/messages/admin";

export default async function LoginPage() {
  if (await getActor()) redirect("/admin");
  const lang = await adminLang();
  const t = adminText(lang);
  return (
    <main id="main" className="mx-auto max-w-md px-5 py-16">
      <h1>{t.panel}</h1>
      <div className="mt-8">
        {isAdminReady()
          ? <LoginForm labels={{ login: t.login, password: t.password, signIn: t.signIn, working: t.working, wrongLogin: t.wrongLogin, tooMany: t.tooMany }} />
          : <p className="border-l-4 border-haldi bg-sage px-5 py-4">{t.notReady}</p>}
      </div>
      <div className="mt-6"><LangButton lang={lang} t={t} /></div>
    </main>
  );
}
