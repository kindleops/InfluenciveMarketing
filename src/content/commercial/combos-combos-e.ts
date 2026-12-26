import type { ComboPage } from "./types";

/**
 * Service × industry pages, batch three (e): content, email, conversion and
 * marketing automation for software companies, and web design for fintech.
 * Each is written for its pairing; none shares copy with another page or
 * with the parent service and industry pages.
 */
export const combosE: ComboPage[] = [
  {
    service: "content-marketing",
    industry: "b2b-saas",
    metaTitle: "SaaS Content Marketing Agency for Buyers and Sales",
    metaDescription:
      "SaaS content marketing written with your product experts from real sales calls, used by reps in open deals, and measured in pipeline and self-reported source.",
    primaryQuery: "saas content marketing agency",
    updated: "2026-12-18",
    lead:
      "Software is bought by committees who read before they ever talk to sales. SaaS content marketing writes what a buying committee needs to decide, from what your own experts know, and follows it into the deals it touches.",
    angle: [
      "Generic articles about a category are what AI answers now summarize without sending anyone to the source, and they were never what a buying committee read to decide. A finance lead, an operations manager and an IT reviewer each want something specific: how the problem is solved in practice, what the product does about it, what it costs to switch and what security will ask. The content that earns attention in software explains the work the product touches better than the buyer’s own team could, with worked examples, real screens and opinions a sales engineer would stand behind.",
      "That knowledge lives with product managers, solutions engineers and customer success, not with a freelance writer. A SaaS content program runs on short interviews, call recordings and support tickets: the questions that come up on discovery calls become articles, the objections that stall deals become comparison pages and one-pagers, and the spreadsheets customers rebuild by hand become templates and calculators that lead into the product.",
      "Most of the influence never shows in last-click analytics. A controller reads three guides over a month, forwards one to a colleague, and books a demo from a branded search. The useful measures are the ones that see that path: pipeline from opportunities whose contacts read content first, a free-text “How did you hear about us?” field on the demo form, and how often reps send a piece during an open deal.",
    ],
    priorities: [
      {
        title: "Topics from sales calls and support tickets",
        detail:
          "Questions buyers ask on discovery calls, objections that stall deals and tasks customers struggle with, ranked by how often they come up and how close to a decision they sit.",
      },
      {
        title: "Subject-matter interviews on a schedule the experts can keep",
        detail:
          "Short conversations with product, solutions and success staff, drafted by a writer who understands the software, then checked by the expert for accuracy before anything publishes.",
      },
      {
        title: "Content sales can send in an open deal",
        detail:
          "Comparison pages, security and implementation explainers, and short pieces written for the colleague who was not on the call, stored where reps find them inside the CRM.",
      },
      {
        title: "Templates, calculators and product-led assets",
        detail:
          "Useful tools that solve part of the job for free and show where the product takes over, ungated where the goal is reach, with a clear next step to a trial or demo.",
      },
    ],
    pitfalls: [
      {
        title: "Writing for keywords nobody buys from",
        detail:
          "High-volume definitions and listicles bring visitors who never enter a trial, and they are the pages AI answers absorb first.",
      },
      {
        title: "Gating everything",
        detail:
          "Putting every guide behind a form trades reach for a list of contacts who were not ready to talk, and sales ends up calling people who only wanted a template.",
      },
      {
        title: "Judging content on last-click conversions",
        detail:
          "Measured that way, content looks weak and paid search looks strong, so the budget moves away from the pieces that shaped the shortlist.",
      },
    ],
    measures: [
      "Pipeline from opportunities whose contacts read a guide before the first call",
      "Self-reported source on demo requests naming an article, template or the newsletter",
      "Organic entrances to guides, templates and calculators",
      "Articles sales sends during open opportunities",
      "Newsletter list growth from target accounts",
    ],
    faqs: [
      {
        q: "Who writes the content: your team or ours?",
        a: "We draft it, from interviews with your product, solutions and success staff. Your experts review each piece for accuracy, and your team owns the final approval.",
      },
      {
        q: "Should SaaS content be gated?",
        a: "Rarely by default. Gate the pieces where a form is a fair trade, such as original research or a detailed benchmark, and keep guides and templates open so they can travel inside a buying committee.",
      },
      {
        q: "How do you show content’s effect on revenue?",
        a: "By joining content views to contacts and opportunities in the CRM, reading the self-reported source field on demo requests, and tracking which pieces reps send in active deals. Last-click reports alone understate it.",
      },
      {
        q: "Is this different from SaaS SEO?",
        a: "They overlap. SEO decides which searches to win and how pages are built to rank; content marketing also covers newsletters, sales enablement, original research and pieces shared on LinkedIn and in communities, measured beyond search traffic.",
      },
    ],
  },
  {
    service: "email-marketing",
    industry: "b2b-saas",
    metaTitle: "SaaS Email Marketing Triggered by Product Usage",
    metaDescription:
      "SaaS email marketing driven by what users do in the product: onboarding that adapts to the trial, consent for EU sign-ups, and conversion to paid measured.",
    primaryQuery: "saas email marketing",
    updated: "2026-12-18",
    lead:
      "In software, the most important emails are about what a user has or has not done yet in the product. SaaS email marketing connects product events to the email platform so a trial gets the next useful step, not the next item in a calendar.",
    angle: [
      "A trial is a race against attention. Someone signs up, looks around, and either reaches the moment the product proves itself (a connected integration, a first project shared with a colleague, data flowing in) or drifts away. Time-based drips send the same message on day three to a person who finished setup on day one and to a person who never logged in. Onboarding that branches on product events sends the stalled user the one step they are missing and the active user the next thing worth doing, and stops when they convert.",
      "That depends on plumbing. Product events have to reach the email platform reliably, through an SDK, a customer data platform or the data warehouse, with the same user and account identifiers the CRM uses. Account-level context matters in B2B: whether a teammate already connected the integration, which plan the workspace is on, whether a salesperson owns the account and should send the next message personally.",
      "The rules are stricter than many SaaS teams assume. CAN-SPAM covers business-to-business email: commercial messages need a working opt-out and a postal address, and opt-outs must be honored within ten business days. Under EU and UK rules, marketing email to individuals generally needs prior consent, and a pre-checked box is not consent. Messages about the account itself, such as setup steps and security notices, are treated differently from newsletters and promotions. Gmail and Yahoo now require bulk senders to authenticate with SPF, DKIM and DMARC, offer one-click unsubscribe on marketing mail and keep spam complaints low.",
    ],
    priorities: [
      {
        title: "Activation events defined with product",
        detail:
          "The two or three actions that predict a paying account, agreed with the product team, sent as events the email platform and the CRM both read.",
      },
      {
        title: "Onboarding that branches on usage",
        detail:
          "Messages that change with what the user has done, suppressed once the step is complete, and handed to a person when a salesperson owns the account.",
      },
      {
        title: "Consent recorded by region and message type",
        detail:
          "Product and account messages separated from marketing, consent captured with the box unchecked for EU and UK sign-ups, and the record kept with the contact.",
      },
      {
        title: "Lifecycle past the trial",
        detail:
          "Feature adoption, upgrade prompts tied to plan limits, failed-payment recovery and renewal reminders, each owned by a team and measured on its own outcome.",
      },
    ],
    pitfalls: [
      {
        title: "A nine-email drip on a timer",
        detail:
          "Telling an active user to do something they did yesterday reads as if nobody is paying attention, and it trains them to ignore the product’s email.",
      },
      {
        title: "One list for everything",
        detail:
          "Sending marketing to every sign-up regardless of country or consent, or mixing release notes into security notices, creates legal exposure and complaints that hurt delivery for every message.",
      },
      {
        title: "Optimizing for opens",
        detail:
          "Privacy features in mail apps inflate opens. Onboarding should be judged on activation and conversion to paid, ideally against a holdout group.",
      },
    ],
    measures: [
      "Trial-to-paid conversion for users in usage-triggered onboarding",
      "Activation within the trial, against a holdout group",
      "Spam complaint rate on marketing sends",
      "Failed payments recovered by dunning emails",
      "Expansion revenue from accounts in the upgrade flow",
    ],
    faqs: [
      {
        q: "Which email platform works best for SaaS?",
        a: "One that accepts product events and account-level data cleanly, such as Customer.io, HubSpot, Braze or Iterable. The right choice depends on your data setup and who builds the messages, so we look at both first.",
      },
      {
        q: "Do we need consent to email people who sign up for a trial?",
        a: "For messages about the account they created, generally no. For marketing, it depends on where they are: the US allows opt-out under CAN-SPAM, while EU and UK rules generally need prior consent. Have your counsel confirm the approach for your markets.",
      },
      {
        q: "Should sales or marketing send the onboarding emails?",
        a: "Marketing automation for self-serve accounts, and a salesperson’s own messages once an account is owned. The handoff rule should live in the systems, so nobody receives both.",
      },
    ],
  },
  {
    service: "cro",
    industry: "b2b-saas",
    metaTitle: "SaaS Conversion Rate Optimization for Paid Accounts",
    metaDescription:
      "SaaS conversion rate optimization on the pricing page, sign-up and trial, measured in paid accounts and qualified pipeline rather than sign-ups that never pay.",
    primaryQuery: "saas conversion rate optimization",
    updated: "2026-12-18",
    lead:
      "A software site can double its sign-ups without adding a dollar of revenue. SaaS conversion work starts at the pricing page and the sign-up flow, and judges every change by the paid accounts and qualified deals it produces weeks later.",
    angle: [
      "The conversion that matters in software happens after the website: a trial becomes a paying workspace two to four weeks on, or a demo becomes a qualified opportunity. Optimizing for form fills rewards changes that bring in more people who will never pay, such as removing every qualifying question or hiding the price. Each test needs a primary metric that reaches into the product or the CRM, which means sign-up events carry the experiment variant through to billing and to the opportunity record.",
      "Traffic is usually thinner than in retail. A pricing page with a few thousand visitors a month cannot support a test of button colors; it can support a test of what the page asks for, such as a card at sign-up or not, a trial or a demo for larger teams, or annual pricing shown first. Fewer, larger tests and research between them (session recordings, sales call notes, cancellation reasons) do more than a queue of small tweaks.",
      "Larger buyers stall on questions the site could answer. Procurement and security teams want the SOC 2 report, data residency, single sign-on and a sample contract before they will let a trial matter. A pricing page that hides those behind “Contact us” pushes serious accounts into a slow email thread; a trust center that releases the report under a click-through NDA, and a route to sales that books a call on the spot, keeps them moving.",
    ],
    priorities: [
      {
        title: "Variant carried from sign-up to billing",
        detail:
          "Experiment and variant stored on the user and the account, so a test is judged on paid conversion and opportunity creation, not on the sign-up count alone.",
      },
      {
        title: "Pricing page research before tests",
        detail:
          "Recordings, the questions sales hears about price, and what churned customers say they expected, turned into a short list of large, testable changes.",
      },
      {
        title: "Two paths, matched to team size",
        detail:
          "A trial that starts in minutes for small teams, and for larger ones a route that qualifies, books a call and answers security review without a week of email.",
      },
      {
        title: "Activation inside the trial",
        detail:
          "The first-run experience treated as part of the funnel: the empty state, the first integration and the invite to a colleague tested like any page.",
      },
    ],
    pitfalls: [
      {
        title: "Calling a winner on sign-ups",
        detail:
          "A variant that lifts trials and lowers trial-to-paid can lose money. The decision waits until enough of the cohort has reached the end of its trial.",
      },
      {
        title: "Tests too small for the traffic",
        detail:
          "Copy tweaks on a low-traffic page run for months without a clear result, or end early on noise and ship a change that did nothing.",
      },
      {
        title: "Hiding the hard questions",
        detail:
          "Leaving price, limits and security documents off the site does not keep buyers in the funnel; it sends them to a competitor whose page answers them.",
      },
    ],
    measures: [
      "Pricing page visitor to paid account conversion rate",
      "Trial-to-paid rate by sign-up path",
      "Demo requests that become qualified opportunities",
      "Tests run to a conclusive result",
      "Time from security review request to closed-won opportunity",
    ],
    faqs: [
      {
        q: "Should we ask for a credit card to start a trial?",
        a: "It is a real trade-off: asking for a card usually means fewer trials with a higher share converting, and not asking means more trials with a lower share. Which one produces more paid accounts depends on your product and buyers, so it is worth testing on paid conversion.",
      },
      {
        q: "We have low traffic. Can CRO still work?",
        a: "Yes, with larger changes, longer tests and more research between them. Some decisions are better made from interviews and recordings than from a test that cannot reach a clear result.",
      },
      {
        q: "Which tools do you use for experiments?",
        a: "Whatever fits your stack: a client-side tool for page tests, feature flags or server-side experiments for sign-up and in-product changes, and your analytics and CRM to read results.",
      },
    ],
  },
  {
    service: "marketing-automation",
    industry: "b2b-saas",
    metaTitle: "Marketing Automation for SaaS: Scoring, Routing, Handoff",
    metaDescription:
      "Marketing automation for SaaS that scores fit and product usage, routes qualified leads to the right rep with context, and keeps the CRM clean enough to trust.",
    primaryQuery: "marketing automation for saas",
    updated: "2026-12-18",
    lead:
      "A software company’s best lead is often already using the product. Marketing automation for SaaS reads fit and product usage together, decides who sales should call, and hands each lead over with the reason attached.",
    angle: [
      "Classic lead scoring was built for gated downloads and webinar attendance, and it fills a sales queue with students and competitors. In a product-led or hybrid motion, the stronger signals come from inside the trial: a team invited colleagues, connected the integration the product depends on, or hit a plan limit. Those only mean something next to fit, such as company size, industry and the role of the person acting, so a score has two parts and the handoff rule needs both.",
      "Routing is where most handoffs fail. A lead from a company that already has an open opportunity should go to that owner, not to a new rep by round robin. A sign-up with a personal address needs matching to its company before it is scored. Territory, segment and existing accounts decide the owner; the task the rep receives should say which signals fired, which pages were read and whether the account has already asked for the security review.",
      "The CRM has to stay worth trusting. Product data reaches HubSpot or Salesforce through a sync or the data warehouse, and every new automation can create duplicates, overwrite fields sales maintains or change lifecycle stages nobody meant to change. Rules are reviewed with sales operations before they go live, AI enrichment and summaries are checked before they write to records, and sales rejections come back with a reason so the scoring model gets better rather than louder.",
    ],
    priorities: [
      {
        title: "A score with fit and usage kept apart",
        detail:
          "Firmographic and role fit scored separately from product and buying signals, with decay, so a perfect-fit company that went quiet does not outrank an active team.",
      },
      {
        title: "Lead-to-account matching before routing",
        detail:
          "Every new lead matched to its company and any open opportunity first, then routed by territory and segment to the person who already owns the relationship.",
      },
      {
        title: "Handoffs that carry the context",
        detail:
          "The rep’s task names the signals that fired, the pages read and any security or procurement request, so the first call starts where the buyer is.",
      },
      {
        title: "A feedback loop from sales",
        detail:
          "Accepted and rejected handoffs recorded with reasons, and the scoring model reviewed against which leads became pipeline.",
      },
    ],
    pitfalls: [
      {
        title: "Points for activity that means nothing",
        detail:
          "Email opens, blog visits and webinar registrations inflate scores, so sales learns to ignore the queue entirely.",
      },
      {
        title: "Round robin that ignores the account",
        detail:
          "A new lead from an existing customer or an open deal sent to a different rep confuses the buyer and starts an internal argument.",
      },
      {
        title: "Automations nobody owns",
        detail:
          "Workflows added over years that overwrite each other’s fields and change lifecycle stages, until nobody trusts what the CRM says.",
      },
    ],
    measures: [
      "Time from a qualifying signal to the first sales touch",
      "Handoffs rejected by sales, by reason",
      "Lead-to-opportunity conversion by score band",
      "Pipeline from product-qualified leads",
      "Sync errors and duplicate records created",
    ],
    faqs: [
      {
        q: "What is a product-qualified lead?",
        a: "A user or account whose behavior in the product, such as inviting teammates or connecting a key integration, suggests they are ready for a sales conversation, combined with a company that fits who you sell to.",
      },
      {
        q: "Do you work in HubSpot or Salesforce?",
        a: "Both, along with the tools around them: product analytics, enrichment, routing and workflow tools such as n8n. We fit the automation to the CRM your sales team already uses.",
      },
      {
        q: "Where does AI help in marketing automation?",
        a: "Summarizing an account’s product activity for the rep, enriching records and drafting follow-ups. Each runs with rules about what it can write, and a person reviews anything that reaches a buyer.",
      },
    ],
  },
  {
    service: "web-design",
    industry: "fintech",
    metaTitle: "Fintech Website Design With Disclosures Built In",
    metaDescription:
      "Fintech website design with APY and APR terms, the partner bank and Member FDIC where regulators expect them, accessible pages and applications kept private.",
    primaryQuery: "fintech website design",
    updated: "2026-12-18",
    lead:
      "A fintech website is read twice: by people deciding whether to trust an app with their money, and by the compliance team at the partner bank. Fintech web design serves customers and compliance reviewers from the first draft, so a new product page can ship without a scramble over disclosures.",
    angle: [
      "Disclosures are part of the layout, not a footer to fill in later. A savings page that states a rate has to call it the annual percentage yield, say whether it can change and carry the conditions that affect it; a card page that states a rate has to call it the APR and show whether it is variable, with the full terms table in the application. Those lines must be clear and conspicuous, which rules out the pale gray microcopy many templates use. Designing the rate and its terms as one component, fed from a single dated rate source, keeps every page consistent when the rate moves.",
      "A fintech is not a bank, and the site has to say so in the right places. Deposit products name the partner bank that holds the money and carry “Member FDIC” with them; the card, investing or rewards features, which deposit insurance does not cover, stay visibly separate from that statement. FDIC rules on misrepresenting deposit insurance apply to the fintech itself, and the partner bank’s program agreement usually sets exact wording and requires its review before launch.",
      "Accessibility and privacy carry more weight here than on most sites. Applicants include older customers, people using screen readers and people on old phones with slow connections; the application flow, error messages and rate tables need to work with a keyboard and a screen reader to WCAG 2.2 AA. And what an applicant types is nonpublic personal information under the Gramm-Leach-Bliley Act: it should never reach analytics or advertising pixels, which shapes how the forms and tracking are built.",
    ],
    priorities: [
      {
        title: "Rates and terms as one component",
        detail:
          "APY and APR shown with their names, the variable-rate notice and the as-of date, read from one rate source and placed beside every claim that mentions them.",
      },
      {
        title: "Partner bank and FDIC placement agreed early",
        detail:
          "Which products carry Member FDIC, where the partner bank is named and how non-deposit features are kept apart, settled with compliance before page design starts.",
      },
      {
        title: "An application flow built for everyone",
        detail:
          "Labeled fields, errors announced to screen readers, a full keyboard path and plain language, tested with assistive technology as well as automated checks.",
      },
      {
        title: "Measurement that never sees personal data",
        detail:
          "Application steps tracked as events without names, Social Security numbers, account numbers or balances, and ad pixels kept off the application entirely.",
      },
    ],
    pitfalls: [
      {
        title: "Member FDIC next to everything",
        detail:
          "Placing the FDIC statement in a global header or beside the card implies insurance on products it does not cover.",
      },
      {
        title: "Rates hard-coded into pages",
        detail:
          "A rate typed into a hero, a comparison table and an email template drifts out of date in one place, and the page that is wrong is the one a regulator or reporter finds.",
      },
      {
        title: "Disclosures styled to disappear",
        detail:
          "Tiny, low-contrast footnotes fail accessibility checks and the clear-and-conspicuous standard at the same time.",
      },
    ],
    measures: [
      "Application completion from product pages",
      "Pages with a current compliance approval",
      "Core Web Vitals on rate and application pages",
      "Accessibility errors on the application flow",
      "Funded accounts from site sign-ups",
    ],
    faqs: [
      {
        q: "Does our partner bank have to approve the website?",
        a: "Usually, yes. Most bank partnership agreements require the bank’s compliance team to review marketing that describes its products, and they often specify the disclosure wording. We build that review into the project plan.",
      },
      {
        q: "Where should “Member FDIC” appear on a fintech site?",
        a: "With the deposit products it applies to, alongside the partner bank’s name, and kept apart from features deposit insurance does not cover, such as a credit card or investments. Your compliance team and the bank confirm the exact placement.",
      },
      {
        q: "How do you make a fintech site accessible?",
        a: "We design and build to WCAG 2.2 AA, test with screen readers and keyboard navigation as well as automated tools, and give rate tables, forms and error messages particular attention.",
      },
      {
        q: "Can we use analytics and ad pixels on the application?",
        a: "Analytics, yes, with events that carry no personal information. Advertising pixels belong on marketing pages only; keeping them off the application avoids sending applicant data to ad platforms.",
      },
    ],
  },
];
