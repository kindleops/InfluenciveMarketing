import { Note, Phone } from "../windows/Aside";
import { Cms } from "../windows/Cms";
import { Console } from "../windows/Console";
import { Doc } from "../windows/Doc";
import { RankGrid } from "../windows/Local";
import { Listing } from "../windows/Local";
import { Clinic, DesertHouse } from "../windows/Places";
import { Record } from "../windows/Record";
import { Schedule } from "../windows/Schedule";
import { Serp } from "../windows/Serp";
import { Sheet } from "../windows/Sheet";
import { Icon, Mark, Mono } from "../windows/ui";
import { localGrid, profileApp, ranks } from "./helpers";
import type { Demo } from "./types";

/*
 * SEO for four more industries, each film in the places its own trade
 * works: the keyword map and the CRM for software, the content system and
 * Search Console for clinics and firms, the dispatch board for a plumber.
 * Every business here is fictional.
 */

export const SEO_MORE: Record<string, Demo> = {
  /* AP automation software: decision-stage pages first, then the integration page that climbs, then pipeline in the CRM. */
  "seo/b2b-saas": {
    film: "An integration page and the deal it starts",
    label: "SEO demonstration: a software company’s keyword map, a results page and the deal it sourced",
    identity: { mark: "T", name: "Tallyroot", line: "tallyroot.example", color: "#1f5f4a" },
    scenes: [
      {
        key: "map",
        label: "Map",
        caption: "Buying searches, page by page",
        duration: 4800,
        view: (
          <Sheet
            title="Keyword map · decision stage"
            head={["Search", "Intent", "Page", "Status"]}
            widths={["minmax(0, 1.8fr)", "minmax(0, 0.9fr)", "minmax(0, 1.5fr)", "minmax(0, 0.9fr)"]}
            wide={[1]}
            rows={[
              ["invoice approval software", "Category", "/invoice-approval", { v: "Live", tone: "good", at: 600 }],
              ["invoice approval for quickbooks", "Integration", { v: "none", to: "/integrations/quickbooks", at: 1300, cue: true }, { v: "Gap", to: "Brief", at: 1500, tone: "warn" }],
              ["netsuite ap automation", "Integration", { v: "none", to: "/integrations/netsuite", at: 2100 }, { v: "Gap", to: "Brief", at: 2300, tone: "warn" }],
              ["bill.com alternatives", "Comparison", { v: "none", to: "/compare/alternatives", at: 2900 }, { v: "Gap", to: "Brief", at: 3100, tone: "warn" }],
              ["ap automation pricing", "Pricing", "/pricing", { v: "Live", tone: "good", at: 3500 }],
              ["three-way match explained", "Learn", "/guides/three-way-match", "Live"],
            ]}
            formulas={[
              { cell: "C3", text: "=VLOOKUP(A3, Pages!A:B, 2, FALSE)", at: 0 },
              { cell: "C3", text: "/integrations/quickbooks", at: 1300 },
              { cell: "D5", text: "Brief: compare 6 tools fairly", at: 3100 },
            ]}
            tabs={["Decision stage", "Problem stage", "Pages"]}
          />
        ),
      },
      {
        key: "search",
        label: "Search",
        caption: "An integration page climbs",
        duration: 4400,
        view: (
          <Serp
            scene="search"
            query="invoice approval software for quickbooks"
            tabs={["All", "Videos", "News", "Forums", "Images"]}
            answer={{ lines: ["Invoice approval tools that sync with QuickBooks route each bill to an approver, match it to a purchase order and post it once approved, so nobody retypes it."], cite: "Tallyroot" }}
            climb={{ from: 9, at: 600 }}
            results={[
              { site: "Finance software directory", crumb: "financetools.example › ap-automation", title: "AP automation software: compare 40 tools", snippet: "Filter by integration, entity count and approval rules." },
              { site: "Tallyroot", crumb: "tallyroot.example › integrations › quickbooks", title: "QuickBooks invoice approvals: what syncs and how", snippet: "Bills, vendors, classes and locations sync both ways. Setup takes one admin and a test bill.", target: true, mark: "T", markColor: "#1f5f4a" },
              { site: "Accounting forum", crumb: "ledgertalk.example › threads", title: "How do you route bills for approval in QBO?", snippet: "We used email and a spreadsheet until month-end got out of hand." },
              { site: "Payables vendor", crumb: "payablesvendor.example › quickbooks", title: "Automate bills in QuickBooks Online", snippet: "Capture, approve and pay bills in one place." },
            ]}
            tracker={{ label: "Tracked search", page: "/integrations/quickbooks", from: 9, to: 2, note: "now cited in the answer" }}
          />
        ),
      },
      {
        key: "pipeline",
        label: "Pipeline",
        caption: "From the integration page to a deal",
        duration: 5000,
        view: (
          <Record
            app={{ name: "HubSpot", mark: <Mark slug="hubspot" size={16} />, color: "#2d3e50" }}
            person={{ name: "Dana W.", line: "Controller · freight brokerage, 14 offices", initials: "DW", color: "#516f90" }}
            props={[
              { k: "Original source", v: "Organic search" },
              { k: "First page seen", v: "/integrations/quickbooks" },
              { k: "Lifecycle stage", v: "Lead", to: "Opportunity", at: 3000 },
              { k: "Owner", v: "Unassigned", to: "Mara O.", at: 2200 },
            ]}
            timeline={[
              { icon: "search", title: "Visited from Google", when: "Mar 3", body: "invoice approval for quickbooks → /integrations/quickbooks" },
              { icon: "doc", title: "Read the setup guide", when: "Mar 3", body: "/guides/quickbooks-approval-rules, 6 min" },
              { icon: "calendar", title: "Demo booked", when: "Mar 5", tone: "good", tag: "Form", at: 1200 },
              { icon: "users", title: "Demo held with finance team", when: "Mar 12", tone: "info", at: 2000 },
            ]}
            deal={{ label: "Deal", name: "Freight brokerage · AP automation", stage: "Demo held", to: "Proposal", at: 3400, lines: [{ k: "Source", v: "Organic search" }, { k: "Seats", v: "12" }, { k: "Close date", v: "Apr 30" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Slack · #deals", icon: "chat", color: "#4a154b" }}
            who={{ name: "Mara O.", color: "#e7d3c1", when: "10:42 AM" }}
            title="The freight brokerage moved to proposal"
            body="First touch was the QuickBooks integration page from search. Their controller had read the setup guide twice."
          />
        ),
        asideAt: 2600,
      },
    ],
  },

  /* Four clinics: provider pages reviewed by clinicians, then visibility on the map, then search performance by clinic page. */
  "seo/healthcare": {
    film: "A provider page, reviewed by a clinician first",
    label: "SEO demonstration: a clinic group’s provider page, the map and Search Console",
    identity: { mark: "A", name: "Ashcombe Health", line: "Columbus, Ohio · four clinics", color: "#2f5d7c" },
    scenes: [
      {
        key: "pages",
        label: "Pages",
        caption: "Reviewed by a clinician, then published",
        duration: 5000,
        view: (
          <Cms
            app={{ name: "WordPress", mark: <Icon name="globe" size={16} /> }}
            site="ashcombehealth.example"
            tree={[
              { label: "Clinics", status: "4" },
              { label: "Clintonville", depth: 1 },
              { label: "Urgent care", depth: 2, on: true, status: "Review", tone: "warn" },
              { label: "Providers", status: "31" },
              { label: "Conditions", status: "48" },
            ]}
            page={{
              kicker: "Clintonville clinic",
              title: "Urgent care in Clintonville, open until 9 PM",
              lines: ["Walk in or reserve a time for sprains, sore throats, fevers and minor cuts. X-ray and lab on site.", "Medically reviewed by the clinic’s medical director, family medicine. Last reviewed March 2026."],
              art: <Clinic accent="#2f5d7c" />,
              blocks: ["Hours", "What we treat", "When to go to the ER", "Insurance accepted"],
            }}
            fields={[
              { k: "URL", v: "/clintonville/urgent-care", mono: true },
              { k: "Title tag", v: "Urgent Care | Ashcombe", to: "Urgent Care in Clintonville, Columbus OH | Ashcombe Health", at: 1400 },
              { k: "Medical reviewer", v: "None", to: "Medical director, MD", at: 2200 },
              { k: "Schema", v: "WebPage", to: "MedicalClinic + physician", at: 3000 },
            ]}
            publish={{ at: 3900 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Review queue", icon: "shield", color: "#2f5d7c" }}
            title="Clinical review: urgent care page"
            lines={[
              { k: "Symptoms list", v: "Approved", tone: "good", at: 1600 },
              { k: "When to go to the ER", v: "Approved", tone: "good", at: 2100 },
            ]}
            action={{ text: "Sign off", at: 3200, done: "Signed off" }}
          />
        ),
        asideAt: 700,
      },
      {
        key: "map",
        label: "Map",
        caption: "Urgent care across the north side",
        duration: 4400,
        view: (
          <RankGrid
            scene="map"
            app={localGrid()}
            keyword="urgent care near me"
            area="Westerville, Ohio"
            before={ranks(0.5, 2.8, 0)}
            after={ranks(0.4, 0.8, 0)}
            at={700}
            keywords={["urgent care near me", "walk in clinic", "x-ray urgent care", "pediatric urgent care"]}
          />
        ),
      },
      {
        key: "search",
        label: "Search",
        caption: "Clicks by clinic page",
        duration: 4800,
        view: (
          <Console
            scene="search"
            site="ashcombehealth.example"
            mode="performance"
            range="Date: Last 6 months"
            filter="Page: /clintonville/"
            metrics={[
              { label: "Total clicks", value: 9420, from: 3810, color: "clicks" },
              { label: "Total impressions", value: 212000, from: 118000, color: "impr" },
              { label: "Average position", value: 6.2, from: 14.8, decimals: 1, color: "pos" },
            ]}
            chart={{ a: [12, 14, 13, 15, 18, 24, 30, 34, 37, 41, 44, 47], b: [40, 42, 41, 44, 50, 58, 66, 70, 74, 78, 80, 83], mark: { i: 4, text: "Clinic pages published", at: 1800 } }}
            tab="Pages"
            rows={[
              { label: "/clintonville/urgent-care", clicks: "3,880", impr: "61,200", delta: "+2,410" },
              { label: "/clintonville/pediatric-walk-ins", clicks: "1,140", impr: "18,900", delta: "+860" },
              { label: "/conditions/strep-throat", clicks: "960", impr: "42,300", delta: "+610" },
            ]}
          />
        ),
      },
    ],
  },

  /* A CPA firm: a practice page written by the partner who does the work, then page one, then the clicks that became inquiries. */
  "seo/professional-services": {
    film: "A practice page, written with the partner",
    label: "SEO demonstration: a CPA firm’s practice page in review, a results page and Search Console",
    identity: { mark: "B", name: "Brask & Weller CPAs", line: "Denver and Boulder", color: "#3b3f6b" },
    scenes: [
      {
        key: "practice",
        label: "Practice",
        caption: "Written with the partner who does it",
        duration: 5200,
        view: (
          <Doc
            roomy
            title="Practice page: cost segregation studies"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["Draft 3 · for review by the cost segregation partner"] },
              { kind: "h1", runs: ["Cost segregation studies in Colorado"] },
              { kind: "p", runs: ["A cost segregation study reclassifies parts of a building so they depreciate faster. ", { del: "It can save you a lot of money.", at: 1300 }, { ins: "It suits owners who bought, built or renovated commercial or rental property worth roughly $750,000 or more.", at: 1500 }] },
              { kind: "h2", runs: ["What you receive"] },
              { kind: "li", runs: ["An engineering-based report your tax preparer can file from"] },
              { kind: "li", runs: ["A look-back for buildings placed in service in ", { hi: "earlier years, using Form 3115", at: 2600 }] },
            ]}
            comments={[
              { who: "Ellen B.", color: "#d9d4f0", role: "Partner", text: "Say who it suits. Prospects ask whether their building is big enough before anything else.", at: 900, resolve: 2000 },
              { who: "Ellen B.", color: "#d9d4f0", role: "Partner", text: "Name Form 3115. It is the question every CFO asks on the first call.", at: 2800, reply: { who: "Writer", color: "#e4e2dc", text: "Added, with a line on the look-back.", at: 3600 } },
            ]}
          />
        ),
      },
      {
        key: "search",
        label: "Search",
        caption: "A practice page onto page one",
        duration: 4400,
        view: (
          <Serp
            scene="search"
            query="cost segregation study denver"
            tabs={["All", "Maps", "News", "Images", "Videos"]}
            climb={{ from: 14, at: 600 }}
            results={[
              { site: "Engineering firm", crumb: "costsegengineers.example › colorado", title: "Cost Segregation Studies in Colorado", snippet: "Engineering-based studies for commercial and rental property." },
              { site: "Brask & Weller CPAs", crumb: "braskweller.example › services › cost-segregation", title: "Cost segregation studies: who qualifies and what you receive", snippet: "For owners of rental and commercial property placed in service in the last few years. A partner reviews fit first.", target: true, mark: "B", markColor: "#3b3f6b", rating: "4.9 (64)" },
              { site: "Real estate investor forum", crumb: "rentalowners.example › threads", title: "Was a cost seg study worth it on a duplex?", snippet: "Depends on the basis and how long you plan to hold." },
              { site: "Tax publisher", crumb: "taxguide.example › depreciation", title: "Cost segregation explained", snippet: "How accelerated depreciation works for real property." },
            ]}
            tracker={{ label: "Tracked search", page: "/services/cost-segregation", from: 14, to: 2, note: "from page two" }}
          />
        ),
      },
      {
        key: "inquiries",
        label: "Inquiries",
        caption: "Clicks to the practice, then a call",
        duration: 4800,
        view: (
          <Console
            scene="inquiries"
            site="braskweller.example"
            mode="performance"
            filter="Page: /cost-segregation"
            metrics={[
              { label: "Total clicks", value: 1820, from: 240, color: "clicks" },
              { label: "Total impressions", value: 38400, from: 9100, color: "impr" },
              { label: "Average position", value: 4.1, from: 23.6, decimals: 1, color: "pos" },
            ]}
            chart={{ a: [2, 2, 3, 3, 4, 7, 11, 14, 17, 19, 21, 22], b: [10, 11, 12, 12, 15, 22, 30, 36, 40, 42, 45, 46], mark: { i: 4, text: "Practice page rewritten", at: 1600 } }}
            rows={[
              { label: "cost segregation study denver", clicks: "610", impr: "7,900", delta: "+560" },
              { label: "cost segregation rental property colorado", clicks: "340", impr: "5,100", delta: "+310" },
              { label: "form 3115 cost segregation", clicks: "220", impr: "6,800", delta: "+204" },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Inbox", icon: "mail", color: "#3b3f6b" }}
            title="Website inquiry: cost segregation"
            body="We bought a 22-unit building in Lakewood last year. Is it big enough for a study, and can you look back to 2024?"
            lines={[
              { k: "Came from", v: "Google · /cost-segregation" },
              { k: "Routed to", v: "Ellen B., partner", tone: "good", at: 3200 },
            ]}
          />
        ),
        asideAt: 2400,
      },
    ],
  },

  /* A plumber in three towns: town pages built from real jobs, a complete profile, then the dispatch board. */
  "seo/home-services": {
    film: "A town page that puts jobs on the board",
    label: "SEO demonstration: a plumber’s town page, Business Profile and tomorrow’s dispatch board",
    identity: { mark: "D", name: "Dunmarra Plumbing", line: "Mesa, Chandler and Gilbert, Arizona", color: "#1d4e89" },
    scenes: [
      {
        key: "towns",
        label: "Towns",
        caption: "A town page built from real jobs",
        duration: 5000,
        view: (
          <Cms
            app={{ name: "Webflow", mark: <Icon name="layers" size={16} /> }}
            site="dunmarra.example"
            tree={[
              { label: "Services", status: "9" },
              { label: "Towns", status: "3" },
              { label: "Mesa", depth: 1 },
              { label: "Chandler", depth: 1, on: true, status: "Draft", tone: "warn" },
              { label: "Gilbert", depth: 1 },
              { label: "Jobs", status: "212" },
            ]}
            page={{
              kicker: "Chandler, Arizona",
              title: "Plumbers in Chandler: slab leaks, water heaters and drains",
              lines: ["Most Chandler homes built in the 1990s sit on slabs with copper lines under them. We find slab leaks with acoustic and thermal tools before anyone opens a floor.", "Recent jobs: tankless swap near Ocotillo, slab leak reroute off Ray Road, main line cleared in Fulton Ranch."],
              art: <DesertHouse />,
            }}
            fields={[
              { k: "URL", v: "/chandler", mono: true },
              { k: "Jobs shown", v: "0", to: "12 from the last 90 days", at: 1400 },
              { k: "Reviews shown", v: "All", to: "Chandler customers only", at: 2200 },
              { k: "Schema", v: "None", to: "Plumber + areaServed", at: 3000 },
            ]}
            publish={{ at: 3900 }}
          />
        ),
      },
      {
        key: "profile",
        label: "Profile",
        caption: "A complete, active profile",
        duration: 4600,
        view: (
          <Listing
            app={profileApp()}
            business={{ name: "Dunmarra Plumbing", rating: "4.8", reviews: "611", address: "Serves Mesa, Chandler, Gilbert and 6 more", hours: "Open 24 hours", phone: "(480) 555-0144" }}
            categories={["Plumber", "Water heater installation service"]}
            add={{ label: "Drainage service", at: 900 }}
            fields={[
              { k: "Services", v: "Tankless water heaters added", was: "Water heaters", at: 1400 },
              { k: "Photos", v: "18 job photos from this month", was: "4 stock photos", at: 1800 },
            ]}
            review={{
              who: "Homeowner in Gilbert",
              stars: 5,
              text: "Water heater failed on a Sunday. They had a tech here before noon and the new tank in by three.",
              reply: "Thanks for calling us on a Sunday. Glad the new tank is in. If the relief valve ever drips, call the main line and we will come back out.",
              checks: ["No customer details repeated", "Names the service", "Signed by the owner"],
              at: 2400,
            }}
          />
        ),
      },
      {
        key: "jobs",
        label: "Jobs",
        caption: "Search calls on tomorrow’s board",
        duration: 5000,
        view: (
          <Schedule
            scene="jobs"
            app={{ name: "Dispatch", mark: <Mono ch="D" color="#1d4e89" />, color: "#1d4e89" }}
            day="Tomorrow · Thu, Apr 9"
            cols={[
              { name: "Ruben C.", sub: "Mesa" },
              { name: "Alana T.", sub: "Chandler" },
              { name: "Joe M.", sub: "Gilbert" },
              { name: "Kyle P.", sub: "Water heaters" },
            ]}
            hours={["7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM"]}
            slots={[
              { col: 0, start: 0, len: 3, title: "Drain clearing", sub: "Dobson Ranch", c: 0 },
              { col: 1, start: 1, len: 4, title: "Slab leak locate", sub: "Ray Rd · Google Profile", c: 1, at: 1200, cue: true },
              { col: 2, start: 0, len: 2, title: "Faucet repair", sub: "Val Vista", c: 0 },
              { col: 3, start: 2, len: 5, title: "Tankless install", sub: "Ocotillo · organic search", c: 1, at: 2000 },
              { col: 0, start: 5, len: 3, title: "Sewer camera", sub: "/mesa/sewer-line · search", c: 1, at: 2800 },
              { col: 2, start: 4, len: 4, title: "Water softener", sub: "Seville", c: 2 },
              { col: 1, start: 7, len: 3, title: "Toilet rebuild", sub: "Fulton Ranch", c: 0 },
            ]}
            open={{ label: "Open hours", from: 14, to: 6.5, decimals: 1 }}
          />
        ),
        aside: (
          <Phone
            contact="Dunmarra Plumbing"
            sub="Text from the office line"
            msgs={[
              { text: "Hi Marisol, Alana is booked for your slab leak check tomorrow at 8 AM.", at: 1500 },
              { me: true, text: "Perfect, thank you. Gate code is 4410.", at: 2600 },
            ]}
          />
        ),
        asideAt: 1100,
      },
    ],
  },
};
