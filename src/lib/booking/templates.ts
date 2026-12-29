import type { Locale } from "@/i18n/routing";

export type MessageKind = "otp" | "request" | "rejection" | "confirmation" | "reschedule" | "cancellation" | "reminder" | "videoConfirmation" | "videoLink" | "videoReminder";

/** The names in WhatsApp Manager. */
export const TEMPLATE_NAMES: Record<MessageKind, string> = {
  otp: "clinic_booking_otp",
  request: "clinic_booking_request",
  confirmation: "clinic_booking_confirmed",
  rejection: "clinic_booking_declined",
  reschedule: "clinic_booking_moved",
  cancellation: "clinic_booking_cancelled",
  reminder: "clinic_booking_reminder",
  videoConfirmation: "clinic_video_confirmed",
  videoLink: "clinic_video_link",
  videoReminder: "clinic_video_reminder",
};

/**
 * WhatsApp uses its own fixed wording for the OTP. The text here is only for a test without approved templates.
 * The same wording is in docs/MESSAGE_TEMPLATES.md for approval, and a test keeps the two equal.
 * Never add the health concern to a message.
 */
export const templates: Record<MessageKind, Record<Locale, string>> = {
  otp: {
    mr: "{{code}} हा श्री विश्वमित्र क्लिनिकमधील अपॉइंटमेंटसाठी आपला OTP आहे. तो 5 मिनिटांपर्यंत चालेल. हा कोणालाही सांगू नका.",
    hi: "{{code}} श्री विश्वमित्र क्लिनिक में अपॉइंटमेंट के लिए आपका OTP है। यह 5 मिनट तक मान्य है। इसे किसी को न बताएँ।",
    en: "{{code}} is your OTP for an appointment at Shri Vishwamitra Clinic. It is valid for 5 minutes. Do not share it with anyone.",
  },
  request: {
    mr: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकला आपली अपॉइंटमेंटची विनंती मिळाली आहे. दिनांक: {{date}}, वेळ: {{time}}. संदर्भ क्रमांक: {{reference}}. अपॉइंटमेंट अजून निश्चित झालेली नाही. क्लिनिकचे उत्तर व्हॉट्सॲपवर मिळेल. विनंती पाहण्यासाठी किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.",
    hi: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक को आपके अपॉइंटमेंट का अनुरोध मिल गया है। दिनांक: {{date}}, समय: {{time}}. संदर्भ संख्या: {{reference}}. अपॉइंटमेंट अभी तय नहीं हुआ है। क्लिनिक का जवाब व्हाट्सऐप पर मिलेगा। अनुरोध देखने या रद्द करने के लिए: {{link}} धन्यवाद।",
    en: "Namaskar {{name}}, Shri Vishwamitra Clinic has received your appointment request. Date: {{date}}, time: {{time}}. Reference: {{reference}}. The appointment is not booked yet. The clinic will reply on WhatsApp. To see or cancel the request: {{link}} Thank you.",
  },
  rejection: {
    mr: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकला {{date}} रोजी {{time}} ची अपॉइंटमेंट देता आली नाही. संदर्भ क्रमांक: {{reference}}. कृपया दुसऱ्या वेळेसाठी संकेतस्थळावर विनंती करा किंवा क्लिनिकला कॉल करा.",
    hi: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक {{date}} को {{time}} का अपॉइंटमेंट नहीं दे सका। संदर्भ संख्या: {{reference}}. कृपया दूसरे समय के लिए वेबसाइट पर अनुरोध करें या क्लिनिक को कॉल करें।",
    en: "Namaskar {{name}}, Shri Vishwamitra Clinic could not accept your appointment request for {{date}} at {{time}}. Reference: {{reference}}. Please ask for another time on the website, or call the clinic.",
  },
  confirmation: {
    mr: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकमधील आपली अपॉइंटमेंट निश्चित झाली आहे. दिनांक: {{date}}, वेळ: {{time}}. संदर्भ क्रमांक: {{reference}}. कृपया जुने रिपोर्ट सोबत आणावेत. बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.",
    hi: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक में आपका अपॉइंटमेंट तय हो गया है। दिनांक: {{date}}, समय: {{time}}. संदर्भ संख्या: {{reference}}. कृपया पुरानी रिपोर्ट साथ लाएँ। बदलने या रद्द करने के लिए: {{link}} धन्यवाद।",
    en: "Namaskar {{name}}, your appointment at Shri Vishwamitra Clinic is booked. Date: {{date}}, time: {{time}}. Reference: {{reference}}. Please bring your old reports. To change or cancel: {{link}} Thank you.",
  },
  reschedule: {
    mr: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकमधील आपली अपॉइंटमेंट बदलली आहे. नवीन दिनांक: {{date}}, वेळ: {{time}}. संदर्भ क्रमांक: {{reference}}. बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.",
    hi: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक में आपका अपॉइंटमेंट बदल गया है। नया दिनांक: {{date}}, समय: {{time}}. संदर्भ संख्या: {{reference}}. बदलने या रद्द करने के लिए: {{link}} धन्यवाद।",
    en: "Namaskar {{name}}, your appointment at Shri Vishwamitra Clinic has been moved. New date: {{date}}, time: {{time}}. Reference: {{reference}}. To change or cancel: {{link}} Thank you.",
  },
  cancellation: {
    mr: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकमधील {{date}} रोजी {{time}} ची आपली अपॉइंटमेंट रद्द झाली आहे. संदर्भ क्रमांक: {{reference}}. नवीन अपॉइंटमेंटसाठी कृपया क्लिनिकशी संपर्क करा.",
    hi: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक में {{date}} को {{time}} का आपका अपॉइंटमेंट रद्द हो गया है। संदर्भ संख्या: {{reference}}. नए अपॉइंटमेंट के लिए कृपया क्लिनिक से संपर्क करें।",
    en: "Namaskar {{name}}, your appointment at Shri Vishwamitra Clinic on {{date}} at {{time}} has been cancelled. Reference: {{reference}}. Please contact the clinic for a new appointment.",
  },
  reminder: {
    mr: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकमधील आपली अपॉइंटमेंट {{date}} रोजी {{time}} वाजता आहे. कृपया जुने रिपोर्ट सोबत आणावेत. बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.",
    hi: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक में आपका अपॉइंटमेंट {{date}} को {{time}} बजे है। कृपया पुरानी रिपोर्ट साथ लाएँ। बदलने या रद्द करने के लिए: {{link}} धन्यवाद।",
    en: "Namaskar {{name}}, your appointment at Shri Vishwamitra Clinic is on {{date}} at {{time}}. Please bring your old reports. To change or cancel: {{link}} Thank you.",
  },
  videoConfirmation: {
    mr: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकसोबतचा आपला व्हिडिओ सल्ला निश्चित झाला आहे. दिनांक: {{date}}, वेळ: {{time}}. संदर्भ क्रमांक: {{reference}}. त्या वेळी या लिंकवरून जोडा: {{meeting}} बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.",
    hi: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक के साथ आपका वीडियो परामर्श तय हो गया है। दिनांक: {{date}}, समय: {{time}}. संदर्भ संख्या: {{reference}}. उस समय इस लिंक से जुड़ें: {{meeting}} बदलने या रद्द करने के लिए: {{link}} धन्यवाद।",
    en: "Namaskar {{name}}, your video consultation with Shri Vishwamitra Clinic is booked. Date: {{date}}, time: {{time}}. Reference: {{reference}}. Join at that time with this link: {{meeting}} To change or cancel: {{link}} Thank you.",
  },
  videoLink: {
    mr: "नमस्कार {{name}}, {{date}} रोजी {{time}} वाजता श्री विश्वमित्र क्लिनिकसोबतच्या आपल्या व्हिडिओ सल्ल्याची लिंक: {{meeting}} बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.",
    hi: "नमस्कार {{name}}, {{date}} को {{time}} बजे श्री विश्वमित्र क्लिनिक के साथ आपके वीडियो परामर्श का लिंक: {{meeting}} बदलने या रद्द करने के लिए: {{link}} धन्यवाद।",
    en: "Namaskar {{name}}, here is the link for your video consultation with Shri Vishwamitra Clinic on {{date}} at {{time}}: {{meeting}} To change or cancel: {{link}} Thank you.",
  },
  videoReminder: {
    mr: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकसोबतचा आपला व्हिडिओ सल्ला {{date}} रोजी {{time}} वाजता आहे. त्या वेळी या लिंकवरून जोडा: {{meeting}} बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.",
    hi: "नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक के साथ आपका वीडियो परामर्श {{date}} को {{time}} बजे है। उस समय इस लिंक से जुड़ें: {{meeting}} बदलने या रद्द करने के लिए: {{link}} धन्यवाद।",
    en: "Namaskar {{name}}, your video consultation with Shri Vishwamitra Clinic is on {{date}} at {{time}}. Join at that time with this link: {{meeting}} To change or cancel: {{link}} Thank you.",
  },
};

/** The values in a text, in the order in which they appear. */
export const valueNames = (kind: MessageKind, locale: Locale) => [...templates[kind][locale].matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1] ?? "");

export const renderTemplate = (kind: MessageKind, locale: Locale, values: Record<string, string>) =>
  templates[kind][locale].replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const value = values[key];
    if (value === undefined) throw new Error(`Message "${kind}" needs a value for ${key}`);
    return value;
  });
