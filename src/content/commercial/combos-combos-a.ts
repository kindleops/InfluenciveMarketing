import type { ComboPage } from "./types";

/**
 * Service × industry pages, batch one (a): SEO for law firms, dental
 * practices, real estate and multi-location brands, and paid media for real
 * estate. Each is written for its pairing; none shares copy with another
 * page or with the parent service and industry pages.
 */
export const combosA: ComboPage[] = [
  {
    service: "seo",
    industry: "law-firms",
    metaTitle: "Law Firm SEO for Practice Areas, Attorneys & Intake",
    metaDescription:
      "Law firm SEO built on practice pages written to your state’s law and courts, attorney bios that rank for names, and every claim checked against bar rules.",
    primaryQuery: "law firm seo",
    updated: "2026-12-17",
    lead:
      "People facing a legal problem read before they call, often late at night and several firms deep. Law firm SEO puts the firm’s own lawyers, explaining how a matter really runs in your state, in front of people still deciding whom to call.",
    angle: [
      "Legal search is split by practice. Personal injury terms are among the most contested anywhere, organic and paid, and the first page is crowded with national directories such as Justia, FindLaw, Avvo and Super Lawyers. Family law, estate planning and criminal defense are searched as questions about a situation: how custody is decided in Pennsylvania, what happens at an arraignment in Cook County. A national directory can define the terms, but it cannot explain how a particular county’s courts handle a matter, which judges’ standing orders apply or which forms get filed. A licensed lawyer in that county can, and those pages are the ones a firm can win.",
      "Every page on a firm’s site is also lawyer advertising. ABA Model Rule 7.1 bars false or misleading statements about a lawyer’s services, Rule 7.2 forbids implying certification as a specialist unless an approved body has certified the lawyer and is named, and many states go further on testimonials, past results and words like “expert”. Some, Florida and Texas among them, run formal review or filing programs for advertising. Search engines add their own standard: legal topics are treated as “Your Money or Your Life” content, where a named, credentialed author and a stated jurisdiction carry real weight.",
      "The firm’s measure is a signed matter, and it lives in intake. Search data has to reach the practice management system as a source and a landing page, while the facts a prospective client types into a form stay out of analytics and advertising tools entirely.",
    ],
    priorities: [
      {
        title: "A page for each matter clients search",
        detail:
          "Custody, divorce with a family business, protective orders, modifications: one page each, written to the state statute and the county’s procedure, naming the attorney who handles that work and what a first consultation covers.",
      },
      {
        title: "Attorney bios that can rank",
        detail:
          "Bar admissions, courts appeared in, practice focus, publications and talks, with Person markup tied to the firm. After a referral, the bio is often the page a prospective client lands on first.",
      },
      {
        title: "An ethics pass before anything publishes",
        detail:
          "Comparisons, specialty language, results and client stories are checked against the rules of every state where the firm’s lawyers are licensed, with the disclaimers those states require, and the review is recorded.",
      },
      {
        title: "Intake that keeps the source and drops the facts",
        detail:
          "Forms and call tracking pass the landing page and channel into intake, while the description of the matter is excluded from every tag. The form says plainly that sending it does not create an attorney-client relationship.",
      },
    ],
    pitfalls: [
      {
        title: "Articles a directory already wrote",
        detail:
          "National explainers on what a tort is, with no state law and no attorney’s judgment, lose to the directories and give a reader nothing to act on.",
      },
      {
        title: "Town pages without an office",
        detail:
          "A page for every suburb with the name swapped is a doorway page under Google’s spam policies, and implying an office that doesn’t exist can itself be misleading under the conduct rules.",
      },
      {
        title: "Paid links from legal networks",
        detail:
          "Sponsored guest posts and link packages sold to firms break Google’s link spam policy. A citation from a bar association, a court self-help page or a law school clinic is worth far more and costs nothing but the work.",
      },
    ],
    measures: [
      "Qualified inquiries from organic search, by practice area",
      "Signed matters traced to an organic first visit",
      "Non-brand clicks to practice and attorney pages",
      "Practice pages with a current compliance approval from the ethics lead",
    ],
    faqs: [
      {
        q: "Can our website call our lawyers experts or specialists?",
        a: "Usually not without care. Under rules modeled on ABA Model Rule 7.2, a lawyer may claim to be a certified specialist only when an approved organization has certified them and the page names it, and several states restrict “expert” as well. Specific facts about the practice, the courts and the kinds of matters handled persuade better anyway.",
      },
      {
        q: "Do Justia, Avvo and FindLaw help or compete with us?",
        a: "Both. Complete, accurate directory profiles are useful citations and send some inquiries, but the directories also compete for the same searches. The firm wins where it adds what a directory cannot: local procedure explained by the lawyer who practices it.",
      },
      {
        q: "Does ranking for “lawyer near me” depend on the website?",
        a: "Partly. Searches with local intent are decided mostly in the map results, which run on the Business Profile, proximity and reviews; our local SEO page for law firms covers that work. The website supports it with practice pages that match the profile’s categories and an office page for each real location.",
      },
      {
        q: "Should we publish case results or client stories?",
        a: "Only where your state allows it and in the form it allows. Many states require a disclaimer that results depend on the facts of each matter, and some restrict testimonials. A client story also needs the client’s informed consent, and no confidential detail belongs on a public page.",
      },
    ],
  },
  {
    service: "seo",
    industry: "dental-medical-practices",
    metaTitle: "Dental SEO for Implant, Aligner & New-Patient Searches",
    metaDescription:
      "Dental SEO for procedure pages patients research, dentist bios that match the license, claims your state board allows, and tracking that keeps PHI out of tags.",
    primaryQuery: "dental seo",
    updated: "2026-12-24",
    lead:
      "A patient choosing a dentist for a cleaning looks at the map. A patient weighing implants or aligners reads the website, often for weeks, and compares several practices before asking for a consult.",
    angle: [
      "Dental SEO earns most where the decision is long and the fee is high. Implants, full-arch cases, clear aligners, veneers, sleep apnea appliances and sedation are researched in depth: what the visits involve, how long healing takes, what changes the cost, whether insurance pays anything. A procedure page that answers those questions plainly, reviewed by the dentist who does the work, keeps a patient reading on the practice’s own site instead of a national publisher’s.",
      "Dental advertising has its own rules. Many state dental boards limit the word “specialist” to dentists trained in one of the twelve specialties recognized by the National Commission on Recognition of Dental Specialties and Certifying Boards, and implant dentistry and cosmetic dentistry are not among them. Boards differ, so a general dentist who places implants says exactly that and checks the state’s rule before using the word. Claims such as “painless” have to be true and provable under the FTC Act, and before-and-after photos need the patient’s written HIPAA authorization.",
      "Measurement carries the same care. Online scheduling and contact forms are where advertising pixels most easily pick up health information, so the tracking is designed with the practice’s privacy officer before conversions are counted.",
    ],
    priorities: [
      {
        title: "Procedure pages patients can decide from",
        detail:
          "Who the treatment suits, the visits and healing time, what affects the fee and how financing works, and which dentist provides it, each page reviewed and dated by that dentist.",
      },
      {
        title: "Dentist bios that match the license",
        detail:
          "Degree, continuing education in the procedures offered, memberships and the services each dentist performs, worded so a general dentist never reads as a board-recognized specialist.",
      },
      {
        title: "Insurance and cost pages that answer early questions",
        detail:
          "Plans accepted, how out-of-network claims are handled, membership plans for uninsured patients and what a first visit includes, so price-sensitive searches find a straight answer.",
      },
      {
        title: "A site built for the procedures that pay",
        detail:
          "Navigation, internal links and markup (Dentist, with services and the dentists who provide them) arranged around the high-value treatments, rather than a flat list of everything the office does.",
      },
    ],
    pitfalls: [
      {
        title: "Specialist language in a general practice",
        detail:
          "“Implant specialist” or “cosmetic specialist” on a general dentist’s page invites a complaint to the state board and adds nothing a patient can verify.",
      },
      {
        title: "Syndicated procedure content",
        detail:
          "Articles licensed from a dental website vendor appear word for word on hundreds of practice sites. Search engines pick one copy to show, rarely yours.",
      },
      {
        title: "Review stars marked up on your own pages",
        detail:
          "Google stopped showing review rich results for businesses that publish their own reviews about themselves. The markup earns nothing and can draw a manual action if it misleads.",
      },
    ],
    measures: [
      "Booked appointments for implant and aligner consults, by source",
      "Non-brand clicks to procedure and cost pages",
      "Procedure pages with a current clinician review",
      "Impressions for treatment questions the practice answers",
    ],
    faqs: [
      {
        q: "How is dental SEO different from dental local SEO?",
        a: "Local SEO works on the map: the Business Profile, categories, reviews and listings that decide visibility for routine searches near the office. Dental SEO works on the website, where patients research the treatments that need a consultation. Most practices need both, and each makes the other work harder.",
      },
      {
        q: "Can a general dentist rank for implant searches?",
        a: "Yes. Ranking depends on the page and the practice’s authority, not the dentist’s title. The page has to describe the dentist’s real training and experience with implants without calling them a specialist unless the state’s rule allows it. Many boards reserve the word for the recognized specialties.",
      },
      {
        q: "Can we show before-and-after photos?",
        a: "With the patient’s written authorization under HIPAA, and with captions that describe the case accurately. Photos should be the practice’s own work; borrowed or retouched images can breach both board rules and the FTC’s standard for truthful advertising.",
      },
      {
        q: "Do our dentists need to write the pages?",
        a: "No. A writer who knows dentistry can draft them. The dentist who performs the treatment reviews each page for accuracy and is named as the reviewer, which takes far less of their time than writing.",
      },
    ],
  },
  {
    service: "seo",
    industry: "real-estate",
    metaTitle: "Real Estate SEO for Brokerages, Teams & IDX Websites",
    metaDescription:
      "Real estate SEO for brokerages and teams: community pages agents write, IDX search engines can read, seller pages, and copy checked for fair housing.",
    primaryQuery: "real estate seo",
    updated: "2026-12-24",
    lead:
      "Zillow, Realtor.com, Redfin and Homes.com own most searches for homes for sale in a city. A brokerage’s site earns its search traffic in neighborhoods its agents know, from sellers and from people looking for an agent by name.",
    angle: [
      "Listing data is the same everywhere. Through IDX, every participating broker in an MLS can display the same listings with the same photos and remarks, and the portals display them with far more authority. Ranking a brokerage’s listing pages against the portals for broad city searches rarely works, and filling the index with thousands of thin, short-lived listing URLs can drag down the pages that might. What the portals cannot copy is what the brokerage’s agents know: how a neighborhood’s housing stock and lots differ street to street, which subdivisions carry HOA rules, how a commute actually runs, what recent sales say about pricing.",
      "Writing about places brings fair housing law into the copy. The Fair Housing Act prohibits statements indicating a preference based on race, color, religion, sex, disability, familial status or national origin, and words that describe who lives somewhere or who a home suits can read as steering. Community pages describe homes, streets, amenities and commutes in objective terms, and send readers to official sources such as district boundary maps for schools.",
      "Sellers are the scarcer client, and their searches are less crowded: what a home is worth, how to sell in a particular area, how to choose a listing agent. Those pages, and agent bios that rank when someone searches an agent’s name after a referral, usually pay back before anything aimed at buyers.",
    ],
    priorities: [
      {
        title: "Community pages written by the agents who sell there",
        detail:
          "Housing stock and age, lot sizes, HOA patterns, commute routes and recent sales from the MLS with the attribution its rules require, written in facts rather than impressions.",
      },
      {
        title: "IDX that search engines can read",
        detail:
          "Listing and search pages served on the brokerage’s own domain rather than in a vendor’s iframe, with sold and expired listings redirected or removed instead of left as empty pages.",
      },
      {
        title: "Seller pages before buyer pages",
        detail:
          "Home value, the listing process, pricing in each community and what the brokerage does to prepare and market a home, each linked to a valuation request that routes to an agent.",
      },
      {
        title: "Agent pages that hold up to a name search",
        detail:
          "License number, areas served, languages, designations and a way to reach the agent directly, under the brokerage’s domain so the authority stays with the firm when an agent leaves.",
      },
    ],
    pitfalls: [
      {
        title: "Steering words in neighborhood copy",
        detail:
          "Phrases such as “family-friendly”, “exclusive” or “safe neighborhood”, and descriptions of who lives somewhere, invite fair housing complaints. Objective facts and official sources replace them.",
      },
      {
        title: "Thousands of thin listing pages",
        detail:
          "Every active, pending and closed listing indexed as its own page, identical to every other broker’s feed, spends crawl effort on URLs that expire within weeks and rank for nothing.",
      },
      {
        title: "Chasing the portals’ head terms",
        detail:
          "Months spent on “homes for sale” plus the city name, against sites with millions of pages, while the seller and neighborhood searches the brokerage could win go unanswered.",
      },
    ],
    measures: [
      "New contacts in the database from organic search, by community page",
      "Signed buyer and listing agreements traced to organic search",
      "Non-brand clicks to community, seller and agent pages",
      "Indexed IDX pages compared with active MLS inventory",
    ],
    faqs: [
      {
        q: "Can a brokerage outrank Zillow?",
        a: "For broad “homes for sale” searches, rarely. For neighborhood questions, seller searches, agent names and situations a local agent understands, regularly. The work goes where the brokerage has something the portals do not.",
      },
      {
        q: "Is IDX content duplicate content?",
        a: "The listing data appears on every participating broker’s site, so search engines treat it as widely duplicated and choose which copy to show. It does not harm the rest of the site on its own; it simply rarely ranks unless the brokerage adds something of its own around it.",
      },
      {
        q: "What can community pages say about schools and safety?",
        a: "Facts with their sources, not characterizations. Link to the district’s boundary maps and the state’s school data, and to the police department’s published crime maps, and let readers judge. HUD said in April 2026 that sharing crime and school data does not by itself violate the Fair Housing Act, but state laws can be stricter, and opinions about who an area suits can still be used as evidence of steering.",
      },
      {
        q: "Should each agent have a separate website?",
        a: "Usually not. Agent pages on the brokerage’s domain build one site’s authority, keep the brokerage’s name visible as state license law requires, and stay with the firm when an agent moves on.",
      },
    ],
  },
  {
    service: "seo",
    industry: "multi-location",
    metaTitle: "Multi-Location SEO for Location Pages at Scale",
    metaDescription:
      "Multi-location SEO for brands with many sites: a location page template with real local detail, a crawlable locator, and redirects when you acquire or close.",
    primaryQuery: "multi-location seo",
    updated: "2026-12-17",
    lead:
      "A brand with dozens of locations is searched one location at a time. A multi-location website has to give every site a page worth ranking, built from data the business already keeps, and keep those pages right as locations open, close and change hands.",
    angle: [
      "The location page is a template problem. One design renders every page, so the decisions that make them rank are made once: which fields come from the location database, which content each manager or regional lead adds, how services offered at that site are listed, how the page links to its city and state index. When the template only swaps a city name into the same paragraphs, search engines index a few pages and ignore the rest as near-duplicates.",
      "The store locator is often the weak point. Many are a map and a search box drawn in JavaScript, with no plain links a crawler can follow, so location pages exist without being found. A locator that also renders state and city pages in HTML gives every location a path from the home page.",
      "Brands that grow by acquisition, such as veterinary, dental and physical therapy groups, inherit independent websites with years of links and searches for the old name. Moving those sites into the brand’s location pages page by page, with redirects and a note that the hospital or clinic was formerly known by its old name, keeps what the previous owner built.",
    ],
    priorities: [
      {
        title: "One location database behind every page",
        detail:
          "Hours, staff, services offered at that site, parking and accessibility held once, feeding the page, its LocalBusiness markup and the locator, so a change made centrally appears everywhere.",
      },
      {
        title: "A template with room for local detail",
        detail:
          "Fields for each site’s team, photographs of the actual building and what makes it different (a surgical suite, longer hours, a second language at the front desk), filled by the people who run it.",
      },
      {
        title: "Locator and index pages crawlers can follow",
        detail:
          "State and city pages linking to every location in plain HTML, nearby locations linked from each page, and an XML sitemap generated from the same database.",
      },
      {
        title: "Acquired sites folded in carefully",
        detail:
          "A redirect map from every old URL to its closest new page, Search Console’s change of address where a whole domain moves, and the former name kept on the location page for the people still searching it.",
      },
    ],
    pitfalls: [
      {
        title: "Pages for towns without a location",
        detail:
          "Service-area pages for every suburb near a site, with nothing local on them, are doorway pages under Google’s spam policies and can pull down the real location pages.",
      },
      {
        title: "Deleting a closed location’s page",
        detail:
          "A removed page loses its links and leaves searchers on an error. Redirect it to the nearest open location and update the locator the same day.",
      },
      {
        title: "Every service at every location",
        detail:
          "A page for each service multiplied by each site creates thousands of thin URLs. Location and service pages are built only where a site offers something distinct and people search for it.",
      },
    ],
    measures: [
      "Organic entrances to location pages, by market",
      "Location pages indexed compared with locations open",
      "Appointment requests from location pages",
      "Calls and forms by location page",
    ],
    faqs: [
      {
        q: "How is multi-location SEO different from multi-location local SEO?",
        a: "Local SEO manages each location’s Business Profile, listings and reviews, which decide the map results. Multi-location SEO manages the website: the location page template, the locator, the internal links and the content that lets each page rank in the regular results and support its profile.",
      },
      {
        q: "Should franchisees or locations have their own websites?",
        a: "One domain with a page per location usually builds more authority than many small sites. Where franchise agreements let owners run their own sites, consolidating them is a commercial conversation first, and the redirects follow it.",
      },
      {
        q: "How different does each location page have to be?",
        a: "Enough that it would be useful to someone choosing that site: its own team, hours, services, photos, directions and reviews. Shared copy about the brand is fine when it sits beside that local substance, not in place of it.",
      },
      {
        q: "What happens to search traffic when we rebrand an acquired location?",
        a: "Handled carefully, most of it carries over: redirects page by page, the old name mentioned on the new page, and the profile renamed only once the signs change. Handled carelessly, the old site’s links and name searches are lost.",
      },
    ],
  },
  {
    service: "paid-media",
    industry: "real-estate",
    metaTitle: "Real Estate PPC: Google Ads & Meta Ads for Brokerages",
    metaDescription:
      "Real estate PPC inside Meta’s housing ad category and Google’s housing policy: seller and buyer campaigns apart, bids on signed agreements, fair housing copy.",
    primaryQuery: "real estate ppc",
    updated: "2026-12-24",
    lead:
      "Real estate ads run under housing rules that remove most of the targeting other advertisers rely on. An advertiser still has the place, the offer, the creative and what the brokerage’s CRM says happened after the click.",
    angle: [
      "Housing is a special ad category on both major platforms. On Meta, ads for listings, rentals, mortgages and other housing services must be declared under the Housing category, which removes age, gender and ZIP code targeting, sets a minimum radius of fifteen miles around a location, limits detailed targeting and excludes lookalike audiences. Google’s personalized advertising policy for housing in the United States and Canada likewise bars targeting by age, gender, parental status, marital status or ZIP code. Copy and images fall under the Fair Housing Act, so an ad cannot say or show who a home is for.",
      "Buyer and seller leads behave differently. Searches for homes for sale arrive in volume, months or years before a move, and compete with the portals. Seller searches, for a home’s value or a listing agent, are fewer and worth more. Running them as separate campaigns, with separate budgets and follow-up, stops cheap buyer form fills from absorbing the seller budget.",
      "Since August 2024, under the rules that followed the NAR settlement, MLS participants working with a buyer generally need a written agreement before touring a home, although a few states, Alabama and Mississippi among them, now let a buyer tour first and sign before an offer. That signed agreement, along with listing appointments and signed listings, is a clear signal of a real client, and sending it from the CRM back to the platforms teaches bidding to find more of them.",
    ],
    priorities: [
      {
        title: "Campaigns built inside the housing rules",
        detail:
          "The Housing category declared from the start, audiences drawn by city, county and radius, and creative and offers doing the work demographic targeting does elsewhere.",
      },
      {
        title: "Seller and buyer campaigns kept apart",
        detail:
          "Home value and listing-agent searches with their own budget, landing pages and agent follow-up; buyer campaigns built around specific communities and new listings, not the portals’ broad terms.",
      },
      {
        title: "Bids on signed agreements, not form fills",
        detail:
          "Listing appointments, signed buyer agreements and listing agreements sent from the CRM as offline conversions to Google Ads and through Meta’s Conversions API.",
      },
      {
        title: "Copy reviewed for fair housing and license law",
        detail:
          "Ads describe the property and the place, never the people, and carry the brokerage’s name as state license law requires, with the listing broker’s permission for any home the brokerage does not list.",
      },
    ],
    pitfalls: [
      {
        title: "Who-it’s-for language",
        detail:
          "Lines like “perfect for young families” or “ideal for retirees” state a preference under the Fair Housing Act, whether or not the targeting is compliant.",
      },
      {
        title: "Optimizing to the cheapest lead form",
        detail:
          "Instant forms that prefill everything produce many contacts who don’t remember asking. A higher-intent form, a review step and bidding on later CRM stages cost more per lead and less per client.",
      },
      {
        title: "Undeclared housing ads",
        detail:
          "A listing promoted from a page without the Housing category is rejected or later restricted, and repeated policy violations can limit the whole ad account.",
      },
    ],
    measures: [
      "Signed buyer agreements traced to paid campaigns",
      "Seller opportunities from paid search and paid social",
      "Cost per signed buyer agreement, by campaign",
      "Ad disapprovals under the housing policies",
    ],
    faqs: [
      {
        q: "Can we target first-time buyers or a single ZIP code?",
        a: "Not directly. Housing ads cannot be targeted by age or ZIP code on Meta or Google. You can choose cities, counties and a radius of at least fifteen miles on Meta, and reach first-time buyers through the offer and the creative, such as a down payment assistance explainer.",
      },
      {
        q: "Google Ads or Meta for real estate?",
        a: "Usually both, for different jobs. Search catches people already asking, especially sellers looking for a value or an agent. Meta reaches people earlier, with listings, community video and open houses, inside the housing category’s limits.",
      },
      {
        q: "How do written buyer agreements change paid media?",
        a: "They create a clean milestone. A signed agreement shows a buyer has committed to working with an agent, so it makes a stronger conversion to optimize toward than a form fill, and it arrives early enough for the platforms to learn from it.",
      },
    ],
  },
];
