import "server-only";
import type { Locale } from "@/i18n/routing";
import { isManual } from "./manual";
import { renderTemplate, type MessageKind } from "./templates";
import { isWhatsAppReady, sendWhatsApp } from "./whatsapp";

export interface OutgoingMessage {
  to: string;
  kind: MessageKind;
  locale: Locale;
  /** Values for the approved template. */
  values: Record<string, string>;
  text: string;
}

/** Throws when the message could not be handed over. */
export interface Channel { name: "whatsapp"; send(message: OutgoingMessage): Promise<void> }

/** Prints to the terminal instead of sending. Used for test bookings only, see isTestMode. */
const mockChannel: Channel = {
  name: "whatsapp",
  async send(message) {
    // The details are printed on a developer's own computer only, never in a hosted log.
    console.info(`[mock whatsapp] ${message.kind}${process.env.NODE_ENV === "development" ? `: ${message.text}` : ""}`);
  },
};

/** The clinic sends everything on WhatsApp and nothing by SMS. */
export const getChannels = (): Channel[] => [isWhatsAppReady() ? { name: "whatsapp", send: sendWhatsApp } : mockChannel];

/** In test mode nothing is sent and the OTP is shown on the screen. A public site must not run like this. */
export const isTestMode = () => !isManual() && !isWhatsAppReady() && (process.env.NODE_ENV === "development" || process.env.BOOKING_DEMO === "true");

/** Manual mode needs only the database. With OTPs, a site that cannot send them offers phone and WhatsApp instead. */
export const isBookingReady = () => Boolean(process.env.MONGODB_URI && process.env.APP_SECRET && (isManual() || isWhatsAppReady() || isTestMode()));

/** Returns the name of the channel that worked, or null when all of them failed. */
export async function deliver(message: Omit<OutgoingMessage, "text">, channels = getChannels()): Promise<string | null> {
  const outgoing = { ...message, text: renderTemplate(message.kind, message.locale, message.values) };
  for (const channel of channels) {
    try {
      await channel.send(outgoing);
      return channel.name;
    } catch (error) {
      console.error(`${channel.name} could not send a ${message.kind} message:`, error instanceof Error ? error.name : "unknown error");
    }
  }
  return null;
}
