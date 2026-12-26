import type { ComboPage } from "./types";

/**
 * Service × industry pages, batch two (c): web design for healthcare, home
 * services and ecommerce, and paid media for healthcare and multi-location
 * brands. Each is written for its pairing; none shares copy with another
 * page or with the parent service and industry pages.
 */
export const combosC: ComboPage[] = [
  {
    service: "web-design",
    industry: "healthcare",
    metaTitle: "Healthcare Website Design for Medical Groups & Clinics",
    metaDescription:
      "Healthcare website design with a provider directory fed from your records, online scheduling, WCAG 2.1 AA accessibility, and tracking kept off patient data.",
    primaryQuery: "healthcare website design",
    updated: "2026-12-24",
    lead:
      "Patients choosing a specialist check three things on the website: whether the doctor takes their insurance, whether they are seeing new patients, and how soon. A healthcare site that shows accepted plans, new-patient status and the next opening from live data gets the appointment.",
    angle: [
      "The provider directory is the center of a medical group’s site and the hardest part to keep true. Physicians join and leave, close their panels to new patients, add a clinic day at a second location or stop taking a plan, and a directory typed by hand falls behind within months. Built from the same provider records the group keeps for credentialing and scheduling, each profile shows board certification, the conditions and procedures the physician treats, the locations and days they see patients, the plans accepted and whether they are taking new patients, and it changes when the record changes. Search engines read those profiles too, with Physician markup tied to each location.",
      "A health website also carries duties a retail site does not. HHS’s Section 504 rule makes WCAG 2.1 AA the standard for the websites and apps of providers that receive HHS funding, Medicaid included; HHS moved the compliance dates back in 2026, which buys time rather than an exemption. The Section 1557 rule asks covered providers to post a notice that free language assistance is available, in English and in at least the fifteen languages most spoken in their state, the website included. And HHS’s guidance on tracking technologies still covers patient portals and the forms patients fill in, where a tag can tell an ad platform what was entered. A federal court in 2024 vacated the part about visits to public condition pages, though state health privacy laws and the FTC look at the same data. Scheduling, forms and portal links are built with the privacy officer, and patient PDFs give way to accessible pages and forms.",
    ],
    priorities: [
      {
        title: "A provider directory fed from the records",
        detail:
          "Board certification, conditions treated, locations and clinic days, plans accepted and new-patient status read from the credentialing or scheduling system, so a profile changes when the record does and never from memory.",
      },
      {
        title: "Scheduling that respects referral rules",
        detail:
          "Online booking for visit types patients can choose for themselves, such as a new sports injury or a follow-up, and a request route for visits that need a referral, imaging or prior authorization first.",
      },
      {
        title: "Accessibility to WCAG 2.1 AA, tested by hand",
        detail:
          "Keyboard and screen reader passes on scheduling and forms, captions on video, contrast checked in the brand colors, and intake PDFs rebuilt as accessible forms.",
      },
      {
        title: "Forms and tags mapped with the privacy officer",
        detail:
          "Every script and form listed with what it collects, where it sends it and whether a business associate agreement covers the destination. No ad pixels or session recording on scheduling, forms or condition pages.",
      },
    ],
    pitfalls: [
      {
        title: "A directory edited by hand",
        detail:
          "Departed physicians still listed and closed panels still shown as open: patients try to book, are turned away on the phone and say so in a review.",
      },
      {
        title: "Condition pages nobody signs",
        detail:
          "Treatment pages with no named clinician reviewer, or never re-reviewed when guidance changes, lose to large medical publishers and weaken trust in the rest of the site.",
      },
      {
        title: "An overlay instead of the fix",
        detail:
          "An accessibility toolbar changes how a page looks without repairing the code underneath. Screen reader users still meet unlabeled buttons, and sites that rely on overlays are still sued.",
      },
    ],
    measures: [
      "Appointments booked online, by location and visit type",
      "Provider profiles matching the credentialing record",
      "Core Web Vitals on phones for scheduling and provider pages",
      "Accessibility errors on scheduling and form pages",
      "Time to publish a provider change",
    ],
    faqs: [
      {
        q: "Can our provider directory update itself?",
        a: "Largely, from the system that already holds the data. Most credentialing and scheduling systems can export provider records or offer an API. The site reads from that, and a person approves anything that adds or removes a physician before it publishes.",
      },
      {
        q: "Does our website have to meet WCAG 2.1 AA?",
        a: "If the practice receives HHS funding, Medicaid included, HHS’s Section 504 rule makes it the standard for your website and apps, on compliance dates HHS extended in 2026. Many groups aim for it regardless, since ADA website complaints are usually argued against the same guidelines. Your counsel confirms which rules apply to you.",
      },
      {
        q: "Can patients book online when a referral is required?",
        a: "They can start a request, and the site can say what is needed first. Visit types that need a referral, records or imaging go to a request the scheduling team completes; visit types that don’t can be booked straight into open slots.",
      },
      {
        q: "Which parts of a healthcare website fall under HIPAA?",
        a: "The parts that collect or pass on patient information: scheduling, forms, portal links and the vendors behind them. Pages that only describe services carry less risk, since a federal court in 2024 vacated the part of HHS’s guidance that reached a device’s visit to a public condition page. Tags on them are still reviewed, because state health privacy laws and the FTC look at the same data. Your privacy officer decides, with a full map of what goes where.",
      },
    ],
  },
  {
    service: "web-design",
    industry: "home-services",
    metaTitle: "Contractor Website Design for Home Service Companies",
    metaDescription:
      "Contractor website design for home service companies: a page for each job you want more of, booking into your field service software, and your license in view.",
    primaryQuery: "contractor website design",
    updated: "2026-12-18",
    lead:
      "A homeowner with a leaking roof or a dead furnace looks at two or three contractors’ websites on a phone, often standing in the problem. The contractor whose site shows a license, real work and a way to book in a minute gets the job.",
    angle: [
      "Home service sites are judged in seconds on a phone. The visitor wants the trade and the town confirmed, a number they can tap, a sign the company is licensed and insured, photographs of real jobs rather than stock, and either a price range or a clear way to get one. Behind that, the site’s structure decides what the business gets more of: a page for each job worth chasing (roof replacement, storm repair, gutters, skylights) and a page for each town a crew actually works in, with jobs done there, instead of one services page that lists everything.",
      "Licensing rules reach the website. California requires a contractor’s license number in all advertising, and its contractors board counts websites and online listings as advertising; Florida and other states set similar rules for licensed trades. Warranty claims have to match the written warranty, and financing offers have to carry the lender’s terms. The site also has to hand work to the field: online booking that writes into ServiceTitan, Jobber or Housecall Pro with the job type, the address and the homeowner’s photos, so nobody in the office retypes web forms into the schedule.",
    ],
    priorities: [
      {
        title: "A page for every job worth chasing",
        detail:
          "Replacement, repair, storm damage and add-on work each get a page with photos of real projects, what the job involves, how long it usually takes and how estimates work, so high-value searches land somewhere specific.",
      },
      {
        title: "Town pages only where crews work",
        detail:
          "A page for each town in the service area that has jobs to show: projects finished there, permit notes for that city or county and reviews from customers who live there.",
      },
      {
        title: "Booking that lands in the field service software",
        detail:
          "Estimate requests and bookable visits written straight into ServiceTitan, Jobber or Housecall Pro with the job type, address and uploaded photos, and the page the homeowner came from kept for reporting.",
      },
      {
        title: "License, insurance and warranty in plain view",
        detail:
          "The license number in the template wherever state law requires it, insurance details on request, and warranty wording that matches the written warranty word for word.",
      },
    ],
    pitfalls: [
      {
        title: "Stock photos of someone else’s roof",
        detail:
          "Homeowners notice, and so do review sites. Photos from your own jobs, with your trucks and crews in the shot, persuade more, and they show the work you did.",
      },
      {
        title: "A form that emails the office",
        detail:
          "Requests that wait in an inbox until someone retypes them into the schedule lose the homeowner to whichever contractor called back first.",
      },
      {
        title: "Town pages with nothing local",
        detail:
          "Fifty suburb pages with the name swapped are doorway pages under Google’s spam policies, and they drag on the pages that matter.",
      },
    ],
    measures: [
      "Booked jobs from the website, by service page",
      "Estimate requests by town page",
      "Taps on the phone number from mobile visitors",
      "Core Web Vitals on phones for service and town pages",
      "Time to publish a finished job’s photos",
    ],
    faqs: [
      {
        q: "Can customers book straight into our schedule?",
        a: "Usually. ServiceTitan, Jobber and Housecall Pro each offer online booking that can sit inside the site or connect through their APIs. We decide with the office which jobs can be self-booked and which need a call or a site visit first.",
      },
      {
        q: "Do we need a page for every town we serve?",
        a: "Only for towns where you have work to show and want more of it. A page with projects, reviews and permit notes for that town earns its place; a page with only the town’s name swapped in does not.",
      },
      {
        q: "Should we put prices on the website?",
        a: "Ranges help for standard jobs, such as a water heater swap or a drain clearing, because homeowners compare. For roofs and system replacements, explain what drives the price and how the estimate works, and keep any figure you publish current.",
      },
      {
        q: "Does our license number have to be on the website?",
        a: "In many states, yes. California requires it in all advertising, websites included, and Florida requires it in licensed contractors’ ads. Your state board’s advertising rules decide; we put the number in the site template so every page carries it.",
      },
    ],
  },
  {
    service: "web-design",
    industry: "ecommerce",
    metaTitle: "Ecommerce Website Design for Shopify and DTC Brands",
    metaDescription:
      "Ecommerce website design on Shopify: product templates built from your catalog, fast on phones, an accessible cart and checkout, and every old URL kept.",
    primaryQuery: "ecommerce website design",
    updated: "2026-12-18",
    lead:
      "An online store is judged on the product page, on a phone, by someone who can’t touch what they’re buying. The design work is making that page answer every question a good shop assistant would.",
    angle: [
      "Most of a store’s design decisions are template decisions. One product template renders every product, so variant pickers, size and fabric guides, delivery dates, returns, reviews and stock messages are designed once, filled from product data and metafields, and then hold across the catalog. On Shopify that means Online Store 2.0 sections merchandisers can rearrange without a developer, and a checkout customized through Checkout Extensibility, since Shopify has retired checkout.liquid. Apps are the usual weight on a store’s speed: every review widget, quiz and upsell adds scripts, so each one is weighed against what it earns on a phone.",
      "Online stores are the most frequent targets of ADA website accessibility lawsuits, and filters, variant swatches and cart drawers are where most stores fail a screen reader. Building to WCAG 2.1 AA from the theme up costs less than a retrofit after a demand letter. Replatforming brings its own risk: Shopify fixes its URL paths under /products/ and /collections/, so a move from WooCommerce or Magento changes nearly every address, and each old product, category and image URL needs a redirect to its closest new page before the switch. Stores that sell subscriptions design cancellation in as well, since California’s automatic renewal law requires that a subscription bought online can be canceled online.",
    ],
    priorities: [
      {
        title: "A product template built from data",
        detail:
          "Variants, materials and care, size guidance, delivery estimates, returns and reviews in one template fed by product fields and metafields, so a new product is complete the moment it’s entered.",
      },
      {
        title: "Collections that filter the way shoppers choose",
        detail:
          "Filters by the attributes people decide on (size, color, material, fit), held in the catalog rather than in tags, on collection pages search engines can index without a URL for every combination.",
      },
      {
        title: "An app budget for speed",
        detail:
          "Each app’s scripts measured on a mid-range phone, duplicates removed, and features rebuilt in the theme where that is lighter, so product and collection pages stay quick.",
      },
      {
        title: "A migration with every URL mapped",
        detail:
          "Old product, category, blog and image URLs matched to their new Shopify paths and redirected before launch, then checked in Search Console for pages that drop out.",
      },
    ],
    pitfalls: [
      {
        title: "A theme bought for its demo",
        detail:
          "Theme demos are photographed for one catalog. Yours has different image ratios, more variants and longer names, and the layout breaks in places the demo never showed.",
      },
      {
        title: "Cart drawers a keyboard can’t reach",
        detail:
          "Pop-up carts, swatches drawn as images and filters without labels shut out screen reader users and invite a demand letter.",
      },
      {
        title: "Launching without the redirect map",
        detail:
          "Changing platforms without redirecting every old URL sends search visitors and years of links to error pages, and the rankings built on them go too.",
      },
    ],
    measures: [
      "Conversion rate on product pages, on phones",
      "Add-to-cart rate by product template",
      "Core Web Vitals on phones for product and collection pages",
      "Old URLs redirected and indexed after a migration",
      "Accessibility errors in cart, filters and checkout",
    ],
    faqs: [
      {
        q: "Shopify, BigCommerce or WooCommerce?",
        a: "Most direct-to-consumer brands do well on Shopify, which runs hosting, checkout and security and has a large ecosystem of themes and apps. BigCommerce suits some catalogs with complex wholesale pricing, and WooCommerce suits teams that want full control and will maintain it. The catalog, the team and the integrations decide.",
      },
      {
        q: "Custom theme or a premium theme?",
        a: "A well-chosen theme adapted to your catalog is enough for many stores. A custom theme pays off when the product needs explaining in ways templates don’t allow, such as configurators, bundles or made-to-order options, or when speed on phones matters more than a theme’s extras.",
      },
      {
        q: "Will moving to Shopify cost us search rankings?",
        a: "It needn’t. Rankings survive a migration when every old URL redirects to its closest new page, product copy and structured data carry over, and the new site is checked page by page after launch. Most losses come from skipped redirects.",
      },
      {
        q: "Do we need an accessibility overlay?",
        a: "No. Overlays change how a page appears without fixing the code underneath, and stores using them are still sued. Accessible templates, labeled controls and testing with a keyboard and a screen reader are the fix.",
      },
    ],
  },
  {
    service: "paid-media",
    industry: "healthcare",
    metaTitle: "Healthcare PPC: Google Ads for Clinics & Medical Groups",
    metaDescription:
      "Healthcare PPC inside Google’s and Meta’s health ad policies: campaigns by service line and clinic, no remarketing on health pages, conversions without PHI.",
    primaryQuery: "healthcare ppc",
    updated: "2026-12-24",
    lead:
      "Healthcare ads run under rules most advertisers never meet: no audiences built on health, no patient details in conversions, and no copy that implies the viewer is ill. A clinic can still advertise on search intent, its location and its capacity, with creative that claims only what is true.",
    angle: [
      "Both major platforms treat health as sensitive. Google’s personalized advertising policy bars targeting or remarketing on the basis of health conditions, so a list of people who read the knee pain page can’t be used, and some services, addiction treatment among them, need LegitScript certification before ads run at all. Meta’s advertising standards forbid ads that assert or imply a viewer has a medical condition, and since early 2025 Meta has stopped many health advertisers from optimizing toward lower-funnel events such as leads and purchases. What remains is search intent, location, schedule and creative, which for most clinics is a great deal.",
      "Measurement is designed before the campaigns. HHS has warned providers that pixels on scheduling pages and portals can send protected health information to ad platforms, and although a federal court vacated part of that guidance in 2024, what a patient types into a booking or check-in form is still protected. The setup we propose, for your counsel to approve, is a server-side event saying a check-in or appointment happened, keyed to the ad click and carrying no reason for the visit, through vendors that sign a business associate agreement where one is required.",
      "Clinics value a click differently. An urgent care network wants patients tonight at the clinic with the shortest wait; an orthopedic group wants consultations that become surgery weeks later. Campaigns are built by service line and by clinic, budgets follow capacity, and each campaign’s goal is the visit it exists to produce.",
    ],
    priorities: [
      {
        title: "Campaigns by service line and clinic",
        detail:
          "Urgent care, occupational health, physicals and specialty consultations kept apart, each clinic with its own location assets and radius, so budget goes where there is room to see patients.",
      },
      {
        title: "Conversions that carry no health details",
        detail:
          "A server-side event for an online check-in or a booked appointment, with the click ID and nothing else. Visit reasons, insurance and names stay in the practice management system, and the privacy officer approves the mapping.",
      },
      {
        title: "Copy reviewed against health ad policies",
        detail:
          "No implication that the viewer is ill, no claims of cures or outcomes, and wait times or “open now” only where the clinic’s system shows them live.",
      },
      {
        title: "Budgets that follow capacity",
        detail:
          "Bids raised at clinics with short waits and lowered where the lobby is full, using the wait-time feed the check-in system already publishes.",
      },
    ],
    pitfalls: [
      {
        title: "Remarketing from health pages",
        detail:
          "Lists built from visitors to condition or treatment pages break Google’s personalized advertising policy and follow people around the web with their health interest. They are switched off, not tuned.",
      },
      {
        title: "A pixel on check-in and booking",
        detail:
          "A standard ad pixel in the check-in flow can send what patients chose and typed to the platform. Conversions move to the server, and those pages carry no ad tags.",
      },
      {
        title: "Ads that promise what the clinic can’t",
        detail:
          "“No wait” turns false on the first busy evening, and health claims that can’t be supported bring disapprovals and complaints.",
      },
    ],
    measures: [
      "Online check-ins and booked appointments from paid search, by clinic",
      "Cost per patient visit, by service line",
      "Paid calls answered during clinic hours",
      "Ad disapprovals under health policies",
      "Conversion events sent without health details",
    ],
    faqs: [
      {
        q: "Can we retarget people who visited our website?",
        a: "Rarely. Google’s personalized advertising policy bars remarketing lists in ads for services in its health category, which covers chronic conditions, mental health and invasive procedures, whichever pages the list came from. Ads for other services may be able to use one, but most clinics gain little from it and we usually leave it off.",
      },
      {
        q: "Is tracking ad conversions a HIPAA problem?",
        a: "It can be, if a pixel on the booking page passes what the patient chose or typed. Sending a minimal event from your server instead, with no visit reason, name or insurance, reduces that risk but does not end it. Your privacy officer and counsel decide on the setup, and we document every field that leaves your systems.",
      },
      {
        q: "Do we need LegitScript certification?",
        a: "Only for certain services. Google and Meta both require it for addiction treatment. For online pharmacies and prescription telehealth, Meta requires it, while Google accepts it or accreditation from the National Association of Boards of Pharmacy. Most urgent care, primary care and specialty clinic ads need no certification but still fall under each platform’s healthcare policies.",
      },
      {
        q: "Should our ads mention wait times?",
        a: "Only if they are live. Many urgent care check-in systems publish current waits, and ads can point to the clinic with the shortest one. A fixed claim such as “no wait” will be wrong on a busy night.",
      },
    ],
  },
  {
    service: "paid-media",
    industry: "multi-location",
    metaTitle: "Multi-Location PPC for Franchises and Local Chains",
    metaDescription:
      "Multi-location PPC for franchises and chains: one account for every site, budgets set by local capacity and the ad fund, and results read location by location.",
    primaryQuery: "multi-location ppc",
    updated: "2026-12-18",
    lead:
      "A brand with forty locations competes in forty local markets under one name, and paid media has to win each of them without its own locations bidding against each other or against the brand.",
    angle: [
      "Ownership comes first. In a franchise system the ad accounts may belong to the franchisor, to each franchisee or to both, and franchisees bidding on the brand name from their own accounts enter the same auctions as each other and the franchisor, paying more for clicks the brand would have earned anyway. Most systems do better with one structure the franchisor runs, paid for from the advertising fund that Item 11 of the franchise disclosure document describes, with owners adding local budget on top where the agreement allows.",
      "Each location then needs its own presence in every campaign. Location assets linked from each Business Profile put the nearest address, hours and distance in search ads, and a radius is drawn around each site rather than a whole metro, so two locations a few miles apart don’t split one budget blindly. Budgets follow capacity: a location with a full schedule needs less, a new opening needs a pre-sale push before the doors open, and a site short of staff shouldn’t pay for calls it can’t answer.",
      "Reporting answers each owner’s question, which is what their location got. That means conversions recorded per location (bookings, calls, and store visits where the account qualifies) and costs split the same way, shared so each owner sees their own figures without access to the whole account.",
    ],
    priorities: [
      {
        title: "One account structure for the whole system",
        detail:
          "Campaigns by market and by location in an account the franchisor controls, with the brand’s own name bid once rather than by every franchisee in competition.",
      },
      {
        title: "Location assets and a radius for every site",
        detail:
          "Every Business Profile linked, locations grouped by market, and a radius drawn per location so ads show the closest open site with its own hours.",
      },
      {
        title: "Budgets set by capacity and the ad fund",
        detail:
          "Each location’s budget worked out from its share of the advertising fund, any local spend its owner adds, and how many open appointments or classes it can fill.",
      },
      {
        title: "Results by location, for each owner",
        detail:
          "Bookings, calls and cost per booking for every location, shared with its owner without opening the account or other owners’ numbers.",
      },
    ],
    pitfalls: [
      {
        title: "Franchisees bidding on the brand",
        detail:
          "Several accounts bidding on the same brand terms raise each other’s costs and blur what any one of them earned.",
      },
      {
        title: "One budget for a whole metro",
        detail:
          "A single campaign covering many locations spends where clicks are cheapest, not where there is room for customers, and the newest locations go unseen.",
      },
      {
        title: "Opening day with no warm-up",
        detail:
          "Campaigns started on opening day have no history and no audience. A pre-opening campaign builds a list of people ready to book before the doors open.",
      },
    ],
    measures: [
      "Bookings from paid campaigns, by location",
      "Cost per booking, by location and market",
      "Paid calls answered, by location",
      "Business Profiles linked to the ad account",
      "Pre-opening sign-ups for new locations",
    ],
    faqs: [
      {
        q: "Should franchisees run their own ads?",
        a: "They can add local budget, but brand terms and the core structure work best in one account the franchisor manages. Where the franchise agreement gives owners their own accounts, a shared playbook and negative keywords stop them bidding against each other.",
      },
      {
        q: "How is budget split between locations?",
        a: "By what each location contributes and what it can take. The advertising fund sets a base, owners may add local spend, and capacity (open appointments, staffing, opening dates) moves it through the year.",
      },
      {
        q: "Can each owner see their own results?",
        a: "Yes. Results are split by location and shared as a report each owner can open, so they see their bookings and costs without access to the whole account or anyone else’s numbers.",
      },
      {
        q: "How do you launch ads for a new location?",
        a: "Before it opens: the Business Profile verified, location assets linked, and a pre-opening campaign collecting sign-ups or early bookings, so the location starts with customers rather than an empty calendar.",
      },
    ],
  },
];
