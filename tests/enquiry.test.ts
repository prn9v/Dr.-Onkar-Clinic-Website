import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { enquirySchema, type EnquiryInput } from "@/lib/enquiry";
import { saveEnquiry } from "@/lib/save-enquiry";
import { EnquiryModel, RateLimitModel } from "@/models/enquiry";

let server: MongoMemoryServer;
const valid: EnquiryInput = { kind: "general", name: "Test Person", mobile: "98765 43210", city: "", startDate: "", packageSlug: "", consent: true, website: "" };

beforeAll(async () => { server = await MongoMemoryServer.create(); });
afterAll(async () => { await mongoose.disconnect(); await server?.stop(); });
beforeEach(async () => {
  vi.stubEnv("MONGODB_URI", server.getUri("enquiry-test"));
  vi.stubEnv("APP_SECRET", "test-secret");
  if (mongoose.connection.readyState === 1) await Promise.all([EnquiryModel.deleteMany(), RateLimitModel.deleteMany()]);
});
afterEach(() => { vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("mobile numbers", () => {
  it.each(["9876543210", "98765 43210", "09876543210", "+91 98765-43210", "919876543210"])("accepts %s", (mobile) =>
    expect(enquirySchema.parse({ ...valid, mobile }).mobile).toBe("+919876543210"));
  it.each(["", "12345", "1234567890", "98765432101", "abc"])("rejects %s", (mobile) =>
    expect(enquirySchema.safeParse({ ...valid, mobile }).success).toBe(false));
});

describe("saving an enquiry", () => {
  it("stores it with the consent", async () => {
    expect(await saveEnquiry(valid, "1.1.1.1")).toEqual({ ok: true });
    const saved = await EnquiryModel.findOne().lean();
    expect(saved).toMatchObject({ name: "Test Person", mobileE164: "+919876543210", status: "new" });
    expect(saved?.consents[0]).toMatchObject({ purpose: "contact", granted: true });
  });

  it("refuses missing consent, unknown packages and extra data, even when the form is bypassed", async () => {
    expect(await saveEnquiry({ ...valid, consent: false }, "1.1.1.1")).toEqual({ ok: false, error: "invalid" });
    expect(await saveEnquiry({ ...valid, kind: "package", packageSlug: "sample-3-days" }, "1.1.1.1")).toEqual({ ok: false, error: "invalid" });
    await saveEnquiry({ ...valid, illness: "private", status: "closed" }, "1.1.1.1");
    const saved = await EnquiryModel.findOne().lean();
    expect(saved).not.toHaveProperty("illness");
    expect(saved?.status).toBe("new");
  });

  it("stores nothing from a bot", async () => {
    expect(await saveEnquiry({ ...valid, website: "http://spam.example" }, "1.1.1.1")).toEqual({ ok: true });
    expect(await EnquiryModel.countDocuments()).toBe(0);
  });

  it("allows three an hour for one mobile, also when sent at the same time", async () => {
    const results = await Promise.all(Array.from({ length: 6 }, (_, i) => saveEnquiry(valid, `2.2.2.${i}`)));
    expect(results.filter((r) => r.ok)).toHaveLength(3);
    expect(await EnquiryModel.countDocuments()).toBe(3);
    expect(JSON.stringify(await RateLimitModel.find().lean())).not.toContain("9876543210");
  });

  it("never claims success in production without a database", async () => {
    vi.stubEnv("MONGODB_URI", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(await saveEnquiry(valid, "1.1.1.1")).toEqual({ ok: false, error: "unavailable" });
  });

  it("keeps the patient's details out of the error log", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(EnquiryModel, "create").mockRejectedValue(new Error("failed for Test Person 9876543210"));
    expect(await saveEnquiry(valid, "1.1.1.1")).toEqual({ ok: false, error: "unavailable" });
    expect(JSON.stringify(log.mock.calls)).not.toMatch(/Test Person|9876543210/);
  });
});
