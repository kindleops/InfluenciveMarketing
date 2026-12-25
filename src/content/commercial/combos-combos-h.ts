import type { ComboPage } from "./types";

/**
 * Service × industry pages, batch four (h): social media for law firms and
 * for home service contractors, content marketing for healthcare, marketing
 * automation for real estate and AI automation for professional services
 * firms. Each is written for its pairing; none shares copy with another page
 * or with the parent service and industry pages. Rules that vary by state
 * are stated as such, and the firm's own counsel has the final word.
 */
export const combosH: ComboPage[] = [
  {
    service: "social-media",
    industry: "law-firms",
    metaTitle: "Social Media Marketing for Law Firms, Within Bar Rules",
    metaDescription:
      "Social media for law firms: lawyer-led explainers checked against your state’s ad rules, replies that give no advice, and questions moved to private intake.",
    primaryQuery: "social media marketing for law firms",
    updated: "2026-12-18",
    lead:
      "A law firm’s posts are attorney advertising, and its comment section is where people describe their legal problems in public. Social media for law firms builds an audience with plain explanations from a lawyer on camera, and moves everyone who needs help into a private, conflict-checked intake.",
    angle: [
      "People look up lawyers on Instagram, TikTok, YouTube and LinkedIn long before they call one, usually after a short video answered a question they were nervous to ask: can my hours be cut after I complained, what happens at a first DUI hearing, who keeps the house. The firms that earn attention there explain one narrow question well, in plain language, with a lawyer on camera. Verdict graphics and stock photos of gavels do little; showing how the lawyer thinks does a lot, and it is what a prospective client remembers when they finally need help.",
      "Every one of those posts promotes the lawyer’s services, so the state’s professional conduct rules apply to it. Under the ABA Model Rules, which most states follow in some form, nothing may be false or misleading, including results presented so they create unjustified expectations; a lawyer may not claim to be certified as a specialist unless an approved body has certified them; and an advertisement must name at least one lawyer or the firm responsible for its content. States differ on the rest. Some require a label, disclaimers on past results or testimonials, copies of advertisements kept for a set period, or filing certain advertisements with the bar. The firm’s own state, and any state whose residents it targets, decide the checklist.",
      "Comments and messages carry the larger risk. A person who writes “I was fired yesterday, do I have a case?” under a video is asking for legal advice in public, and a specific answer can create expectations of a lawyer-client relationship before anyone has run a conflict check. Replies stay general and move the conversation to a private intake. Lawyers do not start conversations with people who have not asked: Model Rule 7.3 bars live person-to-person solicitation, and some states also regulate targeted written messages to people known to need legal help, which can include unprompted direct messages. A bad review is never answered with details of the matter; ABA Formal Opinion 496 says a lawyer generally may not reveal client information to respond to online criticism.",
    ],
    priorities: [
      {
        title: "One question per post, answered by a lawyer",
        detail:
          "Topics drawn from what intake staff hear on the phone, each answered in under a minute by a lawyer at the firm, with the general-information note and the responsible lawyer on every post.",
      },
      {
        title: "A review checklist built from your state’s rules",
        detail:
          "Every post checked before it is scheduled: no promised outcomes, no “specialist” or “expert” without certification, the responsible lawyer named, and any label, disclaimer, record or filing your state requires.",
      },
      {
        title: "Comment and message rules written with the firm",
        detail:
          "What staff may say in public, the private intake link every reply points to, who covers messages after hours, and what is never typed into a comment or a direct message.",
      },
      {
        title: "Inquiries followed into intake",
        detail:
          "Each message that becomes an inquiry logged in the intake system with the post it came from, so the firm sees which topics lead to consultations and signed matters.",
      },
    ],
    pitfalls: [
      {
        title: "Case results as content",
        detail:
          "Verdict and settlement graphics without context can create unjustified expectations, and many states require disclaimers on them or restrict them, especially next to client testimonials.",
      },
      {
        title: "Answering the legal question in the comments",
        detail:
          "A specific answer in public reads as advice to someone whose facts the firm does not know, and it invites details that belong in a confidential conversation after a conflict check.",
      },
      {
        title: "Replying to a bad review with the facts",
        detail:
          "Correcting a former client’s account by describing their matter can breach the duty of confidentiality. A short, general reply that offers to talk offline is the safer course.",
      },
    ],
    measures: [
      "Social inquiries that reach intake",
      "Signed matters by the post that started them",
      "Posts with a compliance approval on file",
      "Video views from viewers in the firm’s state",
      "Explainers saved or shared by followers",
    ],
    faqs: [
      {
        q: "Are law firm social media posts attorney advertising?",
        a: "Generally, yes, when they promote the firm’s services, and your state’s advertising rules apply to them. Purely personal posts and general commentary can be treated differently, but the line varies by state, so most firms treat everything on the firm’s accounts as advertising.",
      },
      {
        q: "Can lawyers answer legal questions in comments or direct messages?",
        a: "General information, yes. Advice on someone’s specific facts, no, at least not before a conflict check and an intake. Replies point people to a private form or a phone line, and the firm’s intake team takes it from there.",
      },
      {
        q: "Can we post case results and client reviews?",
        a: "Often, with conditions. Many states require disclaimers, prohibit presenting results in a misleading way or restrict testimonials, and some require the client’s consent. We build your state’s requirements into the review checklist, and the firm’s responsible lawyer makes the final call.",
      },
      {
        q: "Which platforms work best for a law firm?",
        a: "It depends on the practice. Consumer practices such as employment, family, immigration and personal injury find people through short videos on Instagram, TikTok, Facebook and YouTube. Business and estate practices often do better on LinkedIn and YouTube, where referral sources spend their time.",
      },
    ],
  },
  {
    service: "social-media",
    industry: "home-services",
    metaTitle: "Social Media Marketing for Home Services Contractors",
    metaDescription:
      "Social media for home service contractors: job photos posted with the owner’s OK, Nextdoor and Facebook group threads answered, and estimates traced to posts.",
    primaryQuery: "social media marketing for home services",
    updated: "2026-12-24",
    lead:
      "Homeowners choose a contractor the way they choose a dentist: they ask the neighbors. Social media for home services puts finished jobs where neighbors already talk, on Nextdoor, in local Facebook groups and on Instagram, and follows every question to a booked estimate.",
    angle: [
      "The decision is local and visual. A homeowner who needs a painter, a roofer or a plumber asks in a neighborhood group, scrolls a contractor’s photos to see whether the work looks careful, and reads how the company talks to people in the comments. The content that wins is the job itself: a before-and-after on a street they recognize, a crew prepping a porch properly, the owner explaining why the quote includes scraping and priming. Polished brand videos matter less than proof that the crew does good work a few blocks away, and that someone answers when a neighbor asks.",
      "That proof involves other people’s homes. Photos and video can show a house number, a license plate, a child’s bedroom or an interior the owner never meant to put online, so crews need a simple permission step and the habit of framing details out. Advertising rules reach social posts too: many states and some cities require a contractor’s license number in advertising, and the FTC treats a customer who posts in return for a discount or a gift as an endorser whose connection must be disclosed. The FTC’s 2024 rule on reviews bans fake reviews and incentives that depend on a review being positive; Google’s own policy goes further and does not allow incentives for reviews at all.",
      "Trade practice shows up on camera as well. In homes built before 1978, work that disturbs paint falls under the EPA’s lead-safe rules for renovation, repair and painting, and is done by a certified firm; a clip of power sanding old siding with no dust collection shows a practice those rules prohibit. A roofing video with no fall protection or an electrical post that skips the permit invites the wrong kind of comment. The check before a post goes out covers the work shown as much as the caption, because neighbors in the trade will notice.",
    ],
    priorities: [
      {
        title: "Job photos with permission and a shot list",
        detail:
          "A short written consent step for homeowners, and a shot list the crew can follow on site: before, during and after, house numbers and plates framed out, and the prep work shown.",
      },
      {
        title: "Neighborhood threads answered by someone who knows the work",
        detail:
          "Nextdoor threads answered from the company’s Business Page, which Nextdoor now requires for promoting a business in its main feed, and Facebook group and Instagram comments answered by the owner or the office, with prices kept for the estimate rather than guessed in public.",
      },
      {
        title: "License numbers and claims checked on every post",
        detail:
          "The license number where your state or city requires it, certifications shown only while current, and nothing the crew cannot back up, such as “insured” after a policy has lapsed.",
      },
      {
        title: "Estimates traced to the post",
        detail:
          "Each request logged in the field service system with the post or thread it came from, so the owner sees which jobs and neighborhoods bring in work.",
      },
    ],
    pitfalls: [
      {
        title: "Discounts for five-star reviews",
        detail:
          "Tying a coupon to a positive review breaks the FTC’s rule and Google’s policy, and a profile full of filtered reviews gets flagged or loses reviews.",
      },
      {
        title: "Prices quoted in the comments",
        detail:
          "A number typed under a photo becomes the number every neighbor expects, whatever the size, condition and access of their own house.",
      },
      {
        title: "Stock photos and borrowed before-and-afters",
        detail:
          "Images that are not the company’s own work mislead buyers, and neighbors who know the street notice.",
      },
    ],
    measures: [
      "Booked jobs from Nextdoor and Facebook group threads",
      "Estimate requests by the post that started them",
      "Reviews earned after completed jobs",
      "Neighbor recommendations on Nextdoor",
      "Job posts with homeowner permission on file",
    ],
    faqs: [
      {
        q: "Which social platforms matter most for contractors?",
        a: "Usually Facebook, including local groups, Nextdoor, and Instagram for visual trades such as painting, remodeling and landscaping. YouTube helps with longer explanations of systems like water heaters or heat pumps. Where your customers ask for recommendations decides the mix.",
      },
      {
        q: "Do we need the homeowner’s permission to post photos of their house?",
        a: "It is the right practice even where the law does not strictly require it, and it protects the relationship. We set up a simple written permission step and a shot list that keeps addresses, plates and interiors private.",
      },
      {
        q: "Can we give customers a discount for leaving a review?",
        a: "Not one that depends on the review being positive; the FTC prohibits that. Google does not allow incentives for reviews at all, so the safer route is to ask every customer at the right moment, with no reward attached.",
      },
      {
        q: "Should we post prices on social media?",
        a: "Ranges for standard work can help, labeled clearly as ranges. A specific quote belongs in the estimate, once someone has seen the size and condition of the job.",
      },
    ],
  },
  {
    service: "content-marketing",
    industry: "healthcare",
    metaTitle: "Healthcare Content Marketing, Reviewed by Clinicians",
    metaDescription:
      "Healthcare content marketing built on patients’ real questions, reviewed by your clinicians, kept current, and measured without health data reaching ad pixels.",
    primaryQuery: "healthcare content marketing",
    updated: "2026-12-18",
    lead:
      "Patients read about a symptom long before they book, and search engines and regulators hold health content to a higher standard than most. Healthcare content marketing answers the questions patients actually ask, has a clinician check every claim, and measures what it brings in without exposing who read what.",
    angle: [
      "The questions are already in the building. Front desk staff hear the same ones every day: whether a home sleep test is covered, what happens if CPAP does not work, whether a referral is needed first. Each is a page patients search for, and the answer the practice gives on the phone beats a generic article because it reflects the practice’s own process, the insurers it works with and how referrals actually arrive. A content program turns those calls, portal messages and new-patient forms into a list ranked by how often patients ask and how close the question sits to booking, then writes the answers in the words patients use.",
      "Accuracy carries more weight in medicine. Google’s guidelines for its search quality raters treat health as a topic where poor information can cause real harm, so a page should show who wrote it, which clinician reviewed it, when it was last reviewed and what sources support it. Treatment claims need evidence: the FTC expects health claims to rest on competent and reliable scientific evidence, and words like “cure” or “permanent” rarely survive a clinician’s review. Every piece carries its reviewer’s role and credentials and a date for its next review, so guidance does not quietly go out of date.",
      "Privacy shapes both the stories and the measurement. A patient’s story, photo or quote used in marketing needs a signed HIPAA authorization, not a verbal yes in the exam room. Analytics needs the same care. Tracking pixels that tell advertising platforms what a visitor read about a condition, along with an identifier, have drawn HHS guidance, FTC enforcement and class-action suits, and state laws such as Washington’s My Health My Data Act add rules of their own. A federal court narrowed part of the HHS guidance in 2024, but the cautious design has not changed: no advertising pixels on condition pages or appointment requests, and analytics set up so it never receives health details.",
    ],
    priorities: [
      {
        title: "Topics from the front desk and the portal",
        detail:
          "Questions patients ask by phone, in portal messages and on intake forms, logged without patient details and ranked by how often they come up and how close they sit to booking.",
      },
      {
        title: "Clinician review that fits a clinic day",
        detail:
          "Drafts written so a clinician can check them quickly: claims highlighted, sources linked and open questions marked, with the reviewer’s role and the review date published on the page.",
      },
      {
        title: "Patient stories only with authorization",
        detail:
          "A signed HIPAA authorization for any story, photo or quote, kept with the piece, and stories told in the patient’s own words rather than polished into testimonials.",
      },
      {
        title: "A next-review date on every published page",
        detail:
          "Coverage rules, treatment options and the practice’s own process checked again before they drift, with the page updated and the review date moved forward.",
      },
    ],
    pitfalls: [
      {
        title: "Ghostwritten pages with no clinical owner",
        detail:
          "Articles nobody qualified has checked carry wrong details, and a page that does not show who reviewed it gives readers and search engines little reason to trust it.",
      },
      {
        title: "Ad pixels on condition pages",
        detail:
          "Sending views of pages about sleep apnea, depression or fertility to an advertising platform, tied to a browser or a person, is the pattern regulators and plaintiffs have targeted.",
      },
      {
        title: "Promises in the headline",
        detail:
          "Claims in the style of “end snoring for good” overstate what treatment does for every patient, and they fail the evidence standard for health claims.",
      },
    ],
    measures: [
      "Appointment requests from readers of clinical articles",
      "Organic entrances to condition and treatment pages",
      "Clinician reviews outstanding on published pages",
      "Time from draft to clinician review",
      "Newsletter list growth from article readers",
    ],
    faqs: [
      {
        q: "Do our physicians have to write the content?",
        a: "No. Writers draft from short interviews, call notes and the practice’s own materials, and a clinician reviews each piece for accuracy. Their role and the review date appear on the page.",
      },
      {
        q: "Can we share patient success stories?",
        a: "Yes, with a signed HIPAA authorization that covers marketing use, and with claims limited to what that patient experienced. We keep the authorization with the piece and avoid presenting one result as typical.",
      },
      {
        q: "Can we use the Meta pixel or Google Ads tags on our health articles?",
        a: "We advise against advertising pixels on pages about conditions, treatments or appointments. Analytics can measure articles with events that carry no health details; your privacy officer and counsel should confirm the setup.",
      },
      {
        q: "How is this different from healthcare SEO?",
        a: "SEO decides which searches to win and how pages are built to rank. Content marketing also covers the newsletter, patient education the care team hands out, material for referring providers and video, measured by what patients do next rather than by search traffic alone.",
      },
    ],
  },
  {
    service: "marketing-automation",
    industry: "real-estate",
    metaTitle: "Real Estate Marketing Automation: Routing and Follow-Up",
    metaDescription:
      "Real estate marketing automation that routes portal leads to the right agent, texts only with consent, and nurtures buyers on their own saved searches.",
    primaryQuery: "real estate marketing automation",
    updated: "2026-12-24",
    lead:
      "A brokerage’s leads arrive from portals, the website, open houses and sign calls, at all hours, for agents who are often in a car. Real estate marketing automation decides who gets each lead, starts the follow-up the moment it lands, and keeps every message inside consent and fair housing rules.",
    angle: [
      "Speed decides most portal leads. A buyer who taps “contact agent” on three listings tends to talk to whoever answers first, so routing cannot wait for a manager to read an inbox. Rules assign each lead by area, price range, the language the person asked for and who already knows them; a buyer who is already working with one of the brokerage’s agents goes back to that agent, not into the rotation. When the assigned agent does not claim a lead within the window the team sets, it moves to the next agent or the agent on duty, and the broker can see where every lead sits and why.",
      "The follow-up is mostly about the buyer’s own search. Saved searches and listing views on the brokerage’s IDX site say more than any drip campaign: new matches, price changes on homes they saved, and the moment someone opens the same house for the fourth time. Automation sends the buyer the matches they asked for and sends the agent a call task when interest spikes. Sellers get a different track, built on valuations and sales in their own neighborhood, with the agent’s name and number on every message.",
      "The rules apply to automated messages too. Texting a lead from an automated system generally needs the person’s prior consent under the Telephone Consumer Protection Act, the FCC’s consent rules have shifted in recent years, and several states have telemarketing laws of their own, so each form records what the person agreed to, when and for which brokerage. Templates follow the Fair Housing Act: they describe the property and the criteria the buyer set, never who a neighborhood is “perfect for”, and no rule recommends homes by a protected characteristic. And since the practice changes that followed the NAR settlement in 2024, MLSs affiliated with NAR require a written agreement with a buyer before an agent tours a home with them, so the workflow asks for one before a first showing is confirmed.",
    ],
    priorities: [
      {
        title: "Routing rules the broker can read",
        detail:
          "Assignment by area, price, requested language and existing relationship, with claim windows, reassignment and an agent on duty, written so the broker can explain to any agent why a lead went where it did.",
      },
      {
        title: "Consent captured on every form",
        detail:
          "Text and email consent recorded with its wording, the time and the source page, and automated texting held back for any lead that gave none.",
      },
      {
        title: "Nurture driven by saved searches",
        detail:
          "Matches, price changes and repeat views sent to the buyer, and the same signals sent to the agent as a call task when a buyer’s interest picks up.",
      },
      {
        title: "Fair housing review of every template",
        detail:
          "Messages, alerts and listing descriptions checked for steering language before they go live, with recommendations based only on the buyer’s own criteria.",
      },
    ],
    pitfalls: [
      {
        title: "A rotation that ignores the relationship",
        detail:
          "Sending a past client’s new inquiry to a different agent costs the brokerage a referral and starts an argument over who earned the commission.",
      },
      {
        title: "Texting every lead the same way",
        detail:
          "Automated texts without recorded consent create legal exposure, and sending sellers a buyer’s drip teaches both to ignore the brokerage.",
      },
      {
        title: "Auto-replies that talk like an agent",
        detail:
          "Automated answers that describe schools, neighborhoods or “who lives there” can drift into steering, and they promise availability no agent has checked.",
      },
    ],
    measures: [
      "Time from portal lead to first agent contact",
      "Leads missed by the assigned agent and reassigned",
      "Showings booked with a signed buyer agreement",
      "Contacts in the database with recorded text consent",
      "Spam complaints on nurture emails",
    ],
    faqs: [
      {
        q: "Which CRM do you use for real estate automation?",
        a: "The one your agents already work in, such as BoldTrail, Follow Up Boss, Lofty or Sierra Interactive, connected to your portals and IDX site. Changing CRMs is rarely the first step.",
      },
      {
        q: "Can we text every lead that comes from Zillow or Realtor.com?",
        a: "Only with the consent the law requires, and portal forms do not always pass consent along in a usable form. We record consent for each lead and keep automated texting off where it is missing; your counsel should confirm the approach for your states.",
      },
      {
        q: "How does automation stay within fair housing rules?",
        a: "Templates are reviewed for steering language, messages describe properties and the buyer’s own criteria, and no rule sorts or recommends by a protected characteristic. Agents still own every conversation.",
      },
      {
        q: "Will automation replace our agents’ follow-up?",
        a: "No. It handles assignment, reminders and listing alerts so agents spend their time on calls and showings. Anything personal still goes out from the agent.",
      },
    ],
  },
  {
    service: "ai-automation",
    industry: "professional-services",
    metaTitle: "AI Automation for Professional Services Firms",
    metaDescription:
      "AI automation for accounting and advisory firms: client documents sorted, engagement admin drafted and time captured, with a professional reviewing each step.",
    primaryQuery: "ai automation for professional services",
    updated: "2026-12-24",
    lead:
      "Professional firms sell judgment and lose much of the week to the work around it. AI automation for professional services takes over the chasing of documents, the renaming of files, the first drafts of engagement letters and the rebuilding of timesheets, and leaves every judgment with the professionals.",
    angle: [
      "The admin is predictable; the inputs are messy. Clients send documents as phone photos, forwarded emails and portal uploads with names like “scan 14”. A model can read each one, tell a W-2 from a 1099 or a signed contract from a draft, match it to the right client and engagement, and note what is still missing; plain rules then file it and send the reminder. The same pattern covers engagement letters drafted from the accepted proposal, time entries suggested from calendars and documents, and the status updates clients would otherwise phone in to ask for.",
      "Professional duties decide where the line sits. Accountants answer to the AICPA code and their state boards on confidentiality, tax preparers to federal rules on using and disclosing tax return information under section 7216 of the tax code, and consultants and engineers to their contracts and licensing boards. Client data stays in systems covered by the firm’s agreements, vendors that train models on it are ruled out, and anything that reaches a client or a regulator, whether advice, a return or a signed deliverable, is reviewed and released by a qualified person. The automation prepares; the professional decides.",
      "Busy seasons show what does not scale. Tax deadlines, year-end audits and fiscal-year planning compress months of work into weeks, and the bottleneck is usually waiting on clients rather than doing the work. Automation earns its place by shortening that wait: requests that name exactly what is missing, reminders that stop the moment a document arrives, and a board that shows which engagements are held up by the client and which by the firm. Each workflow has an owner, a log of what it did and a way to switch it off. Those records feed the written information security program the FTC’s Safeguards Rule requires of firms that prepare tax returns, which also has to cover risk assessment, access controls, staff training and service providers.",
    ],
    priorities: [
      {
        title: "Document intake that sorts and asks",
        detail:
          "Uploads read, classified and matched to the client and engagement, with a missing-items list the client can see and reminders that stop when it is complete.",
      },
      {
        title: "Engagement admin drafted from what already exists",
        detail:
          "Engagement letters, scope changes and onboarding checklists drafted from the proposal and the CRM, then reviewed and sent by the partner responsible.",
      },
      {
        title: "Suggestions, not entries, in the books and timesheets",
        detail:
          "Bank transactions categorized and time entries suggested with the reason shown, accepted or corrected by staff, with every correction feeding back into the rules.",
      },
      {
        title: "Vendors and data handling settled first",
        detail:
          "Model providers contracted not to train on client data, access limited by role, and a written record of what each workflow reads and writes, ready for the firm’s security plan.",
      },
    ],
    pitfalls: [
      {
        title: "Client files pasted into a consumer chatbot",
        detail:
          "Staff using personal AI accounts put confidential data outside the firm’s agreements, usually without anyone knowing it happened.",
      },
      {
        title: "Automating the advice",
        detail:
          "Letting a model answer a client’s tax, accounting or legal question directly hands professional judgment to a system nobody signed off on.",
      },
      {
        title: "Reminders that ignore what arrived",
        detail:
          "Clients who already uploaded a document and still get chased lose patience, and the firm spends goodwill it needs later in the season.",
      },
    ],
    measures: [
      "Engagements delayed by missing client documents",
      "Non-billable admin hours per engagement",
      "Documents classified without a staff correction",
      "Suggested time entries accepted by staff",
      "Exceptions reviewed by a professional",
    ],
    faqs: [
      {
        q: "Is it safe to use AI with client financial data?",
        a: "It can be, with the right setup: model providers under agreements that exclude training on your data, access limited to the people and systems that need it, and a record of what each workflow reads and writes. The setup belongs in the firm’s written security plan.",
      },
      {
        q: "Will AI prepare returns or give clients advice?",
        a: "No. It sorts documents, drafts administrative work and suggests entries. Returns, advice and deliverables are prepared and released by your professionals.",
      },
      {
        q: "Which systems do you connect?",
        a: "The ones the firm already runs on: practice management such as Karbon, Canopy or TaxDome, QuickBooks Online or Xero, client portals, Microsoft 365 or Google Workspace, and the CRM, connected through n8n or direct integrations.",
      },
      {
        q: "Where should a firm start?",
        a: "With the work that waits on clients, usually document collection. It is predictable, easy to measure, and it frees up time before the next deadline.",
      },
    ],
  },
];
