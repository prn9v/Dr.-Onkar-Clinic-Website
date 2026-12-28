import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { concerns } from "@/data/concerns";
import { getConcerns, getDoctor, getPatientVideos, getSettings, getTreatments } from "@/lib/content";
import { connectDb } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { ConcernModel, SettingsModel } from "@/models/content";

let server: MongoMemoryServer;

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  vi.stubEnv("MONGODB_URI", server.getUri("clinic-test"));
  await connectDb();
});

afterAll(async () => {
  await mongoose.disconnect();
  await server?.stop();
});

describe("database", () => {
  it("seeds once and keeps later edits", async () => {
    expect((await seedDatabase()).concerns).toBe(concerns.length);
    await SettingsModel.updateOne({ key: "clinic" }, { phoneDisplay: "edited" });
    expect(Object.values(await seedDatabase()).every((added) => added === 0)).toBe(true);
    expect((await getSettings()).phoneDisplay).toBe("edited");
  });

  it("returns only cleared records to public pages", async () => {
    expect((await getConcerns()).map((c) => c.slug)).toEqual(["joint-back-neck-pain", "digestion-acidity", "skin", "hair-scalp"]);
    expect((await getConcerns())[0]?.detail?.hi?.urgent.length).toBeGreaterThan(2);
    expect(await getTreatments()).toEqual([]);
    expect(await getPatientVideos()).toEqual([]);
    expect((await getDoctor()).registrationNo).toBeUndefined();
  });

  it("does not show a held concern even if someone sets it to published", async () => {
    await ConcernModel.updateOne({ slug: "diabetes" }, { status: "published" });
    expect((await getConcerns()).some((c) => c.slug === "diabetes")).toBe(false);
  });

  it("treats a new record as an uncleared draft", async () => {
    const created = await ConcernModel.create({ slug: "new", name: { mr: "नवीन" } });
    expect([created.status, created.legalStatus]).toEqual(["draft", "hold"]);
  });
});
