import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import * as actions from "@/app/admin/actions";
import { GET as patientFile } from "@/app/api/media/patients/[file]/route";
import { signInUser } from "@/lib/admin/auth";
import { currentForm, findContent } from "@/lib/admin/content";
import { toFields, toForm } from "@/lib/admin/content-fields";
import { hashPassword } from "@/lib/admin/password";
import type { Role } from "@/lib/admin/roles";
import { getAvailability, getBooking } from "@/lib/booking/service";
import { manageToken } from "@/lib/booking/notify";
import { missingVideoLinks } from "@/lib/admin/appointments";
import { getConcerns, getPatientVideos, getPosts, getSettings, getTreatments } from "@/lib/content";
import { connectDb } from "@/lib/db";
import { storePatientVideo } from "@/lib/patient-files";
import { seedDatabase } from "@/lib/seed";
import { addDays, indiaDate, weekday } from "@/lib/time";
import { AuditLogModel, UserModel, type User } from "@/models/admin";
import { AppointmentModel, ClosureModel, MessageModel, PatientModel, type Appointment } from "@/models/booking";
import { ConcernModel, DoctorModel, SettingsModel, TreatmentModel } from "@/models/content";
import { RateLimitModel } from "@/models/enquiry";

// The tests call the real server actions, as an attacker with a valid login could. Only the cookie is replaced.
const session = vi.hoisted(() => ({ current: null as null | { staff: { id: string; version: number } } }));
vi.mock("next-auth", () => ({ getServerSession: async () => session.current }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("next/headers", () => ({ cookies: async () => ({ set: () => {} }) }));

const PASSWORD = "a-long-test-password";
let server: MongoMemoryServer;
const users = {} as Record<Role | "ownerDoctor", string>;
const as = async (who: keyof typeof users) => {
  session.current = { staff: { id: users[who], version: (await UserModel.findById(users[who]).lean<User>())!.sessionVersion } };
};
const form = (values: Record<string, string>) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
};
const refused = { ok: false, error: "forbidden" };

beforeAll(async () => {
  server = await MongoMemoryServer.create();
  vi.stubEnv("MONGODB_URI", server.getUri("admin-test"));
  vi.stubEnv("APP_SECRET", "test-secret");
  vi.stubEnv("BOOKING_DEMO", "true");
  vi.spyOn(console, "info").mockImplementation(() => {});
  await connectDb();
  await seedDatabase();
  const passwordHash = await hashPassword(PASSWORD);
  const add = async (login: string, role: Role, isDoctor = false) =>
    (await UserModel.create({ login, name: `Test ${login}`, role, isDoctor, passwordHash, mustChangePassword: false }))._id.toString();
  users.owner = await add("owner", "owner");
  users.ownerDoctor = await add("ownerdoctor", "owner", true);
  users.doctor = await add("doctor", "doctor");
  users.reception = await add("reception", "reception");
});
beforeEach(async () => {
  session.current = null;
  await Promise.all([AppointmentModel.deleteMany(), ClosureModel.deleteMany(), MessageModel.deleteMany(), PatientModel.deleteMany(), RateLimitModel.deleteMany()]);
});
afterAll(async () => {
  await mongoose.disconnect();
  await server?.stop();
});

const treatmentForm = (over: Record<string, string> = {}) => form({ "name.mr": "अभ्यंग", "name.en": "Abhyanga", "about.mr": "तेल मालिश", "whoShouldAvoid.mr": "ताप असल्यास टाळावे", order: "0", ...over });
const versionOf = async (slug: string) => (await findContent("treatments", slug))?.draft?.version ?? "";

describe("signing in", () => {
  it("accepts the right password only, and stores no plain password", async () => {
    expect(await signInUser("Owner ", PASSWORD, "ip")).toMatchObject({ id: users.owner });
    expect(await signInUser("owner", "wrong", "ip")).toBeNull();
    expect(await signInUser("nobody", PASSWORD, "ip")).toBeNull();
    const user = await UserModel.findOne({ login: "owner" }).select("+passwordHash").lean<User>();
    expect(user?.passwordHash).toMatch(/^\$argon2id\$/);
  });

  it("stops guessing after ten attempts, also from many addresses", async () => {
    for (let i = 0; i < 10; i++) await signInUser("doctor", "wrong", `ip-${i}`);
    await expect(signInUser("doctor", PASSWORD, "another")).rejects.toThrow("rate");
  });

  it("applies a new role, a switched off account and a reset password at once", async () => {
    await as("reception");
    expect((await actions.settleMessage("0".repeat(24))).ok).toBe(true);
    await UserModel.updateOne({ _id: users.reception }, { active: false });
    expect(await actions.settleMessage("0".repeat(24))).toMatchObject({ ok: false, error: "signedOut" });
    await UserModel.updateOne({ _id: users.reception }, { active: true, $inc: { sessionVersion: 1 } });
    expect(await actions.settleMessage("0".repeat(24))).toMatchObject({ ok: false, error: "signedOut" });
  });

  it("allows nothing but a new password until the first one is replaced", async () => {
    await UserModel.updateOne({ _id: users.reception }, { mustChangePassword: true });
    await as("reception");
    expect(await actions.addLeave(form({ from: "2030-01-01" }))).toMatchObject({ ok: false, error: "password" });
    expect(await actions.changeOwnPassword(form({ current: "wrong", password: "another-long-one", repeat: "another-long-one" }))).toMatchObject({ error: "wrongPassword" });
    expect(await actions.changeOwnPassword(form({ current: PASSWORD, password: "another-long-one", repeat: "another-long-one" }))).toMatchObject({ ok: true });
    expect(await actions.addLeave(form({ from: "2030-01-01" }))).toMatchObject({ error: "signedOut" }); // every session ended
  });
});

describe("roles", () => {
  const all: [string, () => Promise<unknown>][] = [
    ["approveDraft", () => actions.approveDraft("treatments", "abhyanga", "", form({ reason: "because I say so" }))],
    ["publishDraft", () => actions.publishDraft("treatments", "abhyanga", "")], ["unpublish", () => actions.unpublish("concerns", "skin")],
    ["clearHold", () => actions.clearHold("concerns", "diabetes", form({ lawyer: "Someone", date: "2026-01-01", confirm: "on" }))],
    ["addUser", () => actions.addUser(form({ name: "Evil", login: "evil", role: "owner", password: PASSWORD }))],
    ["updateUser", () => actions.updateUser(users.reception, form({ role: "owner", active: "on" }))], ["resetPassword", () => actions.resetPassword(users.owner, form({ password: PASSWORD }))],
    ["saveSettings", () => actions.saveSettings(form({}))], ["saveHours", () => actions.saveHours(form({}))], ["saveDoctor", () => actions.saveDoctor(form({}))], ["saveReviewsLink", () => actions.saveReviewsLink(form({}))],
  ];

  it.each(all)("refuses reception when it calls %s directly", async (_, call) => {
    await as("reception");
    expect(await call()).toMatchObject(refused);
    expect(await UserModel.countDocuments()).toBe(4);
  });

  it.each([...all, ["addBooking", () => actions.addBooking(form({}))], ["saveDraft", () => actions.saveDraft("concerns", "skin", "", form({}))]] as typeof all)("refuses %s without a login", async (_, call) => {
    expect(await call()).toMatchObject({ ok: false, error: "signedOut" });
  });

  it("does not let the doctor manage users, or an owner who is not a doctor approve", async () => {
    await as("doctor");
    expect(await actions.addUser(form({}))).toMatchObject(refused);
    expect(await actions.saveSettings(form({}))).toMatchObject(refused);
    await as("owner");
    expect(await actions.approveDraft("treatments", "abhyanga", "", form({}))).toMatchObject(refused);
  });

  it("keeps at least one owner", async () => {
    await as("owner");
    expect(await actions.updateUser(users.ownerDoctor, form({ role: "reception", active: "on" }))).toMatchObject({ ok: true });
    expect(await actions.updateUser(users.owner, form({ role: "doctor", active: "on" }))).toMatchObject({ error: "lastOwner" });
    expect(await actions.updateUser(users.ownerDoctor, form({ role: "owner", isDoctor: "on", active: "on" }))).toMatchObject({ ok: true });
  });
});

describe("publishing", () => {
  it("goes live only after the doctor approves that exact version", async () => {
    await as("reception");
    expect(await actions.saveDraft("treatments", "abhyanga", "", treatmentForm())).toMatchObject({ ok: true });
    const first = await versionOf("abhyanga");
    await as("owner");
    expect(await actions.publishDraft("treatments", "abhyanga", first)).toMatchObject({ error: "notApproved" });
    await as("doctor");
    expect(await actions.approveDraft("treatments", "abhyanga", first, form({}))).toMatchObject({ ok: true });
    // Reception changes the text after the approval, so the approval no longer counts.
    await as("reception");
    expect(await actions.saveDraft("treatments", "abhyanga", first, treatmentForm({ "about.mr": "बदललेला मजकूर" }))).toMatchObject({ ok: true });
    await as("owner");
    expect(await actions.publishDraft("treatments", "abhyanga", first)).toMatchObject({ error: "changed" });
    const second = await versionOf("abhyanga");
    expect(await actions.publishDraft("treatments", "abhyanga", second)).toMatchObject({ error: "notApproved" });
    expect(await getTreatments()).toEqual([]);
    await as("doctor");
    await actions.approveDraft("treatments", "abhyanga", second, form({}));
    await as("owner");
    expect(await actions.publishDraft("treatments", "abhyanga", second)).toMatchObject({ ok: true });
    const [live] = await getTreatments();
    expect(live).toMatchObject({ slug: "abhyanga", about: { mr: "बदललेला मजकूर" }, reviewedBy: "Test doctor" });
    expect(live).not.toHaveProperty("draft");
  });

  it("leaves the live page alone while a draft is waiting, and keeps drafts out of public data", async () => {
    await as("reception");
    const live = (await getConcerns()).find((c) => c.slug === "skin")!;
    const values = Object.fromEntries(Object.entries(currentForm("concerns", live).texts).flatMap(([key, value]) => Object.entries(value).map(([l, v]) => [`${key}.${l}`, v ?? ""])));
    expect(await actions.saveDraft("concerns", "skin", "", form({ ...values, "intro.mr": "गुप्त मसुदा", order: "3" }))).toMatchObject({ ok: true });
    expect((await getConcerns()).find((c) => c.slug === "skin")).toEqual({ ...live, updatedAt: expect.any(Date) });
    expect(JSON.stringify(await getConcerns())).not.toContain("गुप्त मसुदा");
  });

  it("needs the doctor's reason for flagged wording and writes it in the log", async () => {
    await as("doctor");
    await actions.saveDraft("treatments", "basti", "", treatmentForm({ "about.en": "Guaranteed relief from diabetes" }));
    const version = await versionOf("basti");
    expect(await actions.approveDraft("treatments", "basti", version, form({ reason: "ok" }))).toMatchObject({ error: "flagged", items: ["guaranteed", "diabetes"] });
    expect(await actions.approveDraft("treatments", "basti", version, form({ reason: "Wording agreed with the lawyer" }))).toMatchObject({ ok: true });
    expect((await AuditLogModel.findOne({ action: "approve", target: "treatments/basti" }).lean())?.detail).toContain("Wording agreed with the lawyer");
  });

  it("asks for who should avoid it", async () => {
    await as("doctor");
    await actions.saveDraft("treatments", "nasya", "", treatmentForm({ "whoShouldAvoid.mr": " " }));
    expect(await actions.approveDraft("treatments", "nasya", await versionOf("nasya"), form({}))).toMatchObject({ error: "incomplete", items: ["whoShouldAvoid"] });
  });

  it("keeps a held condition off the site until both approvals are recorded", async () => {
    await as("doctor");
    const text = { "name.mr": "मधुमेह", "intro.mr": "माहिती", "urgent.mr": "चक्कर येणे", order: "1" };
    await actions.saveDraft("concerns", "diabetes", "", form(text));
    const version = (await findContent("concerns", "diabetes"))!.draft!.version;
    expect(await actions.approveDraft("concerns", "diabetes", version, form({ reason: "a long enough reason" }))).toMatchObject({ error: "hold" });
    expect(await actions.publishDraft("concerns", "diabetes", version)).toMatchObject({ error: "hold" });
    expect(await actions.clearHold("concerns", "diabetes", form({ lawyer: "Adv. Test", date: "2026-01-01" }))).toMatchObject({ error: "invalid" }); // box not ticked
    expect((await ConcernModel.findOne({ slug: "diabetes" }).lean())?.legalStatus).toBe("hold");
    expect(await actions.clearHold("concerns", "diabetes", form({ lawyer: "Adv. Test", date: "2026-01-01", confirm: "on" }))).toMatchObject({ ok: true });
    expect((await getConcerns()).some((c) => c.slug === "diabetes")).toBe(false); // still needs approval and publishing
  });

  it("does not lose anything between a record and its form", async () => {
    for (const concern of await getConcerns()) expect(toFields("concerns", toForm("concerns", concern)).detail).toEqual(concern.detail);
  });

  it("refuses a second save on top of someone else's", async () => {
    await as("reception");
    expect(await actions.saveDraft("treatments", "swedana", "", treatmentForm())).toMatchObject({ ok: true });
    expect(await actions.saveDraft("treatments", "swedana", "", treatmentForm())).toMatchObject({ error: "changed" });
    await TreatmentModel.updateOne({ slug: "swedana" }, { $unset: { draft: 1 } });
  });
});

describe("patient videos", () => {
  const range = async (headers = {}, file = "patient-1.mp4") => {
    const response = await patientFile(new Request("http://localhost/x", { headers }), { params: Promise.resolve({ file }) });
    return { status: response.status, headers: response.headers, body: Buffer.from(await response.arrayBuffer()) };
  };

  it("stay private until the owner or doctor records both checks, and disappear when one is taken back", async () => {
    const video = Buffer.from(Array.from({ length: 2_500_000 }, (_, i) => i % 251));
    await storePatientVideo("patient-1", video, Buffer.from("picture"));
    session.current = null;
    expect((await range()).status).toBe(404);
    await as("reception");
    expect((await range()).status).toBe(404);
    expect(await actions.saveVideoChecks("patient-1", form({ consentOnFile: "on", contentReviewed: "on" }))).toMatchObject(refused);
    await as("owner");
    expect((await range()).body.equals(video)).toBe(true);
    expect(await actions.saveVideoChecks("patient-1", form({ consentOnFile: "on" }))).toMatchObject({ ok: true });
    expect(await getPatientVideos()).toEqual([]);
    expect(await actions.saveVideoChecks("patient-1", form({ consentOnFile: "on", contentReviewed: "on" }))).toMatchObject({ ok: true });
    expect((await getPatientVideos()).map((v) => v.src)).toEqual(["/api/media/patients/patient-1.mp4"]);

    session.current = null;
    const middle = await range({ range: "bytes=1048570-1048585" });
    expect([middle.status, middle.headers.get("content-range")]).toEqual([206, "bytes 1048570-1048585/2500000"]);
    expect(middle.body.equals(video.subarray(1048570, 1048586))).toBe(true);
    expect((await range({ range: "bytes=-10" })).body.equals(video.subarray(-10))).toBe(true);
    expect((await range({ range: "bytes=9999999-" })).status).toBe(416);
    expect((await range({}, "patient-1.jpg")).body.toString()).toBe("picture");

    await as("owner");
    await actions.saveVideoChecks("patient-1", form({}));
    session.current = null;
    expect((await range()).status).toBe(404);
  });
});

/** The next open day after tomorrow. */
const openDay = () => { let d = addDays(indiaDate(new Date()), 2); while (weekday(d) === 0) d = addDays(d, 1); return d; };
const at = (time: string, date = openDay()) => new Date(`${date}T${time}:00+05:30`).toISOString();
const booking = (startAt: string, over: Record<string, string> = {}) => form({ source: "phone", patientName: "Test Person", age: "40", mobile: "9876543210", concern: "skin", locale: "mr", startAt, consent: "on", ...over });
async function book(startAt: string) {
  const result = await actions.addBooking(booking(startAt));
  if (!result.ok) throw new Error(result.error);
  return result.value!;
}
const stored = (id: string) => AppointmentModel.findById(id).lean<Appointment>();

describe("bookings by staff", () => {
  beforeEach(() => as("reception"));

  it("adds a phone booking, sends the message and gives the patient a working link", async () => {
    const id = await book(at("11:00"));
    expect(await stored(id)).toMatchObject({ status: "confirmed", source: "phone" });
    expect(await MessageModel.countDocuments({ kind: "confirmation", state: "sent" })).toBe(1);
    expect(await getBooking(manageToken((await stored(id))!))).toMatchObject({ status: "confirmed" });
  });

  it("gives a slot once, also when two people at the clinic add it together", async () => {
    const results = await Promise.all([1, 2, 3].map(() => actions.addBooking(booking(at("12:00")))));
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(await PatientModel.countDocuments()).toBe(1);
  });

  it("needs consent, and an adult with a child", async () => {
    const data = booking(at("11:00"));
    data.delete("consent");
    expect(await actions.addBooking(data)).toMatchObject({ error: "invalid" });
    expect(await actions.addBooking(booking(at("11:00"), { age: "9" }))).toMatchObject({ error: "adult" });
  });

  it("moves and cancels, and keeps the old time when the new one is taken", async () => {
    const [a, b] = [await book(at("11:00")), await book(at("11:30"))];
    expect(await actions.moveBooking(a, form({ startAt: at("11:30") }))).toMatchObject({ error: "taken" });
    expect((await stored(a))?.startAt.toISOString()).toBe(at("11:00"));
    expect(await actions.moveBooking(a, form({ startAt: at("15:00") }))).toMatchObject({ ok: true });
    expect(await actions.cancelBooking(b)).toMatchObject({ ok: true });
    expect(await stored(b)).toMatchObject({ status: "cancelled", occupiesSlot: false });
  });

  it("marks a visit only after it has begun, and can undo it", async () => {
    const id = await book(at("11:00"));
    expect(await actions.markBooking(id, "completed")).toMatchObject({ error: "changed" });
    await AppointmentModel.updateOne({ _id: id }, { startAt: new Date(Date.now() - 60_000) });
    expect(await actions.markBooking(id, "no_show")).toMatchObject({ ok: true });
    expect(await actions.markBooking(id, "confirmed")).toMatchObject({ ok: true });
    expect((await stored(id))?.status).toBe("confirmed");
  });

  it("answers nothing without a login", async () => {
    session.current = null;
    expect(await actions.approveBooking("a".repeat(24), at("11:00"))).toMatchObject({ error: "signedOut" });
    expect(await actions.rejectBooking("a".repeat(24), at("11:00"))).toMatchObject({ error: "signedOut" });
  });

  it("writes who did it in the log, without the patient's details", async () => {
    await AuditLogModel.deleteMany();
    const id = await book(at("11:00"));
    await actions.cancelBooking(id);
    const log = await AuditLogModel.find().sort({ createdAt: 1 }).lean();
    expect(log.map((e) => [e.userName, e.action])).toEqual([["Test reception", "book"], ["Test reception", "cancel"]]);
    expect(JSON.stringify(log)).not.toMatch(/Test Person|9876543210|skin/);
  });
});

const hours = (over: Record<string, string> = {}) => form({
  ...Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap((d) => [[`hours.${d}.open`, "11:00"], [`hours.${d}.close`, "20:00"]])),
  slotMinutes: "30", minNoticeHours: "2", daysAhead: "14", changeCutoffHours: "2", ...over,
});

describe("leave and hours", () => {
  it("lists the affected bookings first and cancels nothing", async () => {
    await as("reception");
    const id = await book(at("11:00"));
    const answer = await actions.addLeave(form({ from: openDay() }));
    expect(answer).toMatchObject({ ok: false, error: "affected" });
    expect(!answer.ok && answer.items?.[0]).toContain((await stored(id))!.reference);
    expect(await ClosureModel.countDocuments()).toBe(0);
    expect(await actions.addLeave(form({ from: openDay(), confirmed: "yes" }))).toMatchObject({ ok: true });
    expect((await stored(id))?.status).toBe("confirmed");
    expect((await getAvailability()).find((d) => d.date === openDay())).toMatchObject({ state: "closed" });
  });

  it("blocks a few hours only", async () => {
    await as("reception");
    expect(await actions.addLeave(form({ from: openDay(), start: "11:00", end: "14:00" }))).toMatchObject({ ok: true });
    expect((await getAvailability()).find((d) => d.date === openDay())?.slots[0]?.time).toBe("14:00");
    expect(await actions.addLeave(form({ from: openDay(), start: "14:00" }))).toMatchObject({ error: "invalid" });
  });

  it("changes the slot length only from a date without bookings", async () => {
    await as("owner");
    await book(at("11:00"));
    expect(await actions.saveHours(hours({ slotMinutes: "45", slotFrom: openDay() }))).toMatchObject({ error: "slotDate", items: [addDays(openDay(), 1)] });
    expect(await actions.saveHours(hours({ slotMinutes: "45", slotFrom: addDays(openDay(), 1) }))).toMatchObject({ ok: true });
    expect((await getSettings()).booking).toMatchObject({ slotMinutes: 30, nextSlotLength: { minutes: 45, from: addDays(openDay(), 1) } });
    expect(await actions.saveHours(hours())).toMatchObject({ ok: true });
    expect((await getSettings()).booking.nextSlotLength).toBeFalsy();
  });

  it("warns when new hours leave a booking outside", async () => {
    await as("owner");
    await book(at("11:00"));
    expect(await actions.saveHours(hours({ [`hours.${weekday(openDay())}.open`]: "12:00" }))).toMatchObject({ error: "affected" });
  });
});

describe("video consultations", () => {
  const link = "https://meet.example.com/abc-defg-hij";
  const day = openDay();
  const doctorForm = (over: Record<string, string> = {}) => form({ "name.mr": "डॉ.", "name.en": "Dr.", "title.mr": "वैद्य", qualifications: "TEST", registrationNo: "TEST", [`video.${weekday(day)}`]: "on", ...over });
  const video = (over: Record<string, string> = {}) => booking(at("11:00"), { mode: "video", videoConsent: "on", ...over });
  beforeEach(async () => {
    await DoctorModel.updateOne({}, { qualifications: "TEST", registrationNo: "TEST", videoDays: [weekday(day)] });
    await SettingsModel.updateOne({}, { "features.video": true });
    await as("reception");
  });
  afterAll(async () => {
    await DoctorModel.updateOne({}, { $unset: { qualifications: 1, registrationNo: 1, videoDays: 1 } });
    await SettingsModel.updateOne({}, { "features.video": false });
  });
  const add = async () => { const r = await actions.addBooking(video()); if (!r.ok) throw new Error(r.error); return r.value!; };

  it("need consent and a video day", async () => {
    expect(await actions.addBooking(video({ videoConsent: "" }))).toMatchObject({ error: "videoConsent" });
    const other = [1, 2, 3].map((n) => addDays(day, n)).find((d) => weekday(d) !== 0)!;
    expect(await actions.addBooking(booking(at("11:00", other), { mode: "video", videoConsent: "on" }))).toMatchObject({ error: "taken" });
    expect(await stored(await add())).toMatchObject({ mode: "video" });
    expect((await PatientModel.findOne().lean())?.consents.map((c) => c.purpose)).toEqual(["booking", "video"]);
  });

  it("get their link from staff, who never write it in the log", async () => {
    const id = await add();
    for (const wrong of ["javascript:alert(1)", "http://meet.example.com/a", "https://user@evil.example/a", "meet"]) expect(await actions.saveVideoLink(id, form({ videoLink: wrong }))).toMatchObject({ error: "invalid" });
    const token = manageToken((await stored(id))!);
    expect((await getBooking(token))?.videoLink).toBeUndefined();
    expect(await actions.saveVideoLink(id, form({ videoLink: link }))).toMatchObject({ ok: true });
    expect((await getBooking(token))?.videoLink).toBe(link);
    expect(await MessageModel.countDocuments({ kind: "videoLink", state: "sent" })).toBe(1);
    expect(JSON.stringify(await AuditLogModel.find().lean())).not.toContain(link);
    await actions.cancelBooking(id);
    expect((await getBooking(token))?.videoLink).toBeUndefined();
  });

  it("without a link are listed one day before", async () => {
    const id = await add();
    const actor = { id: users.reception, name: "", role: "reception", isDoctor: false, mustChangePassword: false } as const;
    const { startAt } = (await stored(id))!;
    const before = (hours: number) => new Date(startAt.getTime() - hours * 3_600_000);
    expect(await missingVideoLinks(actor, before(25))).toHaveLength(0);
    expect(await missingVideoLinks(actor, before(23))).toHaveLength(1);
    await actions.saveVideoLink(id, form({ videoLink: link }));
    expect(await missingVideoLinks(actor, before(23))).toHaveLength(0);
  });

  it("are listed before the doctor removes their day", async () => {
    await add();
    await as("doctor");
    expect(await actions.saveDoctor(doctorForm({ [`video.${weekday(day)}`]: "" }))).toMatchObject({ error: "affected" });
    expect(await actions.saveDoctor(doctorForm())).toMatchObject({ ok: true });
    expect(await actions.saveDoctor(doctorForm({ [`video.${weekday(day)}`]: "", confirmed: "yes" }))).toMatchObject({ ok: true });
    expect(await AppointmentModel.countDocuments({ status: "confirmed" })).toBe(1);
  });
});

describe("articles", () => {
  it("are public only after the doctor's approval, and without their draft", async () => {
    await as("reception");
    expect(await actions.createContent("posts", form({ mr: "चाचणी लेख", en: "Test article" }))).toMatchObject({ ok: true, value: "test-article" });
    await actions.saveDraft("posts", "test-article", "", form({ "name.mr": "चाचणी लेख", "summary.mr": "सारांश", "body.mr": "मजकूर" }));
    const { version } = (await findContent("posts", "test-article"))!.draft!;
    expect(await getPosts()).toEqual([]);
    await as("doctor");
    await actions.approveDraft("posts", "test-article", version, form({}));
    expect(await actions.publishDraft("posts", "test-article", version)).toMatchObject({ ok: true });
    const [post] = await getPosts();
    expect(post).toMatchObject({ slug: "test-article", reviewedBy: "Test doctor" });
    expect(post).not.toHaveProperty("draft");
  });
});

describe("settings", () => {
  const values = async (over: Record<string, string> = {}) => {
    const s = await getSettings();
    return form({ phoneDisplay: s.phoneDisplay, whatsappUrl: s.whatsappUrl, email: s.email, instagramClinic: s.instagramClinic, instagramDoctor: s.instagramDoctor, mapQuery: s.mapQuery, "address.mr": s.address.mr, "address.hi": s.address.hi, "address.en": s.address.en, "offer.mr": s.openingOffer.text.mr, ...over });
  };

  it("saves the notice, removes it again, and needs dates for the offer", async () => {
    await as("owner");
    expect(await actions.saveSettings(await values({ "notice.mr": "उद्या सुट्टी" }))).toMatchObject({ ok: true });
    expect((await getSettings()).holidayNotice?.mr).toBe("उद्या सुट्टी");
    expect(await actions.saveSettings(await values())).toMatchObject({ ok: true });
    expect((await getSettings()).holidayNotice).toBeUndefined();
    expect(await actions.saveSettings(await values({ offerOn: "on" }))).toMatchObject({ error: "offerDates" });
  });

  it("refuses a promise in a notice, unless the owner is a doctor and gives a reason", async () => {
    await as("owner");
    const notice = { "notice.en": "Guaranteed results", "notice.mr": "सूचना" };
    expect(await actions.saveSettings(await values(notice))).toMatchObject({ error: "flaggedDoctor" });
    await as("ownerDoctor");
    expect(await actions.saveSettings(await values(notice))).toMatchObject({ error: "flagged" });
  });

  it("keeps video off without a registration number, and refuses links to other sites", async () => {
    await as("owner");
    expect(await actions.saveSettings(await values({ video: "on" }))).toMatchObject({ error: "registration" });
    await DoctorModel.updateOne({}, { registrationNo: "TEST" });
    expect(await actions.saveSettings(await values({ video: "on" }))).toMatchObject({ error: "registration" }); // the degree is missing
    await DoctorModel.updateOne({}, { qualifications: "TEST" });
    expect(await actions.saveSettings(await values({ video: "on" }))).toMatchObject({ ok: true });
    const doctor = { "name.mr": "डॉ.", "name.en": "Dr.", "title.mr": "वैद्य" };
    expect(await actions.saveDoctor(form(doctor))).toMatchObject({ ok: true });
    expect((await SettingsModel.findOne().lean())?.features.video).toBe(false);
    expect(await actions.saveSettings(await values({ whatsappUrl: "javascript:alert(1)" }))).toMatchObject({ error: "invalid" });
    expect(await actions.saveReviewsLink(form({ url: "https://example.com/reviews" }))).toMatchObject({ error: "invalid" });
    const placeId = "ChIJtest_place-id_00000000";
    expect(await actions.saveReviewsLink(form({ url: "", placeId }))).toMatchObject({ error: "invalid" });
    expect(await actions.saveReviewsLink(form({ url: "https://maps.app.goo.gl/test", placeId }))).toMatchObject({ ok: true });
    expect(await getSettings()).toMatchObject({ googlePlaceId: placeId });
    expect(await actions.saveReviewsLink(form({ url: "" }))).toMatchObject({ ok: true });
    expect((await getSettings()).googleReviewsUrl).toBeUndefined();
  });
});
