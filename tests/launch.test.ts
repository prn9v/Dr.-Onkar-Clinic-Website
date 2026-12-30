import { describe, expect, it } from "vitest";
import { doctor, settings } from "@/data/clinic";
import { launchProblems, type LaunchFacts } from "@/lib/launch";

const env = { BOOKING_MODE: "otp", NEXT_PUBLIC_SITE_URL: "https://clinic.example", APP_SECRET: "a".repeat(32), CRON_SECRET: "b".repeat(32) };
const facts: LaunchFacts = { settings, doctor, concerns: [], treatments: [], videos: [], owners: 1, doctors: 1, quizApproved: false };

describe("launch check", () => {
  it("passes a correct setup and lists what is still open", () => {
    const { must, should } = launchProblems(env, facts);
    expect(must).toEqual([]);
    expect(should.join()).toMatch(/not connected.*registration number/);
  });

  it.each([
    [{ ...env, NEXT_PUBLIC_SITE_URL: "http://localhost:3000" }, facts, "NEXT_PUBLIC_SITE_URL"],
    [{ ...env, APP_SECRET: "demo-only" }, facts, "APP_SECRET"],
    [{ ...env, CRON_SECRET: env.APP_SECRET }, facts, "different"],
    [{ ...env, WHATSAPP_TEST_TEXT: "true" }, facts, "WHATSAPP_TEST_TEXT"],
    [{ ...env, BOOKING_DEMO: "true" }, facts, "BOOKING_DEMO"],
    [env, { ...facts, settings: null }, "db:seed"],
    [env, { ...facts, owners: 0 }, "admin:create"],
    [env, { ...facts, settings: { ...settings, features: { ...settings.features, video: true } } }, "Video"],
  ])("stops a launch with a wrong setting (%#)", (values, state, text) => {
    expect(launchProblems(values, state).must.join()).toContain(text);
  });
});
