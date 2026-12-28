import { concernDetails } from "./concern-details";
import type { Concern, Localized } from "@/lib/types";

const l = (mr: string, hi: string, en: string): Localized => ({ mr, hi, en });

/** The four concerns cleared for launch. */
const published: Concern[] = [
  {
    slug: "joint-back-neck-pain",
    name: l("सांधे, पाठ व मानेचे दुखणे", "जोड़ों, पीठ और गर्दन का दर्द", "Joint, back and neck pain"),
    covers: l(
      "सांध्यांमध्ये वेदना व सूज, हाडांची झीज, लंबर व सर्व्हायकल स्पाँडिलायटिस",
      "जोड़ों में दर्द और सूजन, हड्डियों का घिसना, लंबर और सर्वाइकल स्पॉन्डिलाइटिस",
      "Joint pain and swelling, bone and joint wear, lumbar and cervical spondylitis",
    ),
    plant: "nirgundi", status: "published", legalStatus: "publish", order: 1,
  },
  {
    slug: "digestion-acidity",
    name: l("पचन व अम्लपित्त", "पाचन और एसिडिटी", "Digestion and acidity"),
    covers: l(
      "अम्लपित्त, गॅस, पोट साफ न होणे, IBS, जंताचे त्रास",
      "एसिडिटी, गैस, कब्ज़, IBS, पेट के कीड़े",
      "Acidity, gas, constipation, IBS, intestinal worms",
    ),
    plant: "triphala", status: "published", legalStatus: "publish", order: 2,
  },
  {
    slug: "skin",
    name: l("त्वचेचे विकार", "त्वचा की समस्याएँ", "Skin"),
    covers: l(
      "सोरियासिस, इसब, नायटा, वांग, पिंपल्स, डोळ्यांखाली काळे डाग",
      "सोरायसिस, एक्ज़िमा, दाद, झाइयाँ, मुँहासे, आँखों के नीचे काले घेरे",
      "Psoriasis, eczema, ringworm, facial pigmentation, pimples, dark circles",
    ),
    plant: "neem", status: "published", legalStatus: "publish", order: 3,
  },
  {
    slug: "hair-scalp",
    name: l("केस व टाळू", "बाल और सिर की त्वचा", "Hair and scalp"),
    covers: l("केस गळणे, केस पांढरे होणे, कोंडा", "बाल झड़ना, बाल सफ़ेद होना, रूसी", "Hair fall, greying, dandruff"),
    plant: "bhringraj", status: "published", legalStatus: "publish", order: 4,
  },
];

/** From the flyer, but not cleared. Never make these public without written approval from the doctor and a lawyer. */
const held: [slug: string, name: Localized][] = [
  ["arthritis-gout", l("संधिवात, आमवात, गठियावात", "संधिवात, आमवात, गठिया", "Arthritis, rheumatoid arthritis, gout")],
  ["slipped-disc", l("स्लीप डिस्क, नस दबणे", "स्लिप डिस्क, नस दबना", "Slipped disc, nerve compression")],
  ["tremor", l("कंपवात", "कंपवात", "Tremor, Parkinson's-type conditions")],
  ["paralysis", l("लकवा", "लकवा", "Paralysis")],
  ["liver-disease", l("यकृताचे आजार", "यकृत के रोग", "Liver disease")],
  ["alcohol", l("दारू सोडविण्यासाठी उपाय", "शराब छोड़ने में सहायता", "Help with stopping alcohol")],
  ["vitiligo", l("पांढरे कोड", "सफ़ेद दाग", "Vitiligo, leucoderma")],
  ["infertility", l("स्त्री व पुरुष वंध्यत्व", "स्त्री और पुरुष बाँझपन", "Female and male infertility")],
  ["sexual-health", l("गुप्तरोग", "गुप्त रोग", "Sexual health conditions")],
  ["garbha-sanskar", l("बीज दोष व गर्भसंस्कार", "बीज दोष और गर्भ संस्कार", "Egg and sperm problems, garbha sanskar")],
  ["menstrual-disorders", l("पाळीचे आजार", "मासिक धर्म के विकार", "Menstrual disorders")],
  ["pcod-uterine", l("PCOD, Tubal Block, गर्भाशयाचे आजार", "PCOD, ट्यूबल ब्लॉक, गर्भाशय के रोग", "PCOD, tubal block, uterine disorders")],
  ["kidney-failure", l("किडनी फेल्युअर, डायलिसिस, Sr. Urea / Creatinine वाढणे", "किडनी फेल्योर, डायलिसिस, यूरिया / क्रिएटिनिन बढ़ना", "Kidney failure, dialysis, raised urea or creatinine")],
  ["kidney-stones", l("किडनी स्टोन", "गुर्दे की पथरी", "Kidney stones")],
  ["diabetes", l("मधुमेह", "मधुमेह", "Diabetes")],
  ["thyroid", l("थायरॉईड", "थायरॉइड", "Thyroid disorders")],
  ["weight-gain", l("वजन वाढणे", "वज़न बढ़ना", "Weight gain")],
  ["goitre", l("गलगंड", "घेंघा", "Goitre")],
  ["cancer-brain-heart", l("कॅन्सर, मेंदू व हृदयाचे आजार", "कैंसर, मस्तिष्क और हृदय के रोग", "Cancer, brain and heart conditions")],
];

/** Cleared wording that has no launch page yet, plus one topic that is not on the flyer. */
const drafts: Concern[] = [
  { slug: "persistent-stomach-pain", name: l("सतत पोटदुखी", "लगातार पेट दर्द", "Persistent stomach pain"), status: "draft", legalStatus: "publish", order: 50 },
  { slug: "burning-urination", name: l("लघवीमध्ये जळजळ", "पेशाब में जलन", "Burning urination"), status: "draft", legalStatus: "publish", order: 51 },
  { slug: "tiredness", name: l("थकवा येणे", "थकान", "Tiredness"), status: "draft", legalStatus: "publish", order: 52 },
  { slug: "stress-sleep", name: l("ताण व झोप", "तनाव और नींद", "Stress and sleep"), status: "draft", legalStatus: "confirm", order: 53 },
];

export const concerns: Concern[] = [
  ...published.map((concern) => ({ ...concern, detail: concernDetails[concern.slug] })),
  ...drafts,
  ...held.map(([slug, name], i): Concern => ({ slug, name, status: "draft", legalStatus: "hold", order: 100 + i })),
];
