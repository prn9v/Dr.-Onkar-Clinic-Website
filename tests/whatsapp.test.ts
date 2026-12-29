import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { deliver, isTestMode } from "@/lib/booking/messaging";
import { TEMPLATE_NAMES, templates, type MessageKind } from "@/lib/booking/templates";
import { templateRequest } from "../scripts/whatsapp";

const meta = (body: object = { messages: [{ id: "wamid.x" }] }, status = 200) => vi.stubGlobal("fetch", vi.fn(async () => Response.json(body, { status })));
const request = () => {
  const [url, options] = vi.mocked(fetch).mock.calls[0]!;
  return { url, headers: options!.headers, body: JSON.parse(String(options!.body)) };
};
const values = { name: "Test\n  Person", date: "15 January", time: "11:30 am", reference: "SV-ABC234", link: "https://clinic.example/a" };

beforeEach(() => { vi.stubEnv("WHATSAPP_ACCESS_TOKEN", "test-token"); vi.stubEnv("WHATSAPP_PHONE_NUMBER_ID", "111"); vi.stubEnv("BOOKING_DEMO", "true"); });
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.restoreAllMocks(); });

describe("WhatsApp", () => {
  it("sends the OTP twice in Meta's template, and hides it from the screen", async () => {
    meta();
    expect(isTestMode()).toBe(false);
    expect(await deliver({ to: "+919800000001", kind: "otp", locale: "hi", values: { code: "012345" } })).toBe("whatsapp");
    const parameters = [{ type: "text", text: "012345" }];
    expect(request()).toMatchObject({
      url: "https://graph.facebook.com/v27.0/111/messages", headers: { Authorization: "Bearer test-token" },
      body: { to: "+919800000001", type: "template", template: { name: "clinic_booking_otp", language: { code: "hi" }, components: [{ type: "body", parameters }, { type: "button", sub_type: "url", index: "0", parameters }] } },
    });
  });

  it("sends named values without line breaks", async () => {
    meta();
    await deliver({ to: "+919800000001", kind: "confirmation", locale: "mr", values });
    const { template } = request().body;
    expect(template.name).toBe("clinic_booking_confirmed");
    expect(template.components[0].parameters).toContainEqual({ type: "text", text: "Test Person", parameter_name: "name" });
    // Meta refuses a value that the template does not have.
    const known = [...templates.confirmation.mr.matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]);
    expect(template.components[0].parameters.map((p: { parameter_name: string }) => p.parameter_name).sort()).toEqual([...known].sort());
  });

  it("sends only the values that the template has", async () => {
    meta();
    await deliver({ to: "+919800000001", kind: "cancellation", locale: "en", values: { ...values, meeting: values.link } });
    expect(request().body.template.components[0].parameters.map((p: { parameter_name: string }) => p.parameter_name).sort()).toEqual(["date", "name", "reference", "time"]);
  });

  it("sends plain text in the test before approval", async () => {
    vi.stubEnv("WHATSAPP_TEST_TEXT", "true");
    meta();
    await deliver({ to: "+919800000001", kind: "otp", locale: "en", values: { code: "012345" } });
    expect(request().body).toMatchObject({ type: "text", text: { body: expect.stringContaining("012345") } });
  });

  it("reports a refusal without writing the number or token in the log", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    meta({ error: { code: 131030, message: "919800000001 not in allowed list" } }, 400);
    expect(await deliver({ to: "+919800000001", kind: "confirmation", locale: "en", values })).toBeNull();
    const written = JSON.stringify(log.mock.calls);
    expect(written).toContain("131030");
    expect(written).not.toMatch(/9800000001|test-token/);
  });

  it("is mocked without its settings", async () => {
    vi.stubEnv("WHATSAPP_ACCESS_TOKEN", "");
    meta();
    vi.spyOn(console, "info").mockImplementation(() => {});
    expect(isTestMode()).toBe(true);
    await deliver({ to: "+919800000001", kind: "otp", locale: "en", values: { code: "012345" } });
    expect(fetch).not.toHaveBeenCalled();
  });
});

describe("templates for Meta", () => {
  it("have an example for every value and never start or end with one", () => {
    for (const kind of Object.keys(TEMPLATE_NAMES) as MessageKind[]) for (const language of ["mr", "hi", "en"] as const) {
      const [body] = templateRequest(kind, language).components as { text?: string; example?: { body_text_named_params: { example?: string }[] } }[];
      if (kind === "otp") { expect(body).not.toHaveProperty("text"); continue; }
      expect(body!.text).not.toMatch(/^\s*\{\{|\}\}\s*[.।]?\s*$/);
      for (const { example } of body!.example!.body_text_named_params) expect(example).toBeTruthy();
    }
  });
});
