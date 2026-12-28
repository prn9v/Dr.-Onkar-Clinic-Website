import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { adminText, type AdminLang } from "@/messages/admin";
import { getActor } from "./auth";
import { can, type Permission } from "./roles";

export const adminLang = async (): Promise<AdminLang> => ((await cookies()).get("admin_lang")?.value === "en" ? "en" : "mr");
const currentActor = cache(getActor);

/** Every admin page calls this itself. A check in the layout alone would not run again when moving between pages. */
export async function adminPage(permission?: Permission) {
  const [actor, lang] = await Promise.all([currentActor(), adminLang()]);
  if (!actor) redirect("/admin/login");
  if (actor.mustChangePassword && permission) redirect("/admin/password");
  if (permission && !can(actor, permission)) redirect("/admin");
  return { actor, lang, t: adminText(lang) };
}
