import type { ComboPage } from "./types";

/**
 * Paid media and web design for law firms, dental and medical practices and
 * real estate. Each entry is written for its pairing: the platform policies,
 * professional rules and systems that change the work in that industry.
 */
export const combosB: ComboPage[] = [
  {
    service: "paid-media",
    industry: "law-firms",
    metaTitle: "Law Firm PPC: Google Ads and LSA Built Around Intake",
    metaDescription:
      "PPC for law firms: Google Ads and Local Services Ads that bid on signed cases from intake, with every ad checked against your state bar’s advertising rules.",
    primaryQuery: "law firm ppc",
    updated: "2026-12-24",
    lead:
      "Someone who needs a lawyer tonight calls one of the first firms they see. In legal search, the contest is decided after the click: who answers, who clears conflicts quickly, and who signs the case.",
    angle: [
      "Legal clicks are among the most expensive in search, and most of them never become a matter. Callers need a practice area the firm doesn’t handle, live in another state, or are existing clients asking about a hearing date. An account that bids on calls or form fills learns to buy more of all of them. The correction lives in intake: each paid inquiry carries its click identifier from the first call, through the conflict check and the consultation, to the signed engagement, which goes back to Google Ads as an offline conversion holding only the click, the stage and a fee value. Nothing about the matter leaves the firm.",
      "Every ad is lawyer advertising, so every headline answers to the rules of each state where the firm’s lawyers are licensed. Most states, following the ABA Model Rules, prohibit misleading claims; many restrict “expert” and “specialist” to certified lawyers and limit how past results may be described, and some, Florida and Texas among them, require many advertisements to be filed with the bar for review, although Florida has exempted text-only search ads from filing since October 2026. The platforms add their own layer. Local Services Ads check the bar license of each lawyer in the practice advertised and verify the owner’s identity before a firm can appear, and Meta’s personal attributes policy rules out ads that tell the viewer they have been arrested or injured.",
    ],
    priorities: [
      {
        title: "Intake stages imported as conversions",
        detail:
          "Click identifiers captured on every tracked call and form, carried through the intake system’s stages, and signed engagements imported into Google Ads. The import holds a click, a stage and a fee value, never a name, a charge or a fact of the case.",
      },
      {
        title: "Campaigns by practice and urgency",
        detail:
          "A DUI arrest at two in the morning and an estate plan someone has postponed for a year don’t share a budget. Each practice gets its own campaign, landing page and schedule, and search ads show the phone number, through a call asset, only while a person or a trained answering service picks up.",
      },
      {
        title: "Ad copy reviewed against the bar rules",
        detail:
          "Headlines, assets and landing pages checked for unverifiable comparisons, “expert” without certification, results language and missing disclaimers, then filed for bar review wherever the firm’s states require it, before anything serves.",
      },
      {
        title: "Local Services Ads worked as a lead source",
        detail:
          "Practice categories limited to the matters the firm takes, service areas limited to where it is licensed, hours that match the intake desk, and quick replies to message leads. Google now issues credits automatically and no longer credits a lead for the wrong practice or the wrong area, so the settings have to keep those out.",
      },
    ],
    pitfalls: [
      {
        title: "Broad match on the word “lawyer”",
        detail:
          "Loose terms bring in law students, job seekers, people hoping for free advice and matters the firm doesn’t handle. Phrase and exact match on matter-specific searches, and a negative list grown from the search terms report, keep the budget on cases.",
      },
      {
        title: "Remarketing in sensitive practices",
        detail:
          "Following someone across the web after they read a DUI, bankruptcy or divorce page announces their situation to anyone near their screen. Google’s personalized advertising policy also bars remarketing lists in ads for criminal defense, bankruptcy and divorce services, so in those practices remarketing stays off.",
      },
      {
        title: "Paid calls that reach voicemail",
        detail:
          "Arrests and accidents happen at night and on weekends. A call from an ad that rings out at those hours hands the case to the next firm on the page and still costs the click.",
      },
    ],
    measures: [
      "Cost per signed case, by practice area",
      "Signed matters by campaign, recorded in intake",
      "Paid inquiries that reach a consultation, from intake",
      "Answer rate on paid calls, nights and weekends included",
      "Local Services Ads leads outside the practice or the service area, and what they cost",
    ],
    faqs: [
      {
        q: "Is Google Ads worth it for a law firm?",
        a: "It depends on what a typical case is worth to the firm against what it costs to sign one. That figure comes from intake records, not the ad account, so we work it out by practice area before recommending a budget. Practices where fees are small and clicks are expensive may be better served by local search and referrals.",
      },
      {
        q: "Do we need Local Services Ads as well as search ads?",
        a: "In most legal categories where Google offers them, both have a place. Local Services Ads sit above the other results and bill per lead; search ads give control over which matters, towns and hours you pay for. Budgets move between them on cost per signed case.",
      },
      {
        q: "Can our ads mention case results?",
        a: "The rules differ by state. Some allow results that are verifiable and carry a disclaimer; others restrict them sharply. Ad character limits rarely leave room for the context the rules require, so results, where allowed at all, belong on a landing page that can carry it.",
      },
      {
        q: "What do you send back to Google about the people who call?",
        a: "A click identifier, the stage the inquiry reached and, if you choose, a fee value. No names, charges, injuries or other facts of the matter. Offline conversion imports work without them.",
      },
    ],
  },
  {
    service: "paid-media",
    industry: "dental-medical-practices",
    metaTitle: "Dental PPC: Google Ads for Implants and New Patients",
    metaDescription:
      "Dental PPC judged on booked consults and accepted treatment: implant and emergency campaigns kept apart, tracking without health details, no retargeting.",
    primaryQuery: "dental ppc",
    updated: "2026-12-24",
    lead:
      "A dental ad account runs two businesses at once. Emergencies and new patients book within the hour; implant and aligner cases take weeks of thought and a consultation before anyone says yes.",
    angle: [
      "The second business carries the economics. One full-arch implant case can be worth more than years of a family’s checkups, and the searches behind it are costly and contested. Judging those campaigns on form fills rewards the cheapest leads; judging them on booked consultations, and then on treatment accepted in the practice management system, shows which searches bring patients who go ahead. Emergency campaigns work to a different clock: search ads with call assets, a tight radius around the office, and a schedule that matches when the front desk can still fit someone in today.",
      "Tracking is where dental advertising most often goes wrong. HHS has warned that pixels on booking pages, forms and patient portals can pass protected health information to ad platforms, and although a federal court vacated part of that guidance in 2024, what a patient types into a booking form is still protected. Google’s personalized ads policy restricts targeting on health, and Meta limits the events some health advertisers can share and optimize toward. The setup we propose, for your counsel to approve, is a minimal signal sent from the server (a consultation was booked, with no reason for the visit) and no retargeting by treatment page. Ad copy answers to the state dental board, whose rules decide who may advertise as a specialist.",
    ],
    priorities: [
      {
        title: "Campaigns by treatment and urgency",
        detail:
          "Implants, clear aligners, emergencies and general new patients each get their own campaign, budget, landing page and measure of success, so an emergency call never competes with a full-arch consult for the same dollars.",
      },
      {
        title: "Conversions that carry no health details",
        detail:
          "A server-side event that says a consultation was booked or treatment was accepted, keyed to the ad click and nothing more. Visit reasons, insurance and names stay in the practice’s systems, and any vendor that touches patient data signs a business associate agreement first.",
      },
      {
        title: "Accepted treatment fed back to bidding",
        detail:
          "When a consult ends in accepted treatment, the practice management system records it and the value is imported against the original click, so the account learns which searches bring cases that actually start.",
      },
      {
        title: "Landing pages that answer the cost question",
        detail:
          "What the consultation includes, from the exam to the imaging, how financing works, which dentist provides the treatment, and before-and-after photos only from patients who gave written authorization.",
      },
    ],
    pitfalls: [
      {
        title: "Retargeting by treatment page",
        detail:
          "A list built from visitors to the implant or sedation page follows people across the web on the strength of a health interest. Google’s personalized advertising policy bars remarketing lists in ads for surgical procedures, patients dislike being followed, and the practice would gain little from one.",
      },
      {
        title: "Coupon offers that fill the form queue",
        detail:
          "Free whitening or a cut-price exam brings leads who wanted the offer, not a dentist. The cost per lead looks excellent until the schedule shows how few return.",
      },
      {
        title: "Ad pixels inside the booking flow",
        detail:
          "A standard conversion tag on the scheduling widget or the medical history form can send what patients typed straight to an ad platform. Conversions move to the server, and the booking flow carries no advertising tags.",
      },
    ],
    measures: [
      "Cost per booked consult, by treatment",
      "Paid patients who accept treatment at the consult appointment",
      "Same-day new-patient appointments from calls on search ads",
      "Answer rate on paid calls during office hours",
      "Ad disapprovals and health-policy limits",
    ],
    faqs: [
      {
        q: "Can a dental practice advertise on Meta?",
        a: "Yes, with care. Ads can’t imply the viewer has a dental problem, booking pages shouldn’t carry the pixel, and Meta may limit which conversion events a health advertiser can use. It works best for awareness of a new office, aligners and other elective care, with search doing the high-intent work.",
      },
      {
        q: "Is tracking conversions from ads a HIPAA problem?",
        a: "It can be, so we plan the setup around that risk. The signal sent to the ad platform leaves out the reason for the visit, and the systems that do hold it are covered by business associate agreements. Your privacy officer and counsel make the final call on the setup, and we document it for them.",
      },
      {
        q: "Should we bid on “dentist near me”?",
        a: "For new patients within a sensible radius, usually yes, in its own campaign. Those searches lean toward checkups and urgent visits, so they are judged on new-patient appointments, not on implant consultations.",
      },
      {
        q: "Can we advertise implants if our dentist isn’t a specialist?",
        a: "Many general dentists place implants. How that is described is governed by your state dental board, so ads say what the dentist does and has trained in rather than claiming a specialty the rules don’t allow.",
      },
    ],
  },
  {
    service: "web-design",
    industry: "law-firms",
    metaTitle: "Law Firm Website Design for Intake, Speed and Bar Rules",
    metaDescription:
      "Law firm website design: practice pages and attorney bios clients read first, intake forms that protect confidentiality, templates that carry bar rules.",
    primaryQuery: "law firm website design",
    updated: "2026-12-17",
    lead:
      "People seldom call a lawyer cold. They read the practice page and the attorney’s bio first, usually on a phone and often late at night, and decide from those whether to get in touch.",
    angle: [
      "A firm’s website is lawyer advertising under the rules of each state where its lawyers practice, and that shapes the build. The rules also change. In June 2026 New York dropped the words “Attorney Advertising” and now asks for the name and contact details of a lawyer or firm responsible for the content; other states regulate testimonials, dramatizations and the words “expert” and “specialist.” When those statements live in the page templates, a change is made once, and every new practice page and bio inherits it, rather than depending on someone remembering at publish time.",
      "Confidentiality starts at the contact form. Under Rule 1.18, what a prospective client tells a firm can disqualify it from representing the other side, and a free-text box that invites the whole story collects it before anyone has run a conflict check, sometimes from someone whose interests run against an existing client. ABA Formal Opinion 10-457 addressed exactly this kind of website inquiry. The form asks for what intake needs to check conflicts and call back, says plainly that contacting the firm doesn’t create an attorney-client relationship, and lands in the intake system instead of a shared inbox. Around that sits the rest of a good firm site: practice pages written in the words clients use, bios with real admissions and courts, fast pages on a phone, and accessibility for readers who use screen readers and magnification.",
    ],
    priorities: [
      {
        title: "Intake forms that hold back the story",
        detail:
          "Names of the people involved for the conflict check, a phone number, the best time to call and the practice area. Case details wait until conflicts clear, and the disclaimer sits beside the button, not in the footer.",
      },
      {
        title: "Required statements built into templates",
        detail:
          "The responsible lawyer or firm and how to reach them, disclaimers on past results, any label a state asks for and jurisdiction notices, set per state in the templates, so a page written next year carries them without anyone checking a list.",
      },
      {
        title: "Practice pages in the client’s words",
        detail:
          "Someone whose work permit is about to lapse searches in those words, not in form numbers. Each page answers the question as it is asked, explains how such a matter usually unfolds and names the lawyer who handles it, in every language the firm works in.",
      },
      {
        title: "Bios that hold up to scrutiny",
        detail:
          "Admissions, courts, certifications where they exist, publications and languages, written once and kept consistent with bar directories and Business Profiles. Photographs of the actual lawyers in the actual office.",
      },
    ],
    pitfalls: [
      {
        title: "Inquiries in a shared mailbox",
        detail:
          "When messages from prospective clients land in an inbox the whole office reads, confidential information spreads further than it needs to, and the reply slows.",
      },
      {
        title: "Results and testimonials added in a hurry",
        detail:
          "A verdict page or a quote from a client published without the disclaimer or consent the firm’s states require turns the website into a disciplinary exhibit.",
      },
      {
        title: "A theme loaded with plugins",
        detail:
          "Page builders, sliders, chat widgets and tracking scripts stacked on a generic theme make practice pages slow on phones and leave more software to patch on a site that holds client inquiries.",
      },
    ],
    measures: [
      "Consultation requests by practice page",
      "Inquiries reaching intake with conflict-check details complete",
      "Core Web Vitals and accessibility on practice and bio pages",
      "Time to publish a new practice page with its disclaimers",
    ],
    faqs: [
      {
        q: "Does our website count as attorney advertising?",
        a: "In most states it does, along with the bios and blog on it. The specific requirements differ, from labels to filing rules to limits on testimonials, so the templates are set up for the states your lawyers are licensed in, and your ethics counsel has the final word.",
      },
      {
        q: "Should our site be in more than one language?",
        a: "Yes, if the people you represent read in more than one. That means full pages written or reviewed by fluent speakers rather than a machine-translation switch, each marked with its language for search engines, and the required advertising statements and disclaimers carried into every version.",
      },
      {
        q: "Should a law firm website have live chat?",
        a: "It can help with inquiries after hours, but it raises the same confidentiality question as a form. Chat scripts gather contact and conflict information only, and whoever staffs the chat, in-house or a vendor, works under a confidentiality agreement and hands off to intake.",
      },
      {
        q: "Which platform should a law firm site be built on?",
        a: "WordPress remains common and is fine when kept lean; a headless CMS suits firms with many offices or practice areas and a team that publishes often. The choice follows who edits the site and what it must connect to, chiefly the intake system.",
      },
      {
        q: "Will a redesign cost us our search rankings?",
        a: "Expect some movement for a few weeks while Google reads the new pages. Planning keeps it short: every existing URL mapped and redirected, practice pages kept or improved rather than merged away, and Search Console watched closely after launch for pages that drop out.",
      },
    ],
  },
  {
    service: "web-design",
    industry: "dental-medical-practices",
    metaTitle: "Dental Website Design With Online Booking Built In",
    metaDescription:
      "Dental website design with online booking tied to your schedule, insurance and cost answers patients want, and forms and tracking that keep health data private.",
    primaryQuery: "dental website design",
    updated: "2026-12-17",
    lead:
      "Most new patients meet a practice on its website before they meet anyone at the front desk, and many would rather book there than call. A practice’s site has to answer a new patient’s questions and take the appointment.",
    angle: [
      "Patients arrive with practical questions: do you take my plan, what does a visit cost without insurance, can I be seen this week, who is the dentist. A dental site that answers those high on every page, and offers booking connected to the practice’s real schedule, becomes the new-patient desk that never closes. Pages for implants, aligners or sedation then carry the longer decision: who the treatment suits, what the visits involve, how cost and financing work and who provides the care.",
      "The site also sits on top of protected health information. Booking widgets, medical history forms and patient portals collect it, and HHS has warned covered entities about tracking technologies on exactly those pages. The safer build keeps ad pixels and session recording off them, sends forms through tools covered by a business associate agreement rather than plain email, and asks for written authorization before any patient’s photo appears. Accessibility belongs to the same duty of care: HHS’s 2024 Section 504 rule sets WCAG 2.1 AA as the standard for the websites of providers that receive HHS funding, Medicaid included.",
    ],
    priorities: [
      {
        title: "Booking tied to the real schedule",
        detail:
          "Online scheduling that reads openings from the practice management system or a connected booking tool, offers visit types for new and existing patients, and leaves same-day emergency slots for the front desk to fill.",
      },
      {
        title: "Insurance and cost, answered plainly",
        detail:
          "In-network plans, an in-house membership plan for patients without insurance, financing options and what a new-patient visit includes, kept current by the person at the front desk rather than a ticket to a developer.",
      },
      {
        title: "Treatment pages for elective care",
        detail:
          "Implants, aligners, veneers and sleep appliances each explained for the patient weighing them, with the dentist who provides the treatment named and real photographs used only with signed consent.",
      },
      {
        title: "Forms and tags reviewed for health information",
        detail:
          "Every form, widget and script audited before launch: what it collects, where it sends it, and whether a business associate agreement covers the destination. Analytics on booking pages limited to page views.",
      },
    ],
    pitfalls: [
      {
        title: "A template shared with hundreds of practices",
        detail:
          "Vendor templates often ship the same treatment copy to every client, so the site sounds like everyone else and gives search engines little reason to prefer it.",
      },
      {
        title: "Medical history by email",
        detail:
          "A contact form that emails health questionnaires to the front desk inbox sends protected information through a channel that was never set up to carry it.",
      },
      {
        title: "Booking that is really a request form",
        detail:
          "A “book online” button that sends an email and waits for a callback is slower than phoning. Patients who wanted to book now book with the practice down the road.",
      },
    ],
    measures: [
      "Online appointments booked from the site, by visit type",
      "Calls and forms from treatment pages",
      "Core Web Vitals on phones for booking and treatment pages",
      "Time to publish a change to insurance plans or hours",
    ],
    faqs: [
      {
        q: "Can patients book online through our practice software?",
        a: "Usually. Most practice management systems either include online scheduling or connect to booking tools that read and write the schedule. We confirm what yours supports, which visit types can be self-booked, and how the front desk keeps control of the chairs.",
      },
      {
        q: "Does our website need to be HIPAA compliant?",
        a: "The parts that collect or pass on patient information do: forms, booking, portals and anything that sends data to a vendor. Marketing pages carry less risk, but tracking on them is still reviewed so nothing about a patient’s health leaves the practice by accident.",
      },
      {
        q: "Should we show before-and-after photos?",
        a: "They help patients weighing elective treatment, provided each patient signed an authorization for that use, the photos are your own cases and nothing is retouched in a way that changes the result.",
      },
    ],
  },
  {
    service: "web-design",
    industry: "real-estate",
    metaTitle: "Real Estate Website Design With IDX Search and Lead Routing",
    metaDescription:
      "Real estate website design for brokerages and teams: IDX search within MLS rules, neighborhood pages written for fair housing, and leads sent to your CRM.",
    primaryQuery: "real estate website design",
    updated: "2026-12-24",
    lead:
      "Buyers already carry Zillow, Realtor.com and Redfin in their pockets. A brokerage site earns a visit by knowing the local market better than a portal can, and by getting every inquiry to an agent while it is still warm.",
    angle: [
      "Listing search is expected, and its rules come from the MLS. An IDX feed may only show listings the way the MLS’s display rules allow: the listing brokerage credited on each one, data refreshed as the MLS requires, some fields and sold information held back where the rules say so. Within those limits, the design work is a search that stays quick on a phone despite heavy photos and maps, saved searches and alerts that bring buyers back, and listing pages served as real pages a search engine can read instead of a framed widget.",
      "Everything written about a neighborhood falls under the Fair Housing Act. Describing who an area suits, such as young families or professionals, can read as steering buyers toward or away from protected groups, and HUD has pursued advertising that states a preference. HUD said in April 2026 that sharing crime data is not a violation by itself, but state law can be stricter, so opinions about safety stay off the page. Neighborhood pages describe the place itself (parks, commute times, recent sales, school boundaries linked to the district’s own lookup), carry the Equal Housing Opportunity logo, and get the same review a listing ad would. When the site’s campaigns run on Meta, they run in the housing special ad category, which removes age, gender and ZIP code targeting.",
    ],
    priorities: [
      {
        title: "IDX that follows the MLS rules",
        detail:
          "A feed provider chosen for indexable listing pages on the brokerage’s own domain, with listing attribution, disclaimers and refresh handled as the MLS requires, and the compliance contact at the MLS consulted before launch.",
      },
      {
        title: "Neighborhood pages built on facts",
        detail:
          "Each area described by what can be checked: parks, transit, commute times, price ranges and recent sales, with schools linked to the district rather than characterized, and every page reviewed for fair housing language.",
      },
      {
        title: "Leads routed with their context",
        detail:
          "A registration, a saved search or a showing request sent to the team’s CRM with the listings viewed and the areas searched, assigned by area or rotation, so the agent’s first message can be specific.",
      },
      {
        title: "Agent pages that carry the brokerage",
        detail:
          "Bios with the areas each agent knows and the languages they speak, the brokerage name and license details as state license law requires, and recent sales only where the MLS allows them to be shown.",
      },
    ],
    pitfalls: [
      {
        title: "A portal imitation",
        detail:
          "A site that copies the portals’ search screens without their inventory or traffic loses on every count. Local knowledge, written well, is the part a portal can’t match.",
      },
      {
        title: "Registration before the first listing",
        detail:
          "Forcing sign-up before a buyer can see a single home sends them back to the portal. Ask once they want to save a search or see sold data the MLS keeps behind a login.",
      },
      {
        title: "Listing pages that sink the phone",
        detail:
          "Full-size photo galleries and a map that loads before anything else make search pages crawl on mobile data, which is where most home searches start.",
      },
    ],
    measures: [
      "Registered buyers and sellers from the site, by entry page",
      "Signed buyer agreements traced to a site inquiry",
      "Saved searches and listing alerts created",
      "Core Web Vitals on listing and search pages, on phones",
      "Home valuation requests by neighborhood page",
    ],
    faqs: [
      {
        q: "Should our listings live on our own domain?",
        a: "Yes, where your IDX provider and MLS allow it. Listing and neighborhood pages on the brokerage’s domain build its search presence; listings framed in from a vendor’s domain build the vendor’s.",
      },
      {
        q: "Can we write about local schools?",
        a: "You can link to official sources, such as the district’s boundary lookup and the state’s published school reports, and state facts like which district serves an address. HUD said in April 2026 that discussing school quality does not by itself violate the Fair Housing Act, but state law can be stricter, and a comment on schools that reads as a comment on who lives there can still be used as evidence of discrimination.",
      },
      {
        q: "Do we need our own site if we pay for portal leads?",
        a: "Portal leads are rented and often shared with other agents. A site with real local content and saved searches builds an audience the brokerage keeps, and it’s where sellers go to check you out before they list.",
      },
      {
        q: "Which CRM can the site send leads to?",
        a: "Most real estate CRMs, including Follow Up Boss, Lofty and BoldTrail (formerly kvCORE), accept leads through an API or by email parsing. The connection carries the listings viewed and the search criteria, not only a name and number.",
      },
    ],
  },
];
