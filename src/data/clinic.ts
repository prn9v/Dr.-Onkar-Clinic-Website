import type { CarePackage, Doctor, PatientVideo, Settings, Treatment } from "@/lib/types";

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

/** Drafts until the doctor confirms that the clinic offers them. */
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
  slug, name: { mr: dev, hi: dev === "बस्ती" ? "बस्ति" : dev, en }, status: "draft", legalStatus: "confirm", order,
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
