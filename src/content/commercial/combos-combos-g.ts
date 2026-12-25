import type { ComboPage } from "./types";

/**
 * Service × industry pages, batch four (g): social media, marketing
 * automation and marketing analytics for online stores, and web app
 * development and content marketing for fintech. Each is written for its
 * pairing; none shares copy with another page or with the parent service
 * and industry pages.
 */
export const combosG: ComboPage[] = [
  {
    service: "social-media",
    industry: "ecommerce",
    metaTitle: "Social Media Marketing for Ecommerce: Posts to Orders",
    metaDescription:
      "Social media marketing for ecommerce: creator and customer video, tagged products, disclosures done right, and every post followed to orders and revenue.",
    primaryQuery: "social media marketing for ecommerce",
    updated: "2026-12-24",
    lead:
      "For an online store, social is where many shoppers first see a product used by someone like them. Social media marketing for ecommerce makes that content with creators and customers, tags the products in it, and follows each post to orders rather than likes.",
    angle: [
      "Products sell on social when they are shown doing their job: a harness on a dog that pulls, a jacket in the rain, a pan on a real stove, sized and priced in the post. That footage usually comes from creators and customers rather than a studio, and it reaches buyers through tagged posts on Instagram and Facebook, TikTok Shop and Pinterest. Each of those reads the store’s catalog, so part of the work is plumbing: the product feed synced to Meta’s Commerce Manager and the other platforms, prices and stock that match the site, and sizes that do not sell out in the app while the post is still being shared.",
      "Creators and customers bring rules with them. Under the FTC’s Endorsement Guides, anyone posting about a product they were paid for, given for free or earn a commission on has to disclose that connection clearly, in the video as well as the caption, and the brand is expected to brief creators and check what they publish. The FTC’s rule on consumer reviews and testimonials bans fake reviews and paying for reviews that must be positive. Reposting a customer’s photo needs their permission, business accounts should use music cleared for commercial use, and a claim in a caption (vet-approved, stops pulling, waterproof) needs the same support it would need in an ad.",
      "Organic reach is unpredictable, so organic social for a store has three honest jobs: find the creative people stop for, keep repeat buyers close, and supply the posts that already sell to paid social as partnership ads on Meta or Spark Ads on TikTok. It is measured in the store’s numbers: orders from social sessions with tagged links, orders placed inside TikTok Shop, creator codes redeemed, the post-purchase survey answer “I saw it on social”, and which posts went on to earn their keep as ads.",
    ],
    priorities: [
      {
        title: "A catalog the platforms can sell from",
        detail:
          "The product feed connected to Meta, TikTok and Pinterest with live prices, stock and variants, so tagged posts and in-app shops never sell what the site cannot ship.",
      },
      {
        title: "Formats built around the product in use",
        detail:
          "Fitting and sizing videos, before-and-after uses, customer photos shared with permission and answers to the questions the support inbox hears most, made native to each platform.",
      },
      {
        title: "A creator program with the paperwork done",
        detail:
          "Briefs that leave room for the creator’s voice, disclosure checked on every post, usage rights for ads written down with an end date, and commission codes tracked per creator.",
      },
      {
        title: "Winning posts handed to paid social",
        detail:
          "Organic posts that earn saves, shares and orders promoted as partnership ads or Spark Ads, with the creator’s permission, so the media budget backs content that already sells.",
      },
    ],
    pitfalls: [
      {
        title: "Judging social on followers and likes",
        detail:
          "A post can collect likes from people who will never buy, while a plain sizing video quietly sells out a color. Orders and survey answers tell them apart.",
      },
      {
        title: "Disclosure left to the creator",
        detail:
          "A free product or a commission code is a material connection. When a creator’s post leaves it out, the brand shares the problem, and a hashtag buried in a caption is not enough.",
      },
      {
        title: "Running a creator’s video as an ad without the rights",
        detail:
          "Permission to post is not permission to advertise. Usage rights need to cover paid use, the platforms involved and how long, before the post goes into an ad account.",
      },
    ],
    measures: [
      "Orders and revenue from social sessions and in-app shops",
      "Post-purchase survey answers naming a social platform or creator",
      "Creator code redemptions and revenue by creator",
      "Organic posts promoted to partnership ads, and their cost per order",
      "Creator posts with the disclosure checked before publishing",
    ],
    faqs: [
      {
        q: "Should we sell through TikTok Shop or send people to our site?",
        a: "It depends on your margins and fulfillment. TikTok Shop keeps the purchase inside the app, which suits impulse buys, but it charges a fee on each sale and sets its own shipping and return standards. Many stores run both and compare the orders each brings.",
      },
      {
        q: "Do creators have to disclose a free product?",
        a: "Yes. Under the FTC’s Endorsement Guides, a free product, a payment or a commission is a material connection, and it has to be disclosed clearly where viewers will see it. We brief creators on it and check posts before they are promoted.",
      },
      {
        q: "Which social platforms matter for an online store?",
        a: "The ones where your buyers already shop for your category. Visual, giftable and home products often do well on Pinterest and Instagram, demonstrable products on TikTok and Reels. We start from your order data and survey answers rather than from a list of every platform.",
      },
      {
        q: "How do you show which posts led to sales?",
        a: "With tagged links into store analytics, TikTok Shop’s own order reports, creator codes and a post-purchase question. No single source sees everything, so we read them together.",
      },
    ],
  },
  {
    service: "marketing-automation",
    industry: "ecommerce",
    metaTitle: "Ecommerce Marketing Automation for Repeat Orders",
    metaDescription:
      "Ecommerce marketing automation that times reminders from orders, records consent for email and SMS, routes business buyers to sales and proves repeat revenue.",
    primaryQuery: "ecommerce marketing automation",
    updated: "2026-12-24",
    lead:
      "An online store’s second order is usually cheaper to win than its next first one. Ecommerce marketing automation connects the store, the email and SMS platform and the people who sell, so each customer hears from you when their own order says they should.",
    angle: [
      "Timing belongs to the product, not the calendar. Consumables run out at a rate the store can work out: a water filter after so many gallons, a bag of dog food after so many weeks, a refill after so many uses. Automation reads the line items and quantities on each order, works out when that customer is likely to run low, and suppresses the reminder for anyone who has already reordered or subscribed. When a customer orders early, the next reminder moves with them. The data usually exists already: order lines in BigCommerce, Shopify or WooCommerce, a usage life stored on each product, and a household or team size from a sign-up quiz.",
      "Each channel carries its own consent. For marketing texts sent with automated tools, FCC rules under the Telephone Consumer Protection Act call for the customer’s prior express written consent, opt-outs such as STOP must be honored, and some states, Florida and Oklahoma among them, add telemarketing laws of their own. Email falls under CAN-SPAM, with a working unsubscribe and a postal address on marketing messages. Order confirmations and shipping notices are treated differently from promotions. Consent is stored per channel with its source and date, so every automation can check it before it sends.",
      "Much of the value sits outside the email platform. An office manager ordering twenty filters is a business account and belongs with a salesperson, not in a consumer reminder flow. A customer with an open return or complaint should not get a cheerful upsell the same afternoon. Review requests work better after delivery than after purchase. These rules connect the store, the support desk, the CRM and the messaging platform through native integrations or a workflow tool such as n8n, and each one is documented, owned and tested against a holdout group so it earns its place.",
    ],
    priorities: [
      {
        title: "Reminders timed from what was bought",
        detail:
          "Usage life stored per product, due dates worked out per order and customer, and reminders that skip anyone who has reordered, subscribed or asked to pause.",
      },
      {
        title: "Consent recorded by channel",
        detail:
          "Email and SMS consent captured separately, with an unchecked box and the wording shown, stored with its date and source, and checked by every flow before a message goes out.",
      },
      {
        title: "Business buyers routed to a person",
        detail:
          "Orders that look like an office, a property manager or a reseller matched to a company and handed to sales in the CRM with the order attached, instead of a consumer coupon.",
      },
      {
        title: "Every automation tested against a holdout",
        detail:
          "A small group that does not receive each flow, so repeat revenue is credited to the reminders only when it exceeds what those customers would have bought anyway.",
      },
    ],
    pitfalls: [
      {
        title: "Fixed-day drips for every product",
        detail:
          "A reminder on day 30 for a filter that lasts sixty days teaches customers to ignore you, and one on day 90 arrives after they bought elsewhere.",
      },
      {
        title: "Texts without the right consent",
        detail:
          "Importing phone numbers from checkout into an SMS program, or texting at night, risks complaints, carrier filtering and legal claims that cost far more than the orders.",
      },
      {
        title: "Automations nobody can find",
        detail:
          "Flows built in the store app, the email platform and a workflow tool over several years end up sending three messages for one order, and nobody knows which to switch off.",
      },
    ],
    measures: [
      "Repeat revenue from replenishment reminders, against a holdout",
      "Reminders suppressed because the customer had already reordered",
      "Unsubscribes and complaints per message sent, by flow",
      "Time from a business order to a salesperson’s first contact",
      "Customers with consent recorded by channel and source",
    ],
    faqs: [
      {
        q: "Is this different from email marketing?",
        a: "It overlaps. Email marketing covers the messages, the list and the sending health. Marketing automation also connects the store, SMS, support and the CRM, decides who should hear what and when, and routes some customers to a person instead of a message.",
      },
      {
        q: "Do we need separate consent for text messages?",
        a: "Yes. FCC rules call for prior express written consent for marketing texts sent with automated tools, separate from email consent, and some states add rules on timing and frequency. Have your counsel confirm the wording and the states you sell into.",
      },
      {
        q: "Which tools do you use?",
        a: "Usually what you already run: the store platform’s own automation, an email and SMS platform such as Klaviyo, Omnisend, Attentive or Postscript, and a workflow tool such as n8n where systems need joining. We add tools only where the existing ones cannot do the job.",
      },
    ],
  },
  {
    service: "marketing-analytics",
    industry: "ecommerce",
    metaTitle: "Ecommerce Marketing Analytics: Revenue You Can Trust",
    metaDescription:
      "Ecommerce marketing analytics that reconciles ad platforms to orders, sends server-side events with consent, nets out returns and tests what each channel adds.",
    primaryQuery: "ecommerce marketing analytics",
    updated: "2026-12-24",
    lead:
      "Every ad platform, the analytics tool and the store’s own back office report a different revenue figure for the same week. Ecommerce marketing analytics decides which figure answers which question, and builds the data so the answers still hold after returns.",
    angle: [
      "Platform reports overlap by design. Meta, Google and TikTok each count conversions with their own attribution windows, include view-through and modeled conversions, and credit themselves for the same order, so the sum of their claims is usually larger than the store’s sales. The order system is the record of what was sold, kept and refunded; the analytics tool shows how people moved through the site; each platform’s report is for optimizing inside that platform. Reconciling the three, and saying which one each decision uses, settles most of the arguments about marketing numbers before they start.",
      "Collection has become harder. Ad blockers, consent choices and browser limits on tracking mean a share of purchases never reaches a browser tag. Server-side tagging and the platforms’ own server routes, such as Meta’s Conversions API and Google’s enhanced conversions, send the purchase from the store’s server with the same transaction ID as the browser event, so it is counted once. Privacy rules still apply on the server: under California’s privacy law a business must treat a Global Privacy Control signal as an opt-out of selling or sharing personal information, and a hashed email sent to an ad platform is still personal information.",
      "Revenue is the wrong end of the funnel to stop at. In categories such as apparel and swimwear a large share of orders come back, and the returns are not spread evenly across channels: a prospecting campaign that sells try-on bundles can look strong on gross revenue and weak once returns are netted out. Useful reporting shows revenue net of returns and discounts, splits new from returning customers, and compares total revenue with total marketing spend. Whether a channel causes sales, rather than appearing beside them, is answered by experiments: geographic holdouts, platform lift studies and, for larger budgets, media mix models such as Google’s Meridian or Meta’s Robyn.",
    ],
    priorities: [
      {
        title: "One order table everyone reads from",
        detail:
          "Orders, refunds, returns and discounts from the store’s back office joined in a warehouse such as BigQuery, with the source each order arrived from attached.",
      },
      {
        title: "Server-side events that count once",
        detail:
          "Purchase events sent from the browser and the server with one transaction ID, consent and Global Privacy Control respected on both, and no names or addresses in analytics.",
      },
      {
        title: "Channel reporting net of returns",
        detail:
          "Revenue and contribution after returns by channel, campaign and first product bought, split by new and returning customers, in a dashboard the finance team agrees with.",
      },
      {
        title: "Tests on the largest channels",
        detail:
          "Geographic holdouts or lift studies on the channels with the most spend, planned with enough regions and weeks to give an answer worth acting on.",
      },
    ],
    pitfalls: [
      {
        title: "Adding up platform-reported revenue",
        detail:
          "Each platform counts the same order, so the total claimed can exceed what the store sold, and budget follows whichever platform counts most generously.",
      },
      {
        title: "Optimizing to gross revenue in a high-return category",
        detail:
          "Campaigns that bring in serial returners look like winners until the refunds arrive, weeks after the budget decisions were made.",
      },
      {
        title: "Tracking changed without a record",
        detail:
          "A theme update or a new checkout app that drops or duplicates the purchase event goes unnoticed for weeks when nobody compares analytics with the order system.",
      },
    ],
    measures: [
      "Revenue net of returns, by channel",
      "New-customer revenue per dollar of marketing spend",
      "Purchases matched between the order system and analytics",
      "Incremental orders found in geographic tests, by channel",
      "Customer acquisition cost by first product bought",
    ],
    faqs: [
      {
        q: "Why don’t our ad platforms agree with Google Analytics?",
        a: "They measure differently. Platforms use their own attribution windows, count views as well as clicks and add modeled conversions; Google Analytics, depending on the report, shares credit among several visits or gives it all to the last one that was not direct. Neither is wrong. They answer different questions, and the order system is the tiebreaker on what was actually sold.",
      },
      {
        q: "Do we need server-side tracking?",
        a: "For most stores spending meaningfully on ads, yes. It recovers purchases browser tags miss and lets you control what is sent to each platform. It does not remove the need for consent: opt-outs have to be honored on the server too.",
      },
      {
        q: "What does it take to run an incrementality test?",
        a: "Enough spend and enough comparable regions to see a difference, a few weeks of holding one channel back in some of them, and agreement beforehand on what result would change the budget. Smaller stores can start with the platforms’ own lift studies.",
      },
    ],
  },
  {
    service: "web-app-development",
    industry: "fintech",
    metaTitle: "Fintech Web App Development for Payments and Audits",
    metaDescription:
      "Fintech web app development with a ledger that balances, retries that never pay twice, payee changes that stop fraud, and audit trails a partner bank accepts.",
    primaryQuery: "fintech web app development",
    updated: "2026-12-18",
    lead:
      "A fintech app is judged on the days something goes wrong: a request retried twice, a payee’s bank details changed by a fraudster, an examiner asking who approved what. Fintech web app development builds for those days from the first commit.",
    angle: [
      "Money has to be modeled as money. Balances are derived from a double-entry ledger whose entries are never edited, only reversed, so every movement can be traced and every transfer sums to zero. Each payment request carries an idempotency key, so a mobile app that retries on a weak connection, or a queue that redelivers a message, cannot pay twice. ACH payments can come back days after they were sent with a return code the app has to understand, and card and transfer statuses arrive from the processor as webhooks out of order. The app has to reconcile against the partner bank’s or processor’s records and flag anything that does not match, rather than trust its own view.",
      "Fraud and security shape the product, not only the infrastructure. Business email compromise works by asking a company to update a supplier’s bank details, so changes to a payee’s account need a second approver and confirmation through a channel already on file. Roles separate who can create, approve and release a payment. Sign-in uses multi-factor authentication, ideally passkeys, and the audit log records every sensitive action where nobody can alter it. Card numbers are kept out of your systems with the processor’s tokenized fields, which narrows PCI DSS scope, and account numbers stay out of logs and error reports.",
      "A fintech rarely ships alone. The partner bank or payments provider reviews the product under its own third-party risk program and usually asks for a SOC 2 report, evidence of testing and sign-off on customer-facing flows and disclosures. Consumer accounts bring Regulation E duties for errors and unauthorized transfers; business payments follow the Nacha Operating Rules and the bank agreement. That review goes faster when the architecture, permission model and test evidence are written down as the work happens, and when new features reach a few pilot customers behind a flag before everyone else.",
    ],
    priorities: [
      {
        title: "A ledger and idempotency before features",
        detail:
          "Double-entry, append-only records with derived balances, idempotency keys on every money-moving request, and reconciliation against the bank or processor built in from the start.",
      },
      {
        title: "Permissions, approvals and an audit trail",
        detail:
          "Roles for creating, approving and releasing payments, approval rules by amount, and a tamper-evident log of every sensitive action that support and auditors can read.",
      },
      {
        title: "Controls on the moments fraud targets",
        detail:
          "Payee bank changes, new devices, password resets and unusual amounts held for verification through a known channel, with clear messages so legitimate users are not stranded.",
      },
      {
        title: "Releases a bank can review",
        detail:
          "Two reviewers on payment code, automated tests of ledger rules, staged rollout behind feature flags, and the evidence collected as part of each release rather than afterwards.",
      },
    ],
    pitfalls: [
      {
        title: "A balance column anyone can update",
        detail:
          "Storing balances as editable numbers makes every bug a reconciliation problem, and nobody can explain how an account reached its current state.",
      },
      {
        title: "Retries without idempotency",
        detail:
          "A timeout followed by a retry is routine on mobile networks. Without a key that marks the request as the same one, it becomes a duplicate payment.",
      },
      {
        title: "Sensitive data in logs and tools",
        detail:
          "Full account numbers, tax IDs or session tokens in application logs, error trackers and analytics spread the data to systems that were never reviewed for it.",
      },
    ],
    measures: [
      "Payments reconciled to the bank’s records without manual work",
      "Payment errors per thousand sent",
      "Payee changes verified before the next payment",
      "Time to ship a change to payment code, review included",
      "Security review findings outstanding at release",
    ],
    faqs: [
      {
        q: "Do we need to be PCI compliant if we take card payments?",
        a: "If you accept cards, PCI DSS applies in some form. Using a processor’s hosted or tokenized payment fields keeps card numbers out of your systems, which reduces the scope of what you have to assess. Your processor and a qualified assessor confirm the level that applies.",
      },
      {
        q: "Will our partner bank review the app?",
        a: "Almost always. Banks review fintech partners under their third-party risk programs, and most agreements require approval of customer-facing flows and disclosures before launch. We document the architecture, controls and test evidence as we build so that review has what it needs.",
      },
      {
        q: "What stack do you build fintech apps on?",
        a: "Usually TypeScript with React and Next.js on the front end, and Node.js or Python with PostgreSQL behind it, running on a major cloud. The ledger, permission model and integrations with your bank or processor matter more than the framework.",
      },
      {
        q: "Can you work with our existing codebase?",
        a: "Yes. We start by reviewing how money moves through it today, the ledger, retries, permissions and logs, and fix the riskiest gaps before adding features.",
      },
    ],
  },
  {
    service: "content-marketing",
    industry: "fintech",
    metaTitle: "Fintech Content Marketing, Reviewed by Compliance",
    metaDescription:
      "Fintech content marketing that explains products plainly, clears compliance with an approval record kept, and is measured in accounts, plans and referrals.",
    primaryQuery: "fintech content marketing",
    updated: "2026-12-18",
    lead:
      "Financial products are bought by people who want to understand them first, and every sentence a fintech publishes can be read as a promise. Fintech content marketing writes the explanations buyers need and takes them through compliance with the facts intact.",
    angle: [
      "Buyers of financial products read before they act, and they want specifics. An owner choosing a retirement plan for twelve employees wants to know whether their state requires one, what it costs per employee, which tax credits apply to a new plan and how it connects to payroll. A business choosing a payments or lending product wants fees, timing and what happens when something fails. Content that earns trust answers those questions with worked examples, dates and the limits stated plainly, and it is often forwarded by the people buyers already rely on, such as accountants, bookkeepers and payroll providers.",
      "In financial services, much of that content counts as marketing under specific rules. For a registered investment adviser, the SEC’s Marketing Rule governs advertisements, including testimonials, endorsements and any performance shown, and an educational article can be an advertisement when it promotes the adviser’s services. Broker-dealers follow FINRA Rule 2210, which requires a registered principal to approve many retail communications before use. Lenders and payment companies answer to rules against unfair, deceptive or abusive practices, and to any claim about rates, fees or deposit insurance. Records of what was published, and who approved it, have to be kept.",
      "So the review is part of the production schedule, not a gate at the end. Each piece has a named compliance reviewer, an approval record and an archived copy of what went live. Facts that change, such as tax credit amounts, state deadlines, rates and fees, carry an as-of date and an owner who rechecks them. Writers interview product, sales and support staff for the questions buyers really ask, and pieces are built so partners can share them. The measures follow the buyer past the article: plans or accounts opened by people who read first, referrals from partners who shared a guide, and the newsletter list among the people who decide.",
    ],
    priorities: [
      {
        title: "Topics from the questions buyers ask",
        detail:
          "Sales calls, support tickets and partner questions turned into a list of explanations ranked by how often they come up and how close they sit to opening an account.",
      },
      {
        title: "Compliance review inside the calendar",
        detail:
          "A named reviewer and time for review planned for every piece, the required disclosures built into templates, and an approval record and archived copy kept on publish.",
      },
      {
        title: "Facts with an as-of date and an owner",
        detail:
          "Rates, fees, tax rules and state deadlines dated on the page and assigned to someone who updates them when they change, so old guides do not keep making old claims.",
      },
      {
        title: "Content partners can pass on",
        detail:
          "Guides, trackers and checklists that accountants, bookkeepers and payroll providers can send to clients, with tracked links so referrals are credited to the piece and the partner.",
      },
    ],
    pitfalls: [
      {
        title: "Writing first and asking compliance later",
        detail:
          "A finished draft that compliance has to rewrite loses weeks and usually its point. Agreeing on claims and disclosures at the brief keeps both the schedule and the substance.",
      },
      {
        title: "Testimonials and performance used casually",
        detail:
          "A customer quote or a returns chart in a blog post can bring the full advertising rules into play, with disclosures and substantiation the piece was never built to carry.",
      },
      {
        title: "Evergreen pages with expired numbers",
        detail:
          "A guide that ranks well and quotes last year’s limits or rates keeps misleading readers long after the facts changed, and it is the page a regulator is most likely to find.",
      },
    ],
    measures: [
      "Opportunities from buyers who read a guide before the first call",
      "Partner referrals that became opportunities, by piece",
      "Pieces with a current compliance approval and as-of date",
      "Organic entrances to guides, trackers and calculators",
      "Newsletter list growth among owners and partners",
    ],
    faqs: [
      {
        q: "Does educational content need compliance review?",
        a: "Usually, yes. Depending on how your firm is registered, an article that promotes your services can be an advertisement or a retail communication under SEC or FINRA rules. Your compliance team decides which pieces need approval, and we plan the calendar around it.",
      },
      {
        q: "Who writes the content?",
        a: "We do, from interviews with your product, sales and compliance staff. Specialists check technical accuracy, your compliance reviewer approves each piece, and the approval record is kept with the published version.",
      },
      {
        q: "Can we use customer stories?",
        a: "Often, with care. For investment advisers, testimonials and endorsements carry disclosure and oversight requirements, and any story that mentions results needs support. We agree on the approach with your compliance team before interviewing customers.",
      },
      {
        q: "How is this different from fintech SEO?",
        a: "SEO decides which searches to win and how pages rank. Content marketing also covers newsletters, partner and sales material and pieces shared on LinkedIn, measured in accounts and referrals as well as search traffic.",
      },
    ],
  },
];
