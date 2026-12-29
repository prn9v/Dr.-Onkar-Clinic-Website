"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { ZodError } from "zod";
import * as appointments from "@/lib/admin/appointments";
import { getActor } from "@/lib/admin/auth";
import * as content from "@/lib/admin/content";
import { CONTENT_TYPES, type ContentType } from "@/lib/admin/content-fields";
import { saveEnquiryStatus } from "@/lib/admin/enquiries";
import { AdminError } from "@/lib/admin/errors";
import type { Actor } from "@/lib/admin/roles";
import * as schedule from "@/lib/admin/schedule";
import * as settings from "@/lib/admin/settings";
import * as users from "@/lib/admin/users";
import { saveVideoChecks as saveChecks } from "@/lib/admin/videos";
import type { AdminErrorCode } from "@/messages/admin";

export type AdminResult = { ok: true; value?: string } | { ok: false; error: AdminErrorCode; items?: string[] };

/** Checks the session, runs the work and explains a failure. The role is checked inside each service function. */
async function run(work: (actor: Actor) => Promise<unknown>, { publicSite = false, passwordPage = false } = {}): Promise<AdminResult> {
  try {
    const actor = await getActor();
    if (!actor) throw new AdminError("signedOut");
    if (actor.mustChangePassword && !passwordPage) throw new AdminError("password");
    const value = await work(actor);
    if (publicSite) {
      revalidatePath("/[locale]", "layout");
      revalidatePath("/sitemap.xml");
    }
    return { ok: true, value: typeof value === "string" ? value : undefined };
  } catch (error) {
    if (error instanceof AdminError) return { ok: false, error: error.code, items: error.items };
    if (error instanceof ZodError) return { ok: false, error: "invalid" };
    console.error("Admin action failed:", error instanceof Error ? error.name : "unknown error");
    return { ok: false, error: "unavailable" };
  }
}

function typeOf(value: unknown): ContentType {
  if (!CONTENT_TYPES.includes(value as ContentType)) throw new AdminError("invalid");
  return value as ContentType;
}
const site = { publicSite: true };

export const addBooking = async (data: FormData) => run((actor) => appointments.addBooking(actor, data));
export const approveBooking = async (id: string, startAt: string) => run((actor) => appointments.approveBooking(actor, id, startAt));
export const rejectBooking = async (id: string, startAt: string) => run((actor) => appointments.rejectBooking(actor, id, startAt));
export const cancelBooking = async (id: string) => run((actor) => appointments.cancelByStaff(actor, id));
export const moveBooking = async (id: string, data: FormData) => run((actor) => appointments.moveByStaff(actor, id, data.get("startAt")));
export const saveVideoLink = async (id: string, data: FormData) => run((actor) => appointments.saveVideoLink(actor, id, data.get("videoLink")));
export const markBooking = async (id: string, status: string) => run((actor) => appointments.markBooking(actor, id, status));
export const resendMessage = async (id: string) => run((actor) => appointments.resendMessage(actor, id));
export const settleMessage = async (id: string) => run((actor) => appointments.settleMessage(actor, id));
export const saveEnquiry = async (id: string, data: FormData) => run((actor) => saveEnquiryStatus(actor, id, data));

export const addLeave = async (data: FormData) => run((actor) => schedule.addClosure(actor, data));
export const removeLeave = async (id: string) => run((actor) => schedule.removeClosure(actor, id));
export const saveHours = async (data: FormData) => run((actor) => schedule.saveHours(actor, data), site);

export const createContent = async (type: string, data: FormData) => run((actor) => content.createContent(actor, typeOf(type), data));
export const saveDraft = async (type: string, slug: string, version: string, data: FormData) => run((actor) => content.saveDraft(actor, typeOf(type), String(slug), String(version), data));
export const clearHold = async (type: string, slug: string, data: FormData) => run((actor) => content.clearHold(actor, typeOf(type), String(slug), data));
export const approveDraft = async (type: string, slug: string, version: string, data: FormData) => run((actor) => content.approveDraft(actor, typeOf(type), String(slug), String(version), data.get("reason")));
export const publishDraft = async (type: string, slug: string, version: string) => run((actor) => content.publishDraft(actor, typeOf(type), String(slug), String(version)), site);
export const unpublish = async (type: string, slug: string) => run((actor) => content.unpublish(actor, typeOf(type), String(slug)), site);

export const saveDoctor = async (data: FormData) => run((actor) => settings.saveDoctor(actor, data), site);
export const saveReviewsLink = async (data: FormData) => run((actor) => settings.saveReviewsLink(actor, data), site);
export const saveVideoChecks = async (slug: string, data: FormData) => run((actor) => saveChecks(actor, slug, data), site);
export const saveSettings = async (data: FormData) => run((actor) => settings.saveSettings(actor, data), site);

export const addUser = async (data: FormData) => run((actor) => users.addUser(actor, data));
export const updateUser = async (id: string, data: FormData) => run((actor) => users.updateUser(actor, id, data));
export const resetPassword = async (id: string, data: FormData) => run((actor) => users.resetPassword(actor, id, data));
export const changeOwnPassword = async (data: FormData) => run((actor) => users.changeOwnPassword(actor, data), { passwordPage: true });

export async function setAdminLang(lang: string) {
  (await cookies()).set("admin_lang", lang === "en" ? "en" : "mr", { path: "/admin", maxAge: 31_536_000, sameSite: "lax", httpOnly: true });
}
