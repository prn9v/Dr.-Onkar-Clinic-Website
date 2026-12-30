import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { approveBooking, pendingBookings, rejectBooking } from "@/lib/admin/appointments";
import type { Actor } from "@/lib/admin/roles";
import type { Channel } from "@/lib/booking/messaging";
import { deleteAbandonedHolds, sendReminders } from "@/lib/booking/reminders";
import * as booking from "@/lib/booking/service";
import { readToken, signToken } from "@/lib/crypto";
import { connectDb } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { fromIndia, HOUR, MINUTE } from "@/lib/time";
import { DoctorModel, SettingsModel } from "@/models/content";
import { AppointmentModel, ClosureModel, MessageModel, OtpChallengeModel, PatientModel } from "@/models/booking";

let server: MongoMemoryServer;
// Friday 15 January 2027, 9:00 in India.
const now = fromIndia("2027-01-15", "09:00");
const later = (ms: number) => new Date(now.getTime() + ms);
const at = (time: string, date = "2027-01-16") => fromIndia(date, time).toISOString();

let mobileCount = 0;
const newMobile = () => `98${String(++mobileCount).padStart(8, "0")}`;
const input = (startAt: string, details: object = {}) => ({
  concern: "skin", startAt, locale: "mr",
  details: { patientName: "Test Person", age: "40", mobile: newMobile(), forSomeoneElse: false, bookedBy: "", accompanyingAdult: "", marketing: false, website: "", ...details },
});

async function hold(startAt: string, when = now) {
  const result = await booking.createHold(input(startAt), `ip-${mobileCount}`, when);
  if (!result.ok) throw new Error(result.error);
  if (!("hold" in result)) throw new Error("no OTP");
  return { token: result.hold, code: result.testCode! };
}
const staff: Actor = { id: "1", name: "Test staff", role: "reception", isDoctor: false, mustChangePassword: false };
const approve = (token: string, startAt: string) => approveBooking(staff, readToken("manage", token)!.id, startAt, now);

/** The patient's part only: the clinic has not answered yet. */
async function request(startAt: string) {
  const held = await hold(startAt);
  const result = await booking.confirmHold(held.token, held.code, now);
  if (!result.ok) throw new Error(result.error);
  return result.token;
}
async function book(startAt: string) {
  const token = await request(startAt);
  await approve(token, startAt);
  return token;
}
const freeTimes = async (date: string, when = now) => (await booking.getAvailability(when)).find((d) => d.date === date)!.slots.map((s) => s.time);

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  vi.stubEnv("MONGODB_URI", server.getUri("booking-test"));
  vi.stubEnv("APP_SECRET", "test-secret");
  vi.stubEnv("BOOKING_DEMO", "true");
  await connectDb();
  await seedDatabase();
});
beforeEach(() => { vi.spyOn(console, "info").mockImplementation(() => {}); });
afterEach(async () => {
  vi.restoreAllMocks();
  await Promise.all([AppointmentModel, PatientModel, ClosureModel, OtpChallengeModel, MessageModel].map((m) => (m as typeof AppointmentModel).deleteMany({})));
});
afterAll(async () => {
  await mongoose.disconnect();
  await server?.stop();
});

describe("video consultations", () => {
  // 16 January 2027 is a Saturday.
  const offer = async (over: object = {}) => {
    await DoctorModel.updateOne({}, { qualifications: "TEST", registrationNo: "TEST", videoDays: [6], ...over });
    await SettingsModel.updateOne({}, { "features.video": true });
  };
  afterEach(async () => {
    await DoctorModel.updateOne({}, { $unset: { qualifications: 1, registrationNo: 1, videoDays: 1 } });
    await SettingsModel.updateOne({}, { "features.video": false });
  });
  const video = { mode: "video", videoConsent: true };
  const states = async () => Object.fromEntries((await booking.getAvailability(now, { mode: "video" })).map((d) => [d.date, d.state]));

  it("are possible only with the switch, the degree and the registration number", async () => {
    expect(Object.values(await states())).not.toContain("open");
    for (const missing of ["qualifications", "registrationNo"]) {
      await offer({ [missing]: "" });
      expect(Object.values(await states())).not.toContain("open");
      expect(await booking.createHold(input(at("11:00"), video), "v", now)).toMatchObject({ error: "taken" });
    }
    await offer();
    expect(await states()).toMatchObject({ "2027-01-16": "open", "2027-01-17": "closed", "2027-01-18": "noVideo" });
  });

  it("need consent, share the calendar with clinic visits and stay on video days", async () => {
    await offer();
    expect(await booking.createHold(input(at("11:00"), { mode: "video" }), "v", now)).toMatchObject({ error: "invalid" });
    expect(await booking.createHold(input(at("11:00", "2027-01-18"), video), "v", now)).toMatchObject({ error: "taken" });
    const held = await booking.createHold(input(at("11:00"), video), "v", now);
    if (!held.ok || !("hold" in held)) throw new Error("no hold");
    expect(await freeTimes("2027-01-16")).not.toContain("11:00");
    const done = await booking.confirmHold(held.hold, held.testCode, now);
    if (!done.ok) throw new Error(done.error);
    expect(await booking.getBooking(done.token, now)).toMatchObject({ mode: "video" });
    expect(await booking.rescheduleBooking(done.token, at("11:00", "2027-01-18"), now)).toMatchObject({ error: "taken" });
    expect(await booking.rescheduleBooking(done.token, at("15:00"), now)).toMatchObject({ ok: true });
  });

  it("send the meeting link when there is one, and the patient's page until then", async () => {
    await offer();
    const sent: string[] = [];
    const channel: Channel = { name: "whatsapp", send: async (m) => { sent.push(m.text); } };
    for (const videoLink of [undefined, "https://meet.example.com/abc"]) {
      const held = await booking.createHold(input(at(videoLink ? "12:00" : "11:00"), video), "v", now);
      if (!held.ok || !("hold" in held)) throw new Error("no hold");
      const done = await booking.confirmHold(held.hold, held.testCode, now);
      if (!done.ok) throw new Error(done.error);
      await approve(done.token, at(videoLink ? "12:00" : "11:00"));
      if (videoLink) await AppointmentModel.updateOne({ startAt: new Date(at("12:00")) }, { videoLink });
    }
    await sendReminders(now, [channel]);
    expect(sent).toHaveLength(2);
    expect(sent[0]!.match(/\/mr\/booking\//g)).toHaveLength(2);
    expect(sent[1]).toContain("https://meet.example.com/abc");
    expect(sent.join()).not.toMatch(/undefined|रिपोर्ट/);
  });
});

describe("booking", () => {
  it("books a slot and removes it from the list", async () => {
    const token = await book(at("11:00"));
    expect(await booking.getBooking(token, now)).toMatchObject({ status: "confirmed", canChange: true, startAt: at("11:00") });
    expect(await freeTimes("2027-01-16")).not.toContain("11:00");
    expect(await MessageModel.countDocuments({ kind: "confirmation", state: "sent" })).toBe(1);
  });

  it("gives one slot to only one of many people who ask at the same moment", async () => {
    const results = await Promise.all(Array.from({ length: 8 }, (_, i) => booking.createHold(input(at("12:00")), `race-${i}`, now)));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    const lost = results.find((r) => !r.ok);
    expect(lost).toMatchObject({ error: "taken" });
    expect(lost && "alternatives" in lost && lost.alternatives.map((s) => s.time)).toEqual(["11:00", "11:30", "12:30"]);
    expect(await AppointmentModel.countDocuments({ occupiesSlot: true })).toBe(1);
    expect(await PatientModel.countDocuments()).toBe(1);
  });

  it("frees an expired hold for the next person and refuses the late confirmation", async () => {
    const first = await hold(at("13:00"));
    expect((await booking.createHold(input(at("13:00")), "x", later(9 * MINUTE))).ok).toBe(false);
    const second = await hold(at("13:00"), later(11 * MINUTE));
    expect(await booking.confirmHold(first.token, first.code, later(4 * MINUTE))).toMatchObject({ ok: false, error: "expired" });
    expect((await booking.confirmHold(second.token, second.code, later(12 * MINUTE))).ok).toBe(true);
  });

  it("releases the earlier hold when the patient goes back and picks another time", async () => {
    const first = await hold(at("14:00"));
    await booking.createHold({ ...input(at("15:00")), previousHold: first.token }, "x", now);
    expect(await freeTimes("2027-01-16")).toContain("14:00");
  });

  it("removes a day of leave, for the doctor or the whole clinic", async () => {
    await ClosureModel.create({ doctorId: null, startAt: fromIndia("2027-01-18"), endAt: fromIndia("2027-01-19") });
    await ClosureModel.create({ doctorId: "dr-onkar-kondolikar", startAt: fromIndia("2027-01-19"), endAt: fromIndia("2027-01-20") });
    const days = await booking.getAvailability(now);
    expect(days.filter((d) => ["2027-01-18", "2027-01-19"].includes(d.date)).map((d) => d.state)).toEqual(["closed", "closed"]);
    expect(await booking.createHold(input(at("11:00", "2027-01-18")), "x", now)).toMatchObject({ ok: false, error: "taken" });
  });

  it("refuses times that are not on offer", async () => {
    for (const time of [at("11:10"), at("20:00"), at("11:00", "2027-01-17"), at("11:00", "2027-02-20"), at("11:00", "2027-01-14")]) {
      expect((await booking.createHold(input(time), "x", now)).ok).toBe(false);
    }
    expect(await AppointmentModel.countDocuments()).toBe(0);
  });

  it("asks for an adult with a child, and refuses concerns that are not public", async () => {
    expect(await booking.createHold(input(at("11:00"), { age: "12" }), "x", now)).toEqual({ ok: false, error: "invalid" });
    expect((await booking.createHold(input(at("11:00"), { age: "12", accompanyingAdult: "Parent" }), "x", now)).ok).toBe(true);
    expect(await booking.createHold({ ...input(at("11:30")), concern: "diabetes" }, "x", now)).toEqual({ ok: false, error: "invalid" });
    expect((await booking.createHold({ ...input(at("11:30")), concern: "other" }, "x", now)).ok).toBe(true);
  });

  it("records marketing consent as refused unless it was ticked", async () => {
    await hold(at("11:00"));
    expect((await PatientModel.findOne().lean())!.consents.map((c) => [c.purpose, c.granted])).toEqual([["booking", true], ["marketing", false]]);
  });
});

describe("the clinic's answer", () => {
  const kinds = async () => (await MessageModel.find().sort({ _id: 1 }).lean()).map((m) => m.kind);

  it("keeps the slot while the patient waits, and books it only when staff approve", async () => {
    const token = await request(at("11:00"));
    expect(await booking.getBooking(token, now)).toMatchObject({ status: "pending", canChange: true });
    expect(await freeTimes("2027-01-16")).not.toContain("11:00");
    expect(await pendingBookings(staff)).toHaveLength(1);
    expect(await sendReminders(now, [])).toEqual({ sent: 0, failed: 0 });
    await approve(token, at("11:00"));
    expect(await booking.getBooking(token, now)).toMatchObject({ status: "confirmed" });
    expect(await kinds()).toEqual(["request", "confirmation"]);
    await expect(approve(token, at("11:00"))).rejects.toMatchObject({ code: "changed" });
  });

  it("frees the slot when staff reject, and tells the patient", async () => {
    const token = await request(at("11:00"));
    const { id } = readToken("manage", token)!;
    await rejectBooking(staff, id, at("11:00"));
    expect(await booking.getBooking(token, now)).toMatchObject({ status: "rejected", canChange: false });
    expect(await freeTimes("2027-01-16")).toContain("11:00");
    expect(await kinds()).toEqual(["request", "rejection"]);
    await expect(approve(token, at("11:00"))).rejects.toMatchObject({ code: "changed" });
    await book(at("11:00"));
  });

  it("does not approve a time that the patient has just changed, or that has passed", async () => {
    const token = await request(at("11:00"));
    await booking.rescheduleBooking(token, at("12:00"), now);
    await expect(approve(token, at("11:00"))).rejects.toMatchObject({ code: "changed" });
    const after = new Date(Date.parse(at("12:00")) + MINUTE);
    await expect(approveBooking(staff, readToken("manage", token)!.id, at("12:00"), after)).rejects.toMatchObject({ code: "passed" });
    expect(await booking.getBooking(token, after)).toMatchObject({ status: "rejected" });
  });

  it("lets only one answer win when two people decide at the same moment", async () => {
    const token = await request(at("11:00"));
    const { id } = readToken("manage", token)!;
    const answers = await Promise.allSettled([approveBooking(staff, id, at("11:00"), now), rejectBooking(staff, id, at("11:00"))]);
    expect(answers.filter((a) => a.status === "fulfilled")).toHaveLength(1);
    expect(await kinds()).toHaveLength(2);
  });

  it("lets the patient cancel while waiting", async () => {
    const token = await request(at("11:00"));
    expect(await booking.cancelBooking(token, now)).toEqual({ ok: true });
    expect(await freeTimes("2027-01-16")).toContain("11:00");
  });
});

describe("OTP", () => {
  it("is stored only as a hash and stops after five wrong attempts", async () => {
    const { token, code } = await hold(at("11:00"));
    expect(JSON.stringify(await OtpChallengeModel.findOne().lean())).not.toContain(code);
    const wrong = code === "000000" ? "111111" : "000000";
    // All at once, so the limit must hold for parallel guesses too.
    const guesses = await Promise.all(Array.from({ length: 9 }, () => booking.confirmHold(token, wrong, now)));
    expect(guesses.filter((g) => !g.ok && g.error === "wrong")).toHaveLength(4);
    expect(await booking.confirmHold(token, code, now)).toEqual({ ok: false, error: "locked" });
  });

  it("runs out after five minutes and can be sent again after 30 seconds", async () => {
    const { token, code } = await hold(at("11:00"));
    expect(await booking.resendOtp(token, "ip", later(20_000))).toEqual({ ok: false, error: "wait" });
    expect(await booking.confirmHold(token, code, later(6 * MINUTE))).toEqual({ ok: false, error: "expired" });
    const again = await booking.resendOtp(token, "ip", later(6 * MINUTE));
    expect(again.ok && (await booking.confirmHold(token, again.testCode, later(7 * MINUTE))).ok).toBe(true);
  });

  it("limits how many codes one mobile can ask for", async () => {
    const mobile = newMobile();
    const results = [];
    for (let i = 0; i < 8; i++) results.push(await booking.createHold(input(at("16:00"), { mobile }), `m-${i}`, now));
    expect(results.at(-1)).toEqual({ ok: false, error: "rate" });
  });
});

describe("manage link", () => {
  it("rejects a changed link, an old version and a hold token", async () => {
    const token = await book(at("11:00"));
    const { id } = readToken("manage", token)!;
    for (const bad of [token.slice(0, -1) + (token.endsWith("A") ? "B" : "A"), signToken("manage", id, 1), signToken("hold", id), "x", null]) {
      expect(await booking.getBooking(bad, now)).toBeNull();
      expect((await booking.cancelBooking(bad, now)).ok).toBe(false);
    }
    expect(await booking.getBooking(token, now)).toMatchObject({ status: "confirmed" });
  });

  it("cancels once and frees the slot", async () => {
    const token = await book(at("11:00"));
    expect(await booking.cancelBooking(token, now)).toEqual({ ok: true });
    expect(await booking.cancelBooking(token, now)).toEqual({ ok: false, error: "gone" });
    expect(await freeTimes("2027-01-16")).toContain("11:00");
    await book(at("11:00"));
  });

  it("moves to a free slot, and keeps the old one when the new one is taken", async () => {
    const token = await book(at("11:00"));
    await book(at("12:00"));
    expect(await booking.rescheduleBooking(token, at("12:00"), now)).toMatchObject({ ok: false, error: "taken" });
    expect(await booking.getBooking(token, now)).toMatchObject({ status: "confirmed", startAt: at("11:00") });
    expect(await booking.rescheduleBooking(token, at("13:00"), now)).toEqual({ ok: true });
    expect(await freeTimes("2027-01-16")).toEqual(expect.arrayContaining(["11:00"]));
    expect(await freeTimes("2027-01-16")).not.toContain("13:00");
    // The clinic accepted the old time, not this one.
    expect(await booking.getBooking(token, now)).toMatchObject({ status: "pending" });
  });

  it("keeps both bookings when two people move to one slot at the same moment", async () => {
    const tokens = [await book(at("11:00")), await book(at("11:30"))];
    const results = await Promise.all(tokens.map((t) => booking.rescheduleBooking(t, at("17:00"), now)));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(await AppointmentModel.countDocuments({ status: { $in: ["pending", "confirmed"] }, occupiesSlot: true })).toBe(2);
  });

  it("allows no online change in the last two hours", async () => {
    const token = await book(at("11:00"));
    const late = new Date(Date.parse(at("11:00")) - HOUR);
    expect(await booking.getBooking(token, late)).toMatchObject({ canChange: false });
    expect(await booking.cancelBooking(token, late)).toEqual({ ok: false, error: "late" });
  });
});

describe("reminders", () => {
  const recorder = (fails = false) => {
    const sent: string[] = [];
    const channel: Channel = { name: "whatsapp", send: async (m) => { sent.push(m.text); if (fails) throw new Error("down"); } };
    return { sent, channels: [channel] };
  };

  it("sends once, however often the job runs", async () => {
    await book(at("11:00"));
    await book(at("11:00", "2027-01-18")); // not tomorrow
    const { sent, channels } = recorder();
    await Promise.all([sendReminders(now, channels), sendReminders(now, channels), sendReminders(now, channels)]);
    await sendReminders(now, channels);
    expect(sent).toHaveLength(1);
    expect(sent[0]).not.toMatch(/skin|त्वचे/);
  });

  it("gives up after three failed attempts", async () => {
    await book(at("11:00"));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { sent, channels } = recorder(true);
    expect(await sendReminders(now, channels)).toEqual({ sent: 0, failed: 1 });
    await sendReminders(now, channels);
    expect(sent).toHaveLength(3);
  });

  it("reminds again after the appointment moves, and never for a cancelled one", async () => {
    const moved = await book(at("11:00"));
    await booking.cancelBooking(await book(at("12:00")), now);
    const { sent, channels } = recorder();
    await sendReminders(now, channels);
    await booking.rescheduleBooking(moved, at("11:00", "2027-01-18"), now);
    await approve(moved, at("11:00", "2027-01-18"));
    await sendReminders(fromIndia("2027-01-17", "10:00"), channels);
    expect(sent).toHaveLength(2);
  });

  it("deletes the details of people who never confirmed", async () => {
    await hold(at("11:00"));
    await book(at("12:00"));
    expect(await deleteAbandonedHolds(later(2 * HOUR))).toBe(0);
    expect(await deleteAbandonedHolds(later(25 * HOUR))).toBe(1);
    expect([await PatientModel.countDocuments(), await AppointmentModel.countDocuments()]).toEqual([1, 1]);
  });
});

describe("safety when no message service is connected", () => {
  it("does not open booking on a public site", async () => {
    vi.stubEnv("BOOKING_DEMO", "");
    expect(await booking.createHold(input(at("11:00")), "x", now)).toEqual({ ok: false, error: "unavailable" });
    vi.stubEnv("BOOKING_DEMO", "true");
  });

  it("keeps names, mobiles and codes out of the log", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});
    await book(at("11:00"));
    expect(info.mock.calls.flat().join(" ")).not.toMatch(/Test Person|98\d{8}|\d{6}/);
  });
});
