import "server-only";
import type { Types } from "mongoose";
import { z } from "zod";
import { EnquiryModel, type Enquiry } from "@/models/enquiry";
import { audit } from "./audit";
import { AdminError, assertCan } from "./errors";
import type { Actor } from "./roles";

export const ENQUIRY_STATUSES = ["new", "contacted", "closed"] as const;
export type EnquiryRow = Enquiry & { _id: Types.ObjectId; createdAt: Date };

export function listEnquiries(actor: Actor, status: Enquiry["status"]) {
  assertCan(actor, "bookings");
  return EnquiryModel.find({ status }).sort({ createdAt: -1 }).limit(100).lean<EnquiryRow[]>();
}

export async function saveEnquiryStatus(actor: Actor, enquiryId: unknown, data: FormData) {
  assertCan(actor, "bookings");
  const id = z.string().regex(/^[a-f0-9]{24}$/).parse(enquiryId);
  const { status, notes } = z.object({ status: z.enum(ENQUIRY_STATUSES), notes: z.string().trim().max(1000) }).parse(Object.fromEntries(data));
  if (!(await EnquiryModel.findByIdAndUpdate(id, { status, notes }))) throw new AdminError("notFound");
  await audit(actor, "enquiry", id.slice(-6), status);
}
