import "server-only";
import type { Locale } from "@/i18n/routing";
import type { MessageRecord } from "@/models/booking";

/**
 * Messages travel through the ordinary WhatsApp app: the site writes them, and a person presses send.
 * No OTP and no Meta account. BOOKING_MODE=otp switches back to the WhatsApp Cloud API.
 */
export const isManual = () => process.env.BOOKING_MODE !== "otp";

/** Opens a chat with this number and the text already written. */
export const chatLink = (mobileE164: string, text: string) => `https://wa.me/${mobileE164.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;

type Texts = Record<Locale, string>;

/** What the patient sends to the clinic. Like every message, it never names the health concern. */
export const requestText: Texts = {
  mr: "नमस्कार, मला श्री विश्वमित्र क्लिनिकमध्ये {date} रोजी {time} वाजता अपॉइंटमेंट हवी आहे. नाव: {name}. संदर्भ क्रमांक: {reference}.",
  hi: "नमस्कार, मुझे श्री विश्वमित्र क्लिनिक में {date} को {time} बजे अपॉइंटमेंट चाहिए। नाम: {name}. संदर्भ संख्या: {reference}.",
  en: "Hello, I want to book an appointment at Shri Vishwamitra Clinic on {date} at {time}. Name: {name}. Reference: {reference}.",
};
export const videoRequestText: Texts = {
  mr: "नमस्कार, मला श्री विश्वमित्र क्लिनिकसोबत {date} रोजी {time} वाजता व्हिडिओ सल्ला हवा आहे. नाव: {name}. संदर्भ क्रमांक: {reference}.",
  hi: "नमस्कार, मुझे श्री विश्वमित्र क्लिनिक के साथ {date} को {time} बजे वीडियो परामर्श चाहिए। नाम: {name}. संदर्भ संख्या: {reference}.",
  en: "Hello, I want to book a video consultation with Shri Vishwamitra Clinic on {date} at {time}. Name: {name}. Reference: {reference}.",
};

/** The clinic's two answers. All other messages use the ordinary templates. */
export const answerTexts: Partial<Record<MessageRecord["kind"], Texts>> = {
  confirmation: {
    mr: "नमस्कार {name}, श्री विश्वमित्र क्लिनिकमधील आपली {date} रोजी {time} ची अपॉइंटमेंट मंजूर झाली आहे. संदर्भ क्रमांक: {reference}. कृपया जुने रिपोर्ट सोबत आणावेत. बदल किंवा रद्द करण्यासाठी: {link}",
    hi: "नमस्कार {name}, श्री विश्वमित्र क्लिनिक में {date} को {time} का आपका अपॉइंटमेंट मंज़ूर हो गया है। संदर्भ संख्या: {reference}. कृपया पुरानी रिपोर्ट साथ लाएँ। बदलने या रद्द करने के लिए: {link}",
    en: "Namaskar {name}, your appointment at Shri Vishwamitra Clinic is approved for {date} at {time}. Reference: {reference}. Please bring your old reports. To change or cancel: {link}",
  },
  rejection: {
    mr: "नमस्कार {name}, {date} रोजी {time} वाजता डॉक्टर उपलब्ध नाहीत. दुसऱ्या वेळेसाठी कृपया श्री विश्वमित्र क्लिनिकशी संपर्क करा. संदर्भ क्रमांक: {reference}.",
    hi: "नमस्कार {name}, {date} को {time} बजे डॉक्टर उपलब्ध नहीं हैं। दूसरे समय के लिए कृपया श्री विश्वमित्र क्लिनिक से संपर्क करें। संदर्भ संख्या: {reference}.",
    en: "Namaskar {name}, the doctor is not available on {date} at {time}. Please contact Shri Vishwamitra Clinic for another time. Reference: {reference}.",
  },
};

export const fillText = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
