import type { ChapterSet } from "./types";

/*
 * Batch b: real estate and fintech combo pages in chapters. Businesses in
 * the visuals are the fictional ones from each page's demo (Wickbury,
 * Halsetter, Prandell, Quaymont, Dovecraig, Trinbrook, Galebrook and Orlinde
 * Realty; Yardlow, Brimvale, Penmoss, Renwyck and its partner Pindrel Bank).
 * People are roles, never names; every figure is an example.
 */
export const chaptersB: ChapterSet = {
  /* ---- real estate ------------------------------------------------------ */

  "seo/real-estate": [
    {
      kicker: "Beyond the feed",
      title: "Knowledge the portals can’t copy from the MLS",
      body: [
        "Every broker in the MLS can show the same listings through IDX, with identical photos and remarks, and the portals show them with far more authority. A brokerage that pushes thousands of short-lived listing URLs into the index mostly adds pages that expire before they rank.",
        "What a portal cannot reproduce is what Wickbury’s agents know street by street: lot widths, where an HOA applies, how the drive downtown really goes, what recent sales say about price.",
      ],
      visual: {
        type: "query",
        surface: "search",
        query: "north end boise lot sizes and hoa rules",
        cards: [
          {
            title: "North End: homes, lots and recent sales",
            text: "Lot widths by street, which blocks have an HOA, and MLS sales with each listing broker named.",
            source: "wickbury.example › communities",
            own: true,
          },
          {
            title: "Homes for sale in Boise",
            text: "Hundreds of listings, with the same photos every broker’s feed shows.",
            source: "portal.example",
          },
          {
            title: "Parcel and zoning viewer",
            text: "Official zoning layers for any address in the city.",
            source: "city planning office",
          },
        ],
      },
    },
    {
      kicker: "Fair housing",
      title: "Community pages describe homes, never the neighbors",
      body: [
        "Once a page describes a place, the Fair Housing Act sits in on the edit. The law forbids copy that signals a preference by race, color, religion, sex, disability, familial status or national origin, and a line about the kind of buyer a street attracts can look like steering.",
        "So Wickbury’s community pages stick to what a reader can check, like housing stock, parks and drive times, and send school questions to the district’s own boundary map instead of rating anything.",
      ],
      visual: {
        type: "rulebook",
        title: "Fair housing read · East End page",
        source: "the Fair Housing Act and brokerage policy",
        rules: [
          {
            rule: "“A quiet, exclusive enclave”",
            detail: "Now: a cul-de-sac of 1970s ranch homes on half-acre lots.",
            stamp: "fixed",
          },
          {
            rule: "“One of Boise’s safest areas”",
            detail: "Removed. The police department’s crime map is linked.",
            stamp: "not-allowed",
          },
          {
            rule: "“Top-rated schools nearby”",
            detail: "Now: the district’s boundary lookup for each address.",
            stamp: "fixed",
          },
          {
            rule: "Drive time to downtown",
            detail: "Timed on a weekday morning and given as a range.",
            stamp: "passes",
          },
          {
            rule: "Recent sales table",
            detail: "From the MLS, each listing broker credited.",
            stamp: "passes",
          },
        ],
      },
    },
    {
      kicker: "Sellers first",
      title: "Seller searches are quieter and tend to pay back sooner",
      body: [
        "Sellers are the client a brokerage has fewer of, and far fewer sites compete for what they type: what a house is worth, how selling works in one part of town, which listing agent to pick. Someone referred by a neighbor often types the agent’s name before calling.",
        "Pages that answer those searches, plus agent bios carrying license numbers, areas served and languages, usually earn their keep before anything written for buyers does.",
      ],
      visual: {
        type: "journey",
        actor: "A homeowner thinking about selling",
        span: "Over a few months",
        steps: [
          { label: "Wonders what it’s worth", line: "Searches a home value after a sign goes up next door.", tag: "Search" },
          { label: "Reads the selling guide", line: "Prep, pricing and timing for the East End, on Wickbury’s site.", tag: "Research" },
          { label: "Gets a referral", line: "A friend names the agent who sold their house.", tag: "Referral" },
          { label: "Searches the agent", line: "The bio ranks, with license number and areas served.", tag: "Trust" },
          { label: "Requests a valuation", line: "Routed to that agent the same afternoon.", tag: "Lead" },
        ],
      },
    },
  ],

  "paid-media/real-estate": [
    {
      kicker: "Housing category",
      title: "Targeting goes wide, so each ad gets specific",
      body: [
        "Ads for listings, rentals and mortgages run in Meta’s Housing category, which drops age, gender and ZIP code targeting, holds a radius to at least fifteen miles and rules out lookalike audiences. Google’s housing policy in the United States and Canada bars much the same personalization.",
        "With the audience drawn by city, county or radius, the creative does the sorting: each Halsetter ad names one community’s homes, streets and amenities, never the people it imagines moving in.",
      ],
      visual: {
        type: "map",
        area: "Housing category · 15-mile minimum radius",
        center: { label: "Halsetter Realty", x: 46, y: 44 },
        radius: 30,
        pins: [
          { label: "Downtown condos", line: "Ad: walk-up units, rooftop pool, transit", x: 30, y: 18 },
          { label: "River bungalows", line: "Ad: porches, deep lots, the river trail", x: 68, y: 26 },
          { label: "New-build suburb", line: "Ad: builder incentives, community fees", x: 62, y: 76 },
          { label: "Coastal towns", line: "Outside the ring: their own campaign", x: 88, y: 82, outside: true },
        ],
      },
    },
    {
      kicker: "Two campaigns",
      title: "Seller budget kept away from cheap buyer forms",
      body: [
        "Buyer searches come in volume, often a year or more before anyone moves, and the portals are bidding on every one. People asking what their house would sell for, or who should list it, are far fewer, and each is worth more.",
        "Halsetter runs the two as separate campaigns, each with its own budget, landing pages and follow-up, so a flood of low-cost buyer form fills never quietly spends the money set aside for sellers.",
      ],
      visual: {
        type: "route",
        title: "Search terms · which campaign pays",
        labels: ["Searches", "Split by", "Campaign"],
        sources: ["Home value", "Listing agent", "Named communities", "Broad “homes for sale”"],
        decision: { label: "Intent", line: "Seller or buyer, set by keyword" },
        outcomes: [
          { label: "Seller campaign", line: "Own budget, an agent calls back", tone: "good", tag: "Priority" },
          { label: "Buyer campaign", line: "Communities and new listings", tone: "info", tag: "Capped" },
          { label: "Portal head terms", line: "Left to the portals", tone: "stop", tag: "Excluded" },
        ],
      },
    },
    {
      kicker: "Signed, then sent",
      title: "Bidding learns from signed agreements, not form fills",
      body: [
        "Since August 2024, practice changes from the NAR settlement have meant that in most states an MLS participant signs a written agreement with a buyer before they tour a home together. That signature is a clean sign of a real client.",
        "Halsetter’s CRM sends signed buyer agreements, listing appointments and signed listings back to Google Ads as offline conversions and to Meta through the Conversions API, and bidding starts looking for more people like them.",
      ],
      visual: {
        type: "ledger",
        title: "Offline conversions · weekly upload",
        columns: ["CRM stage", "Sent to ads"],
        rows: [
          { item: "Riverview buyer", left: "Agreement signed", right: "Sent" },
          { item: "South Tampa seller", left: "Listing appointment", right: "Sent" },
          { item: "Instant form, no reply", left: "New lead", right: "Not sent" },
          {
            item: "Brandon seller",
            left: "Listing signed",
            right: "Missing",
            flag: "Stage changed by hand. Upload run again.",
          },
          { item: "Westchase buyer", left: "Agreement signed", right: "Sent" },
        ],
        result: "4 matched · 1 sent again after a manual change",
      },
    },
  ],

  "web-design/real-estate": [
    {
      kicker: "MLS display rules",
      title: "Listing search built inside the MLS’s display rules",
      body: [
        "Buyers expect to search listings on a brokerage site, and the MLS decides how that feed may appear: the listing brokerage credited on every home, data refreshed on the schedule it sets, some fields and sold details held back where its rules say so.",
        "Within those limits, the job is a search that stays quick on a phone even with big photo galleries and a map, and listings that live on Prandell’s own domain as pages a search engine can crawl.",
      ],
      visual: {
        type: "layers",
        title: "A listing page, layer by layer",
        layers: [
          { name: "IDX feed", line: "Refreshed as often as the MLS requires", tag: "MLS rules" },
          { name: "Attribution", line: "The listing brokerage named on every home", tag: "Credited" },
          { name: "Sold data", line: "Behind a login wherever the MLS asks for one", tag: "Held back" },
          { name: "Photos", line: "Sized for phones and loaded as the buyer scrolls", tag: "Light" },
          { name: "Map", line: "Drawn after the listings, never before them", tag: "Deferred" },
          { name: "Page", line: "Served on prandell.example, readable by search", tag: "Indexable" },
        ],
      },
    },
    {
      kicker: "Place, not people",
      title: "Neighborhood guides that pass a fair housing review",
      body: [
        "Every word the site prints about a neighborhood is covered by the Fair Housing Act. Calling a street safe, or naming the kind of household an area fits, can push buyers toward or away from protected groups, and HUD has gone after ads that state a preference.",
        "Prandell’s guides stick to the place itself, link schools to the district’s lookup, show the Equal Housing Opportunity logo, and go through the broker review a listing ad gets.",
      ],
      visual: {
        type: "annotate",
        doc: "Neighborhood guide · the Bench",
        meta: "Managing broker’s review",
        excerpt: [
          { kind: "h", runs: ["Living on the Bench"] },
          {
            kind: "p",
            runs: ["Mostly ", { hi: "1950s ranch homes on quarter-acre lots", n: 1 }, ", with newer infill along the main avenues."],
          },
          {
            kind: "p",
            runs: [{ hi: "15 to 20 minutes to downtown at rush hour", n: 2 }, ", by car or the cross-town bus."],
          },
          {
            kind: "p",
            runs: ["Which school serves an address: ", { hi: "the district’s boundary lookup", n: 3 }, "."],
          },
          { kind: "p", runs: [{ hi: "Equal Housing Opportunity", n: 4 }, " · Prandell Realty"] },
        ],
        notes: [
          { n: 1, who: "Managing broker", text: "Housing stock, not households. Passes." },
          { n: 2, who: "Listing agent", text: "Measured in morning traffic; rechecked each spring." },
          { n: 3, who: "Managing broker", text: "Linked, not rated. Keep this on every guide." },
          { n: 4, who: "Web designer", text: "Logo and statement live in the template, not the copy." },
        ],
      },
    },
    {
      kicker: "Warm hand-off",
      title: "Every inquiry reaches an agent with its context",
      body: [
        "A buyer asked to register before seeing a single home goes back to the portal. Prandell’s site lets people browse freely and asks for an account only when they want to save a search or see sold data the MLS keeps behind a login.",
        "From then on, a saved search, a repeat view or a showing request reaches the team’s CRM with the listings viewed attached, assigned by area or by rotation.",
      ],
      visual: {
        type: "journey",
        actor: "A buyer browsing on a phone",
        span: "Over two weekends",
        steps: [
          { label: "Browses without signing up", line: "Listings and photos open freely, no account asked.", tag: "Browse" },
          { label: "Saves a search", line: "Three beds on the Bench; the account starts here.", tag: "Account" },
          { label: "Returns from an alert", line: "A new match arrives by email and gets opened twice.", tag: "Alert" },
          { label: "Asks for a showing", line: "One tap from the listing page.", tag: "Request" },
          { label: "Reaches the area agent", line: "Every listing viewed attached in the CRM.", tag: "Assigned" },
        ],
      },
    },
  ],

  "social-media/real-estate": [
    {
      kicker: "Agents’ reach",
      title: "Most of the audience follows agents, not the brokerage",
      body: [
        "Buyers follow the agent who sold a neighbor’s house, watch that agent’s walkthrough, and DM to ask if the home is still on the market. Leave them waiting until tomorrow afternoon and most have messaged another agent.",
        "Quaymont’s job is to hand every agent posts worth sharing, check each one before it publishes, and get every comment and DM into the CRM tagged with the post it came from.",
      ],
      visual: {
        type: "route",
        title: "Comments and DMs · where they land",
        labels: ["Arrives on", "Routed by", "Answered by"],
        sources: ["Agent’s Instagram", "Brokerage Facebook", "YouTube Short"],
        decision: { label: "Listing match", line: "Logged in the CRM with its post" },
        outcomes: [
          { label: "Listing agent", line: "Asks about one of their listings", tone: "good", tag: "Assigned" },
          { label: "Agent on duty", line: "General or after-hours questions", tone: "info", tag: "Covered" },
          { label: "Spam and bots", line: "Hidden, never routed", tone: "stop", tag: "Filtered" },
        ],
      },
    },
    {
      kicker: "License and MLS",
      title: "A listing Reel is advertising before it is content",
      body: [
        "In California, the DRE wants the agent’s eight-digit license number and the responsible broker’s name wherever a client first makes contact, and it counts social profiles and video; most states at least require the brokerage’s name.",
        "Most MLSs follow the Clear Cooperation Policy, so a public post about a listing generally starts a one-business-day clock to submit it to the MLS. The exempt options don’t change that: a delayed-marketing listing is still filed there, and an office exclusive may not be marketed publicly. Sharing another brokerage’s listing takes that broker’s permission.",
      ],
      visual: {
        type: "rulebook",
        title: "Pre-post check · Elmhurst listing story",
        source: "DRE advertising rules, the MLS and brokerage policy",
        rules: [
          {
            rule: "Agent’s DRE number on profile and video",
            detail: "Eight digits, on screen in the end card.",
            stamp: "passes",
          },
          {
            rule: "Responsible broker’s name",
            detail: "Added to the caption and the end card.",
            stamp: "fixed",
          },
          {
            rule: "“Coming soon” story",
            detail: "Waits until the listing is submitted to the MLS.",
            stamp: "held",
          },
          {
            rule: "Repost of another brokerage’s listing",
            detail: "No permission from the listing broker.",
            stamp: "not-allowed",
          },
          {
            rule: "Seller’s approval of photos and video",
            detail: "Signed and filed with the listing.",
            stamp: "passes",
          },
        ],
      },
    },
    {
      kicker: "Captions",
      title: "Captions about the porch, not the buyer",
      body: [
        "A caption is read the way any housing ad is read under the Fair Housing Act, so a phrase about the ideal occupant, or about the neighbors, can state a preference. Captions name the bedrooms, the lot, the porch and the walk to the park.",
        "Once a post is boosted it becomes a housing ad in Meta’s eyes too, and runs in the special ad category, with its limits on age, gender and location targeting.",
      ],
      visual: {
        type: "compare",
        artifact: "Instagram caption · Elmhurst bungalow",
        before: {
          label: "Agent’s draft",
          runs: ["Just listed! ", { del: "Perfect for a young family" }, ", ", { del: "a short walk to the church" }, "."],
        },
        after: {
          label: "Approved",
          runs: [
            "Just listed in Elmhurst: ",
            { ins: "three bedrooms, a deep backyard and a covered porch" },
            ", ",
            { ins: "five minutes on foot to the park" },
            ". Quaymont Realty, agent’s DRE number in the bio.",
          ],
        },
        note: "Boosted in Meta’s housing category, without age or ZIP code targeting.",
      },
    },
  ],

  "email-marketing/real-estate": [
    {
      kicker: "Long silences",
      title: "Past clients hear about their own house",
      body: [
        "Most owners keep a house for years, so the relationship has to survive long stretches with nothing to discuss. A general newsletter gets skimmed and deleted. What earns a reply concerns the reader’s own home: the purchase anniversary with a fresh value estimate, a sale on the street, a similar house just listed, a note before assessments go out.",
        "Sent by the agent, not a no-reply address, those replies become Dovecraig’s listing appointments.",
      ],
      visual: {
        type: "journey",
        actor: "A past client in the Fan District",
        span: "Over four years",
        steps: [
          { label: "Closes on a row house", line: "Joins the past-client list, the agent as sender.", tag: "Closed" },
          { label: "First anniversary", line: "A value estimate from sales on nearby blocks.", tag: "Email" },
          { label: "A neighbor’s house sells", line: "The sale price and a line from the agent.", tag: "Email" },
          { label: "Assessment season", line: "A reminder before the city mails its notices.", tag: "Email" },
          { label: "Replies to the agent", line: "“We might need more room next year.”", tag: "Reply" },
          { label: "Listing appointment", line: "Booked from the reply and tracked in the CRM.", tag: "Seller" },
        ],
      },
    },
    {
      kicker: "Three audiences",
      title: "Buyers, would-be sellers and past clients get different mail",
      body: [
        "Active buyers want alerts on the searches they saved, at the pace they picked, from the IDX site or the CRM. Owners who requested a valuation but aren’t ready to list want facts about their own area. Past clients want news about their house.",
        "Dovecraig mails each group its own content and measures each one separately; a single roundup sent to the whole database teaches all three to stop opening.",
      ],
      visual: {
        type: "route",
        title: "Who gets which email",
        labels: ["Contacts", "Sorted by", "Receives"],
        sources: ["Saved-search buyers", "Valuation requests", "Past clients"],
        decision: { label: "Segment", line: "Where each person is now" },
        outcomes: [
          { label: "Listing alerts", line: "Their own searches, their own pace", tone: "info", tag: "Buyers" },
          { label: "Area market facts", line: "Sales and prices near their home", tone: "info", tag: "Sellers" },
          { label: "Anniversary notes", line: "From the agent, about their house", tone: "good", tag: "Clients" },
        ],
      },
    },
    {
      kicker: "Every send",
      title: "Opt-outs, addresses and authentication under every email",
      body: [
        "CAN-SPAM requires an opt-out that works and is honored within ten business days, a real postal address and honest subject lines, and responsibility stays with the brokerage when an agent or a vendor does the sending. Gmail and Yahoo expect bulk senders to authenticate the domain and offer one-click unsubscribe.",
        "Virginia’s license law wants the brokerage named, and listing copy inside an email gets the same fair housing read as an ad.",
      ],
      visual: {
        type: "layers",
        title: "What sits under every email",
        layers: [
          { name: "Domain", line: "SPF, DKIM and DMARC on dovecraig.example", tag: "Authenticated" },
          { name: "Sender", line: "The agent’s name, with replies going to the agent", tag: "Reply-to" },
          { name: "Footer", line: "Brokerage name and a valid postal address", tag: "CAN-SPAM" },
          { name: "Unsubscribe", line: "One click, honored within two days", tag: "Opt-out" },
          { name: "Suppression", line: "Bounces and long-silent addresses removed", tag: "Delivery" },
          { name: "Content", line: "Listing copy read for fair housing first", tag: "Reviewed" },
        ],
      },
    },
  ],

  "local-seo/real-estate": [
    {
      kicker: "Eligibility",
      title: "Which offices, agents and homes Google allows a profile",
      body: [
        "An office with staff on hand during business hours can verify a Business Profile at its address. Agents who work with clients directly may have practitioner profiles in their own names, separate from the office’s. Homes for sale, model homes and open houses don’t qualify at all, and an agent based at home lists a service area and keeps the address hidden.",
        "Profiles that cross those lines get suspended, sometimes in the middle of spring.",
      ],
      visual: {
        type: "rulebook",
        title: "Profile audit · Trinbrook Realty",
        source: "Google’s Business Profile guidelines",
        rules: [
          {
            rule: "Near Southside office, staffed weekdays",
            detail: "Verified at its street address, with real hours.",
            stamp: "passes",
          },
          {
            rule: "Agent profile named “Fort Worth Home Expert”",
            detail: "Now the agent’s licensed name, nothing added.",
            stamp: "fixed",
          },
          {
            rule: "Profile for a listed home’s open house",
            detail: "Homes for sale and open houses aren’t eligible.",
            stamp: "not-allowed",
          },
          {
            rule: "Agent working from home in Weatherford",
            detail: "Service area set; the home address hidden.",
            stamp: "fixed",
          },
          {
            rule: "Second office profile at a mail suite",
            detail: "Nobody works there. Removal requested.",
            stamp: "held",
          },
        ],
      },
    },
    {
      kicker: "Texas names",
      title: "A name both Google and TREC will accept",
      body: [
        "In Texas, the broker’s name has to appear in every ad at no less than half the size of the biggest agent or team name. A team’s name must end in “team” or “group”, be registered with TREC before it is used, and stay clear of words such as “company” or “brokerage”.",
        "Google, separately, wants a profile named as the business is known offline, with no city or service words added. What satisfies both: the registered brokerage name on the office, the licensed name on each agent.",
      ],
      visual: {
        type: "compare",
        artifact: "Agent profile and team page · Weatherford",
        before: {
          label: "As found",
          title: "Ridgeline Realty Co. · Weatherford Homes for Sale",
          runs: [
            "Profile name with ",
            { del: "a team styled as a company" },
            " and ",
            { del: "city and service keywords" },
            "; the broker’s name nowhere.",
          ],
        },
        after: {
          label: "Corrected",
          title: "The agent’s licensed name",
          runs: [
            "The linked page shows ",
            { ins: "Ridgeline Team, registered with TREC" },
            ", with ",
            { ins: "Trinbrook Realty at least half its size" },
            ".",
          ],
        },
        note: "Checked by the broker against TREC’s advertising rules and Google’s naming guidelines.",
      },
    },
    {
      kicker: "Replies and posts",
      title: "Review replies that never mention who moved in",
      body: [
        "Fair housing covers every surface local SEO works on: the profile’s description, its posts, review replies and the area pages behind an office’s ranking. Trinbrook asks every client for a review after closing, not only the happy ones, and offers nothing for it, since Google bars incentives.",
        "Replies thank the client without naming the price, the terms or the reason for the move, and never praise finding the right kind of buyer for a street.",
      ],
      visual: {
        type: "thread",
        channel: "Reviews · Near Southside office",
        items: [
          {
            from: "Seller client",
            text: "Five stars. Sold our house in a month, and the agent kept us calm through two inspections.",
            tag: "Needs reply",
            tone: "hold",
            when: "Mon 8:12 AM",
          },
          {
            from: "Listing agent",
            text: "Draft: “So glad we found the right kind of family for your street!”",
            tag: "Flagged",
            tone: "stop",
            when: "Mon 9:30 AM",
          },
          {
            from: "Managing broker",
            text: "Rewritten: thanks for trusting us with the sale, and for the kind words about the inspections.",
            tag: "Approved",
            tone: "good",
            when: "Mon 10:05 AM",
          },
          {
            from: "Office coordinator",
            text: "Review requests sent to all six clients who closed this month.",
            tag: "Sent",
            tone: "info",
            when: "Mon 4:00 PM",
          },
        ],
      },
    },
  ],

  "marketing-automation/real-estate": [
    {
      kicker: "First to answer",
      title: "Lead assignment that never waits for a manager",
      body: [
        "A buyer who hits “contact agent” on three listings tends to go with whoever responds first. Galebrook’s rules hand out each lead by area, price band and the language requested, and return anyone already working with a Galebrook agent to that agent instead of the rotation.",
        "Leads left unclaimed past the team’s window pass to the agent on duty, and the broker can trace where each one is and why.",
      ],
      visual: {
        type: "thread",
        channel: "Lead routing · Galebrook",
        items: [
          {
            from: "Routing rules",
            text: "Website lead, condo under $400K on the North Side. Assigned to that area’s buyer’s agent.",
            tag: "Assigned",
            tone: "info",
            when: "8:14 PM",
          },
          {
            from: "Routing rules",
            text: "Unclaimed after ten minutes. Moved to the agent on duty.",
            tag: "Reassigned",
            tone: "hold",
            when: "8:24 PM",
          },
          {
            from: "Agent on duty",
            text: "Claimed. Calling now; text consent is on file.",
            tag: "Claimed",
            tone: "good",
            when: "8:25 PM",
          },
          {
            from: "Routing rules",
            text: "Inquiry from a past client. Sent to their own agent, outside the rotation.",
            tag: "Relationship",
            tone: "good",
            when: "8:31 PM",
          },
        ],
      },
    },
    {
      kicker: "Their own search",
      title: "Follow-up built from what the buyer saved",
      body: [
        "What a buyer saves and views on the IDX site is a better guide than any drip sequence: fresh matches, a price cut on a favorite, a fourth look at one house. The automation emails buyers what their search calls for and gives the agent a call task when attention spikes.",
        "Sellers follow a separate track of valuations and nearby sales, each message signed with the agent’s name and direct line.",
      ],
      visual: {
        type: "annotate",
        doc: "Template · price change alert",
        meta: "Broker’s fair housing review",
        excerpt: [
          { kind: "h", runs: ["A home you saved just came down in price"] },
          {
            kind: "p",
            runs: [
              "The ",
              { hi: "four-bedroom on your South Hill search", n: 1 },
              " is listed lower today, and ",
              { hi: "three new homes match your price and beds", n: 2 },
              ".",
            ],
          },
          {
            kind: "p",
            runs: [{ hi: "Your agent’s name and direct number", n: 3 }, " · Galebrook Realty · Equal Housing Opportunity"],
          },
        ],
        notes: [
          { n: 1, who: "Managing broker", text: "The home and the buyer’s own search. Passes." },
          { n: 2, who: "Automation lead", text: "Matches use only the criteria the buyer set." },
          { n: 3, who: "Buyer’s agent", text: "Replies come to me, not a no-reply inbox." },
        ],
      },
    },
    {
      kicker: "Consent first",
      title: "Checks every automated message clears before sending",
      body: [
        "Under the Telephone Consumer Protection Act an automated text generally needs the recipient’s prior consent, the FCC’s consent rules have been in flux, and some states have telemarketing laws of their own. Each form stores the exact consent wording, a timestamp and the brokerage it covers.",
        "Templates talk about property and the buyer’s criteria. And with NAR-affiliated MLSs in most states requiring a written buyer agreement before a tour, no first showing is confirmed until one is signed.",
      ],
      visual: {
        type: "layers",
        title: "Checks before anything sends",
        layers: [
          { name: "Consent record", line: "Wording, time and source page stored per lead", tag: "TCPA" },
          { name: "Channel", line: "No consent on file: email only, no automated texts", tag: "Held" },
          { name: "Templates", line: "Read for steering language before going live", tag: "Fair housing" },
          { name: "Matching", line: "Only the buyer’s own criteria, nothing else", tag: "Criteria" },
          { name: "First showing", line: "Confirmed after a written buyer agreement", tag: "Agreement" },
          { name: "Broker view", line: "Every lead’s owner, status and reason, visible", tag: "Audit" },
        ],
      },
    },
  ],

  "ai-automation/real-estate": [
    {
      kicker: "Mid-showing",
      title: "A useful first reply while the agent is busy",
      body: [
        "Inquiries land at odd hours from listing portals, sign-in sheets, the website and texts off a yard sign, and the first useful reply tends to win the conversation. Orlinde’s response assistant answers within a minute, asks what an agent would ask (buying or selling, timeline, area, financing) and books a call or showing straight onto the agent’s calendar.",
        "Anything that needs judgment goes to the agent, with a summary.",
      ],
      visual: {
        type: "route",
        title: "New inquiries · the first reply",
        labels: ["Arrives from", "Answered by", "Then"],
        sources: ["Listing portal", "Sign-in sheet", "Yard-sign text", "Brokerage site"],
        decision: { label: "Response assistant", line: "Asks four questions, writes to the CRM" },
        outcomes: [
          { label: "Showing booked", line: "On the agent’s calendar", tone: "good", tag: "Booked" },
          { label: "Hot lead", line: "Agent alerted with a summary", tone: "info", tag: "Alerted" },
          { label: "Area question", line: "Handed straight to the agent", tone: "hold", tag: "Handed off" },
        ],
      },
    },
    {
      kicker: "Guardrails",
      title: "An assistant that won’t characterize a neighborhood",
      body: [
        "Fair housing law covers automated messages as fully as anything an agent says, so the assistant never describes an area by who lives there, never steers, and won’t discuss who attends a school or lives on a street. It points to objective sources and passes the question on.",
        "Texts and calls also need consent and must respect do-not-call lists, and regulators have classed AI-generated voices as artificial voices under telemarketing rules, so outbound calling waits for the broker’s sign-off.",
      ],
      visual: {
        type: "query",
        surface: "assistant",
        query: "Is Plaza Midwood a good area for families?",
        answer: "I can’t describe who an area suits, but here is what you can check, and your agent can talk it through.",
        cards: [
          {
            title: "School assignment by address",
            text: "The district’s own lookup, for the listing’s address.",
            source: "school district site",
          },
          {
            title: "Parks and drive times",
            text: "Distances from the listing, from public map data.",
            source: "listing record",
          },
          {
            title: "A call with the agent",
            text: "Saturday at 10 or 2, to talk the area through.",
            source: "orlinde.example",
            own: true,
          },
        ],
      },
    },
    {
      kicker: "Contract dates",
      title: "Deadlines read from the contract, then confirmed by a person",
      body: [
        "Transactions run on paperwork and dates: deposits, due diligence and inspection windows, financing, closing tasks. That suits automation that reads the executed contract, builds the checklist and reminds the agent, client, lender and title contact.",
        "The condition is that the agent or transaction coordinator checks every extracted date against the signed contract before a single reminder goes out, because one misread deadline costs more than all the reminders save.",
      ],
      visual: {
        type: "ledger",
        title: "Contract dates · Plaza Midwood purchase",
        columns: ["Extracted", "Contract"],
        rows: [
          { item: "Due diligence fee due", left: "Mar 2", right: "Mar 2" },
          { item: "Initial earnest money due", left: "Mar 6", right: "Mar 6" },
          { item: "Additional earnest money due", left: "Mar 14", right: "Mar 14" },
          {
            item: "Due diligence period ends",
            left: "Mar 24",
            right: "Mar 28",
            flag: "Read from an earlier draft. Corrected by the coordinator.",
          },
          { item: "Settlement date", left: "Apr 4", right: "Apr 4" },
        ],
        result: "4 matched · 1 corrected before reminders start",
      },
    },
  ],

  /* ---- fintech ---------------------------------------------------------- */

  "seo/fintech": [
    {
      kicker: "YMYL search",
      title: "Winning the questions only the product can answer",
      body: [
        "Google holds financial topics to its “Your Money or Your Life” standard, and broad product searches belong to big banks and publishers with years of authority. Yardlow starts where it knows more than they do: daily compounding and what it does to APY, pass-through deposit insurance, how many days a transfer in from another bank takes, and what becomes of savings if the app company goes under.",
        "Each page names a qualified reviewer and says plainly how Yardlow makes money.",
      ],
      visual: {
        type: "journey",
        actor: "A saver comparing savings apps",
        span: "Over two weeks",
        steps: [
          { label: "Searches the product", line: "Big banks and publishers fill the first page.", tag: "Search" },
          { label: "Asks about transfers", line: "How long money takes to arrive from another bank.", tag: "Research" },
          { label: "Checks the hard question", line: "What happens if the app company fails.", tag: "Trust" },
          { label: "Reads how Yardlow earns", line: "A plain paragraph on the business model.", tag: "Trust" },
          { label: "Opens and funds", line: "Counted once identity is verified and money lands.", tag: "Funded" },
        ],
      },
    },
    {
      kicker: "Deposit ad rules",
      title: "An explainer that promotes the account is an ad",
      body: [
        "Regulation DD’s advertising rules cover anyone promoting a deposit account. A rate shown has to be labeled annual percentage yield, a variable one has to say it can change, and minimums or fees that would reduce earnings must be disclosed; credit pages bring in Regulation Z’s triggering terms.",
        "The FDIC’s misrepresentation rules reach non-banks too, so Yardlow never calls itself a bank, names its partner bank, and says the insurance protects against that bank failing.",
      ],
      visual: {
        type: "rulebook",
        title: "Claims review · transfer-times explainer",
        source: "Regulation DD and the FDIC’s rules",
        rules: [
          {
            rule: "“Earn more interest with Yardlow”",
            detail: "Now: the rate is named as APY, with its as-of date.",
            stamp: "fixed",
          },
          {
            rule: "Variable-rate notice beside the APY",
            detail: "“The APY may change after the account is opened.”",
            stamp: "passes",
          },
          {
            rule: "“Yardlow, your new bank”",
            detail: "Yardlow isn’t a bank; the partner bank is named.",
            stamp: "not-allowed",
          },
          {
            rule: "Insurance described as covering Yardlow",
            detail: "Now: it covers the partner bank’s failure only.",
            stamp: "fixed",
          },
          {
            rule: "Reviewer named on the page",
            detail: "A CFP professional, with the review date.",
            stamp: "passes",
          },
        ],
      },
    },
    {
      kicker: "Rates move",
      title: "Keeping a changing rate out of titles and snippets",
      body: [
        "Search results lag behind rate changes. Put a rate in a title tag or meta description and it keeps appearing in snippets and AI answers after it has gone stale, which is a disclosure problem before it is an SEO one.",
        "Yardlow keeps every rate in a single dated source the pages pull from, printed in the body next to its notices and left out of the lines search engines like to quote.",
      ],
      visual: {
        type: "compare",
        artifact: "Savings page · title and description",
        before: {
          label: "Before",
          title: "Yardlow High-Yield Savings | Top APY Today",
          runs: [{ del: "Lock in our top APY today" }, ", with ", { del: "no risk" }, " and no minimum."],
        },
        after: {
          label: "After",
          title: "Yardlow Savings: How It Works and How It’s Insured",
          runs: [
            { ins: "How the APY is earned and why it can change" },
            ", and ",
            { ins: "how deposits are insured at the partner bank" },
            ".",
          ],
        },
        note: "The rate now comes from one dated source in the page body. Compliance approved both lines.",
      },
    },
  ],

  "content-marketing/fintech": [
    {
      kicker: "Read before buying",
      title: "Owners want the specifics before they pick a plan",
      body: [
        "Picture an owner with twelve employees comparing retirement plans: does the state mandate one, what is the cost per person, which credits apply to a new plan, how does it connect to payroll? Brimvale’s guides answer with worked examples, dates and limits stated plainly.",
        "Then they travel: accountants, bookkeepers and payroll providers forward them to owners who already lean on them, and a guide that arrives that way carries trust an ad can’t buy.",
      ],
      visual: {
        type: "query",
        surface: "search",
        query: "401k tax credits for a small business",
        cards: [
          {
            title: "Tax credits for a new 401(k), worked for 12 employees",
            text: "What a new plan can claim, the forms involved, and an as-of date on every figure.",
            source: "brimvale.example › guides",
            own: true,
          },
          {
            title: "Retirement plan credits for small employers",
            text: "The official rules, in the tax agency’s own words.",
            source: "tax agency",
          },
          {
            title: "A quick overview of plan credits",
            text: "Short and readable, last updated two tax years ago.",
            source: "payroll.example",
          },
        ],
      },
    },
    {
      kicker: "Rules for marketing",
      title: "When an educational article counts as an advertisement",
      body: [
        "If the firm is a registered investment adviser, the SEC’s Marketing Rule governs its advertisements, testimonials, endorsements and performance figures included, and an article that promotes the adviser’s services may be one. Broker-dealers follow FINRA Rule 2210, under which a registered principal signs off many retail communications before they run.",
        "Lenders and payment firms answer to the rules on unfair, deceptive or abusive practices. Whatever the regime, a record of what ran and who approved it is kept.",
      ],
      visual: {
        type: "annotate",
        doc: "Draft · safe harbor plans in plain numbers",
        meta: "Compliance review",
        excerpt: [
          { kind: "h", runs: ["What safe harbor costs a company of twelve"] },
          {
            kind: "p",
            runs: [
              "Matching costs depend on pay and participation; ",
              { hi: "the worked example uses invented payroll", n: 1 },
              ".",
            ],
          },
          {
            kind: "p",
            runs: [{ hi: "“Switching to Brimvale saved us hours every month”", n: 2 }, ", says one owner."],
          },
          {
            kind: "p",
            runs: ["Contribution limits shown ", { hi: "as of the current plan year", n: 3 }, ", rechecked each January."],
          },
        ],
        notes: [
          { n: 1, who: "Plan consultant", text: "Labeled as an example; the formula checks out." },
          { n: 2, who: "Chief compliance officer", text: "A testimonial: it needs disclosures and oversight, or it comes out." },
          { n: 3, who: "Content lead", text: "Fact owner assigned, recheck on the calendar." },
        ],
      },
    },
    {
      kicker: "Scheduled review",
      title: "Compliance planned into the calendar, facts given an owner",
      body: [
        "At Brimvale, review is a slot in the production schedule, not a gate at the end. Each piece goes out with a named compliance reviewer, an approval on record and an archived copy of the live version.",
        "Anything that can change, like credit amounts, state deadlines, rates and fees, shows an as-of date and has an owner who checks it again. Writers sit down with product, sales and support to collect the questions buyers really ask, and those become the next briefs.",
      ],
      visual: {
        type: "thread",
        channel: "Guides · review queue",
        items: [
          {
            from: "Fact owner, tax rules",
            text: "New tax year: the credit figures in three guides need a recheck.",
            tag: "Recheck",
            tone: "hold",
            when: "Jan 6",
          },
          {
            from: "Writer",
            text: "Figures and as-of dates updated in all three. Ready for review.",
            tag: "Updated",
            tone: "info",
            when: "Jan 7",
          },
          {
            from: "Chief compliance officer",
            text: "Approved. Approval record saved with the archived copies.",
            tag: "Approved",
            tone: "good",
            when: "Jan 8",
          },
          {
            from: "Support lead",
            text: "Owners keep asking what happens to the plan when they change payroll provider.",
            tag: "New topic",
            tone: "info",
            when: "Jan 9",
          },
        ],
      },
    },
  ],

  "paid-media/fintech": [
    {
      kicker: "Policy map",
      title: "What each platform allows, market by market",
      body: [
        "Google and Meta each run financial services policies, and the details shift by product and country. Depending on the market, the platform may have to verify or certify the advertiser before anything serves, landing pages may need set disclosures, and targeting can shrink: Meta files credit and some other financial ads under a special ad category that narrows who can be reached by age, gender or place in many markets.",
        "Penmoss checks each plan against the policy as it stands today, before anyone makes creative.",
      ],
      visual: {
        type: "rulebook",
        title: "Launch check · Penmoss ads, third quarter",
        source: "Google’s and Meta’s financial services policies",
        rules: [
          {
            rule: "Advertiser verification",
            detail: "Completed wherever the platform requires it.",
            stamp: "passes",
          },
          {
            rule: "Business credit line ad on Meta",
            detail: "Moved into the special ad category.",
            stamp: "fixed",
          },
          {
            rule: "Landing page disclosures",
            detail: "Partner bank, Member FDIC and the fee schedule.",
            stamp: "passes",
          },
          {
            rule: "Campaign in an unlicensed market",
            detail: "Penmoss isn’t licensed there, so nothing serves.",
            stamp: "not-allowed",
          },
        ],
      },
    },
    {
      kicker: "Approved claims",
      title: "A claims library so tests don’t queue for review",
      body: [
        "Claims about rates, fees, rewards, approval or deposit protection come under financial promotion and consumer protection rules, which generally ask for messages that are clear, fair and weighed against their risks. Penmoss’s compliance team approves every claim.",
        "To keep testing moving, cleared headlines, benefit lines and disclaimers sit in one library creative can combine freely, and review is booked into the testing calendar, so a new variant needs a lighter look instead of a fresh queue.",
      ],
      visual: {
        type: "thread",
        channel: "Ad review · Penmoss",
        items: [
          {
            from: "Creative lead",
            text: "Six new variants, every line taken from the approved library.",
            tag: "Library only",
            tone: "info",
            when: "Tue 9:10 AM",
          },
          {
            from: "Compliance reviewer",
            text: "Light review done. Approved for search and paid social.",
            tag: "Approved",
            tone: "good",
            when: "Tue 11:40 AM",
          },
          {
            from: "Creative lead",
            text: "One new line: “Get paid two days early.” It isn’t in the library yet.",
            tag: "New claim",
            tone: "info",
            when: "Tue 2:05 PM",
          },
          {
            from: "Compliance reviewer",
            text: "Held. It needs the condition that timing depends on the payer.",
            tag: "Held",
            tone: "hold",
            when: "Tue 4:30 PM",
          },
        ],
      },
    },
    {
      kicker: "Funded accounts",
      title: "Bidding on funded accounts, with the smallest signal",
      body: [
        "Many fintech sign-ups never finish identity checks or put money in, and bidding on the top of that funnel buys volume that goes nowhere and can draw fraud.",
        "Penmoss feeds the platforms identity verification passed, first deposit and first transaction instead. Each goes as a bare event: balances, deposit amounts and credit details never travel through a pixel or a conversion API, because the smallest signal that lets bidding work is all it needs.",
      ],
      visual: {
        type: "ledger",
        title: "Example week · product events and ad platforms",
        columns: ["Product", "Platforms"],
        rows: [
          { item: "Sign-ups", left: "1,920", right: "Not sent" },
          { item: "Identity verified", left: "1,480", right: "1,480" },
          { item: "First deposit", left: "1,020", right: "1,020" },
          { item: "First transaction", left: "812", right: "812" },
          {
            item: "Deposit amount",
            left: "Kept",
            right: "Attached",
            flag: "A tag was adding the amount. Stripped before the next upload.",
          },
        ],
        result: "4 matched · 1 signal stripped",
      },
    },
  ],

  "web-design/fintech": [
    {
      kicker: "Rate and terms",
      title: "A rate never appears without its name and date",
      body: [
        "Renwyck’s disclosures were designed into the layout from the start, not left for a footer. A savings rate is called the APY, says it can change and carries its conditions; a card rate is called the APR, shows whether it varies and links the full terms table.",
        "Those lines must be clear and conspicuous, so faint gray microcopy is out, and a single component reading one dated rate table keeps every page consistent.",
      ],
      visual: {
        type: "layers",
        title: "The rate component, line by line",
        layers: [
          { name: "Source", line: "One dated rate table that every page reads", tag: "Single source" },
          { name: "Name", line: "APY for savings, APR for the card", tag: "Named" },
          { name: "Variability", line: "“Variable” beside any rate that can change", tag: "Notice" },
          { name: "As-of date", line: "The date the rate was set, beside the figure", tag: "Dated" },
          { name: "Terms", line: "The card’s full terms table, one tap away", tag: "Linked" },
          { name: "Contrast", line: "Disclosure text dark enough to pass AA", tag: "Conspicuous" },
        ],
      },
    },
    {
      kicker: "Not a bank",
      title: "Savings carries Member\u00a0FDIC; the card stays apart",
      body: [
        "Renwyck isn’t a bank, and the pages need to say so where it matters. Savings names Pindrel Bank as the institution holding the money and carries “Member FDIC”; the card, which deposit insurance doesn’t cover, stays visibly apart from that line.",
        "The FDIC holds the fintech itself to its rules against misrepresenting deposit insurance, and the partner bank’s program agreement usually fixes the wording and requires the bank’s review before launch.",
      ],
      visual: {
        type: "compare",
        artifact: "Product section · savings and card",
        before: {
          label: "Before",
          title: "Renwyck · Member FDIC",
          runs: [
            "A header badge on every page, ",
            { del: "the card and rewards pages included" },
            ". ",
            { del: "“Your money is FDIC insured with Renwyck.”" },
          ],
        },
        after: {
          label: "After",
          title: "Savings · held at Pindrel Bank, Member FDIC",
          runs: [
            { ins: "Renwyck is a financial technology company, not a bank." },
            " ",
            { ins: "The card is issued by Pindrel Bank and is not a deposit." },
            " Rewards sit apart from both.",
          ],
        },
        note: "Wording from the bank’s program agreement; placement approved by its compliance team.",
      },
    },
    {
      kicker: "Anyone can apply",
      title: "An application that works by keyboard and screen reader",
      body: [
        "Among applicants are older customers, screen reader users and people on aging phones with weak signals, so the application, its error messages and the rate tables are built to WCAG 2.2 AA and tested with assistive technology.",
        "Whatever an applicant enters counts as nonpublic personal information under the Gramm-Leach-Bliley Act. None of it reaches analytics or an ad pixel; the site counts application steps, never answers.",
      ],
      visual: {
        type: "journey",
        actor: "An applicant using a screen reader",
        span: "One sitting, on an older phone",
        steps: [
          { label: "Reads the rate table", line: "Headings announced: APR, variable, as of today.", tag: "Rates" },
          { label: "Fills labeled fields", line: "Every field named aloud, in order, by keyboard.", tag: "Form" },
          { label: "Hears an error", line: "“Date of birth: use month, day and year.”", tag: "Error" },
          { label: "Submits", line: "Analytics logs the step, never the answers.", tag: "Private" },
          { label: "Gets next steps", line: "Plain language, on screen and by email.", tag: "Next" },
        ],
      },
    },
  ],
};
