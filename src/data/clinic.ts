import type { CarePackage, Doctor, Localized, PatientVideo, Settings, Treatment } from "@/lib/types";

export const settings: Settings = {
  phoneE164: "+919834646594",
  phoneDisplay: "+91 98346 46594",
  whatsappUrl: "https://wa.me/message/YE7CMOPTZFOKP1",
  email: "drkondolikar@gmail.com",
  // CONFIRM: the flyer prints "shri_", the clinic's own Instagram videos show "shree_".
  instagramClinic: "shree_vishwamitra_ayurved",
  instagramDoctor: "dr_onkar_kondolikar",
  address: {
    mr: "जनता कॉम्प्लेक्स, आर्णी रोड, वडगाव, यवतमाळ 445002",
    hi: "जनता कॉम्प्लेक्स, आर्णी रोड, वडगाँव, यवतमाल 445002",
    en: "Janata Complex, Arni Road, Wadgaon, Yavatmal, Maharashtra 445002",
  },
  // MISSING: exact map pin and Place ID. Until then the map searches for the address.
  mapQuery: "Janata Complex, Arni Road, Wadgaon, Yavatmal, Maharashtra 445002",
  // CONFIRM: Sunday is not on the flyer and is treated as closed.
  weeklyHours: [1, 2, 3, 4, 5, 6].map((day) => ({ day, open: "11:00", close: "20:00" })),
  // CONFIRM: slot length and lunch break. These are defaults until the clinic decides.
  booking: { slotMinutes: 30, minNoticeHours: 2, daysAhead: 14, changeCutoffHours: 2, breaks: [] },
  openingOffer: {
    enabled: false,
    text: {
      mr: "शुभारंभानिमित्त मर्यादित कालावधीसाठी विशेष सवलतीचे दर.",
      hi: "शुभारंभ के अवसर पर सीमित समय के लिए विशेष रियायती दरें।",
      en: "Special opening rates for a limited period.",
    },
  },
  features: { payments: false, video: false },
};

/** Degree, registration number, experience, languages and fee are MISSING: see docs/CONTENT_NEEDED.md. */
export const doctor: Doctor = {
  slug: "dr-onkar-kondolikar",
  name: { mr: "डॉ. ओंकार अ. कोंडोलीकर", hi: "डॉ. ओंकार अ. कोंडोलीकर", en: "Dr. Onkar A. Kondolikar" },
  title: {
    mr: "आयुर्वेदाचार्य व पंचकर्म तज्ञ (पुणे)",
    hi: "आयुर्वेदाचार्य एवं पंचकर्म विशेषज्ञ (पुणे)",
    en: "Ayurvedacharya and Panchakarma specialist (Pune)",
  },
  photo: "/images/dr-onkar-kondolikar.jpg",
};

const treatmentAbout: Record<string, Localized> = {
  abhyanga: { mr: "औषधी तेलाने संपूर्ण शरीराला किंवा शरीराच्या एका भागाला केला जाणारा मसाज.", hi: "औषधीय तेल से पूरे शरीर या उसके किसी हिस्से की मालिश।", en: "Massage of the whole body, or one part of it, with medicated oil." },
  swedana: { mr: "औषधी वनस्पतींच्या वाफेने शरीराला दिला जाणारा शेक.", hi: "जड़ी-बूटियों की भाप से शरीर की सिंकाई।", en: "Warming the body with herbal steam." },
  shirodhara: { mr: "कपाळावर कोमट औषधी तेलाची किंवा द्रवाची संथ, सलग धार सोडणे.", hi: "माथे पर गुनगुने औषधीय तेल या द्रव की धीमी, लगातार धार डालना।", en: "A slow, steady stream of warm medicated oil or liquid poured on the forehead." },
  vamana: { mr: "डॉक्टरांच्या देखरेखीखाली औषध देऊन करवली जाणारी उलटी. पंचकर्मातील एक मुख्य उपचार.", hi: "डॉक्टर की देखरेख में औषधि देकर कराई जाने वाली उल्टी। पंचकर्म का एक मुख्य उपचार।", en: "Vomiting brought on with medicine under the doctor’s supervision. One of the main Panchakarma therapies." },
  virechana: { mr: "डॉक्टरांच्या देखरेखीखाली औषध देऊन करवले जाणारे जुलाब. पंचकर्मातील एक मुख्य उपचार.", hi: "डॉक्टर की देखरेख में औषधि देकर कराया जाने वाला विरेचन (दस्त)। पंचकर्म का एक मुख्य उपचार।", en: "Purging brought on with medicine under the doctor’s supervision. One of the main Panchakarma therapies." },
  basti: { mr: "औषधी तेल किंवा काढा गुदमार्गाने देणे. पंचकर्मातील एक मुख्य उपचार.", hi: "औषधीय तेल या काढ़ा गुदा मार्ग से देना। पंचकर्म का एक मुख्य उपचार।", en: "Medicated oil or decoction given as an enema. One of the main Panchakarma therapies." },
  nasya: { mr: "नाकावाटे औषधी तेलाचे किंवा औषधाचे थेंब देणे.", hi: "नाक से औषधीय तेल या औषधि की बूँदें देना।", en: "Drops of medicated oil or medicine given through the nose." },
  raktamokshana: { mr: "डॉक्टरांच्या देखरेखीखाली शरीरातून थोडे रक्त काढण्याची पारंपरिक पद्धत.", hi: "डॉक्टर की देखरेख में शरीर से थोड़ा रक्त निकालने की पारंपरिक पद्धति।", en: "A traditional method of drawing a small amount of blood under the doctor’s supervision." },
};

/** Drafts until the doctor confirms that the clinic offers them and fills in who should avoid them. */
export const treatments: Treatment[] = (
  [
    ["abhyanga", "अभ्यंग", "Abhyanga"],
    ["swedana", "स्वेदन", "Swedana"],
    ["shirodhara", "शिरोधारा", "Shirodhara"],
    ["vamana", "वमन", "Vamana"],
    ["virechana", "विरेचन", "Virechana"],
    ["basti", "बस्ती", "Basti"],
    ["nasya", "नस्य", "Nasya"],
    ["raktamokshana", "रक्तमोक्षण", "Raktamokshana"],
  ] as const
).map(([slug, dev, en], order) => ({
  slug, name: { mr: dev, hi: dev === "बस्ती" ? "बस्ति" : dev, en }, about: treatmentAbout[slug], status: "draft", legalStatus: "confirm", order,
}));

export const packages: CarePackage[] = [3, 7, 14].map((days) => ({
  slug: `sample-${days}-days`,
  days,
  isSample: true,
  name: { mr: `नमुना: ${days} दिवसांचे पंचकर्म`, hi: `नमूना: ${days} दिन का पंचकर्म`, en: `Sample: ${days}-day Panchakarma` },
  status: "draft",
  legalStatus: "confirm",
}));

/**
 * Supplied by the clinic. Hidden in production until BOTH flags are true.
 * The files are git-ignored because the repository is public.
 */
export const patientVideos: PatientVideo[] = ["patient-1", "patient-2"].map((slug) => ({
  slug, src: `/media/patients/${slug}.mp4`, poster: `/media/patients/${slug}.jpg`, consentOnFile: false, contentReviewed: false,
}));
