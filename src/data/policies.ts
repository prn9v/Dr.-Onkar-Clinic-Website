import type { Locale } from "@/i18n/routing";

interface Policy { title: string; intro: string; sections: { title: string; text: string[] }[] }

/** Raise this whenever the privacy text changes. It is stored with each consent. */
export const PRIVACY_NOTICE_VERSION = "2026-12-draft-4";

/** DRAFTS for legal review. Both pages carry a notice and are not indexed until a lawyer approves them. */
export const policies: Record<"privacy" | "terms", Record<Locale, Policy>> = {
  privacy: {
    mr: { title: "गोपनीयता", intro: "आपण दिलेल्या माहितीचे आम्ही काय करतो हे येथे सोप्या शब्दांत सांगितले आहे.", sections: [
      { title: "आम्ही कोणती माहिती घेतो", text: ["अपॉइंटमेंट घेताना: रुग्णाचे नाव, वय, मोबाईल क्रमांक, निवडलेला त्रासाचा प्रकार, तारीख व वेळ. दुसऱ्यासाठी घेत असल्यास आपले नाव, आणि रुग्ण 18 वर्षांखालील असल्यास सोबतच्या प्रौढ व्यक्तीचे नाव.", "चौकशी अर्जात: नाव, मोबाईल क्रमांक, गाव किंवा शहर आणि आपण निवडल्यास पॅकेज व तारीख.", "आजार किंवा रिपोर्ट या अर्जात मागितले जात नाहीत. कृपया ते लिहू नका."] },
      { title: "ती कशासाठी वापरतो", text: ["आपली अपॉइंटमेंट ठरवण्यासाठी, OTP व अपॉइंटमेंटचे संदेश पाठवण्यासाठी आणि आपल्या चौकशीला उत्तर देण्यासाठी. संदेशात आजाराचा उल्लेख नसतो. आरोग्यविषयक माहिती किंवा बातम्या फक्त आपण वेगळी संमती दिल्यासच पाठवल्या जातात. आम्ही ही माहिती विकत नाही."] },
      { title: "प्रकृती प्रश्नावली", text: ["आपली उत्तरे आपल्या फोनमध्येच राहतात. ती आम्हाला पाठवली जात नाहीत व साठवली जात नाहीत."] },
      { title: "बाहेरील सेवा", text: ["नकाशा व Google वरील अभिप्राय आपण बटण दाबल्यावरच Google वरून उघडतात. व्हिडिओ सल्ला बाहेरील मीटिंग सेवेवर होतो. त्या कॉलचे रेकॉर्डिंग आम्ही करत नाही. OTP व अपॉइंटमेंटचे संदेश व्हॉट्सॲपवरून (Meta) जातात. त्यासाठी आपला क्रमांक, नाव व अपॉइंटमेंटची वेळ त्यांच्याकडे जाते, आजाराची माहिती नाही. व्हॉट्सॲप व इन्स्टाग्रामच्या लिंक त्या कंपन्यांच्या सेवा उघडतात. त्यांचे स्वतःचे नियम लागू होतात."] },
      { title: "संमती मागे घेणे व माहिती काढणे", text: ["क्लिनिकला फोन किंवा ईमेल करा. आपण संमती मागे घेऊ शकता, माहिती पाहू शकता, दुरुस्त करू शकता किंवा काढून टाकण्यास सांगू शकता."] } ] },
    hi: { title: "गोपनीयता", intro: "आपकी दी हुई जानकारी का हम क्या करते हैं, यह यहाँ सरल शब्दों में बताया गया है।", sections: [
      { title: "हम कौन-सी जानकारी लेते हैं", text: ["अपॉइंटमेंट लेते समय: मरीज़ का नाम, उम्र, मोबाइल नंबर, चुनी हुई तकलीफ़ का प्रकार, तारीख और समय। किसी और के लिए लेने पर आपका नाम, और मरीज़ 18 साल से कम हो तो साथ आने वाले वयस्क का नाम।", "पूछताछ फ़ॉर्म में: नाम, मोबाइल नंबर, गाँव या शहर, और आप चुनें तो पैकेज और तारीख।", "इस फ़ॉर्म में बीमारी या रिपोर्ट नहीं माँगी जाती। कृपया उन्हें न लिखें।"] },
      { title: "उसका उपयोग किस लिए होता है", text: ["आपका अपॉइंटमेंट तय करने, OTP और अपॉइंटमेंट के संदेश भेजने और आपकी पूछताछ का जवाब देने के लिए। संदेश में बीमारी का उल्लेख नहीं होता। स्वास्थ्य संबंधी जानकारी या समाचार केवल आपकी अलग सहमति पर भेजे जाते हैं। हम यह जानकारी बेचते नहीं।"] },
      { title: "प्रकृति प्रश्नोत्तरी", text: ["आपके जवाब आपके फ़ोन में ही रहते हैं। वे हमें नहीं भेजे जाते और न ही सहेजे जाते हैं।"] },
      { title: "बाहरी सेवाएँ", text: ["नक्शा और Google की समीक्षाएँ आपके बटन दबाने पर ही Google से खुलती हैं। वीडियो परामर्श बाहरी मीटिंग सेवा पर होता है। हम उस कॉल की रिकॉर्डिंग नहीं करते। OTP और अपॉइंटमेंट के संदेश व्हाट्सऐप (Meta) से जाते हैं। इसके लिए आपका नंबर, नाम और अपॉइंटमेंट का समय उनके पास जाता है, बीमारी की जानकारी नहीं। व्हाट्सऐप और इंस्टाग्राम के लिंक उन कंपनियों की सेवाएँ खोलते हैं। उन पर उनके अपने नियम लागू होते हैं।"] },
      { title: "सहमति वापस लेना और जानकारी हटाना", text: ["क्लिनिक को फ़ोन या ईमेल करें। आप सहमति वापस ले सकते हैं, अपनी जानकारी देख सकते हैं, सुधार सकते हैं या हटाने को कह सकते हैं।"] } ] },
    en: { title: "Privacy", intro: "This page explains in plain words what we do with the information you give us.", sections: [
      { title: "What we collect", text: ["When you book: the patient's name, age and mobile number, the type of concern you choose, and the date and time. If you book for someone else, your name. If the patient is under 18, the name of the adult coming along.", "In the enquiry form: your name, mobile number, town or city and, if you choose them, a package and a date.", "The form does not ask about illnesses or reports. Please do not write them in it."] },
      { title: "Why we use it", text: ["To arrange your appointment, to send the OTP and messages about the appointment, and to answer your enquiry. Messages never mention an illness. We send health information or news only if you agree to it separately. We do not sell your information."] },
      { title: "The prakriti quiz", text: ["Your answers stay on your own phone. They are not sent to us and not stored."] },
      { title: "Outside services", text: ["The map and Google reviews load from Google only when you tap the button. Video consultations take place on an outside meeting service. We do not record the call. The OTP and appointment messages go through WhatsApp (Meta). For this it receives your number, name and appointment time, but never your health problem. WhatsApp and Instagram links open those companies' services, and their own rules apply."] },
      { title: "Withdrawing consent and deleting your information", text: ["Call or email the clinic. You can withdraw consent, see your information, correct it or ask us to delete it."] } ] },
  },
  terms: {
    mr: { title: "अटी", intro: "हे संकेतस्थळ वापरताना कृपया हे मुद्दे लक्षात ठेवा.", sections: [
      { title: "सामान्य माहिती", text: ["येथील माहिती वैद्यकीय सल्ला नाही व डॉक्टरांच्या तपासणीला पर्याय नाही. डॉक्टरांशी बोलल्याशिवाय सुरू असलेली औषधे बंद करू नका."] },
      { title: "तातडीची वेळ", text: ["तातडीच्या वेळी हे संकेतस्थळ वापरू नका. जवळच्या रुग्णालयात जा किंवा 108 वर कॉल करा."] },
      { title: "चौकशी म्हणजे अपॉइंटमेंट नाही", text: ["अर्ज पाठवल्याने अपॉइंटमेंट ठरत नाही. क्लिनिकने वेळ सांगितल्यावरच ती ठरते."] },
      { title: "शुल्क", text: ["शुल्क क्लिनिकमध्ये द्यावे. या संकेतस्थळावर पैसे घेतले जात नाहीत."] } ] },
    hi: { title: "शर्तें", intro: "इस वेबसाइट का उपयोग करते समय कृपया ये बातें ध्यान में रखें।", sections: [
      { title: "सामान्य जानकारी", text: ["यहाँ दी गई जानकारी चिकित्सकीय सलाह नहीं है और डॉक्टर की जाँच का विकल्प नहीं है। डॉक्टर से बात किए बिना चल रही दवाएँ बंद न करें।"] },
      { title: "आपात स्थिति", text: ["आपात स्थिति में इस वेबसाइट का उपयोग न करें। नज़दीकी अस्पताल जाएँ या 108 पर कॉल करें।"] },
      { title: "पूछताछ अपॉइंटमेंट नहीं है", text: ["फ़ॉर्म भेजने से अपॉइंटमेंट तय नहीं होता। क्लिनिक के समय बताने पर ही वह तय होता है।"] },
      { title: "शुल्क", text: ["शुल्क क्लिनिक में देना होता है। इस वेबसाइट पर पैसे नहीं लिए जाते।"] } ] },
    en: { title: "Terms", intro: "Please keep these points in mind when you use this website.", sections: [
      { title: "General information", text: ["The information here is not medical advice and does not replace an examination by a doctor. Do not stop prescribed medicines without speaking to your doctor."] },
      { title: "Emergencies", text: ["Do not use this website in an emergency. Go to the nearest hospital or call 108."] },
      { title: "An enquiry is not an appointment", text: ["Sending the form does not book an appointment. It is fixed only when the clinic gives you a time."] },
      { title: "Fees", text: ["Fees are payable to the clinic. This website does not take payments."] } ] },
  },
};
