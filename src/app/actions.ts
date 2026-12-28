"use server";

import { headers } from "next/headers";
import * as booking from "@/lib/booking/service";
import type { EnquiryResult } from "@/lib/enquiry";
import { saveEnquiry } from "@/lib/save-enquiry";

/** The host must set these headers itself, as Vercel does. See README. */
async function callerIp() {
  const list = await headers();
  return list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

/** Turns an unexpected failure into an answer the page can show, and logs only the kind of error. */
async function guarded<T>(work: () => Promise<T>) {
  try {
    return await work();
  } catch (error) {
    console.error("Booking action failed:", error instanceof Error ? error.name : "unknown error");
    return { ok: false, error: "unavailable" } as const;
  }
}

export async function submitEnquiry(input: unknown): Promise<EnquiryResult> {
  return saveEnquiry(input, await callerIp());
}

export async function holdSlot(input: unknown): Promise<booking.HoldResult> {
  return guarded(async () => booking.createHold(input, await callerIp()));
}

export async function resendCode(hold: unknown): Promise<booking.ResendResult> {
  return guarded(async () => booking.resendOtp(hold, await callerIp()));
}

export async function confirmBooking(hold: unknown, code: unknown): Promise<booking.ConfirmResult> {
  return guarded(() => booking.confirmHold(hold, code));
}

export async function cancelAppointment(token: unknown): Promise<booking.ChangeResult> {
  return guarded(() => booking.cancelBooking(token));
}

export async function moveAppointment(token: unknown, startAt: unknown): Promise<booking.ChangeResult> {
  return guarded(() => booking.rescheduleBooking(token, startAt));
}
