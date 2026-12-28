import type { Locale } from "@/i18n/routing";
import type { ConcernDetail } from "@/lib/types";

/**
 * General information written for the clinic. The doctor has NOT reviewed it yet, and each page says so
 * until reviewedBy and reviewedAt are set. Keep it free of promises and of any condition marked HOLD.
 */
export const concernDetails: Record<string, Record<Locale, ConcernDetail>> = {
  "joint-back-neck-pain": {
    mr: {
      intro: "वय, कामाची पद्धत, जुनी दुखापत किंवा सांध्यांची झीज यांमुळे सांधे, पाठ किंवा मान दुखू शकते. लंबर स्पाँडिलायटिसमध्ये कमरेच्या मणक्यांवर, तर सर्व्हायकल स्पाँडिलायटिसमध्ये मानेच्या मणक्यांवर परिणाम झालेला असतो.",
      signs: ["सांधे दुखणे, सुजणे किंवा हालचाल करताना आवाज येणे", "सकाळी उठल्यावर किंवा बराच वेळ बसल्यावर ताठरपणा", "पाठ किंवा मान वळवताना त्रास होणे", "जिने चढताना, चालताना किंवा खाली बसताना दुखणे"],
      options: "तपासणीनंतर डॉक्टर आयुर्वेदिक औषधे, पंचकर्मातील योग्य उपचार, आहारातील बदल किंवा सोपी योगासने सुचवू शकतात. प्रत्येक रुग्णासाठी योजना वेगळी असते.",
      routine: ["एकाच स्थितीत फार वेळ बसणे टाळा, अधूनमधून उठून चाला", "झेपेल इतकीच हालचाल रोज करा", "जड वस्तू उचलताना गुडघ्यात वाका, कमरेत नाही", "मोबाईल पाहताना मान फार वाकवू नका"],
      urgent: ["हात किंवा पायात अचानक अशक्तपणा किंवा बधिरपणा येणे", "लघवी किंवा शौचावरील नियंत्रण सुटणे", "पडल्यानंतर किंवा अपघातानंतर तीव्र वेदना होणे", "तापासोबत सांधा लाल, गरम व सुजलेला असणे", "मान, जबडा किंवा हाताच्या दुखण्यासोबत छातीत दुखणे"],
      faqs: [
        { q: "एक्स-रे किंवा एमआरआय रिपोर्ट आणावेत का?", a: "हो. असलेले सर्व जुने रिपोर्ट सोबत आणा. नवीन तपासणीची गरज असल्यास डॉक्टर सांगतील." },
        { q: "उपचारांना किती दिवस लागतात?", a: "त्रास किती जुना आहे व आपली तब्येत कशी आहे यावर ते अवलंबून असते. तपासणीनंतर डॉक्टर याबद्दल बोलतील." },
      ],
    },
    hi: {
      intro: "उम्र, काम करने का तरीका, पुरानी चोट या जोड़ों के घिसने से जोड़ों, पीठ या गर्दन में दर्द हो सकता है। लंबर स्पॉन्डिलाइटिस में कमर की रीढ़ और सर्वाइकल स्पॉन्डिलाइटिस में गर्दन की रीढ़ प्रभावित होती है।",
      signs: ["जोड़ों में दर्द, सूजन या हिलाने पर आवाज़ आना", "सुबह उठने पर या देर तक बैठने के बाद जकड़न", "पीठ या गर्दन घुमाने में तकलीफ़", "सीढ़ियाँ चढ़ते, चलते या नीचे बैठते समय दर्द"],
      options: "जाँच के बाद डॉक्टर आयुर्वेदिक औषधि, उपयुक्त पंचकर्म उपचार, आहार में बदलाव या सरल योगासन का सुझाव दे सकते हैं। हर मरीज़ की योजना अलग होती है।",
      routine: ["एक ही स्थिति में बहुत देर न बैठें, बीच-बीच में उठकर चलें", "जितना सहज हो, रोज़ उतना ही हिलें-डुलें", "भारी चीज़ उठाते समय घुटने मोड़ें, कमर नहीं", "मोबाइल देखते समय गर्दन बहुत न झुकाएँ"],
      urgent: ["हाथ या पैर में अचानक कमज़ोरी या सुन्नपन", "पेशाब या मल पर नियंत्रण न रहना", "गिरने या दुर्घटना के बाद तेज़ दर्द", "बुखार के साथ जोड़ का लाल, गर्म और सूजा हुआ होना", "गर्दन, जबड़े या हाथ के दर्द के साथ सीने में दर्द"],
      faqs: [
        { q: "क्या एक्स-रे या एमआरआई रिपोर्ट लानी चाहिए?", a: "हाँ। आपके पास जो भी पुरानी रिपोर्ट हों, साथ लाएँ। नई जाँच की ज़रूरत हुई तो डॉक्टर बताएँगे।" },
        { q: "उपचार में कितने दिन लगते हैं?", a: "यह इस पर निर्भर करता है कि तकलीफ़ कितनी पुरानी है और आपकी सेहत कैसी है। जाँच के बाद डॉक्टर इस बारे में बात करेंगे।" },
      ],
    },
    en: {
      intro: "Joints, the back or the neck can hurt because of age, the way you work, an old injury or wear in the joints. Lumbar spondylitis affects the spine in the lower back. Cervical spondylitis affects the spine in the neck.",
      signs: ["Joints that hurt, swell or click when you move", "Stiffness in the morning or after sitting for a long time", "Difficulty turning the back or neck", "Pain on stairs, when walking or when sitting down on the floor"],
      options: "After examining you, the doctor may suggest Ayurvedic medicine, a suitable Panchakarma therapy, changes in diet or simple yoga. Each person's plan is different.",
      routine: ["Avoid sitting in one position for long; get up and walk now and then", "Move a little every day, as much as is comfortable", "Bend your knees, not your back, when lifting", "Avoid bending your neck far down to look at your phone"],
      urgent: ["Sudden weakness or numbness in an arm or leg", "Loss of control over urine or stools", "Severe pain after a fall or accident", "A red, hot, swollen joint together with fever", "Chest pain together with pain in the neck, jaw or arm"],
      faqs: [
        { q: "Should I bring X-ray or MRI reports?", a: "Yes. Bring all the old reports you have. The doctor will tell you if a new test is needed." },
        { q: "How long does treatment take?", a: "It depends on how long you have had the problem and on your general health. The doctor will discuss this after examining you." },
      ],
    },
  },
  "digestion-acidity": {
    mr: {
      intro: "अनियमित जेवण, तिखट किंवा तेलकट पदार्थ, कमी पाणी, कमी झोप व ताण यांमुळे पचन बिघडू शकते. काही वेळा यामागे असा आजार असतो ज्यासाठी तपासणी लागते, म्हणून वारंवार होणारा त्रास डॉक्टरांना दाखवावा.",
      signs: ["छातीत किंवा घशात जळजळ, आंबट ढेकर", "पोट फुगणे व गॅस होणे", "पोट साफ न होणे", "जेवणानंतर जडपणा किंवा मळमळ", "कधी जुलाब तर कधी बद्धकोष्ठता, जसे IBS मध्ये होते"],
      options: "आपल्या जेवणाच्या सवयी व तब्येत पाहून डॉक्टर आहारातील बदल, आयुर्वेदिक औषधे किंवा योग्य असल्यास पंचकर्म सुचवू शकतात. जंतांच्या त्रासासाठी शौच तपासणीची गरज लागू शकते.",
      routine: ["रोज ठरावीक वेळी जेवा", "सावकाश व नीट चावून खा", "रात्रीचे जेवण हलके व झोपण्याच्या दोन ते तीन तास आधी घ्या", "ज्या पदार्थांनी त्रास होतो त्यांची नोंद ठेवा", "जेवणापूर्वी व शौचानंतर हात साबणाने धुवा"],
      urgent: ["उलटीत किंवा शौचात रक्त, किंवा काळ्या रंगाचे शौच", "तीव्र किंवा सतत राहणारी पोटदुखी", "पोटदुखीसोबत ताप किंवा सारख्या उलट्या", "छातीत दाब किंवा वेदना, विशेषतः घाम किंवा धाप लागत असल्यास", "कारण नसताना वजन कमी होणे किंवा डोळे पिवळे दिसणे"],
      faqs: [
        { q: "सतत पोट दुखत असेल तर काय करावे?", a: "लवकर डॉक्टरांना दाखवा. सतत राहणाऱ्या पोटदुखीचे कारण तपासणे आवश्यक असते." },
        { q: "तपासणीला उपाशीपोटी यावे लागते का?", a: "अपॉइंटमेंट घेताना क्लिनिकला विचारा. आधी केलेल्या तपासण्यांचे रिपोर्ट सोबत आणा." },
      ],
    },
    hi: {
      intro: "अनियमित भोजन, तीखा या तला हुआ खाना, कम पानी, कम नींद और तनाव से पाचन बिगड़ सकता है। कभी-कभी इसके पीछे ऐसी बीमारी होती है जिसकी जाँच ज़रूरी है, इसलिए बार-बार होने वाली तकलीफ़ डॉक्टर को दिखाएँ।",
      signs: ["सीने या गले में जलन, खट्टी डकार", "पेट फूलना और गैस बनना", "पेट साफ़ न होना", "खाने के बाद भारीपन या मितली", "कभी दस्त तो कभी कब्ज़, जैसा IBS में होता है"],
      options: "आपके खान-पान और सेहत को देखकर डॉक्टर आहार में बदलाव, आयुर्वेदिक औषधि या उपयुक्त होने पर पंचकर्म का सुझाव दे सकते हैं। पेट के कीड़ों के लिए मल की जाँच की ज़रूरत पड़ सकती है।",
      routine: ["रोज़ तय समय पर खाना खाएँ", "धीरे-धीरे और अच्छी तरह चबाकर खाएँ", "रात का खाना हल्का रखें और सोने से दो-तीन घंटे पहले खाएँ", "जिन चीज़ों से तकलीफ़ होती है उन्हें लिखकर रखें", "खाने से पहले और शौच के बाद साबुन से हाथ धोएँ"],
      urgent: ["उल्टी या मल में खून, या काले रंग का मल", "पेट में तेज़ या लगातार दर्द", "पेट दर्द के साथ बुखार या बार-बार उल्टी", "सीने में दबाव या दर्द, ख़ासकर पसीने या साँस फूलने के साथ", "बिना कारण वज़न घटना या आँखें पीली दिखना"],
      faqs: [
        { q: "पेट में लगातार दर्द हो तो क्या करें?", a: "जल्द डॉक्टर को दिखाएँ। लगातार रहने वाले पेट दर्द के कारण की जाँच ज़रूरी होती है।" },
        { q: "क्या जाँच के लिए खाली पेट आना होता है?", a: "अपॉइंटमेंट लेते समय क्लिनिक से पूछ लें। पहले हुई जाँचों की रिपोर्ट साथ लाएँ।" },
      ],
    },
    en: {
      intro: "Irregular meals, spicy or oily food, too little water, poor sleep and stress can all upset digestion. Sometimes there is an illness behind it that needs tests, so see a doctor about any trouble that keeps coming back.",
      signs: ["Burning in the chest or throat, sour burps", "Bloating and gas", "Constipation", "Heaviness or nausea after meals", "Loose stools at some times and constipation at others, as in IBS"],
      options: "After looking at your eating habits and health, the doctor may suggest changes in diet, Ayurvedic medicine or, where suitable, Panchakarma. A stool test may be needed if worms are suspected.",
      routine: ["Eat at regular times", "Eat slowly and chew well", "Keep dinner light, and eat it two to three hours before bed", "Note down the foods that trouble you", "Wash your hands with soap before eating and after using the toilet"],
      urgent: ["Blood in vomit or stools, or black stools", "Severe stomach pain, or pain that does not go away", "Stomach pain with fever or repeated vomiting", "Pressure or pain in the chest, above all with sweating or breathlessness", "Losing weight without a reason, or eyes that look yellow"],
      faqs: [
        { q: "What should I do about constant stomach pain?", a: "See a doctor promptly. The cause of pain that does not go away needs to be checked." },
        { q: "Do I need to come on an empty stomach?", a: "Ask the clinic when you book. Bring the reports of any tests you have already had." },
      ],
    },
  },
  skin: {
    mr: {
      intro: "त्वचेचे अनेक त्रास दिसायला सारखे असतात, पण त्यांची कारणे वेगळी असतात. सोरियासिस व इसब संसर्गजन्य नाहीत. नायटा हा बुरशीचा संसर्ग आहे व तो एकमेकांना होऊ शकतो. म्हणून आधी योग्य निदान महत्त्वाचे आहे.",
      signs: ["खाज, लालसरपणा किंवा कोरडी त्वचा", "पापुद्रे निघणारे जाड चट्टे", "गोलाकार, कडा लाल असलेले चट्टे", "चेहऱ्यावर वांग, पिंपल्स किंवा डोळ्यांखाली काळे डाग", "त्वचा निस्तेज दिसणे"],
      options: "त्वचेची तपासणी करून डॉक्टर पोटातून घेण्याची किंवा वरून लावण्याची आयुर्वेदिक औषधे, आहारातील बदल किंवा योग्य असल्यास पंचकर्म सुचवू शकतात.",
      routine: ["सौम्य साबण वापरा व त्वचा कोरडी पडू देऊ नका", "खाजवणे टाळा व नखे लहान ठेवा", "टॉवेल व कपडे दुसऱ्यांसोबत वापरू नका", "उन्हात जाताना चेहरा झाका", "डॉक्टरांच्या सल्ल्याशिवाय स्टेरॉइड असलेली क्रीम वापरू नका"],
      urgent: ["चेहरा, ओठ किंवा जीभ सुजणे अथवा श्वास घ्यायला त्रास होणे", "तापासोबत वेगाने पसरणारे पुरळ", "वेदनादायक फोड किंवा त्वचा सोलणे", "पू येणे, त्वचा गरम होणे किंवा वाढती सूज", "तिळाचा आकार, रंग बदलणे किंवा त्यातून रक्त येणे"],
      faqs: [
        { q: "सध्या लावत असलेली क्रीम आणावी का?", a: "हो. सध्या वापरत असलेली सर्व औषधे व क्रीम सोबत आणा. ती स्वतःहून अचानक बंद करू नका." },
        { q: "घरातील इतरांना संसर्ग होऊ शकतो का?", a: "ते त्रासावर अवलंबून असते. नायटा पसरू शकतो, सोरियासिस व इसब पसरत नाहीत. नेमके कारण डॉक्टर तपासून सांगतील." },
      ],
    },
    hi: {
      intro: "त्वचा की कई समस्याएँ देखने में एक जैसी लगती हैं, पर उनके कारण अलग होते हैं। सोरायसिस और एक्ज़िमा छूने से नहीं फैलते। दाद एक फंगल संक्रमण है और एक से दूसरे को हो सकता है। इसलिए पहले सही निदान ज़रूरी है।",
      signs: ["खुजली, लाली या रूखी त्वचा", "पपड़ी वाले मोटे चकत्ते", "गोल चकत्ते जिनके किनारे लाल हों", "चेहरे पर झाइयाँ, मुँहासे या आँखों के नीचे काले घेरे", "त्वचा का बेजान दिखना"],
      options: "त्वचा की जाँच करके डॉक्टर खाने या लगाने की आयुर्वेदिक औषधि, आहार में बदलाव या उपयुक्त होने पर पंचकर्म का सुझाव दे सकते हैं।",
      routine: ["हल्का साबुन इस्तेमाल करें और त्वचा को रूखा न होने दें", "खुजलाने से बचें और नाख़ून छोटे रखें", "तौलिया और कपड़े दूसरों के साथ साझा न करें", "धूप में जाते समय चेहरा ढकें", "डॉक्टर की सलाह के बिना स्टेरॉइड वाली क्रीम न लगाएँ"],
      urgent: ["चेहरे, होंठ या जीभ पर सूजन या साँस लेने में तकलीफ़", "बुखार के साथ तेज़ी से फैलते दाने", "दर्द वाले छाले या त्वचा का उतरना", "मवाद, गर्म त्वचा या बढ़ती सूजन", "तिल का आकार या रंग बदलना, या उससे खून आना"],
      faqs: [
        { q: "क्या अभी लगाई जा रही क्रीम साथ लानी चाहिए?", a: "हाँ। अभी इस्तेमाल हो रही सभी दवाएँ और क्रीम साथ लाएँ। उन्हें अपने आप अचानक बंद न करें।" },
        { q: "क्या यह घर के दूसरे लोगों को हो सकता है?", a: "यह समस्या पर निर्भर करता है। दाद फैल सकता है, सोरायसिस और एक्ज़िमा नहीं फैलते। सही कारण डॉक्टर जाँच कर बताएँगे।" },
      ],
    },
    en: {
      intro: "Many skin problems look alike but have different causes. Psoriasis and eczema do not spread from person to person. Ringworm is a fungal infection and does spread. That is why the right diagnosis comes first.",
      signs: ["Itching, redness or dry skin", "Thick patches that flake", "Round patches with a red edge", "Facial pigmentation, pimples or dark circles", "Skin that looks dull"],
      options: "After examining the skin, the doctor may suggest Ayurvedic medicine to take or apply, changes in diet or, where suitable, Panchakarma.",
      routine: ["Use a mild soap and keep the skin from drying out", "Avoid scratching, and keep nails short", "Do not share towels or clothes", "Cover your face in strong sun", "Do not use steroid creams without a doctor's advice"],
      urgent: ["Swelling of the face, lips or tongue, or trouble breathing", "A rash that spreads quickly together with fever", "Painful blisters or peeling skin", "Pus, hot skin or growing swelling", "A mole that changes shape or colour, or bleeds"],
      faqs: [
        { q: "Should I bring the creams I use now?", a: "Yes. Bring every medicine and cream you use. Do not stop them suddenly on your own." },
        { q: "Can my family catch it?", a: "That depends on the problem. Ringworm can spread. Psoriasis and eczema do not. The doctor will check which one you have." },
      ],
    },
  },
  "hair-scalp": {
    mr: {
      intro: "रोज थोडे केस गळणे सामान्य आहे. त्यापेक्षा जास्त केस गळण्यामागे आजारपण, ताण, आहारातील कमतरता, आनुवंशिकता किंवा टाळूचा त्रास असू शकतो. वयानुसार व आनुवंशिकतेने केस पांढरे होतात.",
      signs: ["विंचरताना किंवा धुताना जास्त केस गळणे", "केस विरळ होणे", "कमी वयात केस पांढरे होणे", "कोंडा व टाळूला खाज येणे"],
      options: "केस व टाळूची तपासणी करून डॉक्टर कारण शोधण्याचा प्रयत्न करतात. त्यानुसार आहारातील बदल, आयुर्वेदिक औषधे किंवा लावण्यासाठी तेल सुचवले जाऊ शकते. काही वेळा रक्त तपासणीचीही गरज लागते.",
      routine: ["डाळी, हिरव्या भाज्या व फळे यांचा समतोल आहार घ्या", "केस घट्ट बांधणे टाळा", "ओले केस जोरात विंचरू नका", "कंगवा व टॉवेल स्वतंत्र ठेवा"],
      urgent: ["अचानक मोठ्या प्रमाणात किंवा चकत्यांमध्ये केस गळणे", "टाळूवर वेदना, पू किंवा सूज", "केस गळण्यासोबत ताप, जास्त थकवा किंवा कारण नसताना वजन कमी होणे"],
      faqs: [
        { q: "गळलेले केस पुन्हा येतात का?", a: "ते कारणावर अवलंबून असते, म्हणून आधीच खात्री देता येत नाही. तपासणीनंतर डॉक्टर वास्तव अपेक्षा समजावून सांगतील." },
        { q: "तपासणीला येताना केसांना तेल लावावे का?", a: "शक्यतो तेल न लावता या, म्हणजे टाळू नीट तपासता येईल." },
      ],
    },
    hi: {
      intro: "रोज़ थोड़े बाल झड़ना सामान्य है। उससे ज़्यादा बाल झड़ने के पीछे बीमारी, तनाव, आहार की कमी, आनुवंशिकता या सिर की त्वचा की समस्या हो सकती है। उम्र और आनुवंशिकता के कारण बाल सफ़ेद होते हैं।",
      signs: ["कंघी करते या धोते समय ज़्यादा बाल झड़ना", "बाल पतले या विरल होना", "कम उम्र में बाल सफ़ेद होना", "रूसी और सिर में खुजली"],
      options: "बालों और सिर की त्वचा की जाँच करके डॉक्टर कारण समझने की कोशिश करते हैं। उसके अनुसार आहार में बदलाव, आयुर्वेदिक औषधि या लगाने के लिए तेल का सुझाव दिया जा सकता है। कभी-कभी खून की जाँच भी ज़रूरी होती है।",
      routine: ["दाल, हरी सब्ज़ियों और फलों वाला संतुलित आहार लें", "बाल कसकर बाँधने से बचें", "गीले बालों में ज़ोर से कंघी न करें", "अपनी कंघी और तौलिया अलग रखें"],
      urgent: ["अचानक बहुत ज़्यादा या चकत्तों में बाल झड़ना", "सिर की त्वचा पर दर्द, मवाद या सूजन", "बाल झड़ने के साथ बुखार, बहुत थकान या बिना कारण वज़न घटना"],
      faqs: [
        { q: "क्या झड़े हुए बाल वापस आते हैं?", a: "यह कारण पर निर्भर करता है, इसलिए पहले से पक्का नहीं कहा जा सकता। जाँच के बाद डॉक्टर बताएँगे कि क्या उम्मीद रखना ठीक है।" },
        { q: "क्या जाँच के लिए बालों में तेल लगाकर आएँ?", a: "हो सके तो बिना तेल लगाए आएँ, ताकि सिर की त्वचा ठीक से देखी जा सके।" },
      ],
    },
    en: {
      intro: "Losing a few hairs every day is normal. Heavier hair fall can come from illness, stress, gaps in diet, family history or a scalp problem. Hair turns grey with age and family history.",
      signs: ["More hair than usual on the comb or when washing", "Thinning hair", "Greying at a young age", "Dandruff and an itchy scalp"],
      options: "The doctor examines the hair and scalp to look for a cause. They may then suggest changes in diet, Ayurvedic medicine or an oil to apply. Blood tests are sometimes needed too.",
      routine: ["Eat balanced meals with dal, green vegetables and fruit", "Avoid tying hair tightly", "Do not comb wet hair hard", "Keep your own comb and towel"],
      urgent: ["Sudden heavy hair loss, or hair falling out in patches", "A painful scalp, pus or swelling", "Hair fall with fever, great tiredness or weight loss without a reason"],
      faqs: [
        { q: "Will lost hair grow back?", a: "It depends on the cause, so nobody can promise it in advance. After examining you, the doctor will explain what is realistic." },
        { q: "Should I oil my hair before the visit?", a: "Please come without oil if you can, so that the scalp can be examined properly." },
      ],
    },
  },
};
