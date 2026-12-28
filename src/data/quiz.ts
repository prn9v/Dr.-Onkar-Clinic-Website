import type { Dosha, Localized } from "@/lib/types";

const l = (mr: string, hi: string, en: string): Localized => ({ mr, hi, en });

/** Set to true only after the doctor has approved every question, description and tip in this file. */
export const QUIZ_APPROVED = false;

interface Question { id: string; text: Localized; answers: Record<Dosha, Localized> }

export const quizQuestions: Question[] = [
  { id: "frame", text: l("आपली शरीरयष्टी कशी आहे?", "आपके शरीर की बनावट कैसी है?", "What is your body frame like?"), answers: {
    vata: l("सडपातळ, वजन सहज वाढत नाही", "दुबली-पतली, वज़न आसानी से नहीं बढ़ता", "Slim; I do not gain weight easily"),
    pitta: l("मध्यम व प्रमाणबद्ध", "मध्यम और संतुलित", "Medium and well proportioned"),
    kapha: l("रुंद व भक्कम", "चौड़ी और मज़बूत", "Broad and sturdy") } },
  { id: "skin", text: l("आपली त्वचा बहुतेक वेळा कशी असते?", "आपकी त्वचा ज़्यादातर कैसी रहती है?", "How is your skin most of the time?"), answers: {
    vata: l("कोरडी किंवा खरखरीत", "रूखी या खुरदरी", "Dry or rough"),
    pitta: l("उष्ण, लवकर लाल होणारी", "गर्म, जल्दी लाल होने वाली", "Warm and quick to turn red"),
    kapha: l("मऊ व तेलकट", "मुलायम और तैलीय", "Soft and oily") } },
  { id: "hair", text: l("आपले केस नैसर्गिकरीत्या कसे आहेत?", "आपके बाल स्वाभाविक रूप से कैसे हैं?", "What is your natural hair like?"), answers: {
    vata: l("कोरडे, गुंतणारे", "रूखे, उलझने वाले", "Dry and easily tangled"),
    pitta: l("बारीक व सरळ", "पतले और सीधे", "Fine and straight"),
    kapha: l("दाट व चमकदार", "घने और चमकदार", "Thick and shiny") } },
  { id: "appetite", text: l("आपली भूक कशी असते?", "आपकी भूख कैसी रहती है?", "How is your appetite?"), answers: {
    vata: l("कधी जास्त, कधी कमी", "कभी ज़्यादा, कभी कम", "Strong on some days, weak on others"),
    pitta: l("तीव्र, जेवण उशिरा झाले तर सहन होत नाही", "तेज़, खाने में देर हो तो सहन नहीं होता", "Strong; I dislike a late meal"),
    kapha: l("सौम्य, जेवण उशिरा झाले तरी चालते", "हल्की, खाने में देर हो तो भी चलता है", "Mild; a late meal does not bother me") } },
  { id: "digestion", text: l("जेवणानंतर सहसा कसे वाटते?", "खाने के बाद आमतौर पर कैसा लगता है?", "How do you usually feel after a meal?"), answers: {
    vata: l("कधी हलके, कधी पोट फुगल्यासारखे", "कभी हल्का, कभी पेट फूला हुआ", "Light at times, bloated at others"),
    pitta: l("लवकर पचते व लवकर भूक लागते", "जल्दी पचता है और फिर भूख लगती है", "It digests fast and I am soon hungry"),
    kapha: l("बराच वेळ पोट भरलेले वाटते", "काफ़ी देर तक पेट भरा लगता है", "Full for a long time") } },
  { id: "weather", text: l("कोणते हवामान आपल्याला त्रासदायक वाटते?", "कौन-सा मौसम आपको परेशान करता है?", "Which weather bothers you most?"), answers: {
    vata: l("थंड व कोरडी हवा", "ठंडी और सूखी हवा", "Cold and dry"),
    pitta: l("कडक ऊन व उष्णता", "तेज़ धूप और गर्मी", "Hot sun and heat"),
    kapha: l("थंड व दमट हवा", "ठंडी और नम हवा", "Cool and damp") } },
  { id: "energy", text: l("दिवसभर आपला उत्साह कसा असतो?", "दिन भर आपकी ऊर्जा कैसी रहती है?", "How is your energy through the day?"), answers: {
    vata: l("एकदम उत्साह, मग लवकर थकवा", "एकदम जोश, फिर जल्दी थकान", "Quick bursts, then I tire"),
    pitta: l("ठरवलेले काम जोमाने पूर्ण करतो/करते", "तय काम पूरे ज़ोर से करता/करती हूँ", "Focused until the task is done"),
    kapha: l("सावकाश सुरुवात, पण दीर्घकाळ टिकतो", "धीमी शुरुआत, पर देर तक टिकती है", "Slow to start, but steady for long") } },
  { id: "sleep", text: l("आपली झोप कशी असते?", "आपकी नींद कैसी है?", "How do you sleep?"), answers: {
    vata: l("हलकी, मध्येच जाग येते", "हल्की, बीच में खुल जाती है", "Lightly; I wake in between"),
    pitta: l("मध्यम, पण शांत", "मध्यम, पर अच्छी", "Moderately, but well"),
    kapha: l("गाढ, सकाळी उठायला वेळ लागतो", "गहरी, सुबह उठने में समय लगता है", "Deeply; I am slow to get up") } },
  { id: "speech", text: l("आपण सहसा कसे बोलता?", "आप आमतौर पर कैसे बोलते हैं?", "How do you usually speak?"), answers: {
    vata: l("भरभर व खूप", "तेज़ और बहुत", "Fast and a lot"),
    pitta: l("स्पष्ट व मुद्देसूद", "साफ़ और सीधे मुद्दे पर", "Clearly and to the point"),
    kapha: l("शांतपणे व सावकाश", "शांति से और धीरे", "Calmly and slowly") } },
  { id: "pressure", text: l("कामाचा ताण आल्यावर आपण काय करता?", "काम का दबाव होने पर आप क्या करते हैं?", "What do you do under pressure?"), answers: {
    vata: l("काळजी करतो/करते", "चिंता करता/करती हूँ", "I worry"),
    pitta: l("चिडचिड होते", "चिड़चिड़ापन होता है", "I get irritable"),
    kapha: l("शांत राहतो/राहते किंवा टाळतो/टाळते", "शांत रहता/रहती हूँ या टाल देता/देती हूँ", "I stay calm, or put it off") } },
];

export const doshaInfo: Record<Dosha, { name: Localized; about: Localized; tips: Localized[] }> = {
  vata: {
    name: l("वात", "वात", "Vata"),
    about: l("आयुर्वेदात वात हा हालचालीशी जोडला जातो. वातप्रधान व्यक्ती चपळ, कल्पक व उत्साही असतात असे मानले जाते.", "आयुर्वेद में वात को गति से जोड़ा जाता है। माना जाता है कि वात प्रधान लोग फुर्तीले, कल्पनाशील और उत्साही होते हैं।", "Ayurveda links vata with movement. People with more vata are described as quick, imaginative and lively."),
    tips: [l("जेवण व झोपेची वेळ ठरावीक ठेवा", "खाने और सोने का समय तय रखें", "Keep regular times for meals and sleep"), l("ताजे व गरम जेवण घ्या", "ताज़ा और गर्म खाना खाएँ", "Choose fresh, warm meals"), l("दिवसातून थोडा वेळ शांत बसा", "दिन में थोड़ा समय शांत बैठें", "Sit quietly for a short while each day")],
  },
  pitta: {
    name: l("पित्त", "पित्त", "Pitta"),
    about: l("आयुर्वेदात पित्त हे उष्णता व पचनाशी जोडले जाते. पित्तप्रधान व्यक्ती एकाग्र व निश्चयी असतात असे मानले जाते.", "आयुर्वेद में पित्त को गर्मी और पाचन से जोड़ा जाता है। माना जाता है कि पित्त प्रधान लोग एकाग्र और दृढ़ निश्चयी होते हैं।", "Ayurveda links pitta with heat and digestion. People with more pitta are described as focused and determined."),
    tips: [l("जेवणाची वेळ टाळू नका", "खाने का समय न टालें", "Do not skip meals"), l("कडक उन्हात जास्त वेळ राहू नका", "तेज़ धूप में ज़्यादा देर न रहें", "Avoid long hours in strong sun"), l("कामाच्या मध्ये विश्रांती घ्या", "काम के बीच आराम करें", "Take breaks between tasks")],
  },
  kapha: {
    name: l("कफ", "कफ", "Kapha"),
    about: l("आयुर्वेदात कफ हा बांधणी व स्थिरतेशी जोडला जातो. कफप्रधान व्यक्ती शांत, संयमी व स्थिर असतात असे मानले जाते.", "आयुर्वेद में कफ को बनावट और स्थिरता से जोड़ा जाता है। माना जाता है कि कफ प्रधान लोग शांत, धैर्यवान और स्थिर होते हैं।", "Ayurveda links kapha with structure and stability. People with more kapha are described as calm, patient and steady."),
    tips: [l("रोज चालणे किंवा व्यायाम करा", "रोज़ टहलें या व्यायाम करें", "Walk or exercise every day"), l("सकाळी लवकर उठा", "सुबह जल्दी उठें", "Get up early"), l("हलके जेवण घ्या व दिवसा झोपणे टाळा", "हल्का खाना खाएँ और दिन में सोने से बचें", "Eat light meals and avoid daytime sleep")],
  },
};
