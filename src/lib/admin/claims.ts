import { concerns } from "@/data/concerns";

/** Promises that the site must never make, in English, Marathi and Hindi. */
const PROMISES: RegExp[] = [
  /\bcur(?:e|es|ed|ing)\b/gi, /\bguarant\w*/gi, /\b100 ?(?:%|percent)/gi, /\bpermanent\w*/gi, /\b(?:no|without|zero) side[- ]effects?/gi,
  /\bwithout (?:surgery|an? operation)/gi, /(?<!not )(?<!don't )\bstop (?:taking )?(?:all |your |the )*(?:medicines?|medication|tablets)/gi, /\bmiracle\w*/gi,
  /कायमच[ाेी]\S*/g, /कायमस्वरूपी/g, /हमखास/g, /खात्रीशीर/g, /खात्रीने/g, /शंभर टक्के/g, /(?:पूर्ण|पूर्णपणे|मुळापासून) बर\S*/g, /बर[ाेी] (?:होत|होई|होण|करत|करू|केल)\S*/g,
  /(?:दुष्परिणाम|साईड इफेक्ट|साइड इफेक्ट)\S* (?:नाही|नाहीत|होत नाही)/g, /(?:शस्त्रक्रिये|ऑपरेशन)\S*शिवाय/g, /औषधे? बंद कर\S*/g, /दुष्परिणामविरहित/g,
  /गारंटी/g, /हमेशा के लिए/g, /स्थायी (?:इलाज|उपचार|समाधान)/g, /सौ (?:प्रतिशत|फ़ीसदी|फीसदी)/g, /जड़ से/g, /(?:पूरी तरह|बिल्कुल) ठीक/g,
  /(?:साइड इफ़?ेक्ट|दुष्प्रभाव)\S* (?:नहीं|के बिना)/g, /बिना (?:किसी )?(?:ऑपरेशन|सर्जरी|साइड इफ़?ेक्ट|दुष्प्रभाव)/g, /दवा(?:एँ|इयाँ|ई)? बंद कर\S*/g,
];

/** Everyday words for the held conditions, beside the names in src/data/concerns.ts. */
const HELD_WORDS = [
  "arthritis", "gout", "slipped disc", "slip disc", "sciatica", "parkinson", "paralysis", "stroke", "liver disease", "hepatitis", "jaundice", "alcoholism", "de-addiction",
  "vitiligo", "leucoderma", "infertility", "impotence", "sexual", "pcod", "pcos", "tubal block", "menstrual", "uterine", "fibroid", "dialysis", "kidney failure", "kidney stone",
  "creatinine", "diabetes", "diabetic", "thyroid", "weight gain", "obesity", "goitre", "cancer", "tumour", "heart disease", "epilepsy",
  "संधिवात", "आमवात", "गठिया", "स्लीप डिस्क", "स्लिप डिस्क", "सायटिका", "कंपवात", "लकवा", "पक्षाघात", "अर्धांगवायू", "कावीळ", "पीलिया", "दारू", "शराब", "पांढरे कोड", "सफ़ेद दाग", "सफेद दाग",
  "वंध्यत्व", "बाँझपन", "बांझपन", "गुप्तरोग", "गुप्त रोग", "गर्भसंस्कार", "गर्भ संस्कार", "पाळीचे", "मासिक धर्म", "गर्भाशय", "डायलिसिस", "किडनी", "गुर्दे", "मूतखडा", "पथरी", "मधुमेह",
  "थायरॉईड", "थायरॉइड", "वजन वाढ", "वज़न बढ़", "वजन बढ़", "गलगंड", "घेंघा", "कॅन्सर", "कर्करोग", "कैंसर", "हृदयविकार", "हृदय रोग", "अपस्मार",
];

const HELD = [...new Set([
  ...concerns.filter((c) => c.legalStatus === "hold").flatMap((c) => Object.values(c.name).flatMap((name) => name.split(/, | \/ /))).map((w) => w.toLowerCase()).filter((w) => w.length > 3),
  ...HELD_WORDS,
])];

/** Every banned promise and held condition found in the texts. It warns, it cannot understand: a person still decides. */
export function findClaims(texts: (string | undefined)[]): string[] {
  const all = texts.filter(Boolean).join("\n").normalize("NFC").replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
  const lower = all.toLowerCase();
  const promises = PROMISES.flatMap((pattern) => all.normalize("NFC").match(pattern) ?? []).map((m) => m.trim().toLowerCase());
  const held = HELD.filter((word) => lower.includes(word.normalize("NFC")));
  return [...new Set([...promises, ...held.filter((word) => !held.some((other) => other !== word && other.includes(word)))])];
}
