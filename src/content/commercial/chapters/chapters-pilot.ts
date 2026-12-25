import type { ChapterSet } from "./types";

/*
 * The pilot: two combo pages in chapters. Businesses, people and figures in
 * the visuals are invented (the same fictional businesses as each page's
 * demo: Corvessa Dental, Quarlen); roles only, never names.
 */
export const chaptersPilot: ChapterSet = {
  "seo/dental-medical-practices": [
    {
      kicker: "The long decision",
      title: "Implant patients read for weeks before they call",
      body: [
        "A cleaning gets booked from the map. Implants, a full arch or clear aligners are chosen slowly: the patient reads about the visits, the healing, what moves the fee and whether insurance helps, then compares a few practices.",
        "That reading is where SEO earns its keep. A procedure page that answers each question plainly, reviewed by the dentist who does the work, keeps the patient on the practice’s site instead of a national publisher’s.",
      ],
      visual: {
        type: "journey",
        actor: "A patient weighing an implant",
        span: "Over several weeks",
        steps: [
          { label: "Searches the problem", line: "“Missing back tooth options,” on a phone, late in the evening.", tag: "Search" },
          { label: "Compares treatments", line: "Implant, bridge or partial denture, and what each involves.", tag: "Research" },
          { label: "Reads about healing and fees", line: "Grafting, months of healing, what dental insurance may cover.", tag: "Research" },
          { label: "Checks who places them", line: "The dentist’s training, on Corvessa Dental’s own bio page.", tag: "Trust" },
          { label: "Books a consult", line: "Online, straight from the implant page.", tag: "Booked" },
        ],
      },
    },
    {
      kicker: "Board-safe claims",
      title: "Words the dental board will read too",
      body: [
        "Most state dental boards reserve “specialist” for the twelve specialties an ADA commission recognizes. Implant and cosmetic dentistry are not among them, though a few states, Iowa included, accept other certifying boards. A general dentist who places implants says so, and the page describes the training instead.",
        "“Painless” has to be true and provable under the FTC Act. Before-and-after photos need the patient’s written HIPAA authorization and show the practice’s own cases.",
      ],
      visual: {
        type: "rulebook",
        title: "Claims review · implant page",
        source: "state board rules, the FTC Act and HIPAA",
        rules: [
          {
            rule: "“Our implant specialists”",
            detail: "Now: placed by a general dentist with advanced implant training.",
            stamp: "fixed",
          },
          {
            rule: "“Painless implants”",
            detail: "Not provable. The page describes what patients usually feel instead.",
            stamp: "not-allowed",
          },
          {
            rule: "Before-and-after photo, upper arch",
            detail: "Waiting on the patient’s signed authorization.",
            stamp: "held",
          },
          {
            rule: "Reviewer named and dated",
            detail: "The implant dentist, with the date of the last review.",
            stamp: "passes",
          },
        ],
      },
    },
    {
      kicker: "Careful counting",
      title: "Counting consults without collecting health data",
      body: [
        "Online booking is where advertising pixels most easily pick up health information: a reason for the visit, a treatment, a name beside it. So the tracking is planned with the practice’s privacy officer before a single conversion counts.",
        "What reaches the reports is a count: a consult was booked, and which page started the visit. Names, contact details and the reason for the visit stay in the practice’s own systems.",
      ],
      visual: {
        type: "route",
        title: "Online booking · what leaves the page",
        labels: ["Pages", "Checked at", "Reports receive"],
        sources: ["Implant page", "Aligner page", "Cost and insurance page"],
        decision: { label: "Booking form", line: "Set up with the privacy officer" },
        outcomes: [
          { label: "Consult counted", line: "A count and the page that started it", tone: "good", tag: "Counted" },
          { label: "Ad pixels", line: "Removed from the booking page", tone: "stop", tag: "Removed" },
          { label: "Form answers", line: "Never sent to analytics", tone: "stop", tag: "Blocked" },
        ],
      },
    },
  ],

  "web-app-development/fintech": [
    {
      kicker: "Money as money",
      title: "Balances you can trace, retries that never pay twice",
      body: [
        "Balances come from a double-entry ledger: entries are never edited, only reversed, and every transfer sums to zero. Each payment request carries an idempotency key, so a phone retrying on a weak signal cannot pay a supplier twice.",
        "The bank’s file is the other half. ACH returns land days later and processor webhooks arrive out of order, so the app reconciles against the bank every day and flags whatever disagrees.",
      ],
      visual: {
        type: "ledger",
        title: "Daily reconciliation · Quarlen",
        columns: ["Ledger", "Bank file"],
        rows: [
          { item: "Draw #7 · concrete supplier", left: "$18,400.00", right: "$18,400.00" },
          { item: "Draw #7 retried, same key", left: "No new entry", right: "No new debit" },
          { item: "Lumber yard · invoice 2291", left: "$6,215.40", right: "$6,215.40" },
          {
            item: "Electrician · progress payment",
            left: "$3,900.00",
            right: "Returned, R02",
            flag: "Account closed. Reversal queued for review.",
          },
          { item: "Monthly platform fee", left: "$45.00", right: "$45.00" },
        ],
        result: "4 matched · 1 return flagged for review",
      },
    },
    {
      kicker: "Where fraud aims",
      title: "Security designed into the product, layer by layer",
      body: [
        "Business email compromise works by asking a company to update a supplier’s bank details. So a payee change needs a second approver and a call-back to a number already on file, and scheduled payments wait in the meantime.",
        "Roles separate who creates, approves and releases a payment. Card numbers stay in the processor’s tokenized fields, and account numbers stay out of logs and error reports.",
      ],
      visual: {
        type: "layers",
        title: "Where each control lives",
        layers: [
          { name: "Sign-in", line: "Passkeys, or a second factor on every new device", tag: "MFA" },
          { name: "Roles", line: "Create, approve and release are separate permissions", tag: "Separation" },
          { name: "Payee changes", line: "A second approver and a call-back before money moves", tag: "Verified" },
          { name: "Card entry", line: "The processor’s tokenized fields; card numbers never reach the app", tag: "PCI scope" },
          { name: "Logs", line: "Last four digits only; tokens stripped before storage", tag: "Redacted" },
          { name: "Audit trail", line: "Append-only, readable by support and auditors", tag: "Read-only" },
        ],
      },
    },
    {
      kicker: "The bank’s review",
      title: "Evidence a partner bank can sign off",
      body: [
        "The partner bank reviews a fintech under its own third-party risk program, and usually asks for a SOC 2 report, test evidence and sign-off on customer-facing flows. Consumer accounts add Regulation E duties for errors and unauthorized transfers; business payments follow the Nacha rules and the bank agreement.",
        "Review goes faster when that evidence is written as the work happens, and when new features reach a few pilot customers first.",
      ],
      visual: {
        type: "annotate",
        doc: "Release note #412 · payee changes",
        meta: "For the bank’s review",
        excerpt: [
          { kind: "h", runs: ["Payee bank changes need a second approver"] },
          {
            kind: "p",
            runs: [
              "A change to a payee’s bank details now needs ",
              { hi: "a second approver and a call-back to a number on file", n: 1 },
              ". Scheduled payments to that payee are held, not canceled.",
            ],
          },
          {
            kind: "p",
            runs: [
              "Merged with ",
              { hi: "two reviewers on payment code", n: 2 },
              ". Ledger rules ran in the bank’s sandbox, simulated ACH returns included.",
            ],
          },
          {
            kind: "p",
            runs: [
              "Released ",
              { hi: "behind a flag to three pilot companies", n: 3 },
              ". Turning the flag off rolls it back without a deploy.",
            ],
          },
        ],
        notes: [
          { n: 1, who: "Partner bank, risk reviewer", text: "Matches our program requirements for payee changes." },
          { n: 2, who: "Engineering lead", text: "Test run attached to this release, not gathered afterwards." },
          { n: 3, who: "Payments lead", text: "Widen the rollout once held-payment alerts stay quiet." },
        ],
      },
    },
  ],
};
