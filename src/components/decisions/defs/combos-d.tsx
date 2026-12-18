import { HouseDusk } from "../windows/Art";
import { Note } from "../windows/Aside";
import { Desk } from "../windows/Chat";
import { Cms } from "../windows/Cms";
import { Doc } from "../windows/Doc";
import { Flow } from "../windows/Flow";
import { Planner } from "../windows/Planner";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Schedule } from "../windows/Schedule";
import { Serp } from "../windows/Serp";
import { Icon, Mono } from "../windows/ui";
import { analytics } from "./combos-seo";
import type { Demo } from "./types";

/*
 * SEO for an inn and for a savings app, social media for a brokerage and a
 * dental practice, and email for a brokerage. Each film works where the
 * trade does the work (the site editor with the events team, a compliance
 * review, the social planner and its inbox, the email platform's flow
 * builder) and closes where the owner would check it: bookings, funded
 * accounts, the CRM or tomorrow's schedule. Every business here is
 * fictional.
 */

/** Vines on a hill at dusk, a barn at the foot of the rows: an inn's wedding page. */
function Vineyard() {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#d9c7a6" />
      <rect width="320" height="92" fill="#c7b394" />
      <circle cx="252" cy="54" r="16" fill="#efe0bd" />
      <path d="M0 96 C70 70 150 74 214 88 C258 98 290 92 320 84 V200 H0 Z" fill="#8a8a5e" />
      <path d="M0 128 C90 104 190 108 320 120 V200 H0 Z" fill="#6f7449" />
      <path d="M0 136 L120 112 M0 152 L160 118 M0 170 L210 124 M20 200 L260 128 M110 200 L300 132" stroke="#55603a" strokeWidth="3" strokeLinecap="round" />
      <path d="M196 150 V118 L222 100 L248 118 V150 Z" fill="#7b4a33" />
      <path d="M190 120 L222 96 L254 120" stroke="#4e2f22" strokeWidth="5" fill="none" />
      <rect x="214" y="128" width="16" height="22" fill="#f2cf8a" />
      <path d="M150 140 Q196 128 248 136" stroke="#f2e2b8" strokeWidth="1.5" fill="none" strokeDasharray="2 5" />
    </svg>
  );
}

/** Before and after, teeth only: a veneer case drawn as two arches, no face. */
function Veneers() {
  const row = (x: number, fill: string, edge: string, uneven: boolean) =>
    [0, 1, 2, 3, 4, 5].map((i) => {
      const h = uneven ? [30, 36, 33, 38, 31, 34][i] : 36;
      return <rect key={i} x={x + i * 21} y={92 - (uneven && i % 2 ? 3 : 0)} width="19" height={h} rx="7" fill={fill} stroke={edge} strokeWidth="1.5" />;
    });
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#e6efee" />
      <rect x="160" width="160" height="200" fill="#d9e8e6" />
      <path d="M14 84 Q80 60 146 84 V136 Q80 156 14 136 Z" fill="#c98b86" />
      <path d="M174 84 Q240 60 306 84 V136 Q240 156 174 136 Z" fill="#c98b86" />
      {row(18, "#e4dcc4", "#c9bf9f", true)}
      {row(178, "#fbfaf6", "#dcdad2", false)}
      <path d="M160 24 V176" stroke="#b9cfcc" strokeWidth="2" />
      <text x="20" y="34" fontSize="13" fontFamily="system-ui, sans-serif" fill="#3d5553">Before</text>
      <text x="180" y="34" fontSize="13" fontFamily="system-ui, sans-serif" fill="#3d5553">After</text>
    </svg>
  );
}

const social = (nav = ["Planner", "Inbox", "Insights"]) => ({ name: "Meta Business Suite", mark: <Icon name="chat" size={16} />, nav });

export const COMBOS_D: Record<string, Demo> = {
  /* A 22-room inn in wine country: the wedding page through the events team, a planner's search won, then direct bookings in analytics. */
  "seo/hospitality-luxury": {
    tagline: "Booked direct.",
    label: "SEO demonstration: an inn's wedding page in review with its events team, a results page and direct bookings from organic search",
    identity: { mark: "E", name: "Evenhallow Inn", line: "22 rooms · Healdsburg, California", color: "#5a4a32" },
    scenes: [
      {
        key: "weddings",
        label: "Weddings",
        caption: "A page for the occasion, not the town",
        duration: 5200,
        view: (
          <Cms
            app={{ name: "Webflow", mark: <Icon name="layers" size={16} /> }}
            site="evenhallow.example"
            tree={[
              { label: "Rooms", status: "6" },
              { label: "Weddings", on: true, status: "Review", tone: "warn" },
              { label: "Buyouts", depth: 1 },
              { label: "Private dining", depth: 1 },
              { label: "The restaurant", status: "1" },
              { label: "Guides", status: "9" },
            ]}
            page={{
              kicker: "Healdsburg · Weddings and buyouts",
              title: "Weddings at Evenhallow: the olive garden, the barn and all 22 rooms",
              lines: [
                "Ceremonies for up to 120 in the olive garden, dinner in the barn, and the whole inn reserved for your guests from Friday to Sunday.",
                "Rain plan: the barn seats everyone, with its doors open to the terrace.",
              ],
              art: <Vineyard />,
            }}
            fields={[
              { k: "URL", v: "/weddings", mono: true },
              { k: "Capacity", v: "Not stated", to: "120 seated · 22 rooms", at: 1300 },
              { k: "Schema", v: "WebPage", to: "Hotel + EventVenue", at: 2000 },
              { k: "Inquiry form", v: "Contact page", to: "Event lead, to sales", at: 2700 },
            ]}
            publish={{ at: 4000 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Events team", icon: "calendar", color: "#5a4a32" }}
            title="Weddings page · facts to confirm"
            lines={[
              { k: "Season", v: "April to October", at: 1200 },
              { k: "Buyout", v: "Two nights, all rooms", at: 1600 },
              { k: "Vendors", v: "Approved list linked", tone: "good", at: 2000 },
            ]}
            action={{ text: "Approve", at: 3200, done: "Approved by the events director" }}
          />
        ),
        asideAt: 700,
      },
      {
        key: "search",
        label: "Search",
        caption: "A planner's search, answered by the inn",
        duration: 4600,
        view: (
          <Serp
            scene="search"
            query="healdsburg wedding venue with rooms"
            tabs={["All", "Images", "Maps", "Videos", "News"]}
            climb={{ from: 11, at: 600 }}
            results={[
              { site: "Wedding marketplace", crumb: "weddingdirectory.example › california › healdsburg", title: "Healdsburg Wedding Venues", snippet: "Compare venues by guest count, price range and style." },
              { site: "Evenhallow Inn", crumb: "evenhallow.example › weddings", title: "Weddings at Evenhallow: the olive garden, the barn and all 22 rooms", snippet: "Up to 120 seated, the whole inn for your guests, and a rain plan in the barn. Season, buyouts and the approved vendor list.", target: true, mark: "E", markColor: "#5a4a32", rating: "4.8 (412)" },
              { site: "Winery estate", crumb: "dryridgeestate.example › events", title: "Vineyard Weddings at the Estate", snippet: "Ceremony and reception lawns. Lodging not available on site." },
              { site: "Planners forum", crumb: "weddingtalk.example › threads", title: "Venue where everyone can stay the night?", snippet: "We wanted one place for the ceremony and the rooms." },
            ]}
            tracker={{ label: "Tracked search", page: "/weddings", from: 11, to: 2, note: "up from page two" }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Hotel Center", icon: "home", color: "#1a73e8" }}
            title="Free booking links · Evenhallow Inn"
            lines={[
              { k: "Direct rate", v: "Shown beside the agencies", at: 1500 },
              { k: "Total price", v: "Destination fee included", tone: "good", at: 1900 },
              { k: "Booking partner", v: "Connected", at: 2300 },
            ]}
            status={{ text: "Live", tone: "good", at: 2800 }}
          />
        ),
        asideAt: 1100,
      },
      {
        key: "bookings",
        label: "Bookings",
        caption: "Direct bookings, followed through checkout",
        duration: 5000,
        view: (
          <Report
            scene="bookings"
            app={analytics(["Reports", "Monetization", "Explore"])}
            title="Direct bookings from organic search"
            range="Last 6 months"
            filters={["Organic search", "Booking engine, cross-domain"]}
            kpis={[
              { label: "Direct booking revenue", value: 412600, from: 268900, prefix: "$", delta: "+$143,700", tone: "good" },
              { label: "Room nights booked direct", value: 2960, from: 1980, delta: "+980", tone: "good" },
              { label: "Event leads", value: 64, from: 31, delta: "+33" },
            ]}
            chart={{
              label: "Direct booking revenue, organic",
              series: [38, 36, 39, 41, 47, 55, 61, 66, 72, 75, 79, 83],
              compare: [38, 37, 36, 39, 38, 40, 39, 41, 40, 42, 41, 43],
              compareLabel: "Same weeks last year",
              xs: ["May", "Jul", "Sep"],
              mark: { i: 3, text: "Booking engine tracked" },
            }}
            table={{
              head: ["Landing page", "Revenue", "Change"],
              rows: [
                { label: "/weddings", value: "$96,400", delta: "+$61,200" },
                { label: "/rooms/garden-suites", value: "$74,800", delta: "+$22,100" },
                { label: "/guides/dry-creek-valley", value: "$38,900", delta: "+$19,500" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A savings app: an explainer through compliance, a question answered and cited, then sign-ups followed to funded accounts. */
  "seo/fintech": {
    tagline: "Cleared before it ranks.",
    label: "SEO demonstration: a savings app's explainer in compliance review, a results page that cites it and funded accounts from organic search",
    identity: { mark: "Y", name: "Yardlow", line: "Savings app · yardlow.example", color: "#1f5a7a" },
    scenes: [
      {
        key: "review",
        label: "Review",
        caption: "An explainer, through compliance",
        duration: 5200,
        view: (
          <Doc
            title="Explainer: how APY works on Yardlow savings"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["Draft 3 · for compliance review and the CFP reviewer"] },
              { kind: "h1", runs: ["How APY works, and how your savings earn it"] },
              { kind: "p", runs: [{ del: "Yardlow is the bank that pays you more.", at: 1100 }, { ins: "Yardlow is a financial technology company, not a bank. Banking services are provided by our partner bank, Member FDIC.", at: 1300 }] },
              { kind: "h2", runs: ["What the rate means"] },
              { kind: "p", runs: ["APY is a year's interest with compounding included. ", { del: "Lock in today's top rate.", at: 2300 }, { ins: "The APY is variable and may change after the account is opened. Today's rate, and its date, are on the rates page.", at: 2500 }] },
              { kind: "h2", runs: ["How your money is protected"] },
              { kind: "li", runs: ["Deposits are held at the partner bank, and ", { hi: "FDIC insurance covers that bank's failure, not Yardlow's", at: 3300 }] },
              { kind: "li", runs: ["No minimum balance to earn the APY"] },
            ]}
            comments={[
              { who: "Compliance", color: "#d4e3ea", role: "Reviewer", text: "We aren't a bank. Name the partner bank and say Member FDIC.", at: 800, resolve: 1900 },
              { who: "Compliance", color: "#d4e3ea", role: "Reviewer", text: "No rate claims in body copy. Variable, dated, from the rates page.", at: 2000, resolve: 2900 },
              { who: "CFP reviewer", color: "#e4e2dc", role: "Reviewer", text: "The insurance line is right now. Approved for the learn hub.", at: 3600 },
            ]}
          />
        ),
      },
      {
        key: "search",
        label: "Search",
        caption: "The product question, answered and cited",
        duration: 4600,
        view: (
          <Serp
            scene="search"
            query="how does apy work on a savings account"
            tabs={["All", "News", "Videos", "Forums", "Images"]}
            answer={{ lines: ["APY, the annual percentage yield, is the interest a savings account earns over a year with compounding included. A variable APY can change after the account is opened."], cite: "Yardlow" }}
            climb={{ from: 14, at: 600 }}
            results={[
              { site: "Personal finance publisher", crumb: "moneyguide.example › savings › apy", title: "What Is APY and How Is It Calculated?", snippet: "The formula, with examples for daily and monthly compounding." },
              { site: "Yardlow", crumb: "yardlow.example › learn › how-apy-works", title: "How APY works, and how your savings earn it", snippet: "What the yield includes, why a variable rate changes, and how deposits are held and insured at our partner bank.", target: true, mark: "Y", markColor: "#1f5a7a" },
              { site: "National bank", crumb: "nationalbank.example › learn › apy", title: "APY vs. interest rate: what's the difference?", snippet: "Two ways of describing what an account pays." },
              { site: "Money forum", crumb: "moneytalk.example › threads", title: "Is a higher APY worth switching banks for?", snippet: "Depends how much you keep in savings, honestly." },
            ]}
            tracker={{ label: "Tracked search", page: "/learn/how-apy-works", from: 14, to: 2, note: "cited in the answer" }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Rate module", icon: "shield", color: "#1f5a7a" }}
            title="Rates across yardlow.example"
            lines={[
              { k: "Rate in title tags", v: "Removed, 14 pages", tone: "good", at: 1500 },
              { k: "As-of date", v: "Beside every rate", tone: "good", at: 1900 },
              { k: "Source", v: "One rate sheet", at: 2300 },
            ]}
            status={{ text: "Synced", tone: "good", at: 2800 }}
          />
        ),
        asideAt: 900,
      },
      {
        key: "accounts",
        label: "Accounts",
        caption: "Sign-ups, followed to funded accounts",
        duration: 5000,
        view: (
          <Report
            scene="accounts"
            app={analytics(["Reports", "Funnels", "Explore"])}
            title="Organic sign-ups to funded accounts"
            range="Last 90 days"
            filters={["Organic search", "Learn hub"]}
            kpis={[
              { label: "Organic sign-ups", value: 6420, from: 4380, delta: "+2,040" },
              { label: "Identity verified", value: 4910, from: 3120, delta: "+1,790" },
              { label: "Funded accounts", value: 3280, from: 1960, delta: "+1,320", tone: "good" },
            ]}
            chart={{
              label: "Funded accounts from organic search, by week",
              series: [148, 152, 150, 161, 178, 196, 214, 231, 244, 252, 263, 271],
              compare: [148, 146, 151, 149, 153, 150, 155, 152, 156, 154, 158, 157],
              compareLabel: "Before the learn hub",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Learn hub live" },
            }}
            table={{
              head: ["Landing page", "Funded", "Change"],
              rows: [
                { label: "/learn/how-apy-works", value: "612", delta: "+341" },
                { label: "/learn/fdic-pass-through", value: "488", delta: "+290" },
                { label: "/learn/transfer-times", value: "305", delta: "+152" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A Sacramento brokerage: a listing Reel through fair housing and license checks, the DM it brings in, then a buyer in the CRM. */
  "social-media/real-estate": {
    tagline: "Captions, cleared.",
    label: "Social media demonstration: a brokerage's listing Reel through fair housing and license checks, a DM routed to the agent and the buyer in the CRM",
    identity: { mark: "Q", name: "Quaymont Realty", line: "Sacramento, California", color: "#2f4d6b" },
    scenes: [
      {
        key: "planner",
        label: "Planner",
        caption: "The listing Reel, checked before it posts",
        duration: 5000,
        view: (
          <Planner
            scene="planner"
            app={social()}
            range="Apr 13 – 17"
            days={[
              {
                day: "Mon",
                date: 13,
                posts: [
                  { title: "March sales in East Sacramento", channel: "Facebook", icon: "chart", time: "9:00 AM", status: { text: "Scheduled", tone: "good" } },
                  { title: "Meet the Land Park team", channel: "Instagram Reel", icon: "play", time: "6:30 PM", status: { text: "Scheduled", tone: "good" } },
                ],
              },
              {
                day: "Tue",
                date: 14,
                posts: [{ title: "Just listed: Land Park bungalow walkthrough", channel: "Instagram Reel", icon: "play", time: "12:00 PM", status: { text: "In review", tone: "warn" }, change: { at: 3600, text: "Scheduled", tone: "good" }, on: true }],
              },
              {
                day: "Wed",
                date: 15,
                posts: [{ title: "Open house Saturday: Curtis Park", channel: "Facebook event", icon: "calendar", time: "10:00 AM", status: { text: "Waiting on MLS", tone: "warn" }, change: { at: 2600, text: "In the MLS", tone: "good" } }],
              },
              {
                day: "Thu",
                date: 16,
                posts: [{ title: "Sold in Midtown, with the sellers' OK", channel: "Instagram", icon: "image", time: "5:00 PM", status: { text: "Draft" } }],
              },
              {
                day: "Fri",
                date: 17,
                posts: [{ title: "New construction tour in Natomas", channel: "YouTube Short", icon: "play", time: "11:00 AM", status: { text: "Scheduled", tone: "good" } }],
              },
            ]}
            open={{
              account: "Quaymont Realty",
              handle: "quaymontrealty",
              color: "#2f4d6b",
              channel: "Instagram Reel · Tue 12:00 PM",
              art: <HouseDusk glow="#f0c27a" />,
              caption: [
                { del: "Perfect starter home for a young family!", at: 1100 },
                { ins: "Three bedrooms, a detached studio and a lemon tree, two blocks from the park.", at: 1300 },
                " Open Saturday 11 to 2. ",
                { ins: "Quaymont Realty, broker · Equal Housing Opportunity", at: 2400 },
              ],
              checks: [
                { k: "Fair housing", v: "1 phrase flagged", to: "Clear", at: 1500 },
                { k: "In the MLS", v: "Since Mon", tone: "good" },
                { k: "License details", v: "Missing", to: "DRE no. and broker", at: 2500 },
                { k: "Seller approved video", v: "Yes", tone: "good" },
              ],
              schedule: { at: 3400, done: "Scheduled" },
            }}
          />
        ),
      },
      {
        key: "inbox",
        label: "Inbox",
        caption: "A DM from the Reel, to the listing agent",
        duration: 4800,
        view: (
          <Desk
            scene="inbox"
            app={{ name: "Business Suite · Inbox", mark: <Icon name="inbox" size={16} /> }}
            queue={[
              { subject: "Is the Land Park house still available?", who: "Instagram DM", tag: "New", tone: "good", on: true, at: 2600, to: "Answered" },
              { subject: "What are the HOA dues in Natomas?", who: "YouTube comment", tag: "Open" },
              { subject: "Anything like this in Curtis Park?", who: "Instagram comment", tag: "Open" },
              { subject: "Congrats on the sale!", who: "Facebook comment", tag: "Liked" },
            ]}
            ticket="Instagram DM · from the Land Park Reel"
            thread={[{ who: "Buyer, Sacramento", color: "#cfd8e3", text: "Hi! Is the Land Park bungalow still available? Could we see it before Saturday?", when: "12:14 PM" }]}
            draft={{ label: "Reply as the listing agent", text: "It is! I can show it Thursday at 5:30 or Friday at noon. What's the best number to send details to?", at: 1100, sent: 2400 }}
            order={{
              title: "Contact · brokerage CRM",
              lines: [
                { k: "Source", v: "Instagram DM" },
                { k: "Post", v: "Land Park Reel" },
                { k: "Routed to", v: "Listing agent" },
              ],
              items: ["Added as a buyer lead", "Showing request logged"],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Routing rules", icon: "users", color: "#2f4d6b" }}
            title="Messages from listing posts"
            lines={[
              { k: "Listing DMs", v: "Listing agent", at: 900 },
              { k: "After hours", v: "Agent on duty", at: 1300 },
              { k: "Every thread", v: "Logged in the CRM", tone: "good", at: 1700 },
            ]}
            status={{ text: "Assigned", tone: "good", at: 2300 }}
          />
        ),
        asideAt: 500,
      },
      {
        key: "buyer",
        label: "Buyer",
        caption: "From a Reel to a signed buyer",
        duration: 5000,
        view: (
          <Record
            app={{ name: "Brokerage CRM", mark: <Icon name="home" size={16} />, color: "#22384f" }}
            nav={["People", "Deals", "Tasks", "Reports"]}
            navOn={0}
            person={{ name: "Buyer, Sacramento", line: "3 bed · Land Park and Curtis Park", initials: "BS", color: "#5d7690" }}
            props={[
              { k: "Source", v: "Instagram DM" },
              { k: "First post", v: "Land Park walkthrough Reel" },
              { k: "Showing", v: "Not booked", to: "Thu 5:30 PM", at: 1500 },
              { k: "Buyer agreement", v: "Not signed", to: "Signed", at: 2600 },
            ]}
            timeline={[
              { icon: "play", title: "Watched the Land Park Reel", when: "Tue 12:08 PM" },
              { icon: "chat", title: "Asked by DM whether it was still available", when: "Tue 12:14 PM", tone: "info" },
              { icon: "calendar", title: "Showing booked with the listing agent", when: "Tue 12:21 PM", tone: "good", at: 1500 },
              { icon: "doc", title: "Written buyer agreement signed", when: "Thu 5:05 PM", tone: "good", tag: "Before the tour", at: 2600 },
            ]}
            deal={{ label: "Deal", name: "Sacramento buyer", stage: "New lead", to: "Active buyer", at: 2600, lines: [{ k: "Side", v: "Buyer" }, { k: "Source", v: "Social, organic" }, { k: "Areas", v: "Land Park, Curtis Park" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Insights", icon: "chart", color: "#2f4d6b" }}
            title="Land Park Reel · since Tuesday"
            lines={[
              { k: "Views, Sacramento County", v: "18,400", at: 3100 },
              { k: "DMs", v: "9, all answered", at: 3300 },
              { k: "New contacts", v: "6", tone: "good", at: 3500 },
            ]}
          />
        ),
        asideAt: 2900,
      },
    ],
  },

  /* A family practice: a smile story held until the authorization is signed, a review answered without confirming a patient, then tomorrow's book. */
  "social-media/dental-medical-practices": {
    tagline: "Consent first.",
    label: "Social media demonstration: a dental practice's patient post held for HIPAA authorization, a review reply checked for privacy and new patients on tomorrow's schedule",
    identity: { mark: "U", name: "Umberfield Dental", line: "Fort Collins, Colorado", color: "#2b6a6f" },
    scenes: [
      {
        key: "planner",
        label: "Planner",
        caption: "A smile story, held for written consent",
        duration: 5000,
        view: (
          <Planner
            scene="planner"
            app={social()}
            range="May 4 – 8"
            days={[
              {
                day: "Mon",
                date: 4,
                posts: [{ title: "Flossing around a bridge, by our hygienist", channel: "Instagram Reel", icon: "play", time: "7:30 AM", status: { text: "Scheduled", tone: "good" } }],
              },
              {
                day: "Tue",
                date: 5,
                posts: [
                  { title: "Meet the front desk team", channel: "Facebook", icon: "users", time: "12:00 PM", status: { text: "Scheduled", tone: "good" } },
                  { title: "What a first visit includes", channel: "Instagram Reel", icon: "play", time: "6:00 PM", status: { text: "Scheduled", tone: "good" } },
                ],
              },
              {
                day: "Wed",
                date: 6,
                posts: [{ title: "Smile story: six veneers", channel: "Instagram", icon: "image", time: "5:30 PM", status: { text: "Held", tone: "warn" }, change: { at: 1900, text: "Authorized", tone: "good" }, on: true }],
              },
              {
                day: "Thu",
                date: 7,
                posts: [{ title: "Sports guards night at the high school", channel: "Facebook event", icon: "calendar", time: "9:00 AM", status: { text: "Scheduled", tone: "good" } }],
              },
              {
                day: "Fri",
                date: 8,
                posts: [{ title: "Tour of the new sterilization room", channel: "Instagram Reel", icon: "play", time: "11:00 AM", status: { text: "Draft" } }],
              },
            ]}
            open={{
              account: "Umberfield Dental",
              handle: "umberfielddental",
              color: "#2b6a6f",
              channel: "Instagram · Wed 5:30 PM",
              art: <Veneers />,
              caption: [
                { del: "Tag her! She loves her new smile.", at: 1100 },
                { ins: "Six porcelain veneers, planned with a mock-up first and placed over two visits.", at: 1300 },
                " ",
                { ins: "Shared with the patient's written permission.", at: 2300 },
              ],
              checks: [
                { k: "Patient tagged", v: "Yes", to: "No", at: 1200 },
                { k: "HIPAA authorization", v: "Not on file", to: "Signed, social use", at: 1800 },
                { k: "Monitor in frame", v: "Cropped out", tone: "good" },
                { k: "Results claim", v: "None", tone: "good" },
              ],
              schedule: { at: 3300, done: "Scheduled" },
            }}
          />
        ),
      },
      {
        key: "reviews",
        label: "Reviews",
        caption: "A hard review, answered without the chart",
        duration: 4800,
        view: (
          <Desk
            scene="reviews"
            app={{ name: "Reviews and comments", mark: <Icon name="star" size={16} /> }}
            queue={[
              { subject: "Waited 40 minutes and my crown still hurts.", who: "Google review", tag: "Needs reply", tone: "good", on: true, at: 2700, to: "Replied" },
              { subject: "Do you take my PPO plan?", who: "Instagram comment", tag: "Open" },
              { subject: "Can I send a photo of my swollen gum?", who: "Instagram DM", tag: "Call back" },
              { subject: "Loved the sports guards night!", who: "Facebook comment", tag: "Liked" },
            ]}
            ticket="Google review · 2 stars"
            thread={[{ who: "Reviewer", color: "#d6e4e3", text: "Waited 40 minutes past my appointment time and my crown still hurts. Not impressed.", when: "Yesterday" }]}
            draft={{ label: "Approved reply · negative review", text: "Thank you for taking the time to write. We take wait times and comfort seriously and would like to hear more. Please call our office manager at (970) 555-0142.", at: 1100, sent: 2500 }}
            order={{
              title: "Before it posts",
              lines: [
                { k: "Confirms a patient", v: "No" },
                { k: "Mentions treatment", v: "No" },
                { k: "Next step", v: "Phone call" },
              ],
              items: ["Template: negative review", "Privacy officer copied"],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Privacy officer", icon: "shield", color: "#2b6a6f" }}
            title="Reply check · Google review"
            lines={[
              { k: "First draft", v: "Named the crown visit", tone: "bad", at: 700 },
              { k: "Approved reply", v: "General, offline", tone: "good", at: 1300 },
            ]}
            action={{ text: "Approve", at: 2000, done: "Approved" }}
          />
        ),
        asideAt: 400,
      },
      {
        key: "schedule",
        label: "Schedule",
        caption: "New patients from social, on tomorrow's book",
        duration: 5000,
        view: (
          <Schedule
            scene="schedule"
            app={{ name: "Practice schedule", mark: <Mono ch="U" color="#2b6a6f" />, color: "#2b6a6f" }}
            day="Tomorrow · Thu, May 7"
            cols={[
              { name: "Op 1", sub: "Restorative" },
              { name: "Op 2", sub: "Hygiene" },
              { name: "Op 3", sub: "Hygiene" },
              { name: "Op 4", sub: "New patients" },
            ]}
            hours={["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"]}
            slots={[
              { col: 0, start: 0, len: 3, title: "Crown seat", sub: "Existing patient", c: 0 },
              { col: 3, start: 0, len: 2, title: "New-patient exam", sub: "Instagram bio link", c: 1, at: 1200, cue: true },
              { col: 1, start: 0, len: 2, title: "Cleaning", sub: "Recall", c: 0 },
              { col: 2, start: 2, len: 2, title: "Child's first visit", sub: "Facebook event", c: 1, at: 1800 },
              { col: 3, start: 4, len: 2, title: "New-patient exam", sub: "Instagram DM", c: 1, at: 2400 },
              { col: 1, start: 4, len: 2, title: "Cleaning", sub: "Recall", c: 0 },
              { col: 0, start: 6, len: 4, title: "Fillings", sub: "Existing patient", c: 2 },
              { col: 3, start: 8, len: 2, title: "Veneer consult", sub: "Instagram post", c: 1, at: 3000 },
            ]}
            open={{ label: "Open chair hours", from: 8, to: 4, decimals: 1 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Online booking", icon: "calendar", color: "#2b6a6f" }}
            title="Where tomorrow's new patients came from"
            lines={[
              { k: "Instagram", v: "3", at: 1500 },
              { k: "Facebook event", v: "1", at: 1900 },
              { k: "Sent to ad platforms", v: "Nothing", tone: "good", at: 2400 },
            ]}
          />
        ),
        asideAt: 1000,
      },
    ],
  },

  /* A Richmond brokerage: a past-client anniversary flow, a market report through broker review, then a reply that became a listing appointment. */
  "email-marketing/real-estate": {
    tagline: "Remembered.",
    label: "Email demonstration: a brokerage's past-client anniversary flow, a market report in broker review and a seller's reply in the CRM",
    identity: { mark: "D", name: "Dovecraig Realty", line: "Richmond, Virginia", color: "#5a3d2e" },
    scenes: [
      {
        key: "flow",
        label: "Flow",
        caption: "Past clients, on the anniversary of the home",
        duration: 4800,
        view: (
          <Flow
            app={{ name: "Email", mark: <Icon name="mail" size={16} />, nav: ["Flows", "Campaigns", "Segments"] }}
            name="Past clients: home anniversary"
            meta="Live · 1,840 past clients"
            trigger="Closing anniversary"
            wait="Wait until 7 days before"
            split={{ label: "Owned five years or more?", at: 1400 }}
            yes={{ title: "Equity review", note: "Sold prices nearby, and an offer to talk" }}
            no={{ title: "Home anniversary note", note: "Value estimate and sales on their street" }}
            preview={{
              from: "Your agent, Dovecraig Realty",
              subject: "Three years in your Fan District home",
              art: <HouseDusk glow="#efc27c" />,
              lines: ["Row houses on your block have sold between $585K and $640K this year.", "Your estimate is ready, and I'm happy to walk you through it."],
              cta: "See your home's estimate",
            }}
          />
        ),
      },
      {
        key: "report",
        label: "Report",
        caption: "A market report, cleared by the broker",
        duration: 5200,
        view: (
          <Doc
            title="Market report · the Fan and Museum District, April"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["For review by the principal broker · sellers and past clients"] },
              { kind: "h2", runs: ["What sold in April"] },
              { kind: "p", runs: ["Twenty-two homes sold, most within two weeks of listing. ", { del: "The Fan is a great neighborhood for young professionals.", at: 1100 }, { ins: "Most homes are 1900s to 1920s row houses and duplexes, many with rear-alley parking.", at: 1300 }] },
              { kind: "h2", runs: ["New this month"] },
              { kind: "li", runs: ["A four-bedroom on Hanover Avenue with a restored porch"] },
              { kind: "li", runs: ["A two-unit building near the Boulevard, both units leased"] },
              { kind: "p", runs: [{ hi: "Dovecraig Realty · P.O. Box 4120, Richmond, VA · Unsubscribe", at: 3000 }] },
            ]}
            comments={[
              { who: "Principal broker", color: "#ead9cf", role: "Reviewer", text: "“Young professionals” says who should live there. Describe the houses.", at: 800, resolve: 1900 },
              { who: "Principal broker", color: "#ead9cf", role: "Reviewer", text: "Footer needs the firm's name and a postal address, for Virginia and for CAN-SPAM.", at: 2100, resolve: 3200 },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Sending domain", icon: "shield", color: "#5a3d2e" }}
            title="dovecraig.example"
            lines={[
              { k: "SPF, DKIM, DMARC", v: "Aligned", tone: "good" },
              { k: "One-click unsubscribe", v: "On", tone: "good", at: 2700 },
              { k: "Open house sign-ins", v: "Held for opt-in", at: 3100 },
            ]}
          />
        ),
        asideAt: 2400,
      },
      {
        key: "seller",
        label: "Seller",
        caption: "A reply that became a listing appointment",
        duration: 5000,
        view: (
          <Record
            app={{ name: "Brokerage CRM", mark: <Icon name="home" size={16} />, color: "#3f2b20" }}
            nav={["People", "Deals", "Tasks", "Reports"]}
            navOn={0}
            person={{ name: "Past client, the Fan", line: "Bought three years ago · 3 bed row house", initials: "PF", color: "#8a6a58" }}
            props={[
              { k: "Source", v: "Anniversary email" },
              { k: "Clicked", v: "Home estimate" },
              { k: "Agent", v: "Their buying agent" },
              { k: "Stage", v: "Past client", to: "Listing appointment", at: 2600 },
            ]}
            timeline={[
              { icon: "mail", title: "Opened: Three years in your Fan District home", when: "Tue 7:12 AM" },
              { icon: "home", title: "Viewed the home estimate", when: "Tue 7:15 AM", tone: "info" },
              { icon: "chat", title: "Replied: “We might be ready this summer”", when: "Tue 7:31 AM", tone: "good", tag: "Reply", at: 1500 },
              { icon: "calendar", title: "Listing appointment set", when: "Wed 10:00 AM", tone: "good", at: 2600 },
            ]}
            deal={{ label: "Deal", name: "Fan District row house · listing", stage: "Nurture", to: "Appointment set", at: 2600, lines: [{ k: "Side", v: "Seller" }, { k: "Source", v: "Email, past client" }, { k: "Owned", v: "Three years" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Email report", icon: "mail", color: "#5a3d2e" }}
            title="Anniversary flow · last 90 days"
            lines={[
              { k: "Replies", v: "47", at: 3000 },
              { k: "Listing appointments", v: "6", tone: "good", at: 3200 },
              { k: "Unsubscribes", v: "9", at: 3400 },
            ]}
          />
        ),
        asideAt: 2900,
      },
    ],
  },
};
