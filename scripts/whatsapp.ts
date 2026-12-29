import { existsSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { routing } from "@/i18n/routing";
import { TEMPLATE_NAMES, templates, valueNames, type MessageKind } from "@/lib/booking/templates";
import { callMeta, isWhatsAppReady, WhatsAppError } from "@/lib/booking/whatsapp";

/** Example values that Meta's reviewers see. No real person. */
const EXAMPLES: Record<string, string> = {
  name: "Asha", date: "Friday, 15 January 2027", time: "11:30 am", reference: "SV-7KQ2MP",
  link: "https://example.com/mr/booking/example", meeting: "https://meet.example.com/abc-defg-hij",
};

export function templateRequest(kind: MessageKind, language: keyof (typeof templates)[MessageKind]) {
  const name = TEMPLATE_NAMES[kind];
  // Meta writes the text of an OTP itself, in each language.
  if (kind === "otp") return { name, language, category: "authentication", components: [
    { type: "body", add_security_recommendation: true }, { type: "footer", code_expiration_minutes: 5 }, { type: "buttons", buttons: [{ type: "otp", otp_type: "copy_code" }] },
  ] };
  const text = templates[kind][language];
  return { name, language, category: "utility", parameter_format: "named", components: [
    { type: "body", text, example: { body_text_named_params: valueNames(kind, language).map((param_name) => ({ param_name, example: EXAMPLES[param_name] })) } },
  ] };
}

const env = (name: string) => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set. See docs/WHATSAPP_SETUP.md.`);
  return value;
};

const commands: Record<string, () => Promise<void>> = {
  async check() {
    const phone = await callMeta<Record<string, string>>(`${env("WHATSAPP_PHONE_NUMBER_ID")}?fields=display_phone_number,verified_name,code_verification_status,status`);
    for (const [key, value] of Object.entries(phone)) if (key !== "id") console.log(`${key}: ${value}`);
  },
  /** Creates the missing templates, then shows what Meta says about each one. */
  async templates() {
    const path = `${env("WHATSAPP_BUSINESS_ACCOUNT_ID")}/message_templates`;
    const list = async () => (await callMeta<{ data: { name: string; language: string; status: string; category: string; rejected_reason?: string }[] }>(`${path}?fields=name,language,status,category,rejected_reason&limit=250`)).data;
    const existing = new Set((await list()).map((t) => `${t.name} ${t.language}`));
    for (const kind of Object.keys(templates) as MessageKind[]) for (const language of routing.locales) {
      if (existing.has(`${TEMPLATE_NAMES[kind]} ${language}`)) continue;
      try {
        await callMeta(path, templateRequest(kind, language));
      } catch (error) {
        console.log(`x ${TEMPLATE_NAMES[kind]} ${language}: ${describe(error)}`);
      }
    }
    for (const t of await list()) console.log(`${t.status} ${t.name} ${t.language} ${t.category}${t.rejected_reason && t.rejected_reason !== "NONE" ? ` (${t.rejected_reason})` : ""}`);
  },
  /** Once for each real number. Meta's own test number does not need it. */
  async register() {
    const id = env("WHATSAPP_PHONE_NUMBER_ID");
    const prompt = createInterface({ input: process.stdin, output: process.stdout });
    const pin = (await prompt.question("Choose a 6-digit PIN for this number, and write it down safely: ")).trim();
    prompt.close();
    if (!/^\d{6}$/.test(pin)) throw new Error("The PIN needs exactly 6 digits.");
    await callMeta(`${id}/register`, { messaging_product: "whatsapp", pin });
    console.log("The number is registered.");
  },
};

const describe = (error: unknown) => (error instanceof WhatsAppError ? `${error.name}: ${error.message}` : error instanceof Error ? error.message : String(error));

async function main() {
  const [command = "", file = ".env.local"] = process.argv.slice(2);
  const run = commands[command];
  if (!run) throw new Error("Use: npm run whatsapp -- check | templates | register");
  if (existsSync(file)) process.loadEnvFile(file);
  if (!isWhatsAppReady()) throw new Error("WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID are not set. See docs/WHATSAPP_SETUP.md.");
  await run();
}

// The tests import templateRequest without running a command.
if (process.argv[1]?.replace(/\\/g, "/").endsWith("scripts/whatsapp.ts")) main().catch((error: unknown) => {
  console.error(describe(error));
  process.exit(1);
});
