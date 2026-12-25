import type { ChapterSet } from "./types";

/*
 * Batch d: home services and law firms, six services each. Businesses in the
 * visuals are each page's demo business (Redlowe Family Law, Vantreece & Orme,
 * Cassomere Defense, Ivelstone Immigration Law, Oxenhurst Law, Quorrel Estate
 * Law; Dunmarra Plumbing, Steadfoot Foundation Repair, Corbel Heating & Air,
 * Darrowfield Roofing, Gildmere Painting, Tarnby Electric), all invented.
 * People are roles, map places are generic, and ledger figures are examples.
 * Bar and licensing rules are stated as the pages' own content states them:
 * generally, with the states that differ left to the firm's own counsel.
 */
export const chaptersD: ChapterSet = {
  /* ---- law firms ---------------------------------------------------------- */

  "seo/law-firms": [
    {
      kicker: "Read at night",
      title: "A parent reads three firms deep before calling",
      body: [
        "Custody, divorce and protective orders are searched as questions about one family’s situation, usually on a phone once the children are asleep. The first results tend to be national directories, and they define the terms well enough: legal custody, physical custody, who the child lives with.",
        "What a directory cannot do is explain how a Pennsylvania judge weighs the case, or what filing in Allegheny County involves. The firm’s custody partner can, and that page is the one the reader keeps open.",
      ],
      visual: {
        type: "journey",
        actor: "A parent facing a custody filing",
        span: "Over a few evenings",
        steps: [
          { label: "Asks the question", line: "“How is custody decided in Pennsylvania,” at 11 PM.", tag: "Search" },
          { label: "Skims a directory", line: "Definitions of custody types, nothing about the county.", tag: "Directory" },
          { label: "Reads the firm’s page", line: "The § 5328 factors, explained by the custody partner.", tag: "Practice page" },
          { label: "Checks the lawyer", line: "Admitted in Pennsylvania, focused on custody matters.", tag: "Bio" },
          { label: "Sends an inquiry", line: "Redlowe Family Law’s form: a few facts, not the story.", tag: "Intake" },
        ],
      },
    },
    {
      kicker: "Lawyer advertising",
      title: "An attorney bio the ethics lead reads first",
      body: [
        "Every page a firm publishes is lawyer advertising. Rules modeled on ABA Model Rules 7.1 and 7.2 bar misleading statements and any suggestion of specialist certification unless an approved body certified the lawyer and the page names it. Several states add limits of their own on testimonials, descriptions of past results and the word “expert”, and some, Florida and Texas among them, review advertising formally.",
        "Search engines treat legal topics as high stakes too, so a named, admitted author and the state the page covers both count.",
      ],
      visual: {
        type: "annotate",
        doc: "Attorney bio · custody partner",
        meta: "Ethics pass before publishing",
        excerpt: [
          { kind: "h", runs: ["Custody partner, Redlowe Family Law"] },
          {
            kind: "p",
            runs: ["Admitted to practice in ", { hi: "Pennsylvania", n: 1 }, ". Leads the firm’s custody work in the Allegheny County Family Division."],
          },
          {
            kind: "p",
            runs: ["Focuses on ", { hi: "custody, relocation and modification matters", n: 2 }, ", from the first filing to the hearing."],
          },
          {
            kind: "p",
            runs: ["Writes the firm’s ", { hi: "custody guides, each dated and reviewed", n: 3 }, "."],
          },
        ],
        notes: [
          { n: 1, who: "Managing partner", text: "Admission matches the bar listing and the state the page covers." },
          { n: 2, who: "Ethics lead", text: "Practice focus, not “specialist”: no approved certification held." },
          { n: 3, who: "Marketing lead", text: "Each guide links back here as its author, with Person markup." },
        ],
      },
    },
    {
      kicker: "Counted in intake",
      title: "A signed custody matter, traced without the story",
      body: [
        "The number the firm cares about is signed matters, and it lives in intake rather than a ranking report. So each inquiry reaches the practice management system carrying two facts about search: the channel, and the page the reader first landed on.",
        "Whatever the person typed about their family stays out of analytics and every advertising tag. Next to the button, a short line tells the reader that writing to the firm doesn’t yet make it their lawyer.",
      ],
      visual: {
        type: "route",
        title: "Custody inquiry · what each system receives",
        labels: ["Landing pages", "Through", "Receives"],
        sources: ["Custody guide", "Partner’s bio", "Protection orders page"],
        decision: { label: "Inquiry form", line: "Source kept, story excluded" },
        outcomes: [
          { label: "Intake record", line: "Organic search and the landing page", tone: "good", tag: "Recorded" },
          { label: "Analytics", line: "One inquiry counted, no form text", tone: "info", tag: "Counted" },
          { label: "Ad and social tags", line: "No form fields at all", tone: "stop", tag: "Blocked" },
        ],
      },
    },
  ],

  "local-seo/law-firms": [
    {
      kicker: "Primary category",
      title: "One category tells the map which searches to answer",
      body: [
        "Google’s legal categories are narrow by design. A firm listed only as a law firm is a weak match for a truck accident search, while personal injury attorney as the primary category tells the map exactly which searches the Marietta office should answer.",
        "A firm with several practices still gets one primary, so it goes to the practice that earns the most fees. The rest become secondary categories, each backed by a page on how such a matter moves through the county’s courts.",
      ],
      visual: {
        type: "query",
        surface: "search",
        query: "truck accident lawyer marietta",
        cards: [
          { title: "Vantreece & Orme", text: "Personal injury attorney · Marietta office, open now", source: "Business Profile", own: true },
          { title: "A general practice firm", text: "Law firm · wills, traffic tickets, closings", source: "Business Profile" },
          { title: "National lawyer directory", text: "Dozens of firms across the state, a paragraph each", source: "Directory listing" },
        ],
      },
    },
    {
      kicker: "Every public word",
      title: "Bar rules reach the profile, the posts and the name",
      body: [
        "A firm’s Business Profile is lawyer advertising as well. Most states’ conduct rules follow the ABA’s model in banning misleading claims, and many restrict “expert”, “specialist”, testimonials and the way past results are described. Those limits reach profile posts, the services list and even the business name.",
        "Google adds rules of its own: no keywords tucked into the name, and a location only where staff actually work the hours listed.",
      ],
      visual: {
        type: "rulebook",
        title: "Profile review · Marietta office",
        source: "state bar rules and Google’s profile guidelines",
        rules: [
          { rule: "Name with “Truck Accident Lawyers” added", detail: "Back to the firm’s real name; keywords removed.", stamp: "fixed" },
          { rule: "Post: “Marietta’s top injury firm”", detail: "A comparison nobody can verify. Not published.", stamp: "not-allowed" },
          { rule: "Settlement figure in a post", detail: "Held for the responsible attorney and the state’s rules.", stamp: "held" },
          { rule: "Marietta office, staffed on weekdays", detail: "A real office with real hours: eligible for a profile.", stamp: "passes" },
        ],
      },
    },
    {
      kicker: "Reviews, carefully",
      title: "Review requests at closing, replies that confirm nothing",
      body: [
        "Asking clients for a review is generally allowed, as long as every client is asked, not only the happy ones. Offering something in return usually is not, under Google’s policy and under the rules on giving value for a recommendation, so requests go out plainly once a matter closes, and never while a dispute is open.",
        "A critical review gets a short reply that invites a call and never confirms the writer was a client. The duty of confidentiality, and ABA Formal Opinion 496, point the same way.",
      ],
      visual: {
        type: "thread",
        channel: "Reviews · Vantreece & Orme",
        items: [
          { from: "Intake coordinator", text: "Matter closed Tuesday. Request sent: one link, no offer, no suggested wording.", tag: "Sent", tone: "good", when: "9:10 AM" },
          { from: "New review, 5 stars", text: "They kept me informed every week after the crash.", tag: "Thanked", tone: "good", when: "2:40 PM" },
          { from: "New review, 1 star", text: "Nobody called me back about my case.", tag: "Needs reply", tone: "hold", when: "4:05 PM" },
          { from: "Office manager", text: "Draft: we’d like to hear more, please call the office. Nothing about any matter.", tag: "Approved", tone: "info", when: "4:30 PM" },
        ],
      },
    },
  ],

  "paid-media/law-firms": [
    {
      kicker: "Clicks and cases",
      title: "Most paid calls to a defense firm are not cases",
      body: [
        "A click on a legal search term is about as expensive as search advertising gets, and most of those clicks never produce a matter. The caller wants a practice the firm doesn’t offer, lives out of state, or is a current client checking on a hearing. Tell an account to win calls and it gets better at buying all of those.",
        "Campaigns are therefore split by practice and by urgency, and bidding learns only from what intake writes down: consultations held and engagements signed.",
      ],
      visual: {
        type: "ledger",
        title: "Paid calls · one weekend, DUI campaign",
        columns: ["Intake outcome", "Counts for bidding"],
        rows: [
          { item: "Arrest Friday night, first offense", left: "Retained", right: "Yes · fee value" },
          { item: "Existing client, hearing date", left: "Paralegal", right: "No" },
          { item: "Question about a divorce", left: "Not our practice", right: "No" },
          { item: "Arrest in another state", left: "Referred out", right: "No" },
          { item: "Call from an ad, Sunday 2:14 AM", left: "Rang out", right: "No", flag: "Nobody on the line. Night schedule fixed." },
          { item: "Second-offense DUI", left: "Consult booked", right: "Yes · consult" },
        ],
        result: "2 counted · 3 filtered · 1 missed call",
      },
    },
    {
      kicker: "Sent back",
      title: "A signed engagement goes back to Google Ads, nothing else",
      body: [
        "From the first ring onward, a paid inquiry carries its click ID: past the conflict check, into the consultation and onto the signed engagement. Only then does anything return to Google Ads, as an offline conversion with four fields: which click, which stage, when it was reached, and a fee value.",
        "Names, charges and the facts of the case never leave the firm. The import doesn’t need them, so nothing more is sent.",
      ],
      visual: {
        type: "route",
        title: "Offline conversions · what leaves intake",
        labels: ["Paid sources", "Recorded in", "Sent"],
        sources: ["Call from an ad", "Landing-page form", "Local Services lead"],
        decision: { label: "Intake system", line: "Stage set after conflicts clear" },
        outcomes: [
          { label: "Google Ads import", line: "Click ID, stage, time, fee value", tone: "good", tag: "Sent" },
          { label: "Charge and facts", line: "Stay in the matter file", tone: "stop", tag: "Kept" },
          { label: "Other practices", line: "Rated a mismatch, not imported", tone: "hold", tag: "Filtered" },
        ],
      },
    },
    {
      kicker: "Platform gates",
      title: "Local Services Ads check the license before any lead",
      body: [
        "Each platform adds a layer to the bar’s rules. Before a firm shows in Local Services Ads, Google checks each lawyer’s state bar license and verifies the owner’s identity, with a business background check for some firms; on Meta, the personal attributes policy forbids an ad that tells a viewer they’ve been arrested or injured.",
        "After that the work is upkeep: categories held to the matters Cassomere takes, message leads answered promptly during intake hours, and poor leads rated in the inbox, since Google now issues credits on its own and gives none for a practice the firm doesn’t offer.",
      ],
      visual: {
        type: "thread",
        channel: "Local Services Ads · Cassomere",
        items: [
          { from: "Platform notice", text: "Bar licenses verified for both lawyers. Owner’s identity confirmed.", tag: "Verified", tone: "good", when: "Mon" },
          { from: "Message lead", text: "Arrested last night, first time. Can someone call me today?", tag: "Replied", tone: "good", when: "6:52 AM" },
          { from: "Message lead", text: "I need help changing a custody schedule.", tag: "Outside practice", tone: "hold", when: "8:15 AM" },
          { from: "Intake lead", text: "Custody lead rated a mismatch. Google gives no credit for these.", tag: "Rated", tone: "info", when: "8:20 AM" },
        ],
      },
    },
  ],

  "web-design/law-firms": [
    {
      kicker: "The first form",
      title: "A contact form that waits for the conflict check",
      body: [
        "A prospective client’s first message can cost a firm the other side of the matter: under Rule 1.18, what they disclose has to be protected even if the firm never takes the case. An open text box gathers the whole account before anyone has checked conflicts, occasionally from someone adverse to a current client. ABA Formal Opinion 10-457 dealt with these website inquiries directly.",
        "The new form collects just enough for a conflict check and a callback.",
      ],
      visual: {
        type: "compare",
        artifact: "Contact form · Ivelstone Immigration Law",
        before: { title: "Tell us your story", runs: ["Goes to the office inbox."] },
        after: {
          title: "Names first.",
          runs: [{ ins: "Please do not send details of your case here. We will ask when it is safe to." }, " ", { ins: "Contacting us does not make us your lawyer." }],
        },
        note: "Details of the case are asked for once conflicts clear.",
      },
    },
    {
      kicker: "Into intake",
      title: "Inquiries reach intake, never a shared mailbox",
      body: [
        "When inquiries arrive in a mailbox anyone in the office can open, confidential details travel further than they should and replies come slower. Here every route in, the English and Spanish forms and the evening chat, feeds the intake system, which runs conflicts before anyone asks about the facts.",
        "A chat vendor, if the firm uses one, signs a confidentiality agreement, just as in-house staff do.",
      ],
      visual: {
        type: "route",
        title: "One inquiry, as the intake desk has it",
        labels: ["Came in by", "Checked against", "Goes to"],
        sources: ["English form", "Spanish form", "Evening chat"],
        decision: { label: "every client and opposing party", line: "before anyone asks what happened" },
        outcomes: [
          { label: "Intake queue", line: "A callback with the matter type", tone: "good" },
          { label: "Shared mailbox", line: "retired at launch", tone: "stop" },
          { label: "Case details", line: "Asked for once conflicts clear", tone: "hold" },
        ],
      },
    },
    {
      kicker: "Rules in templates",
      title: "Required statements that every new page inherits",
      body: [
        "Every state where Ivelstone’s lawyers hold a license limits what the firm’s site may say, and the rules change. Until June 2026 New York wanted the words “Attorney Advertising” on the home page. Now it wants the name and contact details of a lawyer or firm responsible for the content. Other states limit testimonials, or the words “expert” and “specialist.”",
        "The line lives in the template, so that was one edit. A practice page written next year inherits it, and so does its Spanish twin.",
      ],
      visual: {
        type: "annotate",
        doc: "What reviewers said of the template",
        excerpt: [
          { kind: "p", runs: [{ hi: "Responsible for this page: Ivelstone, (718) 555-0142", n: 1 }] },
          { kind: "p", runs: [{ hi: "Responsable de esta página: Ivelstone, (718) 555-0142", n: 2 }] },
          { kind: "p", runs: [{ hi: "The prior-results disclaimer", n: 3 }] },
        ],
        notes: [
          { n: 1, who: "Ethics counsel", text: "Required in New York since June 2026, in place of the old label. Set once, in the footer." },
          { n: 2, who: "Bilingual attorney", text: "Reviewed in full, with every required statement carried over." },
          { n: 3, who: "Responsible attorney", text: "No longer required in New York. We keep it beside every result, so nobody takes one for a promise." },
        ],
      },
    },
  ],

  "social-media/law-firms": [
    {
      kicker: "One question",
      title: "A one-minute answer remembered weeks later",
      body: [
        "Long before anyone phones a lawyer, they have often watched one on Instagram, TikTok, YouTube or LinkedIn answer a question they felt awkward asking. The posts that hold attention pick one narrow question and settle it in plain words, with a lawyer speaking to camera.",
        "A verdict graphic or a stock gavel is forgotten by the next swipe. Watching a lawyer reason through a problem is what stays with the viewer until the problem is theirs.",
      ],
      visual: {
        type: "journey",
        actor: "A worker in Milwaukee",
        span: "Over about two months",
        steps: [
          { label: "Sees a Reel", line: "“Can your hours be cut after you report harassment?”", tag: "Instagram" },
          { label: "Saves it", line: "Not their problem yet. The answer took under a minute.", tag: "Saved" },
          { label: "Hours are cut", line: "Three weeks after a complaint to a supervisor.", tag: "Weeks later" },
          { label: "Finds the firm", line: "Back to the saved Reel, then Oxenhurst Law’s profile.", tag: "Profile" },
          { label: "Uses the private link", line: "A conflict-check form, not a comment or a DM.", tag: "Intake" },
        ],
      },
    },
    {
      kicker: "The paper trail",
      title: "Every post approved, labeled and kept on file",
      body: [
        "Once a post promotes a lawyer’s services, the state’s conduct rules treat it as advertising. In the ABA’s model, which most states follow in some form, it may not mislead, and results shown so they raise unjustified expectations count as misleading; it may not claim a specialty without an approved certification; and it must name a lawyer or firm as responsible.",
        "Beyond that, states differ: labels, disclaimers, copies kept for a period, filing with the bar. The firm’s state, and any state it aims at, decide the list.",
      ],
      visual: {
        type: "ledger",
        title: "Posts audit · March",
        columns: ["Approved", "Posted"],
        rows: [
          { item: "Reel · hours cut after a complaint", left: "Mar 10 draft", right: "Same" },
          { item: "LinkedIn · severance agreements", left: "Mar 9 draft", right: "Same" },
          { item: "YouTube Short · noncompetes", left: "Mar 11 draft", right: "Same" },
          { item: "TikTok · final paychecks", left: "Mar 12 draft", right: "Caption edited", flag: "Changed after approval. Back to the responsible lawyer." },
          { item: "Facebook · a first intake call", left: "Mar 9 draft", right: "Same" },
        ],
        result: "4 match · 1 back for review",
      },
    },
    {
      kicker: "In the comments",
      title: "Comment rules written with the responsible partner",
      body: [
        "The comments carry more risk than the posts. A viewer asking under a video whether their firing was legal is asking for advice in public, and a specific reply can look like the start of a lawyer-client relationship, with no conflict check run. Replies stay general and point to private intake.",
        "No lawyer at the firm starts a conversation with someone who hasn’t reached out: Model Rule 7.3 bars live solicitation, and some states also limit targeted messages. Critical reviews never get the facts of a matter in reply.",
      ],
      visual: {
        type: "annotate",
        doc: "Comment and message rules · v3",
        meta: "Signed off by the partner",
        excerpt: [
          { kind: "h", runs: ["Replying in public"] },
          {
            kind: "p",
            runs: ["Thank the person, say we can’t discuss anyone’s situation in comments, and ", { hi: "share the private intake link", n: 1 }, "."],
          },
          {
            kind: "p",
            runs: ["Never ", { hi: "message someone who hasn’t contacted us", n: 2 }, ", however clear their problem looks."],
          },
          {
            kind: "p",
            runs: ["Critical reviews get ", { hi: "two sentences and an offer to talk offline", n: 3 }, "."],
          },
        ],
        notes: [
          { n: 1, who: "Intake lead", text: "The link opens a conflict-check form, not a free-text box." },
          { n: 2, who: "Responsible partner", text: "Model Rule 7.3, and any state limits on targeted messages." },
          { n: 3, who: "Ethics counsel", text: "ABA Formal Opinion 496: no client information in a reply." },
        ],
      },
    },
  ],

  "ai-automation/law-firms": [
    {
      kicker: "Before any prompt",
      title: "Where a client’s facts go before a model sees them",
      body: [
        "Bringing in a vendor doesn’t suspend the firm’s duty to protect what clients tell it. So before any client fact goes near a language model, someone gets written answers: where the data travels, whether the provider stores it or trains on it, and which of the vendor’s staff could see it.",
        "Bar guidance on generative AI returns again and again to competence, confidentiality, supervision and candor with clients. How those apply is ethics counsel’s call; the answers go on file.",
      ],
      visual: {
        type: "rulebook",
        title: "Vendor review · drafting assistant",
        source: "bar guidance on generative AI and the vendor’s contract",
        rules: [
          { rule: "Training on firm data", detail: "Excluded in the signed terms, rechecked this quarter.", stamp: "passes" },
          { rule: "Prompt retention", detail: "Shortest window offered, set in the admin console.", stamp: "fixed" },
          { rule: "Vendor staff access to prompts", detail: "Waiting on the vendor’s answer in writing.", stamp: "held" },
          { rule: "Client files in personal chat accounts", detail: "Blocked; staff use the approved tool only.", stamp: "not-allowed" },
        ],
      },
    },
    {
      kicker: "Facts, not advice",
      title: "An intake assistant that books, and never assesses",
      body: [
        "In a law practice a confident mistake costs real money. A model that makes up a citation, gets a deadline wrong or tells a caller their claim looks strong exposes the firm to risks nobody signed off on. The first automations therefore carry information and draft routine documents that a lawyer signs.",
        "The intake assistant introduces itself as automated, takes names for the conflict check, books a consultation and passes every legal question to an attorney.",
      ],
      visual: {
        type: "thread",
        channel: "Website chat · after hours",
        items: [
          { from: "Prospective client", text: "My mother died without a will. Is the house mine now?", when: "9:48 PM" },
          { from: "Automated assistant", text: "I’m an automated assistant and can’t advise on that. An attorney can, at a consultation.", tag: "No advice", tone: "hold", when: "9:48 PM" },
          { from: "Automated assistant", text: "Could you give the names of the family members involved, for our conflict check?", tag: "Conflicts", tone: "info", when: "9:49 PM" },
          { from: "Intake paralegal", text: "Conflicts clear. Consultation held for Thursday at 2:00 with an estate attorney.", tag: "Booked", tone: "good", when: "8:30 AM" },
        ],
      },
    },
    {
      kicker: "Written once",
      title: "One intake record, every system kept in step",
      body: [
        "A matter lives in pieces. Intake notes, the practice management system, the document store, e-signature and billing each keep a slice of it, and staff retype the same names and dates into several. Connecting those systems carefully often saves more hours than any model does.",
        "Search over the firm’s own precedents follows the same access rules as the document system, so an ethical wall stays a wall once AI sits on top.",
      ],
      visual: {
        type: "layers",
        title: "Where each piece of a matter lives",
        layers: [
          { name: "Phone and web intake", line: "Parties, adverse parties, matter type, jurisdiction", tag: "Captured" },
          { name: "Conflicts", line: "Names checked before anyone shares details", tag: "Screened" },
          { name: "Practice management", line: "The matter opened once, nothing retyped", tag: "Synced" },
          { name: "Documents and e-signature", line: "Engagement letter drafted, signed by an attorney", tag: "Reviewed" },
          { name: "Billing", line: "Client and matter numbers copied across, never rekeyed", tag: "Synced" },
          { name: "Precedent search", line: "The same ethical walls as the document system", tag: "Scoped" },
        ],
      },
    },
  ],

  /* ---- home services ------------------------------------------------------ */

  "seo/home-services": [
    {
      kicker: "The map pack",
      title: "A burst pipe search is settled above the website",
      body: [
        "Search “near me”, or a service and a town, and the first thing on the screen is usually a short list of businesses pinned to a map. Which plumbers make that list depends on the Google Business Profile: a primary category that fits, the full list of services, a truthful service area, and hours that match when the phones are staffed.",
        "Fresh photos from jobs and a steady flow of reviews that talk about the actual work carry it from there.",
      ],
      visual: {
        type: "query",
        surface: "search",
        query: "emergency plumber near me",
        cards: [
          { title: "Dunmarra Plumbing", text: "Plumber · answering now · photos from this week’s jobs", source: "Business Profile", own: true },
          { title: "A drain cleaning company", text: "Few reviews, the newest from last year", source: "Business Profile" },
          { title: "Home services marketplace", text: "Sends the request to several plumbers at once", source: "Lead marketplace" },
        ],
      },
    },
    {
      kicker: "One address",
      title: "Map reach fades with every mile from the shop",
      body: [
        "A plumbing company works across several towns from one address, and its map visibility weakens with distance from that address. Streets near the shop are won on the profile. Towns further out need pages of their own with real local substance: permit quirks, the age of the houses, the problems that keep coming up, and jobs finished nearby.",
        "A page with only the town’s name swapped in is a doorway, and helps nobody.",
      ],
      visual: {
        type: "map",
        area: "Map reach from the shop",
        center: { label: "Dunmarra Plumbing", x: 40, y: 50 },
        radius: 22,
        pins: [
          { label: "Near the shop", line: "Won on the profile", x: 30, y: 32 },
          { label: "Older ranch homes", line: "Repipe calls, in the map", x: 52, y: 34 },
          { label: "New-build suburb", line: "Town page: softeners", x: 70, y: 78, outside: true },
          { label: "Two towns over", line: "Town page: slab leaks", x: 88, y: 30, outside: true },
        ],
      },
    },
    {
      kicker: "Same number everywhere",
      title: "Call tracking that keeps every listing consistent",
      body: [
        "Local rankings lean on the name, address and phone number matching wherever the business is listed, and tracking numbers pasted carelessly onto directories break that match. Where the Business Profile does carry a tracking number, it has to be one the business controls, and the main line stays listed as an additional phone, so the profile still agrees with every citation.",
        "A regular audit catches the listing that drifted.",
      ],
      visual: {
        type: "ledger",
        title: "Citation audit · Dunmarra Plumbing",
        columns: ["Should show", "Listing shows"],
        rows: [
          { item: "Business Profile, phones", left: "Tracking + main", right: "Tracking + main" },
          { item: "Trade association", left: "Main line", right: "Main line" },
          { item: "Chamber of commerce", left: "Main line", right: "Main line" },
          { item: "Old directory listing", left: "Main line", right: "Tracking line", flag: "A campaign number left behind. Corrected." },
          { item: "Website footer", left: "Main line", right: "Main line" },
        ],
        result: "4 consistent · 1 corrected",
      },
    },
  ],

  "local-seo/home-services": [
    {
      kicker: "Hidden base",
      title: "A service-area profile set up the way Google expects",
      body: [
        "Foundation crews drive to the house, and no customer ever visits the shop. For a business like that, Google’s guidelines call for the address to be hidden and a service area set instead; a home address left visible also tells strangers where the owner lives.",
        "Even hidden, the base is where the listing ranks best. So the service area is chosen by what jobs are worth, how far crews drive and how much they can take on, and the far towns are the website’s job.",
      ],
      visual: {
        type: "rulebook",
        title: "Profile setup · Steadfoot",
        source: "Google’s Business Profile guidelines",
        rules: [
          { rule: "Shop address shown on the profile", detail: "Hidden; a service area set in its place.", stamp: "fixed" },
          { rule: "Towns the crews reach profitably", detail: "Chosen by job value, drive time and crew capacity.", stamp: "passes" },
          { rule: "Rented desk as a second location", detail: "No staff or crews dispatched from it. Not eligible.", stamp: "not-allowed" },
          { rule: "Job photos with house numbers", detail: "Held until numbers and plates are blurred.", stamp: "held" },
        ],
      },
    },
    {
      kicker: "Proof by town",
      title: "A finished pier job becomes a distant town’s proof",
      body: [
        "Beyond the listing’s reach, towns are won with write-ups of real jobs. With the homeowner’s permission, a notable job becomes a page filed under its town: the scope, the materials, what turned up once the soil was dug back from the wall, and the crew’s own photos.",
        "No competitor can copy it, and a homeowner twenty miles out will find nothing more convincing. Every photo loses house numbers, plates and faces before it goes up.",
      ],
      visual: {
        type: "journey",
        actor: "A pier job in an outer suburb",
        span: "From walk-through to page",
        steps: [
          { label: "Job signed off", line: "Piers set, the wall measured again at the walk-through.", tag: "Complete" },
          { label: "Owner agrees", line: "Written permission to describe the job and show photos.", tag: "Permission" },
          { label: "Photos cleaned", line: "House number, plates and faces taken out.", tag: "Privacy" },
          { label: "Written up", line: "What the crew found along the footing, and the fix.", tag: "Draft" },
          { label: "Published by town", line: "Filed under the suburb, linked from the services page.", tag: "Live" },
        ],
      },
    },
    {
      kicker: "One sheet",
      title: "Map, pages and Local Services Ads read town by town",
      body: [
        "Ads and unpaid listings appear on the same results page, so one plan covers both. In trades where Google offers Local Services Ads, those units appear above the map, charge per lead and lean on reviews and responsiveness; a well-kept profile and fast replies help the ads and the map alike.",
        "Each town’s booked jobs are compared by source on one sheet, and ad money goes where unpaid reach is weakest.",
      ],
      visual: {
        type: "route",
        title: "Booked jobs by town · where budget goes",
        labels: ["Booked from", "Read on", "Ad budget"],
        sources: ["Map results", "Project pages", "Local Services Ads"],
        decision: { label: "One sheet by town", line: "Booked jobs, side by side" },
        outcomes: [
          { label: "Strong towns", line: "Unpaid reach strong, ads trimmed", tone: "good", tag: "Trimmed" },
          { label: "Thin towns", line: "Unpaid reach thin, ads kept", tone: "hold", tag: "Kept" },
          { label: "New towns", line: "Project pages written first", tone: "info", tag: "Next" },
        ],
      },
    },
  ],

  "paid-media/home-services": [
    {
      kicker: "Before ads run",
      title: "Local Services Ads screen the company before any lead",
      body: [
        "Few categories offer as many ad formats as home services. Where Google runs Local Services Ads, those badged units at the top bill by the lead, and Google usually checks background, license and insurance before they run. Ordinary search ads bill by the click and leave keywords, hours and landing pages under the company’s control.",
        "Google is moving Local Services Ads into Performance Max campaigns that still bill by the lead, on a schedule that runs into 2027. Which mix suits depends on the trade, the towns and how many calls the office can field.",
      ],
      visual: {
        type: "rulebook",
        title: "Local Services Ads · Corbel onboarding",
        source: "Google’s Local Services Ads requirements",
        rules: [
          { rule: "Contractor license", detail: "Verified for heating and air work.", stamp: "passes" },
          { rule: "Liability insurance", detail: "Certificate matched to the company name.", stamp: "passes" },
          { rule: "Background checks for field techs", detail: "Two new hires still in process.", stamp: "held" },
          { rule: "Job types listed", detail: "Duct cleaning removed; Corbel doesn’t offer it.", stamp: "fixed" },
        ],
      },
    },
    {
      kicker: "After the click",
      title: "Paid calls lost to voicemail at five o’clock",
      body: [
        "Plenty of home services ad spend is wasted after the click has been paid for. A phone that rings out, a callback that comes an hour late or a full voicemail box sends the lead to a competitor, and the account gets the blame.",
        "So call recordings and logs are reviewed alongside the campaigns, call assets show only when someone can pick up, and calls from vendors, spammers and current customers no longer count as conversions.",
      ],
      visual: {
        type: "thread",
        channel: "#paid-calls · Corbel",
        items: [
          { from: "Call tracking", text: "AC not cooling, from a search ad. Rang out.", tag: "Missed", tone: "stop", when: "5:52 PM" },
          { from: "Dispatcher", text: "Called back. They had already booked another company.", tag: "Lost", tone: "stop", when: "6:20 PM" },
          { from: "Account manager", text: "Third evening this week. The call button now stops at 6 PM unless someone is on call.", tag: "Schedule", tone: "hold", when: "6:45 PM" },
          { from: "Office manager", text: "Answering service starts Monday. The evening call button goes back on then.", tag: "Fixed", tone: "good", when: "Next day" },
        ],
      },
    },
    {
      kicker: "Where jobs pay",
      title: "A service radius drawn around the profitable towns",
      body: [
        "A repair call forty minutes away can cost more in drive time than it earns, while a system replacement in the same town may well be worth the trip. Radiuses are drawn around the towns where each kind of job pays, and repair and replacement run as separate campaigns with their own budgets, bids and pages.",
        "Searches for jobs, salaries, DIY fixes and parts are excluded before they drain spend.",
      ],
      visual: {
        type: "map",
        area: "Repair radius · installs reach further",
        center: { label: "Corbel Heating & Air", x: 36, y: 46 },
        radius: 26,
        pins: [
          { label: "Home county", line: "Repair and replacement", x: 24, y: 26 },
          { label: "New subdivisions", line: "Installs, worth the drive", x: 50, y: 28 },
          { label: "University rentals", line: "Repairs only", x: 34, y: 80 },
          { label: "Lake towns", line: "Too far: excluded", x: 84, y: 70, outside: true },
        ],
      },
    },
  ],

  "web-design/home-services": [
    {
      kicker: "Judged in seconds",
      title: "A homeowner with a leak picks from three sites",
      body: [
        "Water is coming through the ceiling, and the homeowner is flicking between two or three roofers’ sites on a phone. In a few seconds each site has to show that it does roofs in their town, offer a number to tap, prove it is licensed and insured, show photos of its own jobs and give a price range or a straight route to one.",
        "An estimate booked on the site lands in ServiceTitan, Jobber or Housecall Pro with nothing retyped.",
      ],
      visual: {
        type: "journey",
        actor: "A homeowner with a leaking roof",
        span: "In a few minutes",
        steps: [
          { label: "Searches on a phone", line: "“Roof leak repair,” typed from the garage.", tag: "Search" },
          { label: "Scans three sites", line: "Trade, town and a number to tap.", tag: "Seconds" },
          { label: "Checks the license", line: "The number in Darrowfield Roofing’s header.", tag: "Trust" },
          { label: "Looks at real roofs", line: "Crew photos from jobs in nearby towns.", tag: "Proof" },
          { label: "Books an estimate", line: "A real slot, written into the field service schedule.", tag: "Booked" },
        ],
      },
    },
    {
      kicker: "License in view",
      title: "Licensing rules reach every page of a contractor site",
      body: [
        "In California, a contractor’s advertising must carry its license number, and the state’s contractors board counts a website or an online listing as an advertisement. Florida, among other states, has comparable rules for licensed trades. Darrowfield’s number lives in the site template, so no page can go without it.",
        "Warranty language has to say what the written warranty says, financing offers show the lender’s terms, and every photo is of Darrowfield’s own roofs.",
      ],
      visual: {
        type: "rulebook",
        title: "Template review · Darrowfield Roofing",
        source: "the state contractors board, the written warranty and the lender’s terms",
        rules: [
          { rule: "License number in the header", detail: "On every page, from the site template.", stamp: "passes" },
          { rule: "“Lifetime warranty” in the hero", detail: "Now the written warranty’s own wording.", stamp: "fixed" },
          { rule: "Financing banner", detail: "Held until the lender’s terms sit beside it.", stamp: "held" },
          { rule: "Stock photo of a tile roof", detail: "Someone else’s roof. Replaced with crew photos.", stamp: "not-allowed" },
        ],
      },
    },
    {
      kicker: "Towns with work",
      title: "Town pages only where the crews have roofs to show",
      body: [
        "What a contractor’s site is built around decides what work it brings in. Every job the company wants more of, from re-roofs to storm repairs, gutters and skylights, gets a page. A town gets one only when crews work there and have finished roofs, permit notes and neighbors’ reviews to show.",
        "A suburb page with nothing but its name changed counts as a doorway under Google’s spam policies.",
      ],
      visual: {
        type: "map",
        area: "Town pages, by where crews work",
        center: { label: "Darrowfield Roofing", x: 46, y: 52 },
        radius: 26,
        pins: [
          { label: "Tile-roof suburb", line: "Page live: re-roofs", x: 30, y: 34 },
          { label: "Riverside streets", line: "Page live: storm repair", x: 56, y: 32 },
          { label: "Foothill town", line: "Page live: permit notes", x: 46, y: 84 },
          { label: "Far valley town", line: "No jobs yet, no page", x: 90, y: 28, outside: true },
        ],
      },
    },
  ],

  "social-media/home-services": [
    {
      kicker: "Down the street",
      title: "Finished porches posted where the neighbors already talk",
      body: [
        "When a porch needs painting, the homeowner asks the neighborhood group, scrolls the painter’s photos for signs of careful work, and watches how the company talks to people. The post that persuades is the job: a before-and-after on a familiar street, a crew scraping and priming properly, the owner saying why prep is in the price.",
        "Every estimate is logged against the post or thread that started it.",
      ],
      visual: {
        type: "map",
        area: "Posts by neighborhood · this spring",
        center: { label: "Gildmere Painting", x: 40, y: 50 },
        radius: 26,
        pins: [
          { label: "Hillside streets", line: "Porch repaint, posted", x: 26, y: 30 },
          { label: "Brick row houses", line: "Trim job, two estimates", x: 52, y: 28 },
          { label: "Victorian district", line: "Lead-safe job, underway", x: 40, y: 84 },
          { label: "Across the river", line: "Outside the area", x: 88, y: 58, outside: true },
        ],
      },
    },
    {
      kicker: "No reward",
      title: "A review request with nothing offered in return",
      body: [
        "Reviews and customer posts are the FTC’s business. Its 2024 rule bans fake reviews and any reward that depends on a review being positive, and a customer who posts after getting a discount or a gift is an endorser, so the connection must be disclosed. Google’s policy is stricter still: no incentives for reviews of any kind.",
        "So every customer gets the same request at the same moment, after the walk-through, and nothing comes with it.",
      ],
      visual: {
        type: "compare",
        artifact: "Text to customers · after the walk-through",
        before: {
          title: "Old wording",
          runs: ["Thanks for choosing Gildmere! ", { del: "Leave us a five-star review and get $50 off your next job." }],
        },
        after: {
          title: "New wording",
          runs: [
            "Thanks for having us. ",
            { ins: "If you have a minute, tell your neighbors how it went" },
            " with this link to our Google profile. ",
            { ins: "Any rating is welcome." },
          ],
        },
        note: "Sent after every job, with nothing offered for it.",
      },
    },
    {
      kicker: "On camera",
      title: "A shot list that films old paint the safe way",
      body: [
        "Painters in the neighborhood judge the work on camera as much as the caption. In a home built before 1978, work that disturbs old paint is covered by the EPA’s Renovation, Repair and Painting rule and done by a certified firm, and footage of power sanding old siding with no dust collection shows exactly what those rules forbid.",
        "The shot list also keeps house numbers, plates and private rooms out of frame.",
      ],
      visual: {
        type: "annotate",
        doc: "Shot list · 1912 porch and trim",
        meta: "Checked before filming",
        excerpt: [
          { kind: "h", runs: ["Before, during, after"] },
          {
            kind: "p",
            runs: ["Open on the ", { hi: "containment: plastic down, signs up", n: 1 }, ", then the hand scraping."],
          },
          {
            kind: "p",
            runs: [{ hi: "No power sanding, on camera or off", n: 2 }, ", unless the sander has a HEPA shroud and vacuum."],
          },
          {
            kind: "p",
            runs: ["Wide shots ", { hi: "frame out the house number and the car", n: 3 }, "."],
          },
        ],
        notes: [
          { n: 1, who: "Certified renovator", text: "A pre-1978 home: the EPA’s lead-safe rules apply to this job." },
          { n: 2, who: "Certified renovator", text: "The rules prohibit it without HEPA exhaust control." },
          { n: 3, who: "Office manager", text: "The homeowner’s written permission is on file for this job." },
        ],
      },
    },
  ],

  "ai-automation/home-services": [
    {
      kicker: "Platform limits",
      title: "Booking depends on what the field service API exposes",
      body: [
        "Whatever an assistant can do is set by the field service platform underneath, whether that is ServiceTitan, Housecall Pro or Jobber. If it can see real openings, job types and the service area, it books jobs; if it can’t, it only takes messages.",
        "The build therefore begins with what the platform’s API exposes and how dispatch really hands out work, including skills, drive time and job length. Texts come from a registered sending number, and opt-outs are recorded.",
      ],
      visual: {
        type: "layers",
        title: "From the ringing phone to the board",
        layers: [
          { name: "Phone line", line: "Overflow to the assistant when the office can’t answer", tag: "Answered" },
          { name: "Voice assistant", line: "Says it is automated, then asks what’s wrong", tag: "Disclosed" },
          { name: "Service area check", line: "The address against the towns Tarnby Electric covers", tag: "In area" },
          { name: "Field service API", line: "Real open slots, job types and job lengths", tag: "Read" },
          { name: "Dispatch rules", line: "Skills and travel time, or a request a dispatcher confirms", tag: "Checked" },
          { name: "Text confirmation", line: "From a registered number, with opt-outs on file", tag: "Registered" },
        ],
      },
    },
    {
      kicker: "Safety first",
      title: "Emergency calls get a fixed script and a person",
      body: [
        "An electrician’s phone line gets calls most businesses never do. Someone who smells burning, sees sparks or has water near the panel needs the right instruction and a human being, not a menu of time slots.",
        "The owner approves those scripts, they are tested hard, and they stay fixed; the model never makes them up. The assistant spots the warning signs, reads the approved words and pages the on-call electrician immediately.",
      ],
      visual: {
        type: "rulebook",
        title: "Call script review · after hours",
        source: "the owner’s approved emergency scripts",
        rules: [
          { rule: "Burning smell or sparking", detail: "Approved instruction read, on-call paged at once.", stamp: "passes" },
          { rule: "Water near the panel", detail: "Added to the emergency signs after a test call.", stamp: "fixed" },
          { rule: "Assistant suggests resetting a breaker", detail: "Troubleshooting a hazard. Removed.", stamp: "not-allowed" },
          { rule: "Whole-house outage", detail: "Utility outage wording waiting on the owner.", stamp: "held" },
        ],
      },
    },
    {
      kicker: "The price question",
      title: "The assistant explains pricing and never quotes",
      body: [
        "Callers always ask about cost. If the assistant names a figure, the electrician arrives to a promise they must either keep or dispute at the door.",
        "Instead it gives the service call fee where Tarnby publishes one, explains how pricing works, and leaves the quote to the electrician on site. Open estimates get follow-ups on a schedule the owner sets, and replies go to whoever wrote the estimate.",
      ],
      visual: {
        type: "compare",
        artifact: "Voice assistant · the pricing answer",
        before: {
          title: "Unscripted",
          runs: [{ del: "A panel upgrade usually runs about two thousand dollars, give or take." }],
        },
        after: {
          title: "Approved script",
          runs: [
            "Our service call fee is on our website, ",
            { ins: "and the electrician quotes the job on site before any work starts" },
            ". ",
            { ins: "Shall I book that visit?" },
          ],
        },
        note: "Wording approved by the owner; anything else waits for the electrician.",
      },
    },
  ],
};
