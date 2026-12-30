# Connecting WhatsApp

**You do not need this page for the ordinary mode**, in which patients and staff press send in their own WhatsApp app. It is only for `BOOKING_MODE=otp`, where the site sends an OTP and all messages by itself. Add that line to `.env.local` (or Vercel) together with the values below.

The site sends every OTP and message on WhatsApp, and nothing by SMS. It uses Meta's official **WhatsApp Cloud API**.
Meta's screens change now and then, so a button may have a slightly different name.

## Read this first

- **Do not connect your own WhatsApp number.** Meta accepts only a number that is not in use on WhatsApp. You would have to delete your WhatsApp account, chats included.
- For testing, Meta gives you a **free test number**. It sends the messages, and your own WhatsApp **receives** them, like a patient. Nothing on your phone changes.
- The same applies to the doctor's number. See part 2 before you touch it.

## Part 1: test with your own phone

### Create the app

1. Open <https://developers.facebook.com/apps>, sign in with Facebook and register as a developer if it asks.
2. Press **Create App**, give it a name and your email, and choose **Connect with customers through WhatsApp**.
3. Choose or create a business portfolio, then finish.
4. Press **Start using the API**. This opens **API Setup**, where a test number is waiting under **From**.
5. Under **To**, add your own WhatsApp number and confirm it with the code. A test number can write to five numbers at most.
6. Press **Generate access token**, then **Send message**. You should get a "Hello World" message on WhatsApp.
7. **Reply "Hi" to that message.** Until the test is over, do this again every 24 hours. Without it, WhatsApp does not deliver the site's test messages.

### Connect the site

1. In the project folder, make a file called `.env.local` with these lines. Copy the values from **API Setup**:

   ```
   WHATSAPP_ACCESS_TOKEN=the access token
   WHATSAPP_PHONE_NUMBER_ID=the Phone number ID (not the phone number itself)
   WHATSAPP_BUSINESS_ACCOUNT_ID=the WhatsApp Business (Messaging) account ID
   WHATSAPP_TEST_TEXT=true
   ```

   **Never share the token, and never put it in GitHub or a chat.** Git ignores this file.
2. Check the connection: `npm run whatsapp -- check`
3. Start the site: `npm run demo`
4. Open <http://localhost:3000/en/book> and book with your own number. The OTP is no longer on the screen. It arrives on WhatsApp.
5. Also try moving and cancelling. Each one sends a message.

The links in these messages open only on this computer, because the site is not online yet.
The token from **API Setup** stops working soon. When messages stop, generate a new one, replace it in `.env.local` and start the site again.

## Part 2: the clinic's number

### Choose the number

| Choice | What happens |
| --- | --- |
| **A new SIM for the site (best)** | The doctor's WhatsApp stays as it is. Patients get messages from the new number |
| Doctor's number, moved to the API | The doctor must delete WhatsApp on it first. **Chats are lost, and the app no longer works with that number** |
| Doctor's number, in both places | Possible only through a Meta partner company, and only if it is in the WhatsApp **Business** app. It costs extra |

The clinic's website and flyer use the doctor's number for chats, so a new SIM is the safe choice.

### Set it up

Use a business portfolio that belongs to the clinic, not to you.

1. In <https://business.facebook.com/latest/settings>, open the **Security Centre** and start **business verification** with the clinic's papers. Partner companies report that Meta allows OTP templates only after this, so start early.
2. In **API Setup**, add the new number with the clinic's name, and confirm it with the code sent to that SIM.
3. Add a payment method in WhatsApp Manager. Meta charges a small amount for each delivered OTP and message.
4. Make a lasting token: in Business Settings, open **System users**, add one, and give it the app and the WhatsApp account with full control. Press **Generate token** with the permissions `whatsapp_business_messaging` and `whatsapp_business_management`. If you choose 60 days, note the date: **booking stops when the token ends**.
5. Put the new token, Phone number ID and account ID in `.env.launch` (see [DEPLOYMENT.md](DEPLOYMENT.md)). Leave out `WHATSAPP_TEST_TEXT`.
6. Run these one after another:

   ```
   npm run whatsapp -- register .env.launch
   npm run whatsapp -- templates .env.launch
   ```

   The first asks you to choose a PIN for the number. The second sends all 30 texts (10 messages in 3 languages) to Meta.
7. Approval can take up to 24 hours. Run the second command again to see the status. Every line should say `APPROVED`.
8. Set the token and Phone number ID in Vercel and redeploy. Booking opens by itself. Test it with your own number.

### Remove your test connection

Delete the `WHATSAPP_` lines from `.env.local`. In Meta's dashboard, delete the test app. Your own WhatsApp needs no change, because it was never connected.

## If something goes wrong

The terminal, or the log in Vercel, shows a number after `WhatsAppError`:

| Number | Meaning |
| --- | --- |
| 190 | The token has ended or is wrong. Make a new one |
| 131030 | The test number may not write to this number. Add it under **To** in API Setup |
| 132001 | The template is not approved yet, or is missing in that language |
| 131026 | The message cannot be delivered. The number may not be on WhatsApp |
| 131047 | More than 24 hours since the person wrote. In a test, send "Hi" to the test number again |

Meta can accept a message and still fail to deliver it. The site does not hear about that, so a patient without a message should call the clinic. Messages that Meta refuses at once are listed in the admin panel under **Today**.
