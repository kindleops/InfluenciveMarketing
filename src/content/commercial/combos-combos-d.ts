import type { ComboPage } from "./types";

/**
 * Service × industry pages, batch two (d): SEO for hotels and for fintech,
 * social media for brokerages and for dental practices, and email for
 * brokerages. Each is written for its pairing; none shares copy with
 * another page or with the parent service and industry pages.
 */
export const combosD: ComboPage[] = [
  {
    service: "seo",
    industry: "hospitality-luxury",
    metaTitle: "Hotel SEO for Direct Bookings, Weddings & Events",
    metaDescription:
      "Hotel SEO that wins the searches OTAs can’t: weddings, buyouts and the place itself, with the booking engine measured and total prices shown as the law asks.",
    primaryQuery: "hotel seo",
    updated: "2026-12-18",
    lead:
      "A traveler who finds a hotel on Google often books it somewhere else: on an online travel agency, or inside Google’s own hotel results. Hotel SEO makes the hotel’s own site the place that search ends, and its booking engine the place the stay is paid for.",
    angle: [
      "The broad searches belong to the intermediaries. For “hotels in” a town, the first screen is Google’s hotel module with prices from Booking.com, Expedia and the rest, then the agencies’ own pages, then travel publishers. A property with a few dozen rooms rarely moves those results, and every booking that arrives through an agency pays a commission. What an independent hotel can win is narrower and worth more per visit: searches about occasions (weddings, private buyouts, rehearsal dinners, a chef’s table), about the place (a valley’s wineries, a trail, the town in winter) and about the hotel’s own name, where an agency often outbids the hotel for its own brand.",
      "Two systems decide whether that search turns into a direct booking. The booking engine usually runs on its vendor’s domain, so analytics loses the guest at the moment they pay unless cross-domain measurement and the booking value are set up; and its date and rate parameters can generate thousands of crawlable URLs that waste the site’s crawl. Google Hotel Center is the other: connected through the booking engine or channel manager, it lets the hotel’s direct rate appear beside the agencies’ in Google’s hotel results through free booking links.",
      "Price display now carries legal weight. The FTC’s Rule on Unfair or Deceptive Fees, in effect since May 2025, requires short-term lodging to show the total price, mandatory resort and destination fees included, more prominently than other pricing; California’s own all-in pricing law applies to hotels there too. Room pages, packages and rate snippets in search all have to agree with it.",
    ],
    priorities: [
      {
        title: "A page for every occasion the property hosts",
        detail:
          "Weddings, buyouts, private dining and retreats, each with its capacities, seasons, what is included and the rain plan, and an inquiry form that goes straight to the sales team’s pipeline.",
      },
      {
        title: "A booking engine measurement can follow",
        detail:
          "Cross-domain analytics through checkout with the booking value returned, and date, rate and currency parameters kept out of the index so crawl effort goes to the pages that can rank.",
      },
      {
        title: "Direct rates in Google’s hotel results",
        detail:
          "The property claimed in Hotel Center and connected through its booking partner for free booking links, with Business Profile amenities, check-in times and photos kept accurate.",
      },
      {
        title: "Room pages with facts, accessible features included",
        detail:
          "Size, beds, view and bath for each room type, and the accessible features described in detail, which the ADA requires of a hotel’s reservations channels, not only its front desk.",
      },
    ],
    pitfalls: [
      {
        title: "Chasing the agencies’ head terms",
        detail:
          "Months spent on “hotels in” the town against sites with millions of pages, while the wedding, buyout and place searches the property could win go unanswered.",
      },
      {
        title: "Rates that leave the fees for checkout",
        detail:
          "A nightly rate on a room page or in a snippet without the mandatory resort fee breaks the FTC’s fee rule and, in California, state law, and it teaches guests to distrust the direct rate.",
      },
      {
        title: "Reviews that are filtered or bought",
        detail:
          "Asking only happy guests to post or paying for reviews breaks Google’s review policy, and suppressing poor reviews or buying positive ones can break the FTC’s rule on consumer reviews. Asking every guest and answering every review works better.",
      },
    ],
    measures: [
      "Direct booking revenue from organic search",
      "Event and wedding leads in the sales pipeline from organic search",
      "Non-brand clicks to occasion, room and destination pages",
      "Booking engine conversion rate from organic landings",
    ],
    faqs: [
      {
        q: "Can a hotel’s own site outrank Booking.com and Expedia?",
        a: "For broad “hotels in” searches, rarely. For weddings, buyouts, private dining, destination guides and the hotel’s own name, regularly. The work goes where the property has something the agencies cannot copy.",
      },
      {
        q: "What are Google’s free booking links?",
        a: "In Google’s hotel results, a hotel can show its own direct rate next to the agencies’ at no cost. It needs a Hotel Center account connected through a supported booking engine or channel manager. Paid hotel ads are a separate product.",
      },
      {
        q: "Do our room prices have to include the resort fee?",
        a: "Under the FTC’s fee rule, any mandatory fee belongs in the total price shown to a guest, and the total has to be more prominent than other pricing; government taxes can be shown separately. California law asks the same. Your counsel should confirm how it applies to your rates.",
      },
      {
        q: "Does the restaurant need its own website?",
        a: "Usually not. A restaurant page on the hotel’s domain with its own Business Profile, menus in text rather than PDFs, and reservations linked from both builds one site’s authority and keeps dining guests a click from the rooms.",
      },
    ],
  },
  {
    service: "seo",
    industry: "fintech",
    metaTitle: "Fintech SEO Agency for Content That Clears Compliance",
    metaDescription:
      "Fintech SEO built on explainers a compliance team approves, rates kept out of titles and snippets, and organic sign-ups counted through to funded accounts.",
    primaryQuery: "fintech seo",
    updated: "2026-12-18",
    lead:
      "People search about money carefully, and search engines judge the answers carefully too. Fintech SEO earns rankings with pages a compliance team has approved, and counts success in accounts funded rather than visits.",
    angle: [
      "Google treats financial topics as “Your Money or Your Life” content, and the first page for a product search such as “high-yield savings account” is held by large banks and publishers like NerdWallet and Bankrate with years of authority. A fintech rarely wins those terms early. It wins on the questions its own product raises, which it can answer better than anyone: how APY compounds on a daily balance, what pass-through deposit insurance means, how long a transfer from another bank takes, what happens to savings if the app company fails. Those pages need a named, qualified reviewer and a plain statement of how the product makes money.",
      "Every page is also a financial promotion. Regulation DD’s advertising rules apply to anyone advertising a deposit account: a stated rate has to be called the annual percentage yield, a variable rate has to say it may change, and minimums or fees that could reduce earnings have to be disclosed. Credit pages carry Regulation Z’s triggering terms. The FDIC’s rules on misrepresenting deposit insurance reach non-banks, so a fintech cannot call itself a bank, and the page has to name the partner bank and make clear that insurance covers that bank’s failure, not the app’s.",
      "Rates change faster than search results do. A rate written into a title tag or meta description lives on in snippets and AI answers long after it changes, which is a disclosure problem as much as an SEO one. Rates belong in one dated source that every page reads from, and outside the parts of a page search engines quote.",
    ],
    priorities: [
      {
        title: "Explainers built around the product’s mechanics",
        detail:
          "APY and compounding, transfer timing, how deposits are held and insured, fees and how to avoid them, each reviewed by a credentialed reviewer who is named on the page.",
      },
      {
        title: "One rate source, dated, out of titles",
        detail:
          "A rate module every page reads from, with the as-of date and the variable-rate notice beside every figure, and no rate in a title tag, meta description or heading.",
      },
      {
        title: "Compliance review inside the publishing workflow",
        detail:
          "An approved claims and disclosures library, review recorded before anything publishes, and a re-review whenever a product term or a partner bank changes.",
      },
      {
        title: "Organic sign-ups followed to funded accounts",
        detail:
          "Landing page and channel carried through identity verification to first deposit, with balances, identity data and account numbers kept out of analytics entirely.",
      },
    ],
    pitfalls: [
      {
        title: "A rate in the headline",
        detail:
          "It ranks, then the rate changes, and the old figure keeps showing in search results and AI summaries the company no longer controls.",
      },
      {
        title: "Bank language without a bank charter",
        detail:
          "“Your bank”, “FDIC-insured” with no partner named, or insurance described as covering the app itself can misrepresent deposit insurance under FDIC rules.",
      },
      {
        title: "Approval and safety promises",
        detail:
          "“Everyone qualifies”, “no risk” or a rate presented as locked in, on any savings, credit or investing page, invites consumer-protection action and disapproved ads alike.",
      },
    ],
    measures: [
      "Organic sign-ups that pass verification and fund an account",
      "Non-brand clicks to explainer and product pages",
      "Pages with a current compliance approval",
      "Impressions for product questions such as APY, transfers and insurance",
    ],
    faqs: [
      {
        q: "Can we put our APY in the title tag?",
        a: "We advise against it. Rates change, and the old one keeps appearing in search results and AI answers after it does. Put the rate on the page from one dated source, with the disclosures Regulation DD expects, and let titles describe the product.",
      },
      {
        q: "Do we have to say we are not a bank?",
        a: "If the company is not a chartered bank, yes, in effect. Pages should name the partner bank, say it is Member FDIC, and explain that insurance protects deposits if the bank fails, not if the fintech does. Your compliance team owns the exact wording.",
      },
      {
        q: "Who should review fintech content?",
        a: "Someone qualified on the subject, such as a CFP professional or a former banking compliance officer, named on the page, and then your compliance team for claims and disclosures. The first protects quality; the second protects the license.",
      },
      {
        q: "Can we compare ourselves with named banks?",
        a: "Yes, if every comparison is accurate, current and dated, and a competitor’s rate is updated when it changes. Stale comparisons are misleading, and they are the first thing a regulator or a competitor’s counsel reads.",
      },
    ],
  },
  {
    service: "social-media",
    industry: "real-estate",
    metaTitle: "Real Estate Social Media Marketing for Brokerages",
    metaDescription:
      "Social media for brokerages and agents: listing Reels within MLS and license rules, captions reviewed for fair housing, and every DM routed to the right agent.",
    primaryQuery: "real estate social media marketing",
    updated: "2026-12-24",
    lead:
      "Homes sell on Instagram, Facebook and YouTube long before anyone calls. Real estate social media turns that attention into conversations an agent answers, without a caption breaking fair housing, MLS or license rules.",
    angle: [
      "Most of the reach sits with agents, not the brokerage. People follow the agent who sold their neighbor’s house, watch the walkthrough video, and send a direct message asking whether it is still available. The brokerage’s job is to give every agent content worth posting, a review step before it goes out, and a route that gets every message into the CRM with its source, because the buyer who waits until the next afternoon for an answer has often asked another agent by then.",
      "Every post that markets a listing or an agent is advertising under real estate law. California requires the agent’s eight-digit DRE license number and the responsible broker’s name on first-point-of-contact materials, which the DRE applies to social accounts and video; most states require the brokerage’s name. Under the Clear Cooperation Policy most MLSs follow, publicly marketing a listing, on social media included, generally means submitting it to the MLS within one business day. Delayed marketing only holds a listing back from the portals and other brokers’ sites; it is still filed with the MLS, and an office exclusive cannot be marketed publicly at all. Posting another brokerage’s listing needs that broker’s permission.",
      "The Fair Housing Act applies to captions as it does to any housing advertisement. Words about who a home suits or who lives nearby can read as a preference based on a protected class. And once a listing post is boosted, it is a housing ad: Meta requires the special ad category, which limits age, gender and location targeting.",
    ],
    priorities: [
      {
        title: "Listing content that clears the rules first",
        detail:
          "Walkthrough Reels, photo carousels and open house posts that go out after the listing is in the MLS, with the brokerage name, license details and the seller’s approval of the photos and video.",
      },
      {
        title: "A review step for every agent’s posts",
        detail:
          "A shared planner and brand kit, captions checked for fair housing language and license disclosures, and the broker’s sign-off recorded before anything is scheduled.",
      },
      {
        title: "Community content in facts, not impressions",
        detail:
          "Recent sales, new construction, commutes, parks and local businesses, described objectively and linked to official sources rather than characterized for a kind of buyer.",
      },
      {
        title: "Every message routed to the right agent",
        detail:
          "Comments and DMs from the brokerage’s accounts and the agents’ pages assigned to the listing agent or the agent on duty, logged in the CRM with the post that started it.",
      },
    ],
    pitfalls: [
      {
        title: "Captions about who a home is for",
        detail:
          "“Perfect for young families”, “ideal bachelor pad” or “walk to the church” state a preference. Describe the bedrooms, the lot, the porch and the distance to the park.",
      },
      {
        title: "Coming-soon teasers ahead of the MLS",
        detail:
          "An Instagram story about a listing that isn’t in the MLS can be public marketing under Clear Cooperation, and a fine from the MLS costs more than the post earned.",
      },
      {
        title: "Boosting without the housing category",
        detail:
          "A boosted listing post without Meta’s special ad category declared can be rejected or restrict the ad account, and targeting it by age or ZIP code is exactly what the category exists to prevent.",
      },
    ],
    measures: [
      "Conversations from social that became contacts in the database",
      "Signed buyer and listing agreements traced to social",
      "Posts with a compliance approval on file before publishing",
      "Listing video views from people within the brokerage’s market area",
    ],
    faqs: [
      {
        q: "Should agents post from their own accounts or the brokerage’s?",
        a: "Both. Agents’ accounts carry most of the reach and the relationships; the brokerage’s account carries listings, market facts and recruiting. One planner, one brand kit and one review step keep them consistent, and the broker remains responsible for agents’ advertising either way.",
      },
      {
        q: "Can we boost listing posts on Instagram and Facebook?",
        a: "Yes, as housing ads. Meta’s special ad category for housing removes age and gender targeting and limits location targeting, so the post’s content does more of the work. Our paid media page for real estate covers campaigns in detail.",
      },
      {
        q: "Can we post a listing before it is in the MLS?",
        a: "Usually not without care. Most MLSs follow NAR’s Clear Cooperation Policy, under which public marketing, social posts included, triggers submission to the MLS within one business day. The exempt options do not change that: a delayed-marketing listing is still filed with the MLS, and an office exclusive may not be marketed publicly. Check your MLS’s current rules.",
      },
      {
        q: "Do our posts need license numbers?",
        a: "It depends on the state. California requires the agent’s DRE license number and the responsible broker’s name on materials that solicit business, social profiles and videos included. Most states require the brokerage’s name. We set the disclosures up per state in the brand kit.",
      },
    ],
  },
  {
    service: "social-media",
    industry: "dental-medical-practices",
    metaTitle: "Dental Social Media Marketing That Respects HIPAA",
    metaDescription:
      "Dental social media: a team people want to meet, patient stories only with written HIPAA authorization, and review replies that never confirm a patient.",
    primaryQuery: "dental social media marketing",
    updated: "2026-12-18",
    lead:
      "People choose a dentist partly on whether they can picture sitting in the chair. Dental social media shows them the team and the office, and keeps every patient who appears, and every reply the practice writes, inside HIPAA.",
    angle: [
      "Social media works for a practice in a narrow radius. Most of its patients live or work within a short drive, many arrive through a family member, and the posts that earn new-patient calls are the ones that make the place familiar: the hygienist explaining how to floss around a bridge, what happens at a first visit, the front desk team, the office’s sensory-friendly appointments, the sports guards night at the local high school. Instagram and Facebook carry most of it; Facebook still reaches the parents and older patients who book for the family.",
      "Patients are the hardest part. A smile makeover is the most persuasive post a practice can make, and under HIPAA a patient’s photo or story used in marketing needs their written authorization, specific about where it will appear, and revocable. A verbal yes in the chair is not one. The same rule reaches the background of team photos: a schedule on a monitor, an X-ray on the screen, a patient in the next operatory.",
      "Replies are the other exposure. A reply to a review or comment that confirms someone is a patient, or mentions their treatment, discloses health information, and the HHS Office for Civil Rights has settled with dental practices over exactly that. Replies stay general and move the conversation to the phone. Questions in DMs get general information and an invitation to call, never a diagnosis.",
    ],
    priorities: [
      {
        title: "Written authorization before any patient appears",
        detail:
          "A HIPAA marketing authorization that names social media, signed and logged before the photo is taken, with a way to revoke it and a check that nothing identifiable sits in the background.",
      },
      {
        title: "Replies that never confirm a patient",
        detail:
          "Approved replies for praise, complaints and billing disputes, written so they acknowledge the concern without confirming a visit or naming a treatment, and moved to the office manager by phone.",
      },
      {
        title: "Content from the people patients meet",
        detail:
          "Hygienists, assistants and the front desk explaining what they do, what a first visit involves and what insurance questions to ask, filmed in the office in short vertical video.",
      },
      {
        title: "A clean path to the schedule",
        detail:
          "Profile links to online new-patient booking, DMs answered with an invitation to book, and the source recorded as social without any health detail reaching an ad platform.",
      },
    ],
    pitfalls: [
      {
        title: "Posting a smile because the patient said yes",
        detail:
          "Enthusiasm in the chair is not a HIPAA authorization. Without the signed form, the post is a disclosure, however happy the patient is with it.",
      },
      {
        title: "Correcting a bad review with the chart",
        detail:
          "“Our records show you missed two appointments” confirms a patient and discloses their history. The only safe reply is general, courteous and an invitation to call.",
      },
      {
        title: "Giveaways for reviews",
        detail:
          "Entering patients into a drawing for posting a review breaks Google’s review policy, and offering rewards for positive reviews only breaks the FTC’s rule on consumer reviews.",
      },
    ],
    measures: [
      "New-patient appointments booked from social",
      "Messages and comments answered by the practice",
      "Patient posts with a compliance approval on file",
      "Followers within driving distance of the practice",
    ],
    faqs: [
      {
        q: "Can we post patient before-and-after photos?",
        a: "Yes, with the patient’s written HIPAA authorization for marketing that names social media, kept on file, and captions that describe the treatment accurately. Your state dental board may add rules on advertising results, and the photos should be your own work.",
      },
      {
        q: "How should we reply to a negative review?",
        a: "Briefly and in general terms: thank them, say you take the concern seriously, and invite them to call the office manager. Never confirm they are a patient, mention a visit or a treatment, or argue the facts in public.",
      },
      {
        q: "Can we answer dental questions in Instagram DMs?",
        a: "General questions, yes: whether you see children, what a first visit costs to book, which insurance you accept. Anything about a person’s own symptoms or treatment belongs in a phone call or an exam, not a social message.",
      },
      {
        q: "Should the dentists be on camera?",
        a: "It helps, though the team often does better. Patients spend most of a visit with hygienists and assistants, and short videos of them explaining what they do make a first appointment feel familiar.",
      },
    ],
  },
  {
    service: "email-marketing",
    industry: "real-estate",
    metaTitle: "Real Estate Email Marketing for Past Clients & Sellers",
    metaDescription:
      "Email for brokerages and agents: past-client programs built on the home, listing alerts buyers asked for, and sends that meet CAN-SPAM and fair housing rules.",
    primaryQuery: "real estate email marketing",
    updated: "2026-12-24",
    lead:
      "A brokerage’s next listing is usually someone it already knows: a past client, a neighbor of one, a buyer from years ago. Real estate email keeps the agent in that person’s inbox, with something about their own home, until they are ready to move.",
    angle: [
      "Homeowners stay put for years, so an agent’s relationship with a past client has to outlast long silences. Generic newsletters get ignored. What earns opens is specific to the recipient: the anniversary of their purchase with an updated value estimate, recent sales on their street, what a comparable house just listed for, a reminder before property tax assessments are mailed. Those emails, sent from the agent rather than a no-reply address, are what bring back the replies that become listing appointments.",
      "Buyers want something different: listing alerts on the saved searches they set up, at the frequency they chose, from the brokerage’s IDX search or CRM. Sellers in waiting, homeowners who asked for a valuation but aren’t ready, want market facts about their area. Each group is a segment with its own content, and a brokerage database that mails all of them the same thing trains everyone to ignore it.",
      "The rules travel with every send. CAN-SPAM requires a working opt-out honored within ten business days, a valid postal address and subject lines that don’t mislead, and the brokerage is responsible even when an agent or a vendor sends. Gmail and Yahoo require authenticated domains and one-click unsubscribe for bulk senders. State license law, Virginia’s included, puts the brokerage’s name on advertising, and fair housing applies to the listing descriptions and market reports inside.",
    ],
    priorities: [
      {
        title: "A past-client program built on the home",
        detail:
          "Purchase anniversaries with a value estimate from recent sales, nearby listings and solds, and seasonal reminders about the house, each sent in the agent’s name with a reason to reply.",
      },
      {
        title: "Segments by where people are",
        detail:
          "Active buyers on listing alerts, homeowners considering a sale, past clients, and the referral sphere, each with its own content and its own measure.",
      },
      {
        title: "Sending that reaches the inbox",
        detail:
          "SPF, DKIM and DMARC on the brokerage’s domain, one-click unsubscribe, suppression of addresses that bounce or never engage, and a footer with the brokerage name and postal address.",
      },
      {
        title: "Replies that land with the agent and the CRM",
        detail:
          "Reply-to set to the agent, every click on a home value or a listing logged against the contact, and seller conversations tracked through to the listing agreement.",
      },
    ],
    pitfalls: [
      {
        title: "One newsletter to the whole database",
        detail:
          "Renters, buyers who closed elsewhere, past clients and other agents get the same market roundup, and unsubscribes and spam complaints rise until the domain’s reputation suffers.",
      },
      {
        title: "Importing sign-in sheets and bought lists",
        detail:
          "Open house visitors and purchased contacts never asked for email. CAN-SPAM doesn’t require opt-in, but mailing them drives complaints that hurt delivery to everyone else.",
      },
      {
        title: "Listing copy pasted in unreviewed",
        detail:
          "A description that reads well on a flyer can carry steering language into thousands of inboxes. Listing and market emails get the same fair housing review as ads.",
      },
    ],
    measures: [
      "Seller pipeline sourced from email, from valuation to listing agreement",
      "Replies and home-value requests per recipient",
      "Spam complaints and unsubscribes by segment",
      "Past clients still subscribed and engaged",
    ],
    faqs: [
      {
        q: "Do real estate emails need an unsubscribe link and an address?",
        a: "Marketing emails do, under CAN-SPAM: a clear way to opt out, honored within ten business days, and a valid postal address. Messages about a transaction in progress are treated differently. Gmail and Yahoo also expect one-click unsubscribe from bulk senders.",
      },
      {
        q: "Can we email people who signed in at an open house?",
        a: "CAN-SPAM allows it, since US law is opt-out, but it is a poor start. Ask at sign-in whether they want listings like this one by email, and send only to those who say yes. Delivery to everyone else depends on it.",
      },
      {
        q: "Should emails come from the agent or the brokerage?",
        a: "From the agent, on the brokerage’s authenticated domain, with the brokerage’s name in the footer as license law requires. People reply to a person, and the domain’s reputation stays with the firm when an agent leaves.",
      },
      {
        q: "What should we send past clients?",
        a: "Things about their own home and street: a value estimate around the purchase anniversary, nearby sales, maintenance reminders, and an invitation to ask anything. The aim is the reply, not the open.",
      },
    ],
  },
];
