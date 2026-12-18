import { Ads, FeedAd, SideList } from "../windows/Ads";
import { Note } from "../windows/Aside";
import { Board } from "../windows/Board";
import { Builder } from "../windows/Builder";
import { Desk } from "../windows/Chat";
import { Cms } from "../windows/Cms";
import { Listing, RankGrid } from "../windows/Local";
import { Planner } from "../windows/Planner";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Schedule } from "../windows/Schedule";
import { Sheet } from "../windows/Sheet";
import { Icon, Mono } from "../windows/ui";
import { adsApp, localGrid, profileApp, ranks } from "./helpers";
import { analytics } from "./combos-seo";
import type { Demo } from "./types";

/*
 * Web design for a group of three hotels, social media for a restaurant
 * group, paid media for a resort, local SEO for a brokerage, and web design
 * for an architecture practice. Each film works where the trade does the
 * work (the room records and the booking engine, the social planner and its
 * inbox, Google Ads with Hotel Center and Meta, the Business Profile and the
 * rank grid, the project records and the sector pages) and ends where the
 * owner checks the result: bookings by property, tonight's reservations,
 * the pickup and channel cost sheet, the brokerage CRM and the pursuits
 * board. Every business here is fictional.
 */

const googleAds = (nav = ["Campaigns", "Hotel Center", "Conversions"]) => adsApp("Google Ads", nav);
const editor = { name: "Site editor", mark: <Icon name="layers" size={16} />, nav: ["Pages", "Templates", "Blocks"] };

/** An adobe courtyard under a high sky: portal, vigas and a cottonwood. */
function Adobe({ sky = "#b9cfdc", wall = "#c98f63" }: { sky?: string; wall?: string }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill={sky} />
      <path d="M0 118 C60 104 110 110 170 100 C220 92 270 102 320 96 V200 H0 Z" fill="#9aa3a6" opacity="0.55" />
      <rect y="168" width="320" height="32" fill="#d9c2a2" />
      <path d="M24 168 V92 Q24 84 32 84 H196 Q204 84 204 92 V168 Z" fill={wall} />
      <path d="M24 100 H204" stroke="#a86f48" strokeWidth="3" />
      {[40, 64, 88, 112, 136, 160, 184].map((x) => (
        <rect key={x} x={x} y="94" width="7" height="5" rx="1.5" fill="#6e4a33" />
      ))}
      <rect x="44" y="112" width="22" height="30" rx="2" fill="#3e5f73" />
      <rect x="86" y="112" width="22" height="30" rx="2" fill="#3e5f73" />
      <path d="M134 168 V128 Q134 116 146 116 H156 Q168 116 168 128 V168 Z" fill="#5a3b28" />
      <rect x="216" y="128" width="84" height="40" fill="#b97d55" />
      <path d="M216 128 H300" stroke="#9a6644" strokeWidth="3" />
      <rect x="230" y="138" width="16" height="20" rx="2" fill="#3e5f73" />
      <path d="M262 168 V120 M276 168 V120 M260 124 H278 M260 136 H278 M260 148 H278" stroke="#7a5a3e" strokeWidth="2.2" />
      <circle cx="300" cy="74" r="30" fill="#6f8a52" />
      <circle cx="282" cy="92" r="22" fill="#5f7a45" />
      <rect x="296" y="96" width="6" height="72" fill="#5a4632" />
    </svg>
  );
}

/** Oysters on crushed ice with lemon: a raw bar's post. */
function Oysters() {
  const shell = (x: number, y: number, r: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
      <ellipse rx="30" ry="20" fill="#8c8a80" />
      <ellipse rx="24" ry="15" fill="#d9d3c4" />
      <ellipse rx="15" ry="9" cx="-2" cy="1" fill="#c3b9a6" />
      <ellipse rx="5" ry="3" cx="4" cy="-2" fill="#a99c86" />
    </g>
  );
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#2d3a40" />
      <ellipse cx="160" cy="112" rx="150" ry="82" fill="#9fa9ab" />
      <ellipse cx="160" cy="108" rx="140" ry="74" fill="#e8eeef" />
      {Array.from({ length: 26 }, (_, i) => (
        <circle key={i} cx={40 + ((i * 47) % 240)} cy={60 + ((i * 31) % 96)} r={3 + (i % 3)} fill="#fff" opacity="0.8" />
      ))}
      {shell(96, 84, -18)}
      {shell(162, 70, 8)}
      {shell(226, 92, 20)}
      {shell(118, 138, 12)}
      {shell(196, 140, -10)}
      <path d="M150 112 a16 16 0 0 1 28 0 Z" fill="#f2d24f" />
      <path d="M152 112 a14 14 0 0 1 24 0" stroke="#e7b93a" strokeWidth="2" fill="none" />
    </svg>
  );
}

/** Red rock buttes over an edge pool at the end of the day. */
function RedRock({ sky = "#f0c89c", rock = "#b9562e" }: { sky?: string; rock?: string }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill={sky} />
      <path d="M0 120 L30 120 L40 78 L62 74 L70 120 L118 120 L126 96 L150 60 L176 58 L190 92 L196 120 L246 120 L256 84 L280 80 L292 120 L320 120 V200 H0 Z" fill={rock} />
      <path d="M150 60 L176 58 L180 70 L152 72 Z M40 78 L62 74 L64 84 L42 86 Z" fill="#d47a4c" />
      <rect y="120" width="320" height="18" fill="#7d6b4a" />
      <rect y="138" width="320" height="34" fill="#4d8fa6" />
      <path d="M0 146 H320 M0 158 H320" stroke="#7fb6c8" strokeWidth="1.5" opacity="0.7" />
      <rect y="172" width="320" height="28" fill="#e4d6c0" />
      <path d="M40 184 L84 184 L92 176" stroke="#8a6a4d" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M200 184 L244 184 L252 176" stroke="#8a6a4d" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/** A 1950s brick school with a new two-story glass wing: the project's lead image. */
function School() {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#d7dfe3" />
      <rect y="168" width="320" height="32" fill="#9aa58a" />
      <rect x="14" y="104" width="160" height="64" fill="#a8644a" />
      <rect x="14" y="98" width="160" height="8" fill="#8a4f3a" />
      {[26, 58, 90, 122, 150].map((x) => (
        <rect key={x} x={x} y="118" width="18" height="30" fill="#e5ebe9" stroke="#8a4f3a" strokeWidth="2" />
      ))}
      <rect x="174" y="62" width="132" height="106" fill="#3d4a5c" />
      <rect x="174" y="56" width="132" height="8" fill="#2b3644" />
      {[0, 1].map((row) =>
        [0, 1, 2, 3].map((c) => <rect key={`${row}${c}`} x={182 + c * 31} y={72 + row * 46} width="27" height="38" fill="#b9d3df" opacity={row ? 0.9 : 0.75} />),
      )}
      <path d="M182 110 H302" stroke="#2b3644" strokeWidth="3" />
      <rect x="160" y="138" width="22" height="30" fill="#e5ebe9" />
      <path d="M0 168 H320" stroke="#7f8a70" strokeWidth="2" />
    </svg>
  );
}

export const COMBOS_F: Record<string, Demo> = {
  /* Three adobe hotels: an accessible room made bookable at its total price, a property page with the booking bar, then direct bookings by property. */
  "web-design/hospitality-luxury": {
    tagline: "Priced all-in.",
    label: "Web design demonstration: a hotel group's accessible room page with its total price and booking engine, a property page in the site editor and direct bookings by hotel",
    identity: { mark: "M", name: "Mesavelle Hotels", line: "Three hotels · Santa Fe and Taos, New Mexico", color: "#8a4b2f" },
    scenes: [
      {
        key: "room",
        label: "Rooms",
        caption: "The total price and the room's real features",
        duration: 5200,
        view: (
          <Cms
            app={{ name: "Site CMS", mark: <Mono ch="M" color="#8a4b2f" /> }}
            site="mesavelle.example"
            tree={[
              { label: "Santa Fe · Plaza", status: "Live", tone: "good" },
              { label: "Rooms", depth: 1, status: "7" },
              { label: "Accessible King", depth: 2, on: true, status: "Draft", tone: "warn" },
              { label: "Santa Fe · Railyard", status: "Live", tone: "good" },
              { label: "Taos", status: "Live", tone: "good" },
              { label: "Offers", status: "4" },
            ]}
            page={{
              kicker: "Santa Fe · Plaza · Rooms",
              title: "Accessible King with roll-in shower",
              lines: [
                "A ground-floor king off the courtyard, 410 square feet, with a roll-in shower, a fold-down bench and lowered closet rods.",
                "Booked online at the same rates as every other king.",
              ],
              art: <Adobe />,
            }}
            fields={[
              { k: "Rate shown", v: "$249 + $28 fee at checkout", to: "$277 total, taxes separate", at: 1200 },
              { k: "Doors and bath", v: "Not described", to: "32 in. doors, roll-in shower", at: 2000 },
              { k: "Bed height", v: "Not described", to: "23 in., open frame", at: 2600 },
              { k: "How to book", v: "Call the front desk", to: "Online, same engine", at: 3200 },
            ]}
            publish={{ at: 4100 }}
          />
        ),
      },
      {
        key: "property",
        label: "Property",
        caption: "Dates and the total price on every page",
        duration: 5200,
        view: (
          <Builder
            app={editor}
            page={{
              brand: { name: "Mesavelle", color: "#8a4b2f" },
              nav: ["Hotels", "Rooms", "Offers"],
              h1: "Mesavelle Taos, a short walk from the plaza",
              sub: "Thirty-one rooms around a cottonwood courtyard, with breakfast for guests who book here.",
              cta: "Check dates",
              visual: <Adobe sky="#c7d6de" wall="#b98060" />,
              blocks: [
                { title: "Rooms", body: "Eight types, each with its total price." },
                { title: "Getting here", body: "Parking on site, and the shuttle from Santa Fe." },
              ],
              added: { title: "Your dates · Mesavelle Taos", cells: [{ k: "Check in", v: "Fri, Feb 12" }, { k: "Courtyard Queen", v: "$262 total", note: "Fees included" }, { k: "Guests", v: "2 adults" }] },
            }}
            library={["Hero", "Booking bar", "Room cards", "Accessibility", "Dining", "Map and parking"]}
            drag={{ block: "Booking bar", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "Property home" }, { k: "Path", v: "/taos" }, { k: "Engine code", v: "MSV-TAOS" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "bookings",
        label: "Bookings",
        caption: "Stays booked direct, hotel by hotel",
        duration: 5000,
        view: (
          <Report
            scene="bookings"
            app={analytics(["Reports", "Monetization", "Explore"])}
            title="Direct bookings across the three hotels"
            range="Last 90 days"
            filters={["Website", "Booking engine, cross-domain"]}
            kpis={[
              { label: "Direct booking revenue", value: 684200, from: 471900, prefix: "$", delta: "+$212,300", tone: "good" },
              { label: "Stays booked direct", value: 1286, from: 902, delta: "+384" },
              { label: "Accessible rooms booked online", value: 64, from: 9, delta: "+55", tone: "good" },
            ]}
            chart={{
              label: "Direct booking revenue, by week",
              series: [44, 46, 43, 47, 52, 58, 61, 66, 70, 72, 77, 80],
              compare: [44, 45, 44, 46, 45, 47, 46, 46, 48, 47, 49, 48],
              compareLabel: "Same weeks last year",
              xs: ["Oct", "Nov", "Dec"],
              mark: { i: 3, text: "New site live" },
            }}
            table={{
              head: ["Hotel", "Revenue", "Change"],
              rows: [
                { label: "Santa Fe · Plaza", value: "$312,400", delta: "+$96,800" },
                { label: "Santa Fe · Railyard", value: "$201,300", delta: "+$71,900" },
                { label: "Taos", value: "$170,500", delta: "+$43,600" },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Booking engine", icon: "calendar", color: "#8a4b2f" }}
            title="New reservation · Plaza"
            lines={[
              { k: "Room", v: "Accessible King" },
              { k: "Total", v: "$277 a night, taxes separate" },
              { k: "Started on", v: "/plaza/rooms", at: 2500 },
            ]}
            status={{ text: "Confirmed", tone: "good", at: 2900 }}
          />
        ),
        asideAt: 2200,
      },
    ],
  },

  /* A Boston restaurant group: a raw bar post kept inside the state's happy-hour ban, a creator visit disclosed, then tonight's book. */
  "social-media/hospitality-luxury": {
    tagline: "Cleared to pour.",
    label: "Social media demonstration: a restaurant group's raw bar post checked against state liquor rules, a creator visit agreed with disclosure, and tonight's reservations from social",
    identity: { mark: "B", name: "Brineworth Hospitality", line: "Three restaurants · Boston", color: "#2f4f5f" },
    scenes: [
      {
        key: "planner",
        label: "Planner",
        caption: "A drinks post, checked against state law",
        duration: 5000,
        view: (
          <Planner
            scene="planner"
            app={{ name: "Sprout Social", mark: <Icon name="chat" size={16} />, nav: ["Publishing", "Inbox", "Reports"] }}
            range="Jun 8 – 12"
            days={[
              {
                day: "Mon",
                date: 8,
                posts: [{ title: "Shucking class at the Seaport raw bar", channel: "Instagram Reel", icon: "play", time: "11:00 AM", status: { text: "Scheduled", tone: "good" } }],
              },
              {
                day: "Tue",
                date: 9,
                posts: [
                  { title: "Private room set for twelve", channel: "Facebook", icon: "users", time: "10:00 AM", status: { text: "Scheduled", tone: "good" } },
                  { title: "The South End patio opens tonight", channel: "Instagram Story", icon: "image", time: "3:00 PM", status: { text: "Scheduled", tone: "good" } },
                ],
              },
              {
                day: "Wed",
                date: 10,
                posts: [{ title: "Raw bar hour, 4 to 6", channel: "Instagram Reel", icon: "play", time: "2:00 PM", status: { text: "Flagged", tone: "warn" }, change: { at: 2600, text: "Approved", tone: "good" }, on: true }],
              },
              {
                day: "Thu",
                date: 11,
                posts: [{ title: "Behind the bar: the gin list", channel: "Instagram", icon: "image", time: "5:00 PM", status: { text: "Draft" } }],
              },
              {
                day: "Fri",
                date: 12,
                posts: [{ title: "Tonight's crudo at Fort Point", channel: "TikTok", icon: "play", time: "4:30 PM", status: { text: "Scheduled", tone: "good" } }],
              },
            ]}
            open={{
              account: "Brineworth Oyster Bar",
              handle: "brineworthseaport",
              color: "#2f4f5f",
              channel: "Instagram Reel · Wed 2:00 PM",
              art: <Oysters />,
              caption: [
                { del: "Half-price martinis and oysters, 4 to 6!", at: 1100 },
                { ins: "Raw bar hour, 4 to 6 on weekdays: oysters at $1.75 each.", at: 1300 },
                " Walk-ins welcome at the bar. ",
                { ins: "Tables at the link in bio.", at: 2300 },
              ],
              checks: [
                { k: "Drink discount, Massachusetts", v: "Flagged", to: "Removed", at: 1500 },
                { k: "Account minimum age", v: "21+", tone: "good" },
                { k: "People shown drinking", v: "None", tone: "good" },
                { k: "Paid by a spirits brand", v: "No", tone: "good" },
              ],
              schedule: { at: 3400, done: "Scheduled" },
            }}
          />
        ),
      },
      {
        key: "inbox",
        label: "Inbox",
        caption: "A creator's tasting, comped and disclosed",
        duration: 4800,
        view: (
          <Desk
            scene="inbox"
            app={{ name: "Sprout Social · Inbox", mark: <Icon name="inbox" size={16} /> }}
            queue={[
              { subject: "Could I come in for a tasting and post about it?", who: "Instagram DM · creator", tag: "New", tone: "good", on: true, at: 2600, to: "Answered" },
              { subject: "Private room for 14 on the 20th?", who: "Instagram DM", tag: "To events" },
              { subject: "Is the patio dog-friendly?", who: "Facebook comment", tag: "Open" },
              { subject: "Waited an hour for the check.", who: "Google review", tag: "Needs reply" },
            ]}
            ticket="Instagram DM · food creator, Boston"
            thread={[{ who: "Creator, Boston", color: "#cdd9de", text: "Love the raw bar! Could I come in with a friend for a tasting and post about it?", when: "10:42 AM" }]}
            draft={{ label: "Reply as the group's social lead", text: "We'd be glad to host you, and the tasting is on us. Please use Instagram's paid partnership label and mention it was complimentary. Thursday at 3?", at: 1100, sent: 2400 }}
            order={{
              title: "Creator visit · agreement",
              lines: [
                { k: "Comped", v: "Raw bar tasting, food only" },
                { k: "Disclosure", v: "Paid partnership label" },
                { k: "Supplier involved", v: "None" },
              ],
              items: ["Agreement logged", "Manager on duty told"],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Review requests", icon: "star", color: "#2f4f5f" }}
            title="After every visit, every guest"
            lines={[
              { k: "Asked", v: "Every guest with an email", at: 900 },
              { k: "Incentive offered", v: "None", tone: "good", at: 1300 },
              { k: "Poor reviews", v: "Published and answered", tone: "good", at: 1700 },
            ]}
          />
        ),
        asideAt: 500,
      },
      {
        key: "tonight",
        label: "Tonight",
        caption: "Tables booked from social, by room",
        duration: 5000,
        view: (
          <Schedule
            scene="tonight"
            app={{ name: "Reservations", mark: <Mono ch="B" color="#2f4f5f" />, color: "#2f4f5f" }}
            day="Tonight · Fri, Jun 12"
            cols={[
              { name: "Oyster bar", sub: "Seaport" },
              { name: "Dining room", sub: "South End" },
              { name: "Patio", sub: "South End" },
              { name: "Private room", sub: "Fort Point" },
            ]}
            hours={["5 PM", "6 PM", "7 PM", "8 PM", "9 PM"]}
            slots={[
              { col: 0, start: 0, len: 2, title: "Party of 2", sub: "Walk-in", c: 0 },
              { col: 0, start: 2, len: 2, title: "Party of 4", sub: "Instagram · raw bar Reel", c: 1, at: 1000, cue: true },
              { col: 0, start: 5, len: 2, title: "Party of 2", sub: "TikTok · crudo", c: 1, at: 1800 },
              { col: 1, start: 1, len: 3, title: "Party of 6", sub: "Phone", c: 0 },
              { col: 1, start: 5, len: 3, title: "Party of 5", sub: "Instagram DM", c: 1, at: 2300 },
              { col: 2, start: 0, len: 2, title: "Party of 3", sub: "Instagram · patio Story", c: 1, at: 1400 },
              { col: 2, start: 3, len: 2, title: "Party of 2", sub: "Walk-in", c: 0 },
              { col: 2, start: 6, len: 2, title: "Party of 4", sub: "Instagram · patio Story", c: 1, at: 2700 },
              { col: 3, start: 2, len: 5, title: "Birthday dinner, 14", sub: "Instagram DM · events team", c: 2, at: 3100 },
            ]}
            open={{ label: "Covers booked from social tonight", from: 0, to: 34 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Reservations report", icon: "chart", color: "#2f4f5f" }}
            title="Booked from social this week"
            lines={[
              { k: "Link in bio", v: "112 covers", at: 1500 },
              { k: "DMs to the events team", v: "3 private parties", at: 1900 },
              { k: "Creator tasting", v: "Disclosed", tone: "good", at: 2300 },
            ]}
          />
        ),
        asideAt: 1100,
      },
    ],
  },

  /* A Sedona resort: Hotel Ads bid on booking value with the resort fee in the feed, Meta at the total price, then channel cost against commission. */
  "paid-media/hospitality-luxury": {
    tagline: "Booked, not clicked.",
    label: "Paid media demonstration: a resort's Google Ads hotel campaigns with Hotel Center price checks, Meta campaigns at the all-in price, and channel cost against agency commission",
    identity: { mark: "A", name: "Ardosa Resort", line: "64 rooms and casitas · Sedona, Arizona", color: "#9a4a2c" },
    scenes: [
      {
        key: "google",
        label: "Google",
        caption: "Hotel Ads on booking value, fee included",
        duration: 5000,
        view: (
          <Ads
            scene="google"
            app={googleAds()}
            account="Ardosa Resort · Sedona"
            columns={["Goal", "Stays", "Cost"]}
            total={{ label: "Cost per direct stay", value: 46, from: 83, prefix: "$", at: 2200 }}
            campaigns={[
              { name: "Hotel Ads: Ardosa Resort", type: "Hotel · Hotel Center feed", on: true, budget: "$180/day", goal: "Clicks", result: "212", cost: "$9,840", edit: { at: 1000, field: "goal", to: "Booking value" }, note: "Bids learn from confirmed stays and their value, sent from the booking engine, less cancellations." },
              { name: "Search: brand, Ardosa", type: "Search · exact and phrase", on: true, budget: "$60/day", goal: "Bookings", result: "164", cost: "$2,310" },
              { name: "Performance Max: travel goals", type: "Hotel property · Sedona", on: true, budget: "$120/day", goal: "Booking value", result: "97", cost: "$4,950" },
              { name: "Search: hotels in Sedona", type: "Search · broad", on: true, budget: "$150/day", goal: "Clicks", result: "11", cost: "$4,480", flip: 1700 },
            ]}
            side={
              <SideList
                title="Hotel Center · Ardosa Resort"
                items={[
                  { k: "Resort fee", v: "In the feed", tone: "good", at: 1400 },
                  { k: "Price mismatches", v: "Cleared", tone: "good", at: 1900 },
                  { k: "Free booking links", v: "On", tone: "info" },
                  { k: "Landing page", v: "Engine, dates filled", at: 2500 },
                ]}
              />
            }
          />
        ),
      },
      {
        key: "meta",
        label: "Meta",
        caption: "Drive markets and dates viewed, at the total",
        duration: 4800,
        view: (
          <Ads
            scene="meta"
            app={adsApp("Meta Ads Manager", ["Campaigns", "Ad sets", "Catalogs"])}
            account="Ardosa Resort"
            columns={["Goal", "Bookings", "Cost"]}
            campaigns={[
              { name: "Catalog: dates viewed, no booking", type: "Advantage+ catalog · travel", on: true, budget: "$70/day", goal: "Purchases", result: "58", cost: "$2,140" },
              { name: "Drive market: Phoenix weekends", type: "Prospecting · Phoenix metro", on: true, budget: "$90/day", goal: "Landing page views", result: "14", cost: "$2,730", edit: { at: 1100, field: "goal", to: "Bookings" }, note: "Optimizes for confirmed bookings sent from the engine through the Conversions API." },
              { name: "Spa weekends", type: "Prospecting · ages 21 and over", on: true, budget: "$60/day", goal: "Bookings", result: "23", cost: "$1,690" },
              { name: "Video: sunset terrace", type: "Awareness", on: true, budget: "$40/day", goal: "ThruPlays", result: "0", cost: "$1,180", flip: 1800 },
            ]}
            side={
              <FeedAd
                account="Ardosa Resort"
                color="#9a4a2c"
                line="Casitas from $389 a night"
                art={<RedRock />}
                cta="Book now"
                caption="ardosa.example"
                swap={{ at: 1500, line: "Casitas from $431 a night, resort fee included", art: <RedRock sky="#e7b38d" rock="#a84c28" /> }}
              />
            }
          />
        ),
      },
      {
        key: "cost",
        label: "Cost",
        caption: "Direct nights against agency commission",
        duration: 5200,
        view: (
          <Sheet
            title="Ardosa · pickup and channel cost, March"
            head={["Channel", "Room nights", "Revenue", "Cost", "Per night"]}
            widths={["minmax(0, 1.5fr)", "minmax(0, 0.8fr)", "minmax(0, 0.9fr)", "minmax(0, 0.8fr)", "minmax(0, 0.7fr)"]}
            wide={[2]}
            rows={[
              ["Direct · Hotel Ads", "212", "$91,600", "$9,840", { v: "–", to: "$46", at: 1000, tone: "good", cue: true }],
              ["Direct · brand search", "164", "$70,400", "$2,310", { v: "–", to: "$14", at: 1400, tone: "good" }],
              ["Direct · Meta", "81", "$34,100", "$3,830", { v: "–", to: "$47", at: 1800, tone: "good" }],
              ["Booking.com", "296", "$124,300", "$22,370", { v: "–", to: "$76", at: 2400, tone: "warn" }],
              ["Expedia", "188", "$79,200", "$14,260", { v: "–", to: "$76", at: 2800, tone: "warn" }],
            ]}
            total={["All channels", "941", "$399,600", "$52,610", { v: "–", to: "$56", at: 3200, bold: true }]}
            formulas={[
              { cell: "D2", text: "=ads_cost + engine_fee, net of cancellations", at: 0 },
              { cell: "D5", text: "=C5 * commission_rate", at: 2400 },
              { cell: "E7", text: "=D7 / B7", at: 3200 },
            ]}
            tabs={["Pickup", "Channel cost", "Fees"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Revenue manager", icon: "users", color: "#9a4a2c" }}
            title="March pickup review"
            lines={[
              { k: "Direct room nights", v: "457, up from 298", at: 3400 },
              { k: "Cost per direct night", v: "Below commission", tone: "good", at: 3700 },
            ]}
            action={{ text: "Approve April budget", at: 4200, done: "Approved" }}
          />
        ),
        asideAt: 3200,
      },
    ],
  },

  /* A Fort Worth brokerage: an office profile renamed and verified, the map won around the office, then a seller's call in the CRM. */
  "local-seo/real-estate": {
    tagline: "Every office, verified.",
    label: "Local SEO demonstration: a brokerage's office profile under Google's rules, map visibility around the office with a neighborhood page in broker review, and a seller's call in the CRM",
    identity: { mark: "T", name: "Trinbrook Realty", line: "Two offices · Fort Worth and Weatherford, Texas", color: "#2e4a3a" },
    scenes: [
      {
        key: "profile",
        label: "Profile",
        caption: "The real name, at a staffed office",
        duration: 5000,
        view: (
          <Listing
            app={profileApp()}
            business={{ name: "Trinbrook Realty", rating: "4.8", reviews: "236", address: "Magnolia Avenue, Near Southside", hours: "Open today 9 am to 6 pm", phone: "(817) 555-0163" }}
            categories={["Real estate agency", "Real estate agent"]}
            fields={[
              { k: "Name", v: "Trinbrook Realty", was: "Trinbrook Realty | Fort Worth Homes for Sale", at: 1100 },
              { k: "Weatherford", v: "Own profile, staffed office", was: "An agent's home address", at: 1700 },
            ]}
            review={{
              who: "Seller, Fairmount",
              stars: 5,
              text: "They priced our bungalow carefully and walked us through every offer.",
              reply: "Thank you for trusting us with your home. It was a pleasure to work with you.",
              checks: ["No price or terms mentioned", "Nothing about the buyers", "Signed by the office"],
              at: 2300,
            }}
          />
        ),
      },
      {
        key: "map",
        label: "Map",
        caption: "Around the office, with clean area pages",
        duration: 5000,
        view: (
          <RankGrid
            scene="map"
            app={localGrid()}
            keyword="real estate agent"
            area="Near Southside, Fort Worth"
            before={ranks(5, 1.8, 5, 17)}
            after={ranks(1, 0.8, 5, 17)}
            at={700}
            keywords={["real estate agent", "realtor near me", "real estate office", "listing agent"]}
            summary={{ label: "Grid points in the top three", from: 0, to: 18 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Broker review", icon: "doc", color: "#2e4a3a" }}
            title="Fairmount page · fair housing read"
            lines={[
              { k: "“Great for young families”", v: "Removed", tone: "good", at: 2200 },
              { k: "School ratings", v: "District map linked", at: 2600 },
            ]}
            action={{ text: "Approve", at: 3300, done: "Approved by the broker" }}
          />
        ),
        asideAt: 1900,
      },
      {
        key: "seller",
        label: "Seller",
        caption: "A call from the map, to a listing appointment",
        duration: 5000,
        view: (
          <Record
            app={{ name: "Brokerage CRM", mark: <Icon name="home" size={16} />, color: "#22362b" }}
            nav={["People", "Deals", "Tasks", "Reports"]}
            navOn={0}
            person={{ name: "Homeowner, Ryan Place", line: "Thinking of selling · 4 bed, 1920s", initials: "RP", color: "#5d7a68" }}
            props={[
              { k: "Source", v: "Business Profile · call" },
              { k: "Office", v: "Near Southside" },
              { k: "Agent", v: "Unassigned", to: "Agent on duty", at: 1400 },
              { k: "Stage", v: "New", to: "Listing appointment", at: 2600 },
            ]}
            timeline={[
              { icon: "search", title: "Searched “real estate agent near me”", when: "Sat 9:02 AM", body: "Opened the Near Southside office from the map." },
              { icon: "phone", title: "Called from the profile", when: "Sat 9:04 AM", tone: "info", at: 900 },
              { icon: "user", title: "Assigned to the agent on duty", when: "Sat 9:05 AM", tone: "info", at: 1400 },
              { icon: "calendar", title: "Listing appointment set", when: "Tue 4:00 PM", tone: "good", tag: "Seller", at: 2600 },
            ]}
            deal={{ label: "Deal", name: "Ryan Place · listing", stage: "New lead", to: "Appointment set", at: 2600, lines: [{ k: "Side", v: "Seller" }, { k: "Source", v: "Local search" }, { k: "Office", v: "Near Southside" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Business Profile", icon: "pin", color: "#1a73e8" }}
            title="Near Southside · last 30 days"
            lines={[
              { k: "Calls", v: "86", at: 3100 },
              { k: "Direction requests", v: "41", at: 3300 },
              { k: "Website clicks", v: "132", at: 3500 },
            ]}
          />
        ),
        asideAt: 2900,
      },
    ],
  },

  /* A Providence practice: a school project credited accurately, a K–12 sector page with its licensed leaders, then a shortlist on the pursuits board. */
  "web-design/professional-services": {
    tagline: "Credit where due.",
    label: "Web design demonstration: an architecture practice's project record with credits and image rights, a sector page in the site editor and a shortlisted pursuit",
    identity: { mark: "S", name: "Sillwork Architecture", line: "Architects · Providence, Rhode Island", color: "#3d4a5c" },
    scenes: [
      {
        key: "project",
        label: "Project",
        caption: "Every credit and image right on the record",
        duration: 5200,
        view: (
          <Cms
            app={{ name: "Site CMS", mark: <Mono ch="S" color="#3d4a5c" /> }}
            site="sillwork.example"
            tree={[
              { label: "Work", status: "38" },
              { label: "Education", depth: 1, status: "11" },
              { label: "K–8 school addition", depth: 2, on: true, status: "Draft", tone: "warn" },
              { label: "Civic", depth: 1, status: "9" },
              { label: "Housing", depth: 1, status: "14" },
              { label: "Studio", status: "Live", tone: "good" },
            ]}
            page={{
              kicker: "Work · Education · Addition and renovation",
              title: "A K–8 addition: eight classrooms and a daylit library",
              lines: ["Two stories on the east side of a 1950s school, built while classes ran, with the library moved into the new wing."],
              art: <School />,
            }}
            fields={[
              { k: "Our role", v: "Not stated", to: "Architect of record", at: 1100 },
              { k: "Feasibility study", v: "Shown as ours", to: "Prior firm named, our role stated", at: 1900 },
              { k: "Images", v: "9 photos, 2 renderings", to: "Renderings labeled", at: 2600 },
              { k: "Photo license", v: "Unknown", to: "Web and proposals, credit line", at: 3200 },
            ]}
            publish={{ at: 4000 }}
          />
        ),
      },
      {
        key: "sector",
        label: "Sector",
        caption: "Licensed leaders, a click from the project",
        duration: 5200,
        view: (
          <Builder
            app={editor}
            page={{
              brand: { name: "Sillwork Architecture", color: "#3d4a5c" },
              nav: ["Work", "Sectors", "Studio"],
              h1: "Schools designed with the districts that run them",
              sub: "Additions, renovations and new buildings for K–12 districts in Rhode Island and Massachusetts.",
              cta: "Request qualifications",
              visual: <School />,
              blocks: [
                { title: "Comparable projects", body: "Six additions to occupied schools." },
                { title: "Phasing", body: "Planned so classes keep running." },
              ],
              added: { title: "Who leads the work", cells: [{ k: "Principal in charge", v: "Architect, RI and MA" }, { k: "Project architect", v: "Architect, RI", note: "Leads K–12" }, { k: "Designer", v: "On the path to licensure" }] },
            }}
            library={["Hero", "Project grid", "Leadership", "Licenses", "RFQ contact", "Press"]}
            drag={{ block: "Leadership", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "Sector page" }, { k: "Path", v: "/sectors/k-12" }, { k: "Projects", v: "Education only" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "pursuits",
        label: "Pursuits",
        caption: "From the sector page to a shortlist",
        duration: 5000,
        view: (
          <Board
            app={{ name: "Pursuits", mark: <Icon name="flag" size={16} />, nav: ["Board", "Contacts", "Reports"] }}
            title="Pursuits · K–12 and civic"
            meta="Rhode Island and Massachusetts"
            columns={[
              {
                name: "Leads",
                cards: [
                  { title: "Middle school roof and HVAC RFQ", note: "Found the K–12 page", owner: "Principal", ownerColor: "#c9d2de", status: { text: "New", tone: "info" } },
                  { title: "Town library feasibility", note: "Referral", owner: "Principal", ownerColor: "#c9d2de", leave: 1500 },
                ],
              },
              {
                name: "Go or no-go",
                cards: [{ title: "Town library feasibility", note: "Fits the civic work", owner: "Principal", ownerColor: "#c9d2de", arrive: 1600, status: { text: "Go", tone: "good" } }],
              },
              {
                name: "Submitted",
                cards: [
                  { title: "K–8 addition, phase two", note: "Qualifications sent", owner: "Project architect", ownerColor: "#d8d2c4" },
                  { title: "Elementary addition RFQ", note: "Qualifications sent", owner: "Project architect", ownerColor: "#d8d2c4", leave: 2500 },
                ],
              },
              {
                name: "Shortlisted",
                cards: [{ title: "Elementary addition RFQ", note: "Interview next Thursday", owner: "Principal", ownerColor: "#c9d2de", arrive: 2600, status: { text: "Shortlisted", tone: "good" } }],
              },
            ]}
            side={{ title: "Where this pursuit began", items: [{ k: "First visit", v: "/sectors/k-12" }, { k: "Read", v: "5 projects, leadership" }, { k: "Contact", v: "RFQ form" }] }}
          />
        ),
      },
    ],
  },
};
