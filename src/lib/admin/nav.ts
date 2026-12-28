import type { AdminText } from "@/messages/admin";
import { CONTENT_TYPES } from "./content-fields";
import { can, type Actor } from "./roles";

export function navItems(actor: Actor, t: AdminText) {
  return [
    { href: "/admin", label: t.today }, { href: "/admin/bookings", label: t.bookings }, { href: "/admin/enquiries", label: t.enquiries }, { href: "/admin/leave", label: t.leave },
    ...CONTENT_TYPES.map((type) => ({ href: `/admin/content/${type}`, label: t[type] })),
    ...(can(actor, "publish") ? [{ href: "/admin/doctor", label: t.doctor }, { href: "/admin/reviews", label: t.reviews }] : []),
    ...(can(actor, "manage") ? [{ href: "/admin/settings", label: t.settings }, { href: "/admin/users", label: t.users }, { href: "/admin/log", label: t.log }] : []),
    { href: "/admin/password", label: t.ownPassword },
  ];
}
