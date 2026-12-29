import type { OutgoingMessage } from "./messaging";
import { TEMPLATE_NAMES, valueNames } from "./templates";

/** Meta's WhatsApp Cloud API. Also used by scripts/whatsapp.ts, so there is no "server-only" here. The token never has a NEXT_PUBLIC_ name. */
const API = "https://graph.facebook.com/v27.0";

export const isWhatsAppReady = () => Boolean(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID);

/**
 * Sends ordinary text instead of approved templates. WhatsApp delivers it only to someone who wrote to the sending number
 * in the last 24 hours, so it is for trying the site out before Meta has approved anything. Never for patients.
 */
export const isTextTest = () => process.env.WHATSAPP_TEST_TEXT === "true";

/** The name reaches the log, so it holds only Meta's error number. Meta's own text can contain a mobile number. */
export class WhatsAppError extends Error {
  constructor(readonly code: number | string, message = "") {
    super(message);
    this.name = `WhatsAppError ${code}`;
  }
}

export async function callMeta<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(`${API}/${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const answer = (await response.json().catch(() => ({}))) as T & { error?: { code?: number; message?: string; error_user_msg?: string } };
  if (!response.ok) throw new WhatsAppError(answer.error?.code ?? `HTTP ${response.status}`, answer.error?.error_user_msg ?? answer.error?.message);
  return answer;
}

/** WhatsApp refuses line breaks and long gaps inside a value. */
const parameter = (text: string) => ({ type: "text", text: text.replace(/\s+/g, " ").trim() });

function components({ kind, locale, values }: OutgoingMessage) {
  // Meta refuses a value that the approved text does not use.
  if (kind !== "otp") return [{ type: "body", parameters: valueNames(kind, locale).map((name) => ({ ...parameter(values[name] ?? ""), parameter_name: name })) }];
  // Meta wants the code twice: once in the text and once for the copy button.
  const parameters = [parameter(values.code ?? "")];
  return [{ type: "body", parameters }, { type: "button", sub_type: "url", index: "0", parameters }];
}

export async function sendWhatsApp(message: OutgoingMessage) {
  await callMeta(`${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
    messaging_product: "whatsapp", recipient_type: "individual", to: message.to,
    ...(isTextTest()
      ? { type: "text", text: { body: message.text } }
      : { type: "template", template: { name: TEMPLATE_NAMES[message.kind], language: { code: message.locale }, components: components(message) } }),
  });
}
