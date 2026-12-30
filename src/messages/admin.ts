/** Text of the admin panel: [English, Marathi]. */
export type AdminLang = "en" | "mr";
type Pair = readonly [en: string, mr: string];

const errors = {
  signedOut: ["You are signed out. Please sign in again.", "आपण साइन आउट झाला आहात. कृपया पुन्हा साइन इन करा."],
  password: ["Please choose your own password first.", "कृपया आधी स्वतःचा पासवर्ड ठरवा."],
  forbidden: ["Your role does not allow this.", "आपल्या भूमिकेला याची परवानगी नाही."],
  invalid: ["Something is missing or not in the right form. Please check and try again.", "काही माहिती अपूर्ण किंवा चुकीची आहे. कृपया तपासून पुन्हा प्रयत्न करा."],
  notFound: ["This record no longer exists.", "ही नोंद आता अस्तित्वात नाही."],
  changed: ["Someone else changed this in the meantime. Reload the page and look again.", "दरम्यान दुसऱ्याने यात बदल केला आहे. पान पुन्हा उघडून पाहा."],
  exists: ["This name is already used.", "हे नाव आधीच वापरलेले आहे."],
  taken: ["This time is no longer free. Please choose another.", "ही वेळ आता उपलब्ध नाही. कृपया दुसरी निवडा."],
  adult: ["The patient is under 18. Write the name of the adult who will come along.", "रुग्ण 18 वर्षांखालील आहे. सोबत येणाऱ्या प्रौढ व्यक्तीचे नाव लिहा."],
  affected: ["These bookings are affected. They will not be cancelled. Please call the patients.", "या अपॉइंटमेंटवर परिणाम होईल. त्या रद्द होणार नाहीत. कृपया रुग्णांना कॉल करा."],
  slotDate: ["A new slot length can only start on a date without bookings. Earliest date:", "नवीन कालावधी अपॉइंटमेंट नसलेल्या तारखेपासूनच सुरू करता येतो. सर्वात आधीची तारीख:"],
  flagged: ["The claim checker found these words. Change them, or write why they are correct here.", "दावा तपासणीत हे शब्द सापडले. ते बदला किंवा ते येथे योग्य का आहेत ते लिहा."],
  flaggedDoctor: ["The claim checker found these words. Change them, or ask the doctor to save this.", "दावा तपासणीत हे शब्द सापडले. ते बदला किंवा डॉक्टरांना हे जतन करण्यास सांगा."],
  hold: ["This condition is on hold. Record the doctor's and the lawyer's written approval first.", "हा आजार रोखलेला आहे. आधी डॉक्टर व वकील यांच्या लेखी मंजुरीची नोंद करा."],
  incomplete: ["Fill in the Marathi text of these fields first:", "आधी या रकान्यांमधील मराठी मजकूर भरा:"],
  notApproved: ["The doctor has not approved this version yet.", "डॉक्टरांनी या मजकुराला अजून मंजुरी दिलेली नाही."],
  sample: ["This is marked as a sample. Remove that mark and save first.", "हे नमुना म्हणून नोंदलेले आहे. आधी ती खूण काढून जतन करा."],
  offerDates: ["The offer needs text in Marathi and a start and end date.", "ऑफरसाठी मराठी मजकूर, सुरुवातीची व शेवटची तारीख आवश्यक आहे."],
  registration: ["Enter the doctor's degree and registration number before you switch on video.", "व्हिडिओ सुरू करण्यापूर्वी डॉक्टरांची पदवी व नोंदणी क्रमांक भरा."],
  videoConsent: ["The patient has to agree to a consultation by video.", "व्हिडिओ सल्ल्यासाठी रुग्णाची संमती आवश्यक आहे."],
  lastOwner: ["At least one active owner is needed.", "किमान एक सक्रिय मालक आवश्यक आहे."],
  repeat: ["The two new passwords are not the same.", "दोन्ही नवीन पासवर्ड सारखे नाहीत."],
  wrongPassword: ["The current password is not correct.", "सध्याचा पासवर्ड बरोबर नाही."],
  samePassword: ["Choose a password that is different from the current one.", "सध्याच्या पासवर्डपेक्षा वेगळा पासवर्ड निवडा."],
  tooBig: ["The photo is larger than 4 MB.", "फोटो 4 MB पेक्षा मोठा आहे."],
  photo: ["Use a JPG, PNG or WebP photo of at least 400 by 400 pixels.", "किमान 400 x 400 पिक्सेलचा JPG, PNG किंवा WebP फोटो वापरा."],
  passed: ["This time has already passed. Reject the request and call the patient.", "ही वेळ होऊन गेली आहे. विनंती नाकारा व रुग्णाला कॉल करा."],
  notSent: ["The message could not be sent again.", "संदेश पुन्हा पाठवता आला नाही."],
  unavailable: ["This did not work. Please try again.", "हे होऊ शकले नाही. कृपया पुन्हा प्रयत्न करा."],
} satisfies Record<string, Pair>;
export type AdminErrorCode = keyof typeof errors;

const actions = {
  login: ["Signed in", "साइन इन केले"], book: ["Added a booking", "अपॉइंटमेंट जोडली"], cancel: ["Cancelled a booking", "अपॉइंटमेंट रद्द केली"], move: ["Moved a booking", "अपॉइंटमेंट बदलली"],
  approveBooking: ["Approved a booking", "अपॉइंटमेंट मंजूर केली"], rejectBooking: ["Rejected a booking", "अपॉइंटमेंट नाकारली"],
  mark: ["Marked a booking", "अपॉइंटमेंटची स्थिती नोंदवली"], resend: ["Sent a message again", "संदेश पुन्हा पाठवला"], enquiry: ["Updated an enquiry", "चौकशी अद्ययावत केली"],
  leave: ["Added leave", "सुट्टी जोडली"], removeLeave: ["Removed leave", "सुट्टी काढली"], hours: ["Changed hours or slots", "वेळा किंवा स्लॉट बदलले"],
  videoLink: ["Changed a video link", "व्हिडिओ लिंक बदलली"],
  draft: ["Saved a draft", "मसुदा जतन केला"], create: ["Created a page", "नवीन पान तयार केले"], approve: ["Approved text", "मजकुराला मंजुरी दिली"], clearHold: ["Recorded approval of a held condition", "रोखलेल्या आजाराच्या मंजुरीची नोंद केली"],
  publish: ["Published", "प्रकाशित केले"], unpublish: ["Took off the site", "साइटवरून काढले"], settings: ["Changed settings", "सेटिंग्ज बदलल्या"], reviews: ["Changed the Google link", "Google लिंक बदलली"],
  patientVideo: ["Changed a patient video's checks", "रुग्णाच्या व्हिडिओची तपासणी बदलली"],
  doctor: ["Changed the doctor's profile", "डॉक्टरांची माहिती बदलली"], photo: ["Changed the photo", "फोटो बदलला"], addUser: ["Added a user", "वापरकर्ता जोडला"], updateUser: ["Changed a user", "वापरकर्ता बदलला"],
  resetPassword: ["Reset a password", "पासवर्ड रीसेट केला"], ownPassword: ["Changed own password", "स्वतःचा पासवर्ड बदलला"],
} satisfies Record<string, Pair>;
export type AuditAction = keyof typeof actions;

const ui = {
  panel: ["Clinic admin", "क्लिनिक व्यवस्थापन"], otherLang: ["मराठी", "English"], signOut: ["Sign out", "साइन आउट"], menu: ["Menu", "मेनू"], skip: ["Skip to content", "मुख्य मजकुराकडे जा"], viewSite: ["Open the website", "वेबसाइट उघडा"],
  today: ["Today", "आज"], bookings: ["Bookings", "अपॉइंटमेंट"], leave: ["Slots and leave", "वेळा व सुट्टी"], enquiries: ["Enquiries", "चौकशी"], treatments: ["Treatments", "उपचार"], concerns: ["Concerns", "आजार व त्रास"], packages: ["Packages", "पॅकेज"], posts: ["Blog", "ब्लॉग"],
  doctor: ["Doctor", "डॉक्टर"], reviews: ["Reviews", "अभिप्राय"], settings: ["Settings", "सेटिंग्ज"], users: ["Users", "वापरकर्ते"], log: ["Log", "नोंदवही"], ownPassword: ["Change my password", "माझा पासवर्ड बदला"],
  // Signing in
  signIn: ["Sign in", "साइन इन करा"], login: ["Login name", "लॉगिन नाव"], password: ["Password", "पासवर्ड"], wrongLogin: ["The login name or password is not correct.", "लॉगिन नाव किंवा पासवर्ड बरोबर नाही."],
  tooMany: ["Too many attempts. Please wait 15 minutes.", "बरेच प्रयत्न झाले. कृपया 15 मिनिटे थांबा."], notReady: ["The admin panel needs a database. See README.md.", "व्यवस्थापनासाठी डेटाबेस आवश्यक आहे. README.md पाहा."],
  currentPassword: ["Current password", "सध्याचा पासवर्ड"], newPassword: ["New password (at least 10 characters)", "नवीन पासवर्ड (किमान 10 अक्षरे)"], repeatPassword: ["New password again", "नवीन पासवर्ड पुन्हा"],
  firstPassword: ["Choose your own password before you continue. You will then sign in again.", "पुढे जाण्यापूर्वी स्वतःचा पासवर्ड ठरवा. त्यानंतर पुन्हा साइन इन करावे लागेल."],
  // Common
  save: ["Save", "जतन करा"], saved: ["Saved.", "जतन झाले."], saveAnyway: ["Save anyway", "तरीही जतन करा"], reason: ["Reason (it is recorded)", "कारण (त्याची नोंद ठेवली जाते)"], working: ["Please wait…", "कृपया थांबा…"], yes: ["Yes", "हो"], no: ["No", "नाही"], sure: ["Are you sure?", "नक्की?"],
  none: ["Nothing here.", "येथे काही नाही."], back: ["Back", "मागे"], open: ["Open", "उघडा"], call: ["Call", "कॉल करा"], whatsapp: ["WhatsApp", "व्हॉट्सॲप"], optional: ["optional", "ऐच्छिक"], marathi: ["Marathi", "मराठी"], hindi: ["Hindi", "हिंदी"], english: ["English", "इंग्रजी"],
  // Today
  todayBookings: ["Appointments today", "आजच्या अपॉइंटमेंट"], failed: ["Messages that were not sent", "न पाठवले गेलेले संदेश"], sendAgain: ["Send again", "पुन्हा पाठवा"], handled: ["Done, I told the patient", "झाले, रुग्णाला सांगितले"], newEnquiries: ["New enquiries", "नवीन चौकशी"],
  toApprove: ["Waiting for the doctor's approval", "डॉक्टरांच्या मंजुरीच्या प्रतीक्षेत"], toPublish: ["Approved, ready to publish", "मंजूर, प्रकाशित करण्यास तयार"], videoLinks: ["Video appointments without a link", "लिंक नसलेल्या व्हिडिओ अपॉइंटमेंट"],
  mocked: ["Test mode: WhatsApp messages and OTPs are not really sent.", "चाचणी सुरू आहे: व्हॉट्सॲप संदेश व OTP खरोखर पाठवले जात नाहीत."], bookingOff: ["Online booking is closed because no message service is connected. Patients see the phone number.", "संदेश सेवा जोडलेली नसल्याने ऑनलाइन अपॉइंटमेंट बंद आहे. रुग्णांना फोन क्रमांक दिसतो."],
  noRegistration: ["The doctor's degree or registration number is missing. Those rows are hidden on the website.", "डॉक्टरांची पदवी किंवा नोंदणी क्रमांक भरलेला नाही. वेबसाइटवर त्या ओळी दिसत नाहीत."],
  requests: ["Bookings waiting for your approval", "मंजुरीच्या प्रतीक्षेतील अपॉइंटमेंट"], approveRequest: ["Approve", "मंजूर करा"], rejectRequest: ["Reject", "नाकारा"],
  rejectNote: ["The patient gets a message that the clinic cannot accept this appointment, and the time becomes free again.", "क्लिनिकला ही अपॉइंटमेंट देता येत नाही असा संदेश रुग्णाला जातो व ती वेळ पुन्हा मोकळी होते."],
  toSend: ["WhatsApp messages to send", "पाठवायचे व्हॉट्सॲप संदेश"], toSendHelp: ["Open WhatsApp, press send there, and then press Sent here.", "व्हॉट्सॲप उघडा, तिथे पाठवा (send) दाबा आणि मग येथे पाठवला दाबा."], openWhatsapp: ["Open WhatsApp", "व्हॉट्सॲप उघडा"], sentIt: ["Sent", "पाठवला"],
  notChecked: ["These numbers are not checked with an OTP. Approve after the patient's WhatsApp message has come from the same number, or call first.", "हे क्रमांक OTP ने तपासलेले नाहीत. त्याच क्रमांकावरून रुग्णाचा व्हॉट्सॲप संदेश आल्यावर मंजूर करा किंवा आधी कॉल करा."],
  rejectNoteManual: ["The time becomes free again. WhatsApp opens with a message for the patient that the doctor is not available at that time.", "ती वेळ पुन्हा मोकळी होते. त्या वेळी डॉक्टर उपलब्ध नाहीत असा रुग्णासाठीचा संदेश व्हॉट्सॲपवर उघडतो."], cancelNoteManual: ["WhatsApp opens with a message for the patient.", "रुग्णासाठीचा संदेश व्हॉट्सॲपवर उघडतो."],
  // Bookings
  day: ["Day", "दिवस"], week: ["Week", "आठवडा"], earlier: ["Earlier", "आधीचे"], later: ["Later", "नंतरचे"], goTo: ["Go to date", "तारखेला जा"], show: ["Show", "दाखवा"], addBooking: ["Add a booking", "अपॉइंटमेंट जोडा"], how: ["How did they book?", "कशी घेतली?"],
  website: ["Website", "वेबसाइट"], phone: ["Phone", "फोन"], walk_in: ["Walk-in", "प्रत्यक्ष"], pending: ["Waiting for approval", "मंजुरी बाकी"], rejected: ["Rejected", "नाकारली"], confirmed: ["Booked", "निश्चित"], completed: ["Completed", "पूर्ण"], cancelled: ["Cancelled", "रद्द"], no_show: ["Did not come", "आले नाहीत"],
  patient: ["Patient's name", "रुग्णाचे नाव"], age: ["Age", "वय"], mobile: ["Mobile number", "मोबाईल क्रमांक"], adult: ["Adult coming along (if under 18)", "सोबतची प्रौढ व्यक्ती (18 खालील असल्यास)"], bookedBy: ["Booked by", "कोणी घेतली"], concern: ["Concern", "त्रास"], other: ["Something else", "दुसरा काही त्रास"],
  allPages: ["All pages of the panel", "पॅनेलची सर्व पाने"],
  mode: ["Kind of visit", "भेटीचा प्रकार"], modeClinic: ["At the clinic", "क्लिनिकमध्ये"], modeVideo: ["Video consultation", "व्हिडिओ सल्ला"], videoAgreed: ["The patient agrees to a consultation by video. A patient under 18 will have an adult present.", "व्हिडिओ सल्ल्यासाठी रुग्णाची संमती आहे. 18 वर्षांखालील रुग्णासोबत प्रौढ व्यक्ती असेल."],
  meetingLink: ["Meeting link, starting with https://", "मीटिंगची लिंक, https:// ने सुरू होणारी"], meetingHelp: ["The patient gets the link in a message and sees it on the appointment page. Use a new meeting for each patient.", "रुग्णाला ही लिंक संदेशातून मिळते व अपॉइंटमेंटच्या पानावर दिसते. प्रत्येक रुग्णासाठी नवीन मीटिंग वापरा."], saveLink: ["Save and send the link", "लिंक जतन करून पाठवा"],
  messageLang: ["Language of messages", "संदेशाची भाषा"], agreed: ["The patient agrees that the clinic keeps these details and sends messages about the appointment.", "ही माहिती ठेवण्यास व अपॉइंटमेंटचे संदेश पाठवण्यास रुग्णाची संमती आहे."], pickTime: ["Date and time", "तारीख व वेळ"], chosen: ["Chosen", "निवडलेली वेळ"], reference: ["Reference", "संदर्भ क्रमांक"],
  move: ["Change the time", "वेळ बदला"], moveTo: ["Move to this time", "या वेळेला बदला"], cancelBooking: ["Cancel the booking", "अपॉइंटमेंट रद्द करा"], cancelNote: ["The patient gets a cancellation message.", "रुग्णाला रद्द झाल्याचा संदेश जातो."], markCompleted: ["Completed", "पूर्ण झाली"], markNoShow: ["Did not come", "आले नाहीत"], undo: ["Undo", "पूर्ववत करा"],
  // Leave and hours
  addLeave: ["Add leave or a holiday", "सुट्टी जोडा"], from: ["From", "पासून"], to: ["Until (optional)", "पर्यंत (ऐच्छिक)"], startTime: ["From this time (only for part of a day)", "या वेळेपासून (दिवसाचा काही भाग असल्यास)"], endTime: ["Until this time", "या वेळेपर्यंत"], leaveReason: ["Reason, for staff only", "कारण, फक्त कर्मचाऱ्यांसाठी"], upcoming: ["Upcoming leave", "येणाऱ्या सुट्ट्या"], remove: ["Remove", "काढा"],
  hours: ["Weekly hours", "आठवड्याच्या वेळा"], hoursHelp: ["Leave both boxes empty on a day that the clinic is closed.", "क्लिनिक बंद असलेल्या दिवशी दोन्ही चौकटी रिकाम्या ठेवा."], opens: ["Opens", "सुरू"], closes: ["Closes", "बंद"], breakStart: ["Break from", "विश्रांती पासून"], breakEnd: ["Break until", "विश्रांती पर्यंत"],
  rules: ["Booking rules", "अपॉइंटमेंटचे नियम"], slotMinutes: ["Minutes for each appointment", "प्रत्येक अपॉइंटमेंटसाठी मिनिटे"], slotFrom: ["If you change the minutes: from which date?", "मिनिटे बदलल्यास: कोणत्या तारखेपासून?"], pendingSlot: ["Already planned:", "आधीच ठरलेले:"], notice: ["Hours of notice before a booking", "अपॉइंटमेंटपूर्वी किमान किती तास"], daysAhead: ["Days shown to patients", "रुग्णांना दिसणारे दिवस"], cutoff: ["Online changes stop this many hours before", "किती तास आधी ऑनलाइन बदल थांबतात"], ownerOnly: ["Only the owner can change these.", "हे फक्त मालक बदलू शकतात."],
  // Enquiries
  new: ["New", "नवीन"], contacted: ["Contacted", "संपर्क केला"], closed: ["Closed", "बंद"], notes: ["Notes. Do not write medical details here.", "टीप. येथे आजाराची माहिती लिहू नये."], status: ["Status", "स्थिती"], startDate: ["Wants to start", "सुरू करायचे आहे"],
  // Content
  live: ["On the site", "साइटवर आहे"], notLive: ["Not on the site", "साइटवर नाही"], onHold: ["On hold", "रोखलेले"], hasDraft: ["Unpublished changes", "अप्रकाशित बदल"], approved: ["Approved", "मंजूर"], sampleTag: ["Sample", "नमुना"], addPage: ["Add a new one", "नवीन जोडा"], nameMr: ["Name in Marathi", "मराठी नाव"], nameEn: ["Name in English (also used in the address)", "इंग्रजी नाव (पत्त्यातही वापरले जाते)"], add: ["Add", "जोडा"],
  steps: ["Steps to publish", "प्रकाशित करण्याच्या पायऱ्या"], step1: ["1. Save the text as a draft. The website does not change yet.", "1. मजकूर मसुदा म्हणून जतन करा. वेबसाइट अजून बदलत नाही."], step2: ["2. The doctor reads the preview and approves.", "2. डॉक्टर पूर्वावलोकन वाचून मंजुरी देतात."], step3: ["3. The owner or the doctor publishes.", "3. मालक किंवा डॉक्टर प्रकाशित करतात."],
  saveDraft: ["Save draft", "मसुदा जतन करा"], preview: ["Preview", "पूर्वावलोकन"], approve: ["Approve this text", "या मजकुराला मंजुरी द्या"], publish: ["Publish", "प्रकाशित करा"], unpublish: ["Take off the site", "साइटवरून काढा"], claims: ["The claim checker found these words in the saved text:", "जतन केलेल्या मजकुरात दावा तपासणीला हे शब्द सापडले:"], noClaims: ["The claim checker found nothing. Please still read the text carefully.", "दावा तपासणीला काही सापडले नाही. तरीही मजकूर काळजीपूर्वक वाचा."],
  savedBy: ["Draft saved by", "मसुदा जतन करणारे"], approvedBy: ["Approved by", "मंजुरी देणारे"], reviewedBy: ["Live text approved by", "साइटवरील मजकुराला मंजुरी देणारे"], untranslated: ["Without a translation, the page shows the Marathi text with a small notice.", "भाषांतर नसल्यास पानावर छोट्या सूचनेसह मराठी मजकूर दिसतो."],
  holdText: ["The law may restrict advertising for this condition. It cannot go on the site without written approval from the doctor and a lawyer.", "या आजाराच्या जाहिरातीवर कायद्याने बंधन असू शकते. डॉक्टर व वकील यांच्या लेखी मंजुरीशिवाय हे साइटवर येऊ शकत नाही."], lawyer: ["Lawyer's name", "वकिलांचे नाव"], approvalDate: ["Date of the lawyer's written approval", "वकिलांच्या लेखी मंजुरीची तारीख"], holdConfirm: ["I am the doctor, I approve this, and the clinic has the lawyer's approval in writing.", "मी डॉक्टर असून याला मंजुरी देतो/देते, आणि वकिलांची लेखी मंजुरी क्लिनिककडे आहे."], clearHold: ["Record the approval", "मंजुरीची नोंद करा"],
  order: ["Position in the list", "यादीतील क्रमांक"], days: ["Number of days", "दिवस"], sample: ["This is only a sample", "हा फक्त नमुना आहे"],
  listHelp: ["one on each line", "प्रत्येक ओळीत एक"], faqHelp: ["question, answer on the next line, then an empty line", "प्रश्न, पुढील ओळीत उत्तर, मग एक रिकामी ओळ"],
  // Doctor, reviews, settings
  profileName: ["Name", "नाव"], title: ["Title under the name", "नावाखालील पद"], qualifications: ["Degree, exactly as registered", "पदवी, नोंदणीप्रमाणे"], council: ["Council", "परिषद"], registrationNo: ["Registration number", "नोंदणी क्रमांक"], experience: ["Experience", "अनुभव"], languages: ["Languages, with commas between", "भाषा, स्वल्पविरामाने वेगळ्या"], fee: ["Consultation fee in rupees", "तपासणी शुल्क, रुपये"],
  videoDays: ["Days for video consultation", "व्हिडिओ सल्ल्याचे दिवस"], photo: ["Photo", "फोटो"], photoHelp: ["JPG, PNG or WebP, up to 4 MB. Use a real photo of the doctor.", "JPG, PNG किंवा WebP, 4 MB पर्यंत. डॉक्टरांचा खरा फोटो वापरा."], upload: ["Upload", "अपलोड करा"], unconfirmed: ["Leave a box empty until the fact is confirmed. Empty rows are hidden on the site.", "माहिती निश्चित होईपर्यंत चौकट रिकामी ठेवा. रिकाम्या ओळी साइटवर दिसत नाहीत."],
  patientVideos: ["Patient videos", "रुग्णांचे व्हिडिओ"], patientVideosHelp: ["A video appears on the home page only when both boxes are ticked. Untick one to take it off.", "दोन्ही चौकोनांत खूण असेल तरच व्हिडिओ मुख्यपृष्ठावर दिसतो. काढून टाकण्यासाठी एक खूण काढा."],
  videoAsk1: ["The clinic has written consent from every person in this video to show it on the website.", "हा व्हिडिओ संकेतस्थळावर दाखवण्यासाठी त्यातील प्रत्येक व्यक्तीची लेखी संमती क्लिनिककडे आहे."],
  videoAsk2: ["I listened to the whole video. Nobody promises a cure or talks about a condition on hold.", "मी पूर्ण व्हिडिओ ऐकला आहे. त्यात कोणीही बरे होण्याचे आश्वासन देत नाही किंवा रोखलेल्या आजाराबद्दल बोलत नाही."],
  videoMissing: ["The file is not on the server yet. See docs/DEPLOYMENT.md.", "फाइल अजून सर्व्हरवर नाही. docs/DEPLOYMENT.md पाहा."],
  googleLink: ["Link to the clinic's Google reviews", "क्लिनिकच्या Google अभिप्रायांची लिंक"], reviewsHelp: ["Reviews are never typed in here. More than one listing may exist, so confirm the right one with the owner. The home page shows the link. Empty means no reviews section.", "येथे अभिप्राय कधीही स्वतः लिहू नयेत. एकापेक्षा जास्त नोंदी असू शकतात, म्हणून योग्य नोंद मालकांकडून निश्चित करा. ही लिंक मुख्यपृष्ठावर दिसते. रिकामी ठेवल्यास अभिप्रायांचा भाग दिसत नाही."], placeId: ["Google Place ID (optional)", "Google Place ID (ऐच्छिक)"], placeIdHelp: ["With the Place ID and a Google key, visitors can also read the reviews on the site. Google does not allow choosing or storing them. Reviews that the claim checker flags are left out.", "Place ID व Google key असल्यास अभिप्राय साइटवरही वाचता येतात. ते निवडून किंवा साठवून ठेवण्यास Google परवानगी देत नाही. दावा तपासणीत अडकणारे अभिप्राय दाखवले जात नाहीत."],
  contact: ["Contact details", "संपर्क"], whatsappLink: ["WhatsApp link", "व्हॉट्सॲप लिंक"], email: ["Email", "ईमेल"], instagramClinic: ["Clinic's Instagram name", "क्लिनिकचे Instagram नाव"], instagramDoctor: ["Doctor's Instagram name", "डॉक्टरांचे Instagram नाव"], address: ["Address", "पत्ता"], mapQuery: ["Search text for the map", "नकाशासाठी शोध मजकूर"],
  holidayNotice: ["Holiday notice on the home page", "मुख्यपृष्ठावरील सुट्टीची सूचना"], holidayHelp: ["Empty means no notice. To close booking, also add leave.", "रिकामे ठेवल्यास सूचना दिसत नाही. अपॉइंटमेंट बंद करण्यासाठी सुट्टीही जोडा."], offer: ["Opening offer", "शुभारंभाची ऑफर"], offerOn: ["Show the offer between these dates", "या तारखांदरम्यान ऑफर दाखवा"], lastDay: ["Last day", "शेवटचा दिवस"], firstDay: ["First day", "पहिला दिवस"],
  switches: ["Features", "सुविधा"], videoSwitch: ["Video consultation. Also choose its days on the Doctor page.", "व्हिडिओ सल्ला. त्याचे दिवस डॉक्टर पानावर निवडा."],
  // Users and log
  addUser: ["Add a user", "वापरकर्ता जोडा"], fullName: ["Name", "नाव"], role: ["Role", "भूमिका"], owner: ["Owner", "मालक"], reception: ["Reception", "रिसेप्शन"], isDoctor: ["This owner is also a doctor and may approve medical text", "हे मालक डॉक्टरही आहेत व वैद्यकीय मजकुराला मंजुरी देऊ शकतात"], active: ["May sign in", "साइन इन करू शकतात"], off: ["Switched off", "बंद केलेले"],
  tempPassword: ["First password (at least 10 characters). They must change it when they sign in.", "पहिला पासवर्ड (किमान 10 अक्षरे). साइन इन करताना तो बदलावा लागेल."], resetPassword: ["Set a new first password", "नवीन पहिला पासवर्ड द्या"], reset: ["Reset and sign out", "रीसेट करून साइन आउट करा"], when: ["When", "केव्हा"], who: ["Who", "कोणी"], what: ["What", "काय"], older: ["Older", "जुने"], newer: ["Newer", "नवीन"],
} satisfies Record<string, Pair>;

/** Labels of the content fields. */
const fields = {
  name: ["Name or title", "नाव किंवा शीर्षक"], about: ["Short description", "थोडक्यात माहिती"], whoShouldAvoid: ["Who should avoid it or ask first", "कोणी टाळावे किंवा आधी विचारावे"], suits: ["Who it may suit", "कोणासाठी योग्य असू शकते"], duration: ["Session length", "एका सत्राचा कालावधी"], steps: ["What happens", "काय केले जाते"], afterwards: ["Afterwards", "नंतर"], price: ["Price", "शुल्क"],
  covers: ["Everyday complaints that it covers", "यात येणारे त्रास"], intro: ["About this problem", "या त्रासाविषयी"], signs: ["Common signs", "सामान्य लक्षणे"], urgent: ["When to seek urgent care", "तातडीने मदत कधी घ्यावी"], options: ["Treatments that may be considered", "विचारात घेतले जाणारे उपचार"], routine: ["Diet and routine", "आहार व दिनचर्या"], faqs: ["Questions and answers", "प्रश्न व उत्तरे"],
  schedule: ["Daily schedule", "रोजचे वेळापत्रक"], included: ["What is included", "काय समाविष्ट आहे"], preparation: ["Preparation", "पूर्वतयारी"], aftercare: ["Aftercare", "नंतरची काळजी"], summary: ["Summary", "सारांश"], body: ["Text", "मजकूर"],
} satisfies Record<string, Pair>;

const messageKinds = { request: ["Request received", "विनंती मिळाली"], rejection: ["Not accepted", "नाकारली"], confirmation: ["Confirmation", "निश्चिती"], reschedule: ["New time", "नवीन वेळ"], cancellation: ["Cancellation", "रद्द"], reminder: ["Reminder", "आठवण"], videoLink: ["Video link", "व्हिडिओ लिंक"] } satisfies Record<string, Pair>;

const weekdays = [["Sunday", "रविवार"], ["Monday", "सोमवार"], ["Tuesday", "मंगळवार"], ["Wednesday", "बुधवार"], ["Thursday", "गुरुवार"], ["Friday", "शुक्रवार"], ["Saturday", "शनिवार"]] satisfies Pair[];

export const adminDictionary = { ui, errors, actions, fields, messageKinds };

const pick = <T extends Record<string, Pair>>(group: T, i: 0 | 1) => Object.fromEntries(Object.entries(group).map(([key, pair]) => [key, pair[i]])) as Record<keyof T, string>;

export function adminText(lang: AdminLang) {
  const i = lang === "en" ? 0 : 1;
  return { ...pick(ui, i), errors: pick(errors, i), actions: pick(actions, i), fields: pick(fields, i) as Record<string, string>, messageKinds: pick(messageKinds, i), weekdays: weekdays.map((pair) => pair[i]) };
}
export type AdminText = ReturnType<typeof adminText>;
