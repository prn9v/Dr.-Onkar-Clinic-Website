import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { concerns } from "@/data/concerns";
import { addBooking, approveBooking, cancelByStaff, messagesToSend, moveByStaff, pendingBookings, rejectBooking, settleMessage } from "@/lib/admin/appointments";
import type { Actor } from "@/lib/admin/roles";
import { answerTexts, requestText, videoRequestText } from "@/lib/booking/manual";
import { isBookingReady, isTestMode } from "@/lib/booking/messaging";
import { sendReminders } from "@/lib/booking/reminders";
import * as booking from "@/lib/booking/service";
import { readToken } from "@/lib/crypto";
import { connectDb } from "@/lib/db";
import { seedDatabase } from "@/lib/seed";
import { fromIndia, MINUTE } from "@/lib/time";
import { AppointmentModel, MessageModel, OtpChallengeModel, PatientModel } from "@/models/booking";

let server: MongoMemoryServer;
const now = fromIndia("2027-01-15", "09:00");
const at = (time: string) => fromIndia("2027-01-16", time).toISOString();
const staff: Actor = { id: "1", name: "Test staff", role: "reception", isDoctor: false, mustChangePassword: false };
let count = 0;
const newMobile = () => `97${String(++count).padStart(8, "0")}`;

async function request(time: string, { mobile = newMobile(), locale = "en" } = {}) {
  return booking.createHold({
    concern: "skin", startAt: at(time), locale,
    details: { patientName: "Ravi & Test", age: "40", mobile, forSomeoneElse: false, bookedBy: "", accompanyingAdult: "", marketing: false, website: "" },
  }, `ip-${count}`, now);
}
async function requested(time: string, options = {}) {
  const result = await request(time, options);
  if (!result.ok || !("token" in result)) throw new Error("no request");
  return { token: result.token, id: readToken("manage", result.token)!.id };
}
const chat = (link?: string) => { const url = new URL(link!); return { to: url.pathname.slice(1), host: url.host, text: url.searchParams.get("text")! }; };
const toSend = async (id?: string) => (await messagesToSend(staff, id, now)).map((m) => m.kind);

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  vi.stubEnv("BOOKING_MODE", "");
  vi.stubEnv("MONGODB_URI", server.getUri("manual-test"));
  vi.stubEnv("APP_SECRET", "test-secret");
  await connectDb();
  await seedDatabase();
  vi.stubGlobal("fetch", vi.fn(() => { throw new Error("manual mode must not call anybody"); }));
});
afterEach(async () => { await Promise.all([AppointmentModel, PatientModel, MessageModel].map((m) => (m as typeof AppointmentModel).deleteMany({}))); });
afterAll(async () => {
  await mongoose.disconnect();
  await server?.stop();
});

describe("booking through the ordinary WhatsApp app", () => {
  it("is open without Meta's keys, and is not a test mode", () => {
    vi.stubEnv("WHATSAPP_ACCESS_TOKEN", "");
    expect([isBookingReady(), isTestMode()]).toEqual([true, false]);
  });

  it("saves the request without an OTP and writes the patient's message to the clinic", async () => {
    const { token } = await requested("11:00");
    expect(await OtpChallengeModel.countDocuments()).toBe(0);
    const view = await booking.getBooking(token, now);
    expect(view).toMatchObject({ status: "pending", canChange: true });
    const message = chat(view?.requestLink);
    expect(message).toMatchObject({ host: "wa.me", to: "919834646594" });
    expect(message.text).toBe(`Hello, I want to book an appointment at Shri Vishwamitra Clinic on Saturday, 16 January 2027 at 11:00 am. Name: Ravi & Test. Reference: ${view?.reference}.`);
    expect(await pendingBookings(staff)).toHaveLength(1);
    // The patient wrote it, so there is nothing for staff to send.
    expect(await toSend()).toEqual([]);
  });

  it("approves: the booking is made and the patient's chat opens with the date and time", async () => {
    const { token, id } = await requested("11:00");
    const message = chat(await approveBooking(staff, id, at("11:00"), now));
    expect(message.to).toBe(`91${"97"}${String(count).padStart(8, "0")}`);
    expect(message.text).toContain("is approved for Saturday, 16 January 2027 at 11:00 am");
    expect(message.text).toContain(`/en/booking/${token}`);
    expect(await booking.getBooking(token, now)).toMatchObject({ status: "confirmed", requestLink: undefined });
    const [waiting] = await messagesToSend(staff, id, now);
    expect(chat(waiting?.link)).toEqual(message);
    await settleMessage(staff, waiting!.id);
    expect(await toSend()).toEqual([]);
  });

  it("rejects: the time is free again and the message says that the doctor is not available", async () => {
    const { token, id } = await requested("11:00");
    expect(chat(await rejectBooking(staff, id, at("11:00"))).text).toContain("the doctor is not available on Saturday, 16 January 2027 at 11:00 am. Please contact");
    expect(await booking.getBooking(token, now)).toMatchObject({ status: "rejected", requestLink: undefined });
    expect((await request("11:00")).ok).toBe(true);
  });

  it("drops a message that is no longer true", async () => {
    const { token, id } = await requested("11:00");
    await approveBooking(staff, id, at("11:00"), now);
    expect(await booking.rescheduleBooking(token, at("12:00"), now)).toEqual({ ok: true });
    expect(await toSend()).toEqual([]);
    expect(chat((await booking.getBooking(token, now))?.requestLink).text).toContain("12:00 pm");
    await approveBooking(staff, id, at("12:00"), now);
    expect(await toSend(id)).toEqual(["confirmation"]);
    await cancelByStaff(staff, id);
    expect(await toSend(id)).toEqual(["cancellation"]);
    // A patient who cancels needs no message.
    const other = await requested("13:00");
    await booking.cancelBooking(other.token, now);
    expect(await toSend(other.id)).toEqual([]);
  });

  it("puts phone bookings, new times and reminders on the list of messages", async () => {
    const data = new FormData();
    for (const [key, value] of Object.entries({ source: "phone", patientName: "Phone Person", age: "40", mobile: newMobile(), concern: "skin", locale: "mr", startAt: at("11:00"), consent: "on" })) data.set(key, value);
    const id = await addBooking(staff, data, now);
    expect(await toSend(id)).toEqual(["confirmation"]);
    await moveByStaff(staff, id, at("15:00"), now);
    expect(await sendReminders(now)).toEqual({ sent: 1, failed: 0 });
    await sendReminders(now);
    expect((await toSend(id)).sort()).toEqual(["confirmation", "reminder", "reschedule"]);
    expect(await messagesToSend(staff, id, new Date(Date.parse(at("15:00")) + MINUTE))).toEqual([]);
  });

  it("gives a slot to one of many, and lets one number have three open requests", async () => {
    const race = await Promise.all(Array.from({ length: 6 }, () => request("16:00")));
    expect(race.filter((r) => r.ok)).toHaveLength(1);
    const mobile = newMobile();
    for (const time of ["11:00", "11:30", "12:00"]) expect((await request(time, { mobile })).ok).toBe(true);
    expect(await request("12:30", { mobile })).toEqual({ ok: false, error: "rate" });
  });

  it("never names a health concern", () => {
    for (const text of [requestText, videoRequestText, ...Object.values(answerTexts)].flatMap((t) => Object.values(t)))
      for (const { name } of concerns) for (const word of Object.values(name)) if (word) expect(text).not.toContain(word);
  });
});
