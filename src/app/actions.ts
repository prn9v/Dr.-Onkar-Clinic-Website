"use server";

import { headers } from "next/headers";
import type { EnquiryResult } from "@/lib/enquiry";
import { saveEnquiry } from "@/lib/save-enquiry";

export async function submitEnquiry(input: unknown): Promise<EnquiryResult> {
  const list = await headers();
  // The host must set these headers itself, as Vercel does. See README.
  const ip = list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return saveEnquiry(input, ip);
}
