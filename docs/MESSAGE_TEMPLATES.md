# Message templates

OTPs and messages are sent on **WhatsApp only**. The command `npm run whatsapp -- templates` sends these texts to Meta for approval, once per language, and shows their status. You do not have to type them in. See [WHATSAPP_SETUP.md](WHATSAPP_SETUP.md).

A test checks that this page matches `src/lib/booking/templates.ts`, so change both together. After changing a text that Meta already has, edit it in WhatsApp Manager too.

- **OTP:** Meta supplies its own fixed wording ("482913 is your verification code") with a copy button. The OTP text below is used only while testing without approved templates.
- No health concern, no offers and no promises. Ask fluent Marathi and Hindi readers to check the text before submitting.

## Values

| Value | Example |
| --- | --- |
| `{{code}}` | 482913 |
| `{{name}}` | the patient's name |
| `{{date}}` | Friday, 15 January 2027 |
| `{{time}}` | 11:30 am |
| `{{reference}}` | SV-7KQ2MP |
| `{{link}}` | the private page where the patient can change or cancel |
| `{{meeting}}` | the meeting link for a video consultation, or the private page while staff have not added one |

## Otp

Name: `clinic_booking_otp`. Category: Authentication. Sent: When a patient asks for a code.

**Marathi**

> {{code}} हा श्री विश्वमित्र क्लिनिकमधील अपॉइंटमेंटसाठी आपला OTP आहे. तो 5 मिनिटांपर्यंत चालेल. हा कोणालाही सांगू नका.

**Hindi**

> {{code}} श्री विश्वमित्र क्लिनिक में अपॉइंटमेंट के लिए आपका OTP है। यह 5 मिनट तक मान्य है। इसे किसी को न बताएँ।

**English**

> {{code}} is your OTP for an appointment at Shri Vishwamitra Clinic. It is valid for 5 minutes. Do not share it with anyone.

## Request

Name: `clinic_booking_request`. Category: Utility. Sent: When the OTP is correct, and when the patient asks for a new time.

**Marathi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकला आपली अपॉइंटमेंटची विनंती मिळाली आहे. दिनांक: {{date}}, वेळ: {{time}}. संदर्भ क्रमांक: {{reference}}. अपॉइंटमेंट अजून निश्चित झालेली नाही. क्लिनिकचे उत्तर व्हॉट्सॲपवर मिळेल. विनंती पाहण्यासाठी किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.

**Hindi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक को आपके अपॉइंटमेंट का अनुरोध मिल गया है। दिनांक: {{date}}, समय: {{time}}. संदर्भ संख्या: {{reference}}. अपॉइंटमेंट अभी तय नहीं हुआ है। क्लिनिक का जवाब व्हाट्सऐप पर मिलेगा। अनुरोध देखने या रद्द करने के लिए: {{link}} धन्यवाद।

**English**

> Namaskar {{name}}, Shri Vishwamitra Clinic has received your appointment request. Date: {{date}}, time: {{time}}. Reference: {{reference}}. The appointment is not booked yet. The clinic will reply on WhatsApp. To see or cancel the request: {{link}} Thank you.

## Rejection

Name: `clinic_booking_declined`. Category: Utility. Sent: When staff reject the request.

**Marathi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकला {{date}} रोजी {{time}} ची अपॉइंटमेंट देता आली नाही. संदर्भ क्रमांक: {{reference}}. कृपया दुसऱ्या वेळेसाठी संकेतस्थळावर विनंती करा किंवा क्लिनिकला कॉल करा.

**Hindi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक {{date}} को {{time}} का अपॉइंटमेंट नहीं दे सका। संदर्भ संख्या: {{reference}}. कृपया दूसरे समय के लिए वेबसाइट पर अनुरोध करें या क्लिनिक को कॉल करें।

**English**

> Namaskar {{name}}, Shri Vishwamitra Clinic could not accept your appointment request for {{date}} at {{time}}. Reference: {{reference}}. Please ask for another time on the website, or call the clinic.

## Confirmation

Name: `clinic_booking_confirmed`. Category: Utility. Sent: When staff approve the request, or add a booking themselves.

**Marathi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकमधील आपली अपॉइंटमेंट निश्चित झाली आहे. दिनांक: {{date}}, वेळ: {{time}}. संदर्भ क्रमांक: {{reference}}. कृपया जुने रिपोर्ट सोबत आणावेत. बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.

**Hindi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक में आपका अपॉइंटमेंट तय हो गया है। दिनांक: {{date}}, समय: {{time}}. संदर्भ संख्या: {{reference}}. कृपया पुरानी रिपोर्ट साथ लाएँ। बदलने या रद्द करने के लिए: {{link}} धन्यवाद।

**English**

> Namaskar {{name}}, your appointment at Shri Vishwamitra Clinic is booked. Date: {{date}}, time: {{time}}. Reference: {{reference}}. Please bring your old reports. To change or cancel: {{link}} Thank you.

## Reschedule

Name: `clinic_booking_moved`. Category: Utility. Sent: When staff move the appointment.

**Marathi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकमधील आपली अपॉइंटमेंट बदलली आहे. नवीन दिनांक: {{date}}, वेळ: {{time}}. संदर्भ क्रमांक: {{reference}}. बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.

**Hindi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक में आपका अपॉइंटमेंट बदल गया है। नया दिनांक: {{date}}, समय: {{time}}. संदर्भ संख्या: {{reference}}. बदलने या रद्द करने के लिए: {{link}} धन्यवाद।

**English**

> Namaskar {{name}}, your appointment at Shri Vishwamitra Clinic has been moved. New date: {{date}}, time: {{time}}. Reference: {{reference}}. To change or cancel: {{link}} Thank you.

## Cancellation

Name: `clinic_booking_cancelled`. Category: Utility. Sent: When the patient or staff cancel.

**Marathi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकमधील {{date}} रोजी {{time}} ची आपली अपॉइंटमेंट रद्द झाली आहे. संदर्भ क्रमांक: {{reference}}. नवीन अपॉइंटमेंटसाठी कृपया क्लिनिकशी संपर्क करा.

**Hindi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक में {{date}} को {{time}} का आपका अपॉइंटमेंट रद्द हो गया है। संदर्भ संख्या: {{reference}}. नए अपॉइंटमेंट के लिए कृपया क्लिनिक से संपर्क करें।

**English**

> Namaskar {{name}}, your appointment at Shri Vishwamitra Clinic on {{date}} at {{time}} has been cancelled. Reference: {{reference}}. Please contact the clinic for a new appointment.

## Reminder

Name: `clinic_booking_reminder`. Category: Utility. Sent: 10:00 am on the day before.

**Marathi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकमधील आपली अपॉइंटमेंट {{date}} रोजी {{time}} वाजता आहे. कृपया जुने रिपोर्ट सोबत आणावेत. बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.

**Hindi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक में आपका अपॉइंटमेंट {{date}} को {{time}} बजे है। कृपया पुरानी रिपोर्ट साथ लाएँ। बदलने या रद्द करने के लिए: {{link}} धन्यवाद।

**English**

> Namaskar {{name}}, your appointment at Shri Vishwamitra Clinic is on {{date}} at {{time}}. Please bring your old reports. To change or cancel: {{link}} Thank you.

## Video confirmation

Name: `clinic_video_confirmed`. Category: Utility. Sent: When staff approve a video consultation, or add one themselves. Replaces "Confirmation".

**Marathi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकसोबतचा आपला व्हिडिओ सल्ला निश्चित झाला आहे. दिनांक: {{date}}, वेळ: {{time}}. संदर्भ क्रमांक: {{reference}}. त्या वेळी या लिंकवरून जोडा: {{meeting}} बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.

**Hindi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक के साथ आपका वीडियो परामर्श तय हो गया है। दिनांक: {{date}}, समय: {{time}}. संदर्भ संख्या: {{reference}}. उस समय इस लिंक से जुड़ें: {{meeting}} बदलने या रद्द करने के लिए: {{link}} धन्यवाद।

**English**

> Namaskar {{name}}, your video consultation with Shri Vishwamitra Clinic is booked. Date: {{date}}, time: {{time}}. Reference: {{reference}}. Join at that time with this link: {{meeting}} To change or cancel: {{link}} Thank you.

## Video link

Name: `clinic_video_link`. Category: Utility. Sent: When staff add or change the meeting link.

**Marathi**

> नमस्कार {{name}}, {{date}} रोजी {{time}} वाजता श्री विश्वमित्र क्लिनिकसोबतच्या आपल्या व्हिडिओ सल्ल्याची लिंक: {{meeting}} बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.

**Hindi**

> नमस्कार {{name}}, {{date}} को {{time}} बजे श्री विश्वमित्र क्लिनिक के साथ आपके वीडियो परामर्श का लिंक: {{meeting}} बदलने या रद्द करने के लिए: {{link}} धन्यवाद।

**English**

> Namaskar {{name}}, here is the link for your video consultation with Shri Vishwamitra Clinic on {{date}} at {{time}}: {{meeting}} To change or cancel: {{link}} Thank you.

## Video reminder

Name: `clinic_video_reminder`. Category: Utility. Sent: 10:00 am on the day before. Replaces "Reminder".

**Marathi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिकसोबतचा आपला व्हिडिओ सल्ला {{date}} रोजी {{time}} वाजता आहे. त्या वेळी या लिंकवरून जोडा: {{meeting}} बदल किंवा रद्द करण्यासाठी: {{link}} धन्यवाद.

**Hindi**

> नमस्कार {{name}}, श्री विश्वमित्र क्लिनिक के साथ आपका वीडियो परामर्श {{date}} को {{time}} बजे है। उस समय इस लिंक से जुड़ें: {{meeting}} बदलने या रद्द करने के लिए: {{link}} धन्यवाद।

**English**

> Namaskar {{name}}, your video consultation with Shri Vishwamitra Clinic is on {{date}} at {{time}}. Join at that time with this link: {{meeting}} To change or cancel: {{link}} Thank you.
