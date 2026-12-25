import type { ChapterSet } from "./types";

/*
 * Batch e: dental and medical practices, hospitality and luxury, professional
 * services. Businesses in the visuals are the invented ones from each page's
 * demo (Ovenden Dental, Mirabeck Dental, Halberwick Dental, Umberfield
 * Dental, Sorvanne Family Dentistry, Ardosa Resort, Evenhallow Inn,
 * Brineworth Hospitality, Mesavelle Hotels, Calvermoor Accounting, Brask &
 * Weller CPAs, Sillwork Architecture). People are roles; figures are examples.
 */
export const chaptersE: ChapterSet = {
  /* ---- Dental and medical practices -------------------------------------- */

  "ai-automation/dental-medical-practices": [
    {
      kicker: "Covered first",
      title: "No patient data reaches a tool without a BAA",
      body: [
        "Almost everything a dental office touches counts as protected health information: appointments, insurance numbers, treatment plans, X-rays. So the first question about any AI tool is contractual, not technical. Is the exact product the practice would use covered by a business associate agreement, and on which plan?",
        "Providers often cover some products under specific terms and leave others out, so coverage is checked tool by tool, along with where data lives, how long it is retained and who has access.",
      ],
      visual: {
        type: "route",
        title: "Ovenden Dental · before any data flows",
        labels: ["Proposed tools", "Checked against", "Decision"],
        sources: ["Phone assistant", "Note drafting", "Recall texts", "Free chatbot"],
        decision: { label: "Business associate agreement", line: "Product, plan, storage, retention" },
        outcomes: [
          { label: "Covered product", line: "Patient data allowed, access limited by role", tone: "good", tag: "Cleared" },
          { label: "Plan not covered", line: "Upgraded or swapped before go-live", tone: "hold", tag: "Held" },
          { label: "No agreement", line: "Kept away from patient data", tone: "stop", tag: "Ruled out" },
        ],
      },
    },
    {
      kicker: "System of record",
      title: "What the practice software will let us touch",
      body: [
        "Every automation in the office reads from or writes to the practice management system, and those systems differ more than their brochures suggest. One version offers a modern API, another works only through approved partners, and an older install needs a connector running on the server in the back room.",
        "So scoping starts there. What the system can safely read and write decides what gets automated, and anything without a supported path waits for a person to approve each change.",
      ],
      visual: {
        type: "layers",
        title: "Ovenden Dental · integration paths",
        layers: [
          { name: "Open API", line: "Reads openings and writes bookings directly", tag: "Supported" },
          { name: "Approved partner", line: "Scheduling and recall through a listed vendor", tag: "Supported" },
          { name: "Server connector", line: "Software on the office server, synced overnight", tag: "Check version" },
          { name: "Staff approval", line: "A person confirms each write the system can’t take", tag: "Fallback" },
          { name: "Screen scraping", line: "Breaks on the next update and can corrupt the schedule", tag: "Not used" },
        ],
      },
    },
    {
      kicker: "The dentist signs",
      title: "Drafts for the chart, decisions for the dentist",
      body: [
        "A dictated note becomes a draft in the chart’s format, and a treatment plan becomes a plain-language summary the patient can take home. Neither is final until the dentist reads it, corrects it and signs.",
        "Reading radiographs is a separate matter. Software that finds disease on X-rays is generally regulated in the US as a medical device, so a practice that wants it buys a cleared product instead of commissioning a custom one.",
      ],
      visual: {
        type: "annotate",
        doc: "Clinical note draft · from dictation",
        meta: "Awaiting signature",
        excerpt: [
          { kind: "h", runs: ["Operatory 2 · composite restoration"] },
          {
            kind: "p",
            runs: [
              "Patient reports ",
              { hi: "sensitivity to cold on the lower left", n: 1 },
              ". Composite placed on tooth #19, shade A2, under local anesthesia.",
            ],
          },
          {
            kind: "p",
            runs: ["Summary for the patient: ", { hi: "what was done and what to expect tonight", n: 2 }, ", and when to call."],
          },
          { kind: "p", runs: ["Radiograph findings: ", { hi: "not drafted by this tool", n: 3 }, "."] },
        ],
        notes: [
          { n: 1, who: "Dentist", text: "Checked against the exam before signing." },
          { n: 2, who: "Treatment coordinator", text: "Plain words, no advice beyond the visit." },
          { n: 3, who: "Office manager", text: "X-ray reads stay with a cleared product and the dentist." },
        ],
      },
    },
  ],

  "local-seo/dental-medical-practices": [
    {
      kicker: "Near and far",
      title: "Cleanings come from the block, implants from across town",
      body: [
        "For a checkup, distance decides. Few patients drive past three practices to reach a fourth, so the map pin and a complete profile do most of the work inside a short radius.",
        "Implants, aligners and sedation change the geography. People weighing them travel farther and read longer, and what draws them in is a procedure page that answers their questions, plus reviews that name the treatment they are considering.",
      ],
      visual: {
        type: "route",
        title: "Mirabeck Dental · what each search weighs",
        labels: ["Search", "Weighed by", "What wins it"],
        sources: ["dentist near me", "teeth cleaning", "dental implants", "invisalign dentist"],
        decision: { label: "Distance or reading", line: "How far a patient will drive for it" },
        outcomes: [
          { label: "Pin and profile", line: "Checkups come from a short drive", tone: "good", tag: "Nearby" },
          { label: "Procedure page", line: "Implant patients read, then travel", tone: "info", tag: "Across town" },
          { label: "Reviews that name it", line: "Requested after treatment visits too", tone: "info", tag: "Weight" },
        ],
      },
    },
    {
      kicker: "Careful replies",
      title: "A thank-you that never mentions the crown",
      body: [
        "A review reply is public, permanent and written by the practice, which makes it the easiest place to disclose something by accident. Naming the reviewer’s crown, or the visit booked for next month, confirms that they are a patient, and federal regulators have taken action against dental offices over replies that revealed patient details.",
        "So replies thank, stay general and offer a phone number. A before-and-after goes on the profile only with the patient’s written authorization.",
      ],
      visual: {
        type: "compare",
        artifact: "Review reply · five stars",
        before: {
          label: "Draft",
          runs: ["Thank you so much! ", { del: "Glad the new crown feels right after Tuesday." }, " ", { del: "See you at your cleaning in March." }],
        },
        after: {
          label: "Posted",
          runs: ["Thank you so much for the kind words. ", { ins: "We read every review that comes in." }, " ", { ins: "Questions any time: (619) 555-0134." }],
        },
        note: "Approved by the office manager. Nothing confirms a visit or a treatment.",
      },
    },
    {
      kicker: "Treatment searches",
      title: "A procedure page that earns the longer drive",
      body: [
        "When the search is for implants rather than a cleaning, the pin matters less and the reading matters more. The winning page tells a patient whether the treatment fits their situation, how many visits it takes, how fees and financing work, and which dentist does it.",
        "Reviews that name the treatment add weight, so review requests go out after those appointments too, through a platform that has signed a business associate agreement.",
      ],
      visual: {
        type: "query",
        surface: "search",
        query: "dental implants north park san diego",
        cards: [
          {
            title: "Mirabeck Dental · Dental implants",
            text: "Who implants suit, the visits and healing, fees and financing, and the dentist who places them.",
            source: "mirabeckdental.example",
            own: true,
          },
          { title: "Implant dentist directory", text: "Practices listed by distance and rating.", source: "dentaldirectory.example" },
          { title: "Health publisher", text: "Implants or a bridge: a general overview.", source: "healthpublisher.example" },
        ],
      },
    },
  ],

  "paid-media/dental-medical-practices": [
    {
      kicker: "The real measure",
      title: "Implant campaigns judged on treatment that starts",
      body: [
        "An implant consult and a cleaning are different purchases. A single full-arch case can outweigh many years of routine visits for a whole family, which is why those searches cost so much, and why counting form fills steers money toward whoever converts cheapest.",
        "The better yardstick is a booked consult, and the true one is treatment the patient accepts. When the practice system records that yes and it is matched back to the ad click, bidding learns which searches lead to cases that start.",
      ],
      visual: {
        type: "ledger",
        title: "Halberwick Dental · what bidding learns",
        columns: ["Practice system", "Sent to Google Ads"],
        rows: [
          { item: "Implant consult · Mon 9:00", left: "Booked", right: "Consult booked" },
          { item: "Aligner consult · Mon 2:30", left: "Accepted", right: "Value imported" },
          { item: "Full-arch consult · Tue 8:00", left: "Accepted", right: "Value imported" },
          { item: "Implant consult · Tue 3:00", left: "No-show", right: "Nothing sent" },
          {
            item: "Free whitening lead",
            left: "Never booked",
            right: "Counted as a lead",
            flag: "Old form-fill goal still on. Removed from bidding.",
          },
        ],
        result: "4 matched · 1 stale goal removed",
      },
    },
    {
      kicker: "The same-day clock",
      title: "Emergency ads that ring the front desk",
      body: [
        "Emergencies run to a different clock. Someone with a cracked molar wants a chair today, so the campaign uses search ads with call assets, a tight radius around the office and a schedule that stops when the front desk can no longer fit anyone in.",
        "It has its own budget and its own measures: same-day appointments from paid calls, and how many of those calls were answered. It never competes with the implant campaigns for the same dollars.",
      ],
      visual: {
        type: "map",
        area: "Emergency ads with a call button · a tight radius",
        center: { label: "Halberwick Dental", x: 50, y: 46 },
        radius: 20,
        pins: [
          { label: "Commuter route", line: "Calls before the first patient", x: 36, y: 28 },
          { label: "Apartments east", line: "Call button on during office hours", x: 64, y: 28 },
          { label: "Campus housing", line: "Weekday lunch-hour calls", x: 58, y: 72 },
          { label: "Far suburb", line: "Outside the radius: no emergency ads", x: 88, y: 62, outside: true },
          { label: "Next town over", line: "Its own practices are closer", x: 12, y: 74, outside: true },
        ],
      },
    },
    {
      kicker: "Signals and claims",
      title: "What the ad account is never allowed to learn",
      body: [
        "Most of the risk sits in measurement. HHS has cautioned that tracking code on scheduling pages and forms can hand patient information to advertising platforms. A 2024 federal ruling set aside part of that guidance, but the details someone enters while booking remain protected, and Google and Meta each restrict what health advertisers can target or send back.",
        "Copy has its own reviewer: the state dental board decides who may call themselves a specialist in an ad.",
      ],
      visual: {
        type: "rulebook",
        title: "Account review · implant campaigns",
        source: "HHS guidance, platform health policies and state board rules",
        rules: [
          {
            rule: "Retargeting list from the implant page",
            detail: "No audiences built on a health interest.",
            stamp: "not-allowed",
          },
          {
            rule: "Ad tag inside the booking widget",
            detail: "Replaced by a server event: consult booked, click ID only.",
            stamp: "fixed",
          },
          {
            rule: "Meta ad: “Missing teeth? We can help.”",
            detail: "Implied a condition. Now: what an implant consult includes.",
            stamp: "fixed",
          },
          {
            rule: "Headline: “Implant specialists”",
            detail: "Paused until it matches what the state board allows.",
            stamp: "held",
          },
        ],
      },
    },
  ],

  "social-media/dental-medical-practices": [
    {
      kicker: "Familiar faces",
      title: "Posts that make a first visit feel known",
      body: [
        "A practice draws most patients from a short drive, many of them relatives of people it already treats. The posts that bring new-patient calls make the office familiar: a hygienist demonstrating the floss threader under a bridge, the front desk walking through a first appointment, an evening fitting mouthguards for the high school team.",
        "Most of it runs on Instagram and Facebook, and Facebook is still where the parents who book for the household spend their time.",
      ],
      visual: {
        type: "compare",
        artifact: "Instagram Reel · caption",
        before: {
          label: "Before",
          title: "Smile of the week",
          runs: [{ del: "Your smile is our passion! Book your dream smile today." }],
        },
        after: {
          label: "After",
          title: "Flossing around a bridge",
          runs: ["Our hygienist shows ", { ins: "the threader trick in forty seconds" }, ". ", { ins: "New patients welcome, link in bio." }],
        },
        note: "Filmed in Operatory 3 with no screen or chart in shot.",
      },
    },
    {
      kicker: "Signed, not spoken",
      title: "The form behind every smile on the feed",
      body: [
        "The most persuasive post a practice can make is a patient’s new smile, and HIPAA treats that post as marketing. It needs the patient’s written authorization, specific about where the photo will appear and revocable. Agreement in the chair, however enthusiastic, does not count.",
        "The same care reaches the edges of team photos: a schedule on a monitor, an X-ray on a screen, someone sitting in the next operatory.",
      ],
      visual: {
        type: "annotate",
        doc: "Marketing authorization · patient photos",
        meta: "Signed before filming",
        excerpt: [
          { kind: "h", runs: ["Use of my photographs in Umberfield Dental’s marketing"] },
          {
            kind: "p",
            runs: [
              "I authorize the practice to post my before-and-after photos on ",
              { hi: "Instagram, Facebook and the practice website", n: 1 },
              ".",
            ],
          },
          {
            kind: "p",
            runs: ["This authorization ", { hi: "can be revoked in writing at any time", n: 2 }, " by contacting the office."],
          },
          { kind: "p", runs: ["Photos are taken ", { hi: "with no charts, schedules or other patients in view", n: 3 }, "."] },
        ],
        notes: [
          { n: 1, who: "Privacy officer", text: "Names each place the photo will appear." },
          { n: 2, who: "Office manager", text: "Revocations are logged with the signed form." },
          { n: 3, who: "Treatment coordinator", text: "Background checked before the post is scheduled." },
        ],
      },
    },
    {
      kicker: "Replies and DMs",
      title: "Answering a comment without confirming a patient",
      body: [
        "Public replies are where a practice can disclose by accident. Confirming that a commenter is a patient, or hinting at the work done, counts as sharing health information, and the HHS Office for Civil Rights has reached settlements with dental offices over exactly this.",
        "A good reply thanks people without saying how it knows them, and points to the phone. Messages describing symptoms get general guidance and an invitation to call, never a diagnosis typed into a DM.",
      ],
      visual: {
        type: "thread",
        channel: "Instagram · comments and DMs",
        items: [
          { from: "Comment on a team Reel", text: "Loved my cleaning with you on Monday!", when: "9:12 AM", tag: "Needs reply", tone: "hold" },
          { from: "Office manager", text: "Thank you for the kind words! The team loves hearing this.", when: "9:20 AM", tag: "Posted", tone: "good" },
          { from: "Direct message", text: "My gum is swollen after an extraction. Is that normal?", when: "9:41 AM", tag: "Clinical", tone: "stop" },
          {
            from: "Office manager",
            text: "Please call us at (970) 555-0142 so a clinician can help. If it’s severe, seek care now.",
            when: "9:43 AM",
            tag: "Moved to phone",
            tone: "good",
          },
        ],
      },
    },
  ],

  "web-design/dental-medical-practices": [
    {
      kicker: "Before the phone",
      title: "The questions a new patient settles online",
      body: [
        "The website is usually where a new patient first meets the practice, often on a phone at night, and plenty of them would sooner book there than ring the office next morning. Four questions come first: is my insurance taken, what will it cost if it isn’t, is there an opening this week, and who will I see.",
        "Answer those high on every page, then offer a genuine appointment, and the site does the front desk’s job around the clock.",
      ],
      visual: {
        type: "journey",
        actor: "A new patient on a phone",
        span: "One evening, after work",
        steps: [
          { label: "Checks the plan", line: "The in-network list on the new-patient page, kept current.", tag: "Insurance" },
          { label: "Prices the visit", line: "The in-house membership plan, for patients without coverage.", tag: "Cost" },
          { label: "Meets the dentist", line: "A short bio and photo from the Edina office.", tag: "Trust" },
          { label: "Picks a real opening", line: "Thursday 4:30, read from the practice schedule.", tag: "Booking" },
          { label: "Gets a confirmation", line: "Forms to complete through the patient portal.", tag: "Booked" },
        ],
      },
    },
    {
      kicker: "Real booking",
      title: "A book button that books, not a callback form",
      body: [
        "Plenty of dental sites have a “book online” button that sends an email and waits for someone to call back the next day. That is slower than phoning, and a patient who wanted to book tonight books down the road instead.",
        "Real booking reads openings from the practice management system or a connected tool, separates new and existing patient visits, and leaves same-day emergency time for the front desk to place.",
      ],
      visual: {
        type: "compare",
        artifact: "Book online · new patients",
        before: {
          label: "Before",
          title: "Request an appointment",
          runs: [{ del: "Leave your details and preferred times. We’ll call you back within one business day." }],
        },
        after: {
          label: "After",
          title: "New-patient exam and cleaning",
          runs: ["Next openings in Edina: ", { ins: "Thu 4:30 · Fri 8:00 · Fri 1:30" }, ". ", { ins: "Same-day emergency? Call the office." }],
        },
        note: "Openings come from the practice schedule. Emergency time stays with the front desk.",
      },
    },
    {
      kicker: "Duty of care",
      title: "Accessible booking, held to a published standard",
      body: [
        "Behind the forms sits protected health information, so intake runs through tools covered by a business associate agreement, and scheduling pages carry no advertising pixels or session replay.",
        "Accessibility is part of the same obligation. A 2024 HHS rule under Section 504 names WCAG 2.1 AA as the bar for the websites of providers that take HHS funding, which includes Medicaid, and a booking flow that a keyboard or screen reader can’t finish shuts patients out.",
      ],
      visual: {
        type: "rulebook",
        title: "Accessibility pass · booking flow",
        source: "WCAG 2.1 AA, the standard in HHS’s Section 504 rule",
        rules: [
          { rule: "Date picker works by keyboard", detail: "Arrow keys move between days; Enter picks a time.", stamp: "fixed" },
          { rule: "Form fields have spoken labels", detail: "Each field read aloud by name, errors included.", stamp: "passes" },
          { rule: "Contrast on the insurance list", detail: "Pale gray text darkened to meet the AA ratio.", stamp: "fixed" },
          { rule: "Session timeout on the booking form", detail: "Warns before it expires and lets the patient extend.", stamp: "passes" },
        ],
      },
    },
  ],

  /* ---- Hospitality and luxury -------------------------------------------- */

  "paid-media/hospitality-luxury": [
    {
      kicker: "The brand fight",
      title: "Guests who searched the resort by name",
      body: [
        "Hotel advertising is largely a fight with the online travel agencies for travelers who have already chosen the property. Type a resort’s name into Google and an agency’s ad frequently sits on top, bought with the hotel’s own brand.",
        "Sit that auction out and the guest still books, just through the agency, with a commission attached. Brand campaigns go first: an ad showing the all-in price, a reason to book with the hotel and links straight to rooms and offers.",
      ],
      visual: {
        type: "query",
        surface: "search",
        query: "ardosa resort sedona",
        cards: [
          { title: "Ardosa Resort deals · compare prices", text: "Rates from several booking sites.", source: "Ad · travelagency.example" },
          {
            title: "Ardosa Resort · Book direct",
            text: "The total price, resort fee included. Breakfast for direct guests.",
            source: "Ad · ardosa.example",
            own: true,
          },
          { title: "Ardosa Resort · official site", text: "64 rooms among the red rocks. Rooms, spa and dining.", source: "ardosa.example" },
        ],
      },
    },
    {
      kicker: "One total price",
      title: "The feed, the ad and the engine agree",
      body: [
        "Hotel Ads are built from rates rather than headlines. The engine feeds prices and availability into Hotel Center, Google checks each advertised price against the booking page, and a property that keeps failing those checks may find its ads restricted.",
        "The FTC’s fee rule, effective May 2025, adds a second test: a mandatory resort fee has to sit inside the total a US guest sees. Feed, ad and engine therefore need one identical all-in figure.",
      ],
      visual: {
        type: "ledger",
        title: "Price accuracy check · Ardosa Resort",
        columns: ["Booking engine", "Hotel Center"],
        rows: [
          { item: "Canyon King · Fri", left: "$412 total", right: "$412 total" },
          { item: "Canyon King · Sat", left: "$468 total", right: "$468 total" },
          {
            item: "Creekside Suite · Fri",
            left: "$596 total",
            right: "$551",
            flag: "Resort fee missing from the feed. Fixed at the source.",
          },
          { item: "Casita · two nights", left: "$1,104 total", right: "$1,104 total" },
          { item: "Pet fee", left: "Optional", right: "Not in the total" },
        ],
        result: "4 matched · 1 feed price corrected",
      },
    },
    {
      kicker: "Before they search",
      title: "From a scroll in the city to a direct stay",
      body: [
        "Meta works earlier in the trip. It finds people in the cities that drive or fly to the resort before they have searched at all, and it reminds the ones who priced a weekend and closed the tab. Travel catalog ads can repeat the exact room and total for the dates someone viewed, provided the site sends those dates and the catalog holds all-in prices.",
        "Show a cocktail by the pool and Meta treats the ad as alcohol: 21 and over only.",
      ],
      visual: {
        type: "journey",
        actor: "A couple in a drive market",
        span: "Over ten days",
        steps: [
          { label: "Sees a spring video", line: "Red rocks at sunrise, in their feed, three hours away.", tag: "Reach" },
          { label: "Checks dates", line: "Two nights in April on the site, then leaves.", tag: "Browse" },
          { label: "Sees the room again", line: "Catalog ad: the Canyon King for those dates, total price.", tag: "Catalog" },
          { label: "Books direct", line: "On Ardosa’s own engine, breakfast included.", tag: "Booked" },
          { label: "Value sent back", line: "Booking value, net of cancellations, returned to Meta.", tag: "Signal" },
        ],
      },
    },
  ],

  "seo/hospitality-luxury": [
    {
      kicker: "Winnable searches",
      title: "Where a 22-room inn can actually win",
      body: [
        "The generic searches are spoken for. A query like “hotels in” a wine-country town opens on Google’s hotel module packed with agency rates, followed by the agencies’ pages and the big travel publishers, and a 22-room inn will rarely shift that order.",
        "Its opportunity is in smaller searches worth more per visitor: weddings, buyouts and private dinners, the valley in each season, and the inn’s own name, which agencies often bid on.",
      ],
      visual: {
        type: "route",
        title: "Evenhallow Inn · which searches to pursue",
        labels: ["Searches", "Weighed by", "Plan"],
        sources: ["Hotels in Healdsburg", "Vineyard wedding with rooms", "Healdsburg in winter", "Evenhallow Inn"],
        decision: { label: "What only the inn has", line: "The barn, the garden, whole-inn buyouts" },
        outcomes: [
          { label: "Agency ground", line: "Left to Hotel Center and free links", tone: "hold", tag: "Skip" },
          { label: "Occasion pages", line: "Weddings, buyouts, the valley by season", tone: "good", tag: "Pursue" },
          { label: "Brand search", line: "Defended against agency bids", tone: "info", tag: "Defend" },
        ],
      },
    },
    {
      kicker: "The checkout seam",
      title: "Following the guest through a vendor’s checkout",
      body: [
        "Because the engine usually runs on its vendor’s domain, analytics drops the guest exactly when they pay, unless measurement follows them across and brings the booking value back. Left alone, the engine’s date and rate parameters also create thousands of URLs for crawlers to wander.",
        "Hotel Center is the other system. Connected through the engine or the channel manager, it puts the inn’s direct rate beside the agencies’ prices in free booking links.",
      ],
      visual: {
        type: "layers",
        title: "Evenhallow Inn · from search to stay",
        layers: [
          { name: "Occasion and room pages", line: "Indexed, each with a total price for sample dates", tag: "Ranks" },
          { name: "Date picker", line: "Carries dates and guests into the engine", tag: "Handoff" },
          { name: "Booking engine", line: "Vendor domain; date and rate URLs kept out of the index", tag: "Not indexed" },
          { name: "Cross-domain analytics", line: "The same visit followed through checkout", tag: "Measured" },
          { name: "Booking value", line: "Returned to analytics when the stay is confirmed", tag: "Revenue" },
          { name: "Hotel Center", line: "Direct rate beside the agencies’ in free booking links", tag: "Free links" },
        ],
      },
    },
    {
      kicker: "Fees up front",
      title: "Room rates that already include the resort fee",
      body: [
        "How a rate is displayed is now a legal question. Under the FTC’s fee rule, effective May 2025, lodging prices must show the total with mandatory resort or destination fees built in, and that total must be the most prominent price; taxes may be listed apart. Hotels in California also fall under that state’s all-in pricing law.",
        "Every room page, package and rate shown in a search snippet has to match the same total.",
      ],
      visual: {
        type: "compare",
        artifact: "Room page · Garden King rate",
        before: {
          label: "Before",
          title: "Garden King",
          runs: [{ del: "From $289 a night." }, " ", { del: "Daily amenity fee of $35 added at checkout." }],
        },
        after: {
          label: "After",
          title: "Garden King",
          runs: [{ ins: "$324 a night, total" }, ", amenity fee included. ", { ins: "Taxes shown separately at booking." }],
        },
        note: "Matches the booking engine and Hotel Center, date by date.",
      },
    },
  ],

  "social-media/hospitality-luxury": [
    {
      kicker: "The first menu",
      title: "An inbox that turns questions into covers",
      body: [
        "Diners now read a restaurant’s Instagram or TikTok the way they once read the menu in the window. They trust the photos other guests tag over the polished ones, and they message the account with plans: a birthday, an allergy, whether the patio is open.",
        "Timely posts start the interest; the inbox converts it. A manager on duty who answers with the booking link while the guest is still deciding fills the table.",
      ],
      visual: {
        type: "thread",
        channel: "Instagram inbox · Brineworth Seaport",
        items: [
          {
            from: "Guest DM",
            text: "Table for 8 on Saturday for a birthday? One of us has a shellfish allergy.",
            when: "4:12 PM",
            tag: "Open",
            tone: "hold",
          },
          {
            from: "Manager on duty",
            text: "Happy to. Here’s the booking link; we’ll note the allergy for the kitchen.",
            when: "4:19 PM",
            tag: "Link sent",
            tone: "good",
          },
          { from: "Comment on a Reel", text: "Could the private room take twelve in June?", when: "5:02 PM", tag: "To events", tone: "info" },
          {
            from: "Events team",
            text: "It can. Sent the June dates and the private dining menu by DM.",
            when: "5:20 PM",
            tag: "Answered",
            tone: "good",
          },
        ],
      },
    },
    {
      kicker: "Liquor rules",
      title: "Age gates and liquor law on every account",
      body: [
        "Drinks carry the strictest rules. In the US, Meta lets alcohol ads reach only people 21 or older, and a business account on Instagram or Facebook can set an age floor so ordinary posts stay with adults too.",
        "Liquor law applies whether or not money is spent. Massachusetts prohibits discounted happy-hour drinks and promoting them, so a Boston bar posting half-price martinis is in breach even on an unboosted post. When a spirits supplier pays for content, tied-house rules come into play.",
      ],
      visual: {
        type: "layers",
        title: "Brineworth · where each drinks check lives",
        layers: [
          { name: "Account settings", line: "A minimum age set on every Instagram and Facebook account", tag: "21+" },
          { name: "Paid posts", line: "Alcohol ads targeted to people 21 and over", tag: "Meta policy" },
          { name: "Captions", line: "No drink discounts: Massachusetts bans them", tag: "State law" },
          { name: "Photos", line: "Nobody who looks under age or is drinking to excess", tag: "Reviewed" },
          { name: "Sponsorship", line: "No supplier money behind a post without counsel", tag: "Tied-house" },
        ],
      },
    },
    {
      kicker: "Honest praise",
      title: "Creator visits and reviews that hold up",
      body: [
        "Hosting a food creator for free is a material connection under the FTC’s Endorsement Guides, so their post must say so plainly, and Instagram’s paid partnership label puts that disclosure on screen.",
        "Since October 2024 the FTC’s consumer review rule has outlawed fake reviews, paying for positive ones, certain ways of hiding negative ones and passing staff praise off as a guest’s. Google is stricter still: nothing may be offered in return for a review, good or bad.",
      ],
      visual: {
        type: "rulebook",
        title: "Approval queue · creators and reviews",
        source: "the FTC’s Endorsement Guides, its consumer review rule and Google’s policy",
        rules: [
          {
            rule: "Creator Reel after a comped tasting",
            detail: "Paid partnership label and “complimentary meal” added.",
            stamp: "fixed",
          },
          { rule: "Free dessert for a five-star review", detail: "Incentives for reviews break Google’s policy.", stamp: "not-allowed" },
          { rule: "A server reviewing as a guest", detail: "Staff praise can’t be presented as a guest’s.", stamp: "not-allowed" },
          { rule: "Review request on every receipt", detail: "Asked of all guests, pleased or not.", stamp: "passes" },
        ],
      },
    },
  ],

  "web-design/hospitality-luxury": [
    {
      kicker: "The second look",
      title: "From an agency listing to the hotel’s own site",
      body: [
        "By the time a guest lands on a hotel’s site, they have usually met it elsewhere: Google’s hotel results, an agency page, a friend’s feed. They come to check what those can’t tell them, like how the rooms actually look, what the courtyard is like, and the fine print on parking and dogs.",
        "Answer that, put dates and an all-in price within reach, and the stay is booked direct. Hide the button under a slideshow and the agency takes it back, commission and all.",
      ],
      visual: {
        type: "journey",
        actor: "A guest comparing hotels in Taos",
        span: "One evening",
        steps: [
          { label: "Finds a rate", line: "Mesavelle Taos, in an agency’s listing.", tag: "Agency" },
          { label: "Opens the hotel’s site", line: "Looks for the courtyard rooms and the parking rules.", tag: "Research" },
          { label: "Reads the room facts", line: "Size, beds, view and bath, with real photographs.", tag: "Rooms" },
          { label: "Picks dates", line: "The widget on the room page, total price shown.", tag: "Dates" },
          { label: "Books direct", line: "On the hotel’s engine, with no second search.", tag: "Booked" },
        ],
      },
    },
    {
      kicker: "Across the seam",
      title: "One engine, two hotels, no second search",
      body: [
        "The booking engine is a separate system, usually on the vendor’s domain, and a group often runs one engine with a code for each property. The design work covers both sides: the widget passes property, dates and guests straight through, the engine’s pages match the site, and analytics follows the guest across both domains.",
        "Where agency contracts keep public rates at parity, direct guests get other reasons: member rates, breakfast, flexible cancellation.",
      ],
      visual: {
        type: "route",
        title: "Mesavelle Hotels · into the booking engine",
        labels: ["Starts on", "Passes through", "Arrives with"],
        sources: ["Santa Fe room page", "Taos room page", "Offers page"],
        decision: { label: "Shared booking engine", line: "One code per property" },
        outcomes: [
          { label: "Dates and guests", line: "Carried through, no second search", tone: "good", tag: "Passed" },
          { label: "Stay credited", line: "Cross-domain analytics to the first page", tone: "good", tag: "Measured" },
          { label: "Member rate", line: "Behind a sign-in, where contracts allow", tone: "hold", tag: "Contract" },
        ],
      },
    },
    {
      kicker: "Two rules",
      title: "Total prices and accessible rooms, bookable online",
      body: [
        "Room pages now answer to two rules. The FTC’s fee rule, in force since May 2025, says any displayed price for a stay must already include mandatory resort, destination or amenity charges; taxes can be listed on their own. So even a “from” rate is an all-in number.",
        "The ADA’s reservations rule asks hotels to describe each accessible room well enough for a guest to decide if it works for them, and to let them reserve it as easily as any other.",
      ],
      visual: {
        type: "rulebook",
        title: "Launch review · Mesavelle room pages",
        source: "the FTC’s fee rule and the ADA reservations rule",
        rules: [
          { rule: "“From $219” on the Santa Fe page", detail: "Now the total with the amenity fee: $246.", stamp: "fixed" },
          { rule: "Taxes listed separately", detail: "Allowed; shown beside the total at booking.", stamp: "passes" },
          { rule: "“ADA room, call to book”", detail: "Replaced with online booking through the same engine.", stamp: "fixed" },
          { rule: "Accessible features per room type", detail: "Door widths, shower type, bed height, visual alarms.", stamp: "passes" },
          { rule: "Optional valet parking", detail: "Truly optional, so it stays outside the total.", stamp: "passes" },
        ],
      },
    },
  ],

  /* ---- Professional services --------------------------------------------- */

  "ai-automation/professional-services": [
    {
      kicker: "Admin, drafted",
      title: "A first draft of every engagement letter",
      body: [
        "The admin around professional work is predictable even when its inputs are messy. A model can read a phone photo of a W-2 or a forwarded contract, tell a signed copy from a draft and match it to the right client; plain rules then file it and ask for what is missing.",
        "The same pattern drafts engagement letters from the proposal a client accepted, suggests time entries from calendars and answers the status questions clients would otherwise phone in.",
      ],
      visual: {
        type: "annotate",
        doc: "Engagement letter draft · 2026 returns",
        meta: "For partner review",
        excerpt: [
          { kind: "h", runs: ["Engagement letter: individual and S corporation returns"] },
          {
            kind: "p",
            runs: ["Scope: ", { hi: "the 2026 Form 1040 and Form 1120‑S", n: 1 }, ", taken from the proposal accepted on March 2."],
          },
          {
            kind: "p",
            runs: ["Fees: ", { hi: "as quoted in the accepted proposal", n: 2 }, "; work outside this scope is agreed in writing first."],
          },
          { kind: "p", runs: ["Client documents are due by ", { hi: "the dates in the portal checklist", n: 3 }, "."] },
        ],
        notes: [
          { n: 1, who: "Tax partner", text: "Scope matches what we agreed. Releasing." },
          { n: 2, who: "Practice manager", text: "Fee pulled from the CRM, not retyped." },
          { n: 3, who: "Client service lead", text: "Checklist links to the missing-items list." },
        ],
      },
    },
    {
      kicker: "The line",
      title: "Client data stays inside the firm’s agreements",
      body: [
        "Where automation stops is set by professional obligations. CPAs owe confidentiality under the AICPA code and their state boards, and anyone preparing returns is bound by section 7216 of the tax code on how return information is used and disclosed.",
        "That settles the design. Client data lives only in systems the firm’s contracts cover, any vendor that would train on it is excluded, and nothing goes to a client or a regulator until a qualified professional has reviewed and released it.",
      ],
      visual: {
        type: "route",
        title: "Calvermoor · where client data may go",
        labels: ["Data", "Checked against", "Result"],
        sources: ["Client uploads", "Ledger exports", "Prior-year returns"],
        decision: { label: "Firm’s vendor agreements", line: "No training on client data" },
        outcomes: [
          { label: "Covered systems", line: "Portal, practice management, contracted model", tone: "good", tag: "Allowed" },
          { label: "Personal AI", line: "Accounts outside the firm’s agreements", tone: "stop", tag: "Blocked" },
          { label: "Advice or a return", line: "Released only by a professional", tone: "hold", tag: "Review" },
        ],
      },
    },
    {
      kicker: "Busy season",
      title: "Reminders that stop the moment a document arrives",
      body: [
        "Filing season and year-end close cram months into weeks, and most of the delay is waiting for clients. Automation helps by shrinking that wait: each request names the precise document, each reminder ends once it is uploaded, and a board separates engagements stalled on the client from those stalled inside the firm.",
        "Every workflow has a named owner, a log of what it did and a way to turn it off, details the firm’s written security program needs under the FTC’s Safeguards Rule.",
      ],
      visual: {
        type: "thread",
        channel: "Client portal · S corporation year-end",
        items: [
          {
            from: "Reminder workflow",
            text: "Still needed for year-end: the December bank statement and the payroll summary.",
            when: "Mon 9:00 AM",
            tag: "Requested",
            tone: "info",
          },
          {
            from: "Client controller",
            text: "Bank statement uploaded. The payroll summary comes Friday.",
            when: "Mon 3:10 PM",
            tag: "1 of 2",
            tone: "hold",
          },
          {
            from: "Reminder workflow",
            text: "Bank statement reminder stopped. Payroll reminder moved to Friday.",
            when: "Mon 3:10 PM",
            tag: "Adjusted",
            tone: "good",
          },
          {
            from: "Engagement manager",
            text: "Board shows this one waiting on the client, not on us.",
            when: "Tue 8:30 AM",
            tag: "Owner",
            tone: "info",
          },
        ],
      },
    },
  ],

  "seo/professional-services": [
    {
      kicker: "The referral check",
      title: "A referred client looks up the partner first",
      body: [
        "In a firm, the practitioners are the product, and searches show it: a partner’s name, a practice area with a city, or a situation such as selling a business with an earnout. Even a warm referral looks the firm up before calling.",
        "Bios, practice pages and articles built around a client’s circumstances do most of the ranking. Yet many firms reduce a bio to a headshot and a paragraph, and hide the practice detail behind a contact form.",
      ],
      visual: {
        type: "journey",
        actor: "A business owner, referred by an attorney",
        span: "Over a week",
        steps: [
          { label: "Searches the partner’s name", line: "The bio comes up first, with credentials and focus.", tag: "Name" },
          { label: "Reads the practice page", line: "Owner exits: how an engagement runs, what to prepare.", tag: "Fit" },
          { label: "Finds an article", line: "How earnout payments are taxed, reviewed by the partner.", tag: "Depth" },
          { label: "Calls the Denver office", line: "From the office page, with the partner’s name in mind.", tag: "Inquiry" },
        ],
      },
    },
    {
      kicker: "Bios that rank",
      title: "A partner bio a search engine can read",
      body: [
        "A bio is often among the most-visited pages on a firm’s site, and among the thinnest. The version that gets found lists admissions and credentials, the matters the person focuses on, what they have published and where they have spoken, marked up as a Person in structured data.",
        "Every article that partner writes or reviews links back to it, so the expertise on the page and the person behind it reinforce each other.",
      ],
      visual: {
        type: "compare",
        artifact: "Bio page · tax partner",
        before: { label: "Before", title: "Partner", runs: [{ del: "Joined the firm in 2009. Enjoys skiing and time with family." }] },
        after: {
          label: "After",
          title: "Tax partner · CPA, Colorado",
          runs: ["Focus: ", { ins: "owner exits, cost segregation, multi-state sales tax" }, ". ", { ins: "Author of six articles on earnouts and nexus." }],
        },
        note: "Person markup added. Linked from every article the partner reviews.",
      },
    },
    {
      kicker: "Expert review",
      title: "Advice pages read by the ethics lead first",
      body: [
        "Legal, tax and financial topics get the same scrutiny as health information, because a wrong answer costs people money. Every article needs a credentialed author, the jurisdiction stated plainly and the profession’s conduct rules respected; some bar rules, for instance, restrict “specialist” or how past results are described.",
        "Search volume in these niches is small and scattered, so a few qualified inquiries count for more than any traffic chart.",
      ],
      visual: {
        type: "rulebook",
        title: "Article review · sales tax nexus for remote sellers",
        source: "professional conduct rules, checked by the firm’s ethics lead",
        rules: [
          { rule: "Author and reviewer named", detail: "A CPA licensed in Colorado, with a dated review.", stamp: "passes" },
          { rule: "Jurisdiction stated", detail: "Added: which states it covers, and that rules differ.", stamp: "fixed" },
          { rule: "“Our sales tax specialists”", detail: "Changed to the partner’s focus areas.", stamp: "fixed" },
          { rule: "“Saved a client six figures”", detail: "An outcome claim the ethics lead cut.", stamp: "not-allowed" },
        ],
      },
    },
  ],

  "web-design/professional-services": [
    {
      kicker: "The committee",
      title: "How a school board shortlists its architects",
      body: [
        "An architecture firm sells its past buildings, which makes the portfolio the whole site. Public clients choose architects and engineers by qualifications, not fee, under the federal Brooks Act and comparable state statutes, and they comb project pages while drawing up a shortlist.",
        "What scores is plain information: the building, the client, the firm’s role, the problem it solved and the people who did it, with comparable work and licensed leaders one click from the home page.",
      ],
      visual: {
        type: "journey",
        actor: "A district’s selection committee",
        span: "During an RFQ",
        steps: [
          { label: "Issues an RFQ", line: "A K–8 addition, scored on qualifications, not fee.", tag: "RFQ" },
          { label: "Reads the submissions", line: "Seven firms, each claiming school experience.", tag: "Review" },
          { label: "Checks each website", line: "Comparable projects, and the firm’s role on each.", tag: "Verify" },
          { label: "Looks up the leaders", line: "Who would run the work, and where they are licensed.", tag: "People" },
          { label: "Scores and shortlists", line: "Three firms invited to interview.", tag: "Shortlist" },
        ],
      },
    },
    {
      kicker: "Credit, accurately",
      title: "Projects credited the way the AIA code asks",
      body: [
        "Credit is where firms get into trouble. Members of the AIA agree, under its Code of Ethics, not to overstate their qualifications or experience and to describe truthfully how much of a claimed project was theirs.",
        "So a library a principal designed at an earlier firm stays credited to that firm, with the principal’s part spelled out. A firm that served as associate or interior architect names the architect of record, and unbuilt work is shown as a labeled rendering.",
      ],
      visual: {
        type: "rulebook",
        title: "Credit review · Sillwork portfolio",
        source: "the AIA Code of Ethics",
        rules: [
          {
            rule: "Town library, from a previous firm",
            detail: "Now names that firm and the principal’s role as design lead.",
            stamp: "fixed",
          },
          { rule: "Middle school, as associate architect", detail: "Role stated; architect of record named.", stamp: "passes" },
          { rule: "Waterfront pavilion, unbuilt", detail: "Images labeled as renderings.", stamp: "fixed" },
          {
            rule: "Clinic wing, shown as Sillwork’s design",
            detail: "The firm was a consultant. Pulled until the credit is fixed.",
            stamp: "held",
          },
        ],
      },
    },
    {
      kicker: "Titles and images",
      title: "Team titles and photo rights that match the paperwork",
      body: [
        "The titles are regulated. States restrict “architect” and “engineer” to license holders, and many make a firm that offers those services register with the board, so every bio, team listing and firm description must line up with the licenses on file.",
        "Images come with terms of their own. Architectural photographers typically license each picture for specific uses and require a credit, which means a photo approved for the portfolio may not be approved for ads or social posts.",
      ],
      visual: {
        type: "annotate",
        doc: "Team page and image record · draft",
        meta: "Before publishing",
        excerpt: [
          { kind: "h", runs: ["Our team"] },
          {
            kind: "p",
            runs: ["Project designer, ", { hi: "Architect", n: 1 }, ". Leads interiors on the K–8 addition and the library renovation."],
          },
          { kind: "p", runs: ["Principal in charge, architect licensed in ", { hi: "Rhode Island and Massachusetts", n: 2 }, "."] },
          {
            kind: "p",
            runs: ["Cover photo, K–8 library: ", { hi: "licensed for the website and proposals", n: 3 }, ". Credit line required."],
          },
        ],
        notes: [
          { n: 1, who: "Principal in charge", text: "Not licensed yet. Title changed to designer." },
          { n: 2, who: "Office manager", text: "Matches the licensing board’s lookup." },
          { n: 3, who: "Marketing coordinator", text: "Not cleared for paid social. Asking the photographer." },
        ],
      },
    },
  ],
};
