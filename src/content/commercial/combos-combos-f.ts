import type { ComboPage } from "./types";

/**
 * Service × industry pages, batch three (f): web design, social media and
 * paid media for hotels, restaurants and resorts, local SEO for brokerages,
 * and web design for architecture and engineering firms. Each is written
 * for its pairing; none shares copy with another page or with the parent
 * service and industry pages.
 */
export const combosF: ComboPage[] = [
  {
    service: "web-design",
    industry: "hospitality-luxury",
    metaTitle: "Hotel Website Design Built for Direct Bookings",
    metaDescription:
      "Hotel website design built around the booking engine: total prices with mandatory fees shown, accessible rooms described and bookable, and fast photo-led pages.",
    primaryQuery: "hotel website design",
    updated: "2026-12-18",
    lead:
      "A hotel’s website has one job most visitors never notice: getting a guest from a photograph to a confirmed stay on the hotel’s own booking engine instead of an agency’s. Hotel website design is built around that handoff, and around the rules on price and accessibility that now apply to it.",
    angle: [
      "Most guests arrive having already seen the hotel somewhere else: in Google’s hotel results, on an agency listing, in a friend’s photos. They come to the hotel’s own site to check what the agencies can’t show them, such as the rooms as they really are, the courtyard, the restaurant and the small print on parking and pets, and then decide where to book. The page that answers those questions and puts dates and a price in front of them wins the stay. The page that hides the booking button under a slideshow sends them back to the agency, which charges the hotel a commission on the reservation.",
      "The booking engine is a separate system, usually on its vendor’s domain, and for a group of hotels it is often one engine with a code per property. The design work happens on both sides of that seam: a date picker that passes property, dates and guests through without a second search, the engine’s pages styled to match the site, and analytics that follows the guest across both domains so the group can see which pages produce stays. Agency contracts with rate parity clauses usually limit how far a public direct rate can undercut them, so the site gives direct guests reasons beyond price: member rates behind a sign-in where the contract allows them, breakfast or parking included, flexible cancellation.",
      "Two sets of rules now shape the room pages. The FTC’s fee rule, in effect since May 2025, requires any price shown for a stay to include mandatory charges such as resort, destination or amenity fees, with government taxes allowed separately, so a “from” rate on a property page has to be the total. And the ADA’s reservations rule requires a hotel to describe its accessible rooms and features in enough detail for a guest to judge whether they meet their needs, and to let them book those rooms the same way, at the same hours, as any other room.",
    ],
    priorities: [
      {
        title: "A booking path that starts on every page",
        detail:
          "Dates, guests and property carried from the site’s widget into the booking engine in one step, the engine’s pages styled to match, and cross-domain analytics so a stay is credited to the page that started it.",
      },
      {
        title: "Room pages with the total price and the facts",
        detail:
          "Size, beds, view and bath for each room type with real photographs, and every displayed rate including mandatory fees, read from the engine so the site never shows a stale number.",
      },
      {
        title: "Accessible rooms described and bookable online",
        detail:
          "Door widths, roll-in or transfer showers, bed heights, grab bars and visual alarms written out per room type, with those rooms bookable through the same engine and calendar as the rest.",
      },
      {
        title: "Fast pages that carry heavy photography",
        detail:
          "Images served in modern formats at the size each screen needs, galleries that load as they are opened, and Core Web Vitals checked on a phone over a mobile connection, not only on an office network.",
      },
    ],
    pitfalls: [
      {
        title: "A resort fee that appears at checkout",
        detail:
          "A rate on the site that leaves a mandatory fee for the last step breaks the FTC’s fee rule, and a guest who watches the total jump often goes back to an agency to compare.",
      },
      {
        title: "Accessible rooms that need a phone call",
        detail:
          "“Accessible rooms available, call to book”, or a room labeled only “ADA”, falls short of the reservations rule and sends disabled guests to the agencies, whose listings may describe the room better.",
      },
      {
        title: "A redesign that breaks the booking measurement",
        detail:
          "A new site launched without cross-domain tracking or the engine’s booking values makes direct bookings look as if they fell, and the group loses the record it needs to judge the work.",
      },
    ],
    measures: [
      "Direct booking revenue from the website, by property",
      "Booking engine conversion rate from site visits",
      "Accessible rooms booked online rather than by phone",
      "Core Web Vitals on room and property pages",
    ],
    faqs: [
      {
        q: "Can our website show a lower rate than Booking.com or Expedia?",
        a: "It depends on your agency contracts. Many US contracts still carry rate parity clauses for publicly available rates. Member rates behind a sign-in, packages and added value such as breakfast or parking are the usual ways to make booking direct worth it; your revenue manager and the contracts decide which apply.",
      },
      {
        q: "Does the resort fee have to be in the price on our website?",
        a: "Under the FTC’s fee rule, mandatory fees belong in any total price displayed for a stay, and the total has to be shown more prominently than other pricing. Government taxes can be shown separately, and truly optional charges can stay separate. Your counsel should confirm how it applies to your rates.",
      },
      {
        q: "What do we have to say about accessible rooms?",
        a: "The ADA’s reservations rule asks a hotel to identify and describe the accessible features of its rooms and common areas in enough detail for a guest to decide whether a room meets their needs, and to take bookings for those rooms the same way as for others. In practice that means a description per accessible room type and online booking for it.",
      },
      {
        q: "Should each of our hotels have its own website?",
        a: "Usually one domain with a section per property works better: one site to maintain and measure, authority shared across the hotels, and one booking widget with a property selector. A property with a very different brand or audience can justify a site of its own.",
      },
      {
        q: "Do you work with our booking engine?",
        a: "Yes. We design around the engine you have, style its pages to match the site where the vendor allows it, and set up measurement across the two. If the engine itself is the problem, we say so before the redesign rather than after it.",
      },
    ],
  },
  {
    service: "social-media",
    industry: "hospitality-luxury",
    metaTitle: "Restaurant & Hotel Social Media Marketing",
    metaDescription:
      "Social media for restaurants, bars and hotels: posts that fill tables, alcohol content within platform and state liquor rules, and creator visits disclosed.",
    primaryQuery: "restaurant social media marketing",
    updated: "2026-12-18",
    lead:
      "People decide where to eat and drink by scrolling: the dish, the room, the bar at seven on a Friday. Social media for a restaurant, bar or hotel turns that browsing into booked tables and stays, with every drink shown the way the platforms and the state’s liquor rules allow.",
    angle: [
      "In hospitality, social media is often the first menu a guest reads. People look a restaurant up on Instagram and TikTok before they book, trust tagged photos more than the official ones, and message the account about a birthday, an allergy or the patio. The posts that fill tables are specific and timely: tonight’s crudo, the first patio night, the private room set for twelve, the bartender building a drink. An account that answers its messages with a reservation link turns that interest into covers; one that posts beautiful photos and leaves the inbox unread mostly entertains.",
      "Alcohol is where the rules sit. Meta requires ads that promote alcohol to target people 21 and over in the US and to follow local law, and lets an Instagram professional account or a Facebook Page set a minimum age so its posts reach adults only. State liquor law reaches marketing as well. Massachusetts bans happy-hour drink discounts and the advertising of them, so a “half-price martinis” post from a Boston bar is a violation even with no ad spend behind it. A spirits brand paying for a post, or supplying the drinks in it, can run into federal and state tied-house rules, which restrict what alcohol suppliers may give to bars and restaurants.",
      "Creators and reviews carry their own rules. A comped dinner for a food creator is a material connection under the FTC’s Endorsement Guides, so the creator’s post needs a clear disclosure, and Instagram’s paid partnership label makes it visible. The FTC’s rule on consumer reviews, in force since October 2024, bans fake reviews, paying for positive ones, certain ways of suppressing bad ones and passing off staff praise as a guest’s, and Google prohibits offering anything in exchange for a review at all.",
    ],
    priorities: [
      {
        title: "Posts that answer “should we go tonight”",
        detail:
          "Tonight’s dishes, the room as it looks at service, private dining set and ready, and the team at work, in short vertical video posted while people are deciding, with the reservation link one tap away.",
      },
      {
        title: "An age gate and a drinks checklist",
        detail:
          "A minimum age set on every account, alcohol ads targeted 21 and over, no drink discounts where state law bans them, and nobody pictured with a drink who looks under age or is drinking to excess.",
      },
      {
        title: "Creator visits agreed and disclosed",
        detail:
          "What is comped and what the creator will post, in writing; the paid partnership label and a plain disclosure in the caption; and no supplier money behind the visit unless counsel has cleared it.",
      },
      {
        title: "One inbox across every venue",
        detail:
          "Messages and comments from each restaurant’s accounts in one queue, answered by the manager on duty with the reservation link, and private event requests passed to the events team with the date and party size.",
      },
    ],
    pitfalls: [
      {
        title: "Drink specials posted like dish specials",
        detail:
          "A discounted-drinks post that is legal in one state can break another state’s liquor rules, and a group with venues in several states needs the check per account, not per brand.",
      },
      {
        title: "Comped meals with no disclosure",
        detail:
          "A creator’s glowing post about a free tasting menu, with no label, exposes the creator and the restaurant under the Endorsement Guides, and followers notice sooner than regulators do.",
      },
      {
        title: "Answering a bad review with the receipt",
        detail:
          "Arguing the bill, naming the server or describing a guest’s order in public turns one complaint into a screenshot. Reply briefly, invite them to talk to the manager, and fix what went wrong.",
      },
    ],
    measures: [
      "Reservations booked from social, by venue",
      "Messages and comments answered by the manager on duty",
      "Alcohol posts with a compliance approval on file",
      "Creator posts carrying the paid partnership label",
    ],
    faqs: [
      {
        q: "Can we post our happy hour on Instagram?",
        a: "It depends on the state. Food specials are generally fine. Several states restrict drink discounts or how they are advertised, and Massachusetts bans happy-hour drink pricing and its promotion outright. We check each venue’s state rules before a drinks post is scheduled.",
      },
      {
        q: "Should our Instagram account be age-restricted?",
        a: "If it promotes alcohol, yes. Instagram professional accounts and Facebook Pages can set a minimum age so posts reach adults of legal drinking age, and Meta requires alcohol ads in the US to target people 21 and over.",
      },
      {
        q: "Can we invite food creators for a free meal?",
        a: "Yes, with a written note of what is comped and what they plan to post, and a clear disclosure on the post: Instagram’s paid partnership label plus plain words such as “complimentary meal” in the caption. The FTC treats a free meal as a material connection.",
      },
      {
        q: "Should each restaurant have its own accounts?",
        a: "Usually yes: guests follow a place, not a holding company. The group’s account can carry careers, private events across venues and gift cards. One planner, one inbox and one approval step keep the accounts consistent.",
      },
    ],
  },
  {
    service: "paid-media",
    industry: "hospitality-luxury",
    metaTitle: "Hotel PPC & Metasearch for Direct Bookings",
    metaDescription:
      "Hotel PPC across Google Hotel Ads, brand search and Meta: all-in prices that match the booking engine, bids on booked stays, and cost set against commissions.",
    primaryQuery: "hotel ppc",
    updated: "2026-12-24",
    lead:
      "Every room night a hotel sells through an online travel agency carries a commission. Hotel PPC buys direct bookings for less than that, in Google’s hotel results, on the hotel’s own brand searches and on Meta, and proves it in the booking engine rather than in clicks.",
    angle: [
      "Paid media for a hotel is mostly a contest with the agencies over guests who already know where they want to stay. Search a resort’s name and the first ads are often Booking.com and Expedia, bidding on the hotel’s brand; open Google’s hotel results and the hotel’s own rate sits in a row of agency prices. A hotel that runs nothing pays a commission on those guests by default. So the campaigns that matter first are the ones closest to the booking: brand search, Google Hotel Ads fed from Hotel Center, and Meta for people who searched dates and left.",
      "Google Hotel Ads run on prices, not ad copy. The booking engine or a connectivity partner sends rates and availability to Hotel Center, and Google checks the price in the ad against the price on the booking page; properties with inaccurate prices can have their ads limited. Since the FTC’s fee rule took effect in May 2025, a mandatory resort fee is part of the total a US guest has to be shown, so the feed, the ad and the engine all have to carry the same all-in number. Bids work best on booking value net of cancellations, sent back from the engine, rather than on clicks.",
      "Meta plays a different part: reaching people in the resort’s drive and flight markets before they search, and bringing back those who looked at dates. Catalog ads for travel can show the room and price for the dates a person viewed, which only works if the site’s events pass check-in dates and the catalog carries the total price. An ad featuring the bar or a cocktail by the pool references alcohol under Meta’s policy, so it targets people 21 and over.",
    ],
    priorities: [
      {
        title: "Brand search defended first",
        detail:
          "The hotel’s own name covered by ads that show the total price, a reason to book direct and links to rooms and offers, with trademark complaints kept for ads that pose as the hotel’s own site, since Google generally lets a booking site name a hotel whose rooms it sells.",
      },
      {
        title: "Hotel Center prices that match the engine",
        detail:
          "Rates, availability and mandatory fees fed from the booking engine, price accuracy watched, and free booking links switched on so the direct rate appears beside the agencies’ even before a bid.",
      },
      {
        title: "Bids on booked stays, not clicks",
        detail:
          "Booking value sent back from the engine to Google and Meta and adjusted for cancellations, so campaigns learn from room revenue and length of stay rather than from searches.",
      },
      {
        title: "Every dollar set against the commission it replaces",
        detail:
          "Cost per direct booking compared with what the same stay would have paid an agency, by channel and by season, and read beside the revenue manager’s pickup for the same dates.",
      },
    ],
    pitfalls: [
      {
        title: "Advertising a rate without the resort fee",
        detail:
          "A nightly price in a hotel ad or a Meta catalog that leaves out a mandatory fee breaks the FTC’s fee rule, fails Google’s price checks and makes the direct rate look like bait.",
      },
      {
        title: "Bidding on “hotels in” the destination first",
        detail:
          "Broad destination searches are the agencies’ strongest ground and the most expensive clicks. Without brand search and Hotel Ads in place, that spend goes where it returns least.",
      },
      {
        title: "Training bids on searches and abandoned carts",
        detail:
          "An engine that reports a date search or a started checkout as the conversion teaches campaigns to buy browsers. Only confirmed bookings, with their value, should train the bidding.",
      },
    ],
    measures: [
      "Direct booking revenue from paid media, net of cancellations",
      "Cost per direct booking against the agency commission it replaces",
      "Price accuracy for the property in Hotel Center",
      "Room nights booked direct as a share of all room nights",
    ],
    faqs: [
      {
        q: "What is the difference between Google Hotel Ads and free booking links?",
        a: "Both put the hotel’s direct rate in Google’s hotel results. Free booking links cost nothing and are listed under “All options” on the hotel’s page; Hotel Ads are paid placements with an “Ads” badge, charged by the click, since Google announced the end of commission bidding in 2024. Google is also moving hotel campaigns into Search campaigns for Travel, starting in late 2026. Both need a Hotel Center account connected through the booking engine or a connectivity partner.",
      },
      {
        q: "Should we bid on our own hotel name?",
        a: "Usually, yes. Agencies often bid on hotel names, and a guest who searched for you by name may book through them if your ad isn’t there. Brand clicks cost little next to a commission. Check your agency contracts as well: some restrict the agency’s bidding on your name.",
      },
      {
        q: "Can our ads show a lower price than the agencies?",
        a: "Publicly, many US agency contracts still require rate parity. Member rates, packages and added value such as breakfast or a late checkout are the usual ways to make the direct offer the better one without breaking those terms. Your revenue manager and the contracts decide what is possible.",
      },
      {
        q: "Does the resort fee have to be in our ads?",
        a: "Under the FTC’s fee rule, a mandatory resort or amenity fee belongs in the total price shown to a US guest, and Google checks ad prices against the booking page. The feed, the ads and the booking engine should all carry the same total. Your counsel should confirm how the rule applies to your fees.",
      },
    ],
  },
  {
    service: "local-seo",
    industry: "real-estate",
    metaTitle: "Real Estate Local SEO for Brokerages and Agents",
    metaDescription:
      "Local SEO for brokerages and agents: Business Profiles Google will verify, agent profiles set up under its rules, and area pages that fair housing allows.",
    primaryQuery: "real estate local seo",
    updated: "2026-12-24",
    lead:
      "Someone choosing an agent checks the map first, and a brokerage’s place there depends on rules most agents have never read. Real estate local SEO sets up each office and agent profile the way Google allows, keeps it within license and fair housing law, and earns the reviews and pages that move it up.",
    angle: [
      "Google treats a brokerage and its agents differently. An office staffed during business hours can have a verified Business Profile at its address. An agent who serves clients directly can have a practitioner profile under their own name, and where several agents work from one office, each agent’s profile carries only their name while the office keeps its own. A home for sale, a model home or an open house is not eligible for a profile at all, and an agent who works from home is a service-area business whose home address stays hidden. Profiles that break these rules get suspended, often in the middle of the spring market.",
      "License law decides what the profiles may say. In Texas, every advertisement has to include the broker’s name, at least half the size of the largest agent or team name in it; team names have to end in “team” or “group”, be registered with TREC before they are used, and avoid words like “company” or “brokerage”. Google, for its part, wants the profile name to be the business’s real-world name with no city or service keywords added. The name that satisfies both is the brokerage’s registered name on the office profile and the agent’s licensed name on theirs.",
      "Fair housing applies to everything local SEO touches: the profile description, posts, replies to reviews and the neighborhood pages that help an office rank. “Great for families” or a remark about who lives nearby can state a preference under the Fair Housing Act. HUD said in April 2026 that giving every client the same crime and school data does not break the Act, but courts and states may take a stricter view, and an opinion such as “safe area” still carries risk. Area content that ranks and stays clean describes housing stock, recent prices, parks, commutes and shops, and points to the school district’s own attendance maps rather than rating schools.",
    ],
    priorities: [
      {
        title: "One verified profile per staffed office",
        detail:
          "The brokerage’s registered name, the right primary category, real hours and photos of the office and its people, with duplicate, virtual-office and listing-address profiles found and removed.",
      },
      {
        title: "Agent profiles under the practitioner rules",
        detail:
          "Licensed names only, service areas instead of home addresses, and the link and phone number pointing to the agent’s page on the brokerage site, where the broker’s name and the state’s notices sit.",
      },
      {
        title: "Neighborhood pages written in facts",
        detail:
          "A page per area each office sells, with recent sales, housing types, commute times, parks and amenities, read for fair housing language by a broker before it is published and linked from the profile.",
      },
      {
        title: "Reviews asked of every client, answered with care",
        detail:
          "A review request after every closing, never only the happy ones, and replies that thank the client without mentioning the price, the terms or why they moved.",
      },
    ],
    pitfalls: [
      {
        title: "Keywords stuffed into the profile name",
        detail:
          "Adding “homes for sale”, “top agents” or the city to a profile’s name is what Google removes or suspends for, and it can also break the state’s rules on how the brokerage’s name appears.",
      },
      {
        title: "A profile at every listing",
        detail:
          "Business Profiles created for homes on the market or for open houses break Google’s eligibility rules, and they can draw a review of the brokerage’s legitimate profiles too.",
      },
      {
        title: "Steering in a reply or a post",
        detail:
          "Thanking a seller for “finding the right kind of family for the street”, or describing an area by who lives there, repeats a preference in public under the brokerage’s name.",
      },
    ],
    measures: [
      "Calls and direction requests from each office’s profile",
      "Listing appointments traced to Business Profile",
      "Grid visibility for agent and brokerage searches, by office",
      "Seller and buyer contacts in the database from local search",
    ],
    faqs: [
      {
        q: "Can each of our agents have a Google Business Profile?",
        a: "Agents who serve clients directly can, under Google’s rules for individual practitioners: their own name only, and never a profile at a home they are selling. An agent who works from home sets a service area and hides the address. The brokerage’s office keeps its own profile.",
      },
      {
        q: "Do license advertising rules apply to Google profiles?",
        a: "Real estate commissions generally treat online profiles and posts as advertising. In Texas that means the broker’s name in each advertisement and team names registered with TREC before use. We set up profile names, posts and the pages they link to so they meet Google’s rules and the state’s together.",
      },
      {
        q: "How do we write neighborhood pages without fair housing problems?",
        a: "Describe the place, not the people: housing types, recent sales, parks, transit, commute times and shops. Leave out words about who an area suits, its safety or the quality of its schools, link to official sources such as the district’s attendance maps, and have a broker review each page before it goes live.",
      },
      {
        q: "Can we offer clients a gift card for a Google review?",
        a: "No. Google prohibits incentives for reviews, and the FTC’s rule on consumer reviews bars fake reviews and paying for positive ones. Google’s policy also rules out asking only satisfied clients. Ask every client after closing, with a direct link, and answer every review that comes in.",
      },
    ],
  },
  {
    service: "web-design",
    industry: "professional-services",
    metaTitle: "Website Design for Architecture & Engineering Firms",
    metaDescription:
      "Websites for architecture and engineering firms: projects credited accurately, image rights in order, and qualifications a selection committee finds fast.",
    primaryQuery: "architecture firm website design",
    updated: "2026-12-18",
    lead:
      "An architecture or engineering firm is chosen by people who study its past work: a school board, a developer, a selection committee scoring qualifications. The firm’s website is where they study it, so the design has to present each project accurately, credit it properly and lead to a conversation about the next one.",
    angle: [
      "Design firms are judged on their projects, which makes the portfolio the website. The pages that win work are not the ones with the largest photographs; they say what the building is, who the client was, what the firm’s role was, what problem the design solved and who on the team did it. Public owners, who hire architects and engineers on qualifications under the federal Brooks Act and similar state laws rather than on price, read those pages while they build a shortlist, so experience by building type, the licensed people who would lead the work and comparable projects have to be a click from the home page.",
      "Credit is the risk. The AIA’s Code of Ethics bars members from misstating their qualifications or experience and asks them to state accurately the scope of their responsibility for work they claim. A project an architect led at a previous firm can appear with that firm named and the architect’s role described, not as the new practice’s own. A firm that served as associate architect, interior architect or consultant says so and names the architect of record. Renderings of unbuilt work are labeled as renderings.",
      "Titles and images carry rules too. State law reserves “architect” and “engineer” for licensed people, and many states require a firm that offers those services to register with the licensing board, so bios, team pages and the firm’s own description have to match the licenses the firm and its people actually hold. Architectural photographs are usually licensed by the photographer for named uses, with a credit line; an image cleared for the portfolio may not be cleared for paid ads or social media.",
    ],
    priorities: [
      {
        title: "Project pages built as structured records",
        detail:
          "Building type, client type, location, the firm’s role, the architect of record, collaborators, status (built, under construction or unbuilt) and the photographer’s credit, so every page and every filter reads from the same facts.",
      },
      {
        title: "Qualifications a committee can find",
        detail:
          "A page per market sector with comparable projects, the licensed leaders who would run the work and the states they are licensed in, ready to back up an RFQ response.",
      },
      {
        title: "Image rights kept with the image",
        detail:
          "Each photograph stored with its photographer, license terms and credit line, and each rendering labeled, so nothing goes on the site, into a proposal or onto social media without clearance.",
      },
      {
        title: "Fast pages for very large images",
        detail:
          "Photographs served at the size each screen needs, galleries that load as they are viewed, and alt text that describes the space for people using screen readers.",
      },
    ],
    pitfalls: [
      {
        title: "A partner’s previous work shown as the firm’s",
        detail:
          "It is the quickest route to a letter from the former firm and an ethics complaint, and selection committees call references who remember who did the work.",
      },
      {
        title: "“Architect” on a bio that hasn’t earned it",
        detail:
          "Calling an unlicensed designer or a graduate still on the path to licensure an architect can break state title law. Use a title the state permits, such as designer, until the license comes through.",
      },
      {
        title: "A gallery with nothing to read",
        detail:
          "Full-screen photographs with a three-word caption give a selection committee nothing to score. The building type, the firm’s role, the scale and the problem solved are what they look for.",
      },
    ],
    measures: [
      "Qualified inquiries and RFQ invitations from the website",
      "Win rate on pursuits that began on the website",
      "Project pages with credits and image licenses complete",
      "Core Web Vitals on project and sector pages",
    ],
    faqs: [
      {
        q: "Can we show projects our principals designed at previous firms?",
        a: "Yes, accurately: name the firm that did the work and describe the person’s role, such as project architect or design lead. The AIA’s Code of Ethics asks members to state the scope of their responsibility for work they claim, and former employers notice when they don’t.",
      },
      {
        q: "Do we need the photographer’s permission to use project photos?",
        a: "You need a license that covers the use. Architectural photographers usually license images for named uses and ask for a credit line. We record the terms with each image, so the website, proposals and social media use only what is cleared.",
      },
      {
        q: "Who can be called an architect on our team page?",
        a: "Only people who hold an architect’s license; states restrict the title, and some limit it to people licensed in that state. Others use a title the state permits, such as designer. “Engineer” and “PE” follow the same principle under the engineering boards.",
      },
      {
        q: "How does the website help with RFQs?",
        a: "Selection committees often look a firm up before or after reading its submission. Sector pages with comparable projects, the people who would lead the work and their licenses confirm what the response claims, and a clear contact path gets the firm onto the next invitation list.",
      },
    ],
  },
];
