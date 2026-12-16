import type { LegalDocument } from "./types"

export const termsEn: LegalDocument = {
  updated: "Last updated: 16 December 2026",
  h1: "Terms of Service",
  intro: `These Terms of Service ("Terms") are a draft contract between you and [COMPANY LEGAL NAME] ("RingDong", "we", "us") for the RingDong hosted service. A lawyer must review them before anyone is asked to accept them.`,
  notice: "Draft for review by a solicitor qualified in England and Wales before launch. Square brackets are placeholders. Do not publish this text as a binding contract until that review is done and the placeholders are filled in.",
  sections: [
    {
      id: "agreement",
      nav: "Agreement",
      title: "1. Agreement",
      blocks: [
        `1.1 These Terms are between you and [COMPANY LEGAL NAME], registered in England and Wales, with its registered office at [REGISTERED ADDRESS]. You accept them when you create an account, buy a plan, or use the Service. If you do not agree, do not use the Service.`,
        `1.2 The Service is for businesses only. You confirm that you use it for a business, trade, or profession, and not as a consumer for personal or household purposes. If you accept these Terms for an organisation, you confirm that you can bind it. You must be at least 18.`,
        `1.3 If you and we sign an order for the Service, that order wins where the two conflict, and only for what the order covers.`,
      ],
    },
    {
      id: "service",
      nav: "Service",
      title: "2. The Service",
      blocks: [
        `2.1 RingDong is a hosted AI receptionist. It can answer phone calls and browser calls, chat with website visitors, book appointments, take messages, and transfer calls. The dashboard, APIs, and support we provide with it are part of the Service.`,
        `2.2 We may change the Service, or suspend it for maintenance, security, or a breach of these Terms. We will give you notice of a change that removes a feature you pay for, where that is practical.`,
        `2.3 Phone numbers, call routing, and text messages depend on carriers. AI replies depend on a model provider. Calendars, payments, and email depend on those providers. Those services can fail or change without our control. We are not responsible for a third-party service we do not operate.`,
      ],
    },
    {
      id: "accounts",
      nav: "Accounts",
      title: "3. Accounts and your data",
      blocks: [
        `3.1 You keep ownership of the business information, call audio, recordings, transcripts, chats, contacts, and appointment records you or your callers submit ("Customer Data"). You give us a licence to host, copy, and process Customer Data only to provide the Service, to keep it secure, and to meet the law.`,
        `3.2 You are the controller of personal data about your callers and customers. We are your processor for that data. You are responsible for a lawful basis, for what you tell callers, and for how long you keep their data. Our privacy policy describes our own role for account data.`,
        `3.3 You can download a copy of your account data and delete your login from the account page. Deleting a business removes that business's Customer Data from the Service, apart from records we must keep by law.`,
      ],
    },
    {
      id: "calls",
      nav: "Calls",
      title: "4. Calls, recording, and AI",
      blocks: [
        `4.1 Calls are answered by an AI assistant. While call recording is on, the Service records the call and stores the recording and transcript for you. Recording is on unless a later setting turns it off.`,
        `4.2 At the start of each call the Service speaks a disclosure that the caller is talking to an AI assistant and, when recording is on, that the call may be recorded. You can turn that disclosure off, or replace the wording, in the dashboard. The standard wording is on until you change it.`,
        `4.3 You are responsible for using the Service lawfully where you and your callers are, including UK GDPR, the Data Protection Act 2018, and any rule that requires callers to be told about recording or about an automated system. Turning the disclosure off does not remove that duty.`,
        `4.4 AI output can be wrong. You will not treat it as professional advice, and you will not rely on it for emergencies. You will tell callers to contact the emergency services where that is the right response.`,
        `4.5 You will not use the Service to break the law, to mislead callers about who they are speaking to after you have turned the disclosure off, to send unlawful marketing texts, or to upload content you have no right to use.`,
      ],
    },
    {
      id: "fees",
      nav: "Fees",
      title: "5. Fees",
      blocks: [
        `5.1 Paid plans are billed in advance through our payment provider, Polar, which is the merchant of record for those charges. Polar's own terms apply to checkout, invoices, and tax. Prices shown in the product are in US dollars unless a plan says otherwise.`,
        `5.2 If you do not pay, we may suspend the Service. You can cancel a paid plan from the billing page. Cancellation stops the next renewal. Fees already paid are not refunded except where the law requires a refund.`,
        `5.3 Usage above a plan's included minutes is charged at the rate shown for that plan, through the same provider.`,
      ],
    },
    {
      id: "liability",
      nav: "Liability",
      title: "6. Liability",
      blocks: [
        `6.1 Nothing in these Terms limits liability for death or personal injury caused by negligence, for fraud, or for any other liability that the law of England and Wales does not allow us to limit.`,
        `6.2 Subject to section 6.1, we are not liable for lost profits, lost goodwill, or indirect or consequential loss, and our total liability arising out of the Service in any 12 month period is limited to the fees you paid us for the Service in that period.`,
        `6.3 The Service is provided with reasonable care. We do not promise that it will be uninterrupted or that every AI reply will be accurate.`,
      ],
    },
    {
      id: "term",
      nav: "Term",
      title: "7. How long these Terms last",
      blocks: [
        `7.1 These Terms last until you delete your account or we end them. We may end them on 30 days' notice, or immediately if you materially breach them and do not fix the breach within 14 days of our notice (or immediately where the breach cannot be fixed).`,
        `7.2 When the Terms end, your right to use the Service ends. Sections that should survive, including fees already due, liability, and governing law, stay in force.`,
      ],
    },
    {
      id: "law",
      nav: "Law",
      title: "8. Law and contact",
      blocks: [
        `8.1 These Terms are governed by the law of England and Wales. The courts of England and Wales have exclusive jurisdiction, except that we may also bring a claim in the courts of your country to recover an unpaid fee.`,
        `8.2 The United Nations Convention on Contracts for the International Sale of Goods does not apply.`,
        `8.3 Questions about these Terms: [COMPANY LEGAL NAME], [REGISTERED ADDRESS], [SUPPORT EMAIL].`,
      ],
    },
  ],
}
