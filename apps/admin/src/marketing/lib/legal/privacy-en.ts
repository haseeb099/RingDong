import type { LegalDocument } from "./types"

export const privacyEn: LegalDocument = {
  updated: "Last updated: 16 December 2026",
  h1: "Privacy Policy",
  intro: `This Privacy Policy describes how [COMPANY LEGAL NAME] ("RINGTOZ", "we", "us") handles personal data when you use the RINGTOZ website, the hosted service, or support. A lawyer must review it before launch.`,
  notice: "Draft for review by a solicitor qualified in England and Wales before launch. Square brackets are placeholders, including the ICO registration number. Do not publish this policy until that review is done and the placeholders are filled in.",
  sections: [
    {
      id: "who",
      nav: "Who we are",
      title: "1. Who we are",
      blocks: [
        `1.1 The controller for personal data about our customers, their users, website visitors, and people who contact us is [COMPANY LEGAL NAME], [REGISTERED ADDRESS]. Our ICO registration number is [ICO REGISTRATION NUMBER]. Contact: hello@ringtoz.com.`,
        `1.2 When a business uses RINGTOZ to speak with its callers, website visitors, or customers, that business decides why that personal data is used. We process it as that business's processor. The business's own privacy notice applies to those people. This policy covers our role as controller for account, billing, and website data, and it summarises our role as processor.`,
      ],
    },
    {
      id: "data",
      nav: "Data we use",
      title: "2. Personal data we use",
      blocks: [
        { h3: "2.1 Account" },
        `Name, email address, phone number, business name, role, password hash, passkeys, login records, and the settings you save. You can download this from the account page.`,
        { h3: "2.2 Calls and chats, as processor" },
        `Caller numbers, call audio, recordings, transcripts, chat messages, contact details, and appointment records that a business's receptionist handles. Recording is on by default. Callers hear a spoken disclosure at the start of the call unless the business turns that wording off.`,
        { h3: "2.3 Billing and site" },
        `Plan, invoices, and payment status from our payment provider. We do not store full card numbers. On the website we use the data described in the cookie policy, including analytics where you allow them.`,
      ],
    },
    {
      id: "purposes",
      nav: "Why",
      title: "3. Why we use it, and the lawful basis",
      blocks: [
        {
          ul: [
            `<strong>Contract.</strong> To provide the Service you signed up for, including calls, chats, bookings, and the account tools (UK GDPR article 6(1)(b)).`,
            `<strong>Legitimate interests.</strong> To keep the Service secure, to prevent abuse, and to understand how the dashboard is used, where those interests are not overridden by your rights (article 6(1)(f)).`,
            `<strong>Legal obligation.</strong> To keep records we are required to keep, including tax records (article 6(1)(c)).`,
            `<strong>Consent.</strong> For optional marketing email and for non-essential cookies. You can withdraw consent at any time.`,
          ],
        },
        `We do not use call recordings to train a public model. The model provider processes a call to produce the reply and, while recording is on, to store the recording we then copy.`,
      ],
    },
    {
      id: "processors",
      nav: "Sub-processors",
      title: "4. Sub-processors",
      blocks: [
        `We use the following processors. Replace each placeholder with the provider you actually contract with, and keep this list current. A change that adds a processor should be reflected here before that processor handles personal data.`,
        {
          ul: [
            `<strong>OpenAI</strong> provides the live AI model that hears the caller and speaks the reply, and it holds the call recording until we copy it. Location: [OPENAI REGION].`,
            `<strong>Twilio</strong> and <strong>Telnyx</strong> carry phone calls and, where you use them, text messages. You may use one or both. Location: [TELEPHONY REGION].`,
            `<strong>Polar</strong> is the merchant of record for paid plans. It processes billing details and tax. Location: [POLAR REGION].`,
            `<strong>[S3 STORAGE PROVIDER]</strong> stores recordings, transcripts, and uploaded files. Location: [S3 REGION].`,
            `<strong>[EMAIL PROVIDER]</strong> sends account and product email. Location: [EMAIL REGION].`,
          ],
        },
        `Where a processor is outside the UK, we rely on the UK adequacy regulations or on the International Data Transfer Agreement (or the UK Addendum to the EU standard contractual clauses), plus any extra steps the transfer needs.`,
      ],
    },
    {
      id: "retention",
      nav: "Retention",
      title: "5. How long we keep it",
      blocks: [
        `Account data stays while your login exists, then for as long as we need it for tax, fraud, or legal claims. Call recordings, transcripts, and messages follow the retention period of the business's plan, and a business owner can delete the business sooner. Server logs are kept for a limited period for security.`,
      ],
    },
    {
      id: "rights",
      nav: "Your rights",
      title: "6. Your rights",
      blocks: [
        `6.1 If we are the controller, you can ask to access, correct, erase, or restrict your personal data, and you can object to processing based on legitimate interests. You can ask for a copy in a portable format. You can withdraw consent where we rely on it.`,
        `6.2 The account page has a JSON download of your account data and a control to delete your login. If you are the only owner of a business, deleting the login also deletes that business when you confirm it. If a partner runs the business, or you are the only owner of a partner, the page tells you the account cannot be deleted until that changes.`,
        `6.3 If you are a caller, contact the business you called. We help that business respond to requests about data we process for it.`,
        `6.4 You can complain to the Information Commissioner's Office (ico.org.uk). We would like the chance to help first: hello@ringtoz.com.`,
      ],
    },
    {
      id: "security",
      nav: "Security",
      title: "7. Security and children",
      blocks: [
        `7.1 We use access controls, encryption in transit, and separate database roles so one business cannot read another's data. No method of storage is perfectly secure.`,
        `7.2 The Service is for businesses. It is not directed at children, and we do not knowingly create accounts for anyone under 18.`,
      ],
    },
    {
      id: "contact",
      nav: "Contact",
      title: "8. Contact and changes",
      blocks: [
        `Questions about this policy: [COMPANY LEGAL NAME], [REGISTERED ADDRESS], hello@ringtoz.com, ICO registration [ICO REGISTRATION NUMBER].`,
        `We will post a new date on this page when the policy changes. If a change materially affects how we use account data, we will also email the account address.`,
      ],
    },
  ],
}
