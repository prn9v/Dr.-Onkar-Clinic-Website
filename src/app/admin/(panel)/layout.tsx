import { LangButton } from "@/components/admin/lang-button";
import { BottomNav, SideNav, SignOutButton } from "@/components/admin/panel-nav";
import { navItems } from "@/lib/admin/nav";
import { adminPage } from "@/lib/admin/page";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { actor, lang, t } = await adminPage();
  const items = navItems(actor, t);
  return (
    <>
      <header className="border-b border-line">
        <div className="container-page flex flex-wrap items-center justify-between gap-x-6 py-1">
          <p className="font-heading text-h3 text-neem">{t.panel}</p>
          <div className="flex items-center gap-2 text-base"><span className="hidden text-muted sm:inline">{actor.name}</span><LangButton lang={lang} t={t} /><SignOutButton label={t.signOut} /></div>
        </div>
      </header>
      <div className="container-page grid gap-10 pt-6 pb-28 lg:grid-cols-[13rem_1fr] lg:pb-16">
        <div className="hidden lg:block"><SideNav items={items} label={t.menu} /></div>
        <main id="main" tabIndex={-1} className="min-w-0 outline-none">{children}</main>
      </div>
      <BottomNav items={[...items.slice(0, 3), { href: "/admin/menu", label: t.menu }]} label={t.menu} />
    </>
  );
}
