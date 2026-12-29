import { SideNav } from "@/components/admin/panel-nav";
import { navItems } from "@/lib/admin/nav";
import { adminPage } from "@/lib/admin/page";

export default async function MenuPage() {
  const { actor, t } = await adminPage("bookings");
  return <><h1 className="mb-4">{t.menu}</h1><SideNav items={[...navItems(actor, t), { href: "/mr", label: t.viewSite }]} label={t.allPages} /></>;
}
