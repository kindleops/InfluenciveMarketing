import { Audit } from "../windows/Audit";
import { Listing, RankGrid } from "../windows/Local";
import { Report } from "../windows/Report";
import { Serp } from "../windows/Serp";
import { analytics, crawl } from "./combos-seo";
import { localGrid, profileApp, ranks } from "./helpers";
import type { Demo } from "./types";

/*
 * SEO for software, healthcare, professional firms and home services.
 * Every business here is fictional.
 */

export const SEO_MORE: Record<string, Demo> = {
  /* Accounts-payable software: buyers search the problem and the integration long before the vendor. */
  "seo/b2b-saas": {
    tagline: "Found before the shortlist.",
    label: "SEO demonstration: an accounts-payable product's decision pages, its search and the pipeline it sourced",
    identity: { mark: "T", name: "Tallyroot", line: "tallyroot.example", color: "#1f5f4a" },
    scenes: [
      {
        key: "map",
        label: "Pages",
        caption: "Decision-stage pages first",
        duration: 4600,
        view: (
          <Audit
            scene="map"
            app={crawl(["Topics", "Pages", "Links"])}
            title="Decision-stage coverage"
            meta="1,184 URLs read"
            score={{ from: 34, to: 76, label: "Buying searches covered" }}
            rows={[
              { path: "/integrations/quickbooks", kind: "Integration", issue: "Logo and one sentence", fix: "Fields synced, setup steps and limits", at: 900, open: "Problem" },
              { path: "/compare/manual-approvals", kind: "Comparison", issue: "Missing for a searched comparison", fix: "Written, with a fair feature table", at: 1350, open: "Gap" },
              { path: "/blog/three-way-match", kind: "Article", issue: "No product screens or trial path", fix: "Walkthrough with real approval screens", at: 1800, open: "Problem" },
              { path: "docs.tallyroot.example", kind: "Docs", issue: "No links to the product pages", fix: "Shared navigation and cross-links", at: 2250, open: "Problem" },
              { path: "/use-cases/multi-entity", kind: "Use case", issue: "Thin; answers no buyer question", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Buying searches", items: [{ k: "Tracked", v: "412" }, { k: "Integration", v: "96" }, { k: "Comparison", v: "58" }, { k: "Problem-led", v: "258" }] }}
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
        caption: "Which pages became revenue",
        duration: 4200,
        view: (
          <Report
            scene="pipeline"
            app={analytics(["Pipeline", "Attribution"])}
            title="Organic search, joined to the CRM"
            range="Two quarters"
            filters={["Organic search", "First touch or influenced"]}
            kpis={[
              { label: "Demo requests from organic", value: 312, from: 188, delta: "+124" },
              { label: "Pipeline sourced", value: 1420000, from: 810000, prefix: "$", delta: "+$610,000" },
              { label: "Organic sign-ups activated", value: 228, from: 131, suffix: " of 405" },
            ]}
            chart={{
              label: "Organic demo requests per week",
              series: [7, 8, 7, 9, 9, 10, 11, 12, 12, 13, 14, 14, 15, 16, 16, 17],
              compare: [7, 7, 8, 7, 8, 8, 7, 8, 8, 9, 8, 8, 9, 9, 8, 9],
              compareLabel: "Prior two quarters",
              xs: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
              mark: { i: 5, text: "Integration pages rebuilt" },
            }}
            table={{
              head: ["Page type", "Pipeline", "Change"],
              rows: [
                { label: "Integration", value: "$612,000", delta: "+$318,000" },
                { label: "Comparison", value: "$455,000", delta: "+$201,000" },
                { label: "Problem-led article", value: "$353,000", delta: "+$91,000" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A four-clinic primary and urgent care group: location pages, a clinical review process, and tracking that keeps health details out. */
  "seo/healthcare": {
    tagline: "Accurate, then visible.",
    label: "SEO demonstration: a clinic group's pages, its map visibility and its appointment requests",
    identity: { mark: "A", name: "Ashcombe Health", line: "Columbus, Ohio · four clinics", color: "#2f5d7c" },
    scenes: [
      {
        key: "pages",
        label: "Pages",
        caption: "Location, provider and condition pages",
        duration: 4600,
        view: (
          <Audit
            scene="pages"
            plain
            app={crawl(["Locations", "Providers", "Conditions"])}
            title="Patient-facing pages"
            meta="612 pages read"
            score={{ from: 41, to: 84, label: "Pages ready to rank" }}
            rows={[
              { path: "Westerville clinic page", kind: "Location", issue: "Hours in an image; no insurance list", fix: "Hours, insurers and parking as text", at: 900, open: "Problem" },
              { path: "38 provider pages", kind: "Provider", issue: "No languages or new-patient status", fix: "Pulled from the scheduling roster", at: 1350, open: "Problem" },
              { path: "Shingles: symptoms and care", kind: "Condition", issue: "No clinical review shown", fix: "Physician review and date on the page", at: 1800, open: "Problem" },
              { path: "Booking form tag", kind: "Tracking", issue: "Sends the visit reason to analytics", fix: "Removed; only a booked event counts", at: 2250, tone: "bad", open: "Risk" },
              { path: "Urgent care wait times", kind: "Location", issue: "Not on the Hilliard page", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Clinics", items: [{ k: "Westerville", v: "Primary, urgent" }, { k: "Hilliard", v: "Urgent" }, { k: "Grandview", v: "Primary" }, { k: "Gahanna", v: "Primary, urgent" }] }}
          />
        ),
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
            before={ranks(9, 2.4, 1)}
            after={ranks(1, 1.1, 1)}
            at={700}
            keywords={["urgent care near me", "walk in clinic", "x-ray urgent care", "pediatric urgent care"]}
            summary={{ label: "Grid points in the top three", from: 4, to: 23 }}
          />
        ),
      },
      {
        key: "requests",
        label: "Requests",
        caption: "Appointment requests by clinic",
        duration: 4200,
        view: (
          <Report
            scene="requests"
            app={analytics(["Locations", "Calls"])}
            title="Appointment requests from search"
            range="Last 12 weeks"
            filters={["Organic and map", "No health details collected"]}
            kpis={[
              { label: "Appointment requests", value: 1864, from: 1190, delta: "+674" },
              { label: "Profile calls", value: 2310, from: 1655, delta: "+655" },
              { label: "Condition pages reviewed", value: 142, from: 31, suffix: " of 150" },
            ]}
            chart={{
              label: "Requests per week, all clinics",
              series: [98, 101, 97, 104, 112, 125, 131, 140, 146, 152, 158, 163],
              compare: [97, 99, 98, 100, 99, 101, 100, 102, 101, 100, 103, 102],
              compareLabel: "Same weeks last year",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Location pages relaunched" },
            }}
            table={{
              head: ["Clinic", "Requests", "Change"],
              rows: [
                { label: "Westerville", value: "612", delta: "+241" },
                { label: "Gahanna", value: "498", delta: "+188" },
                { label: "Hilliard", value: "421", delta: "+163" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A CPA firm with two offices: practice areas with depth, partners who can be found, and inquiries traced to engagements. */
  "seo/professional-services": {
    tagline: "Expertise, on the page.",
    label: "SEO demonstration: an accounting firm's practice pages, a search it now wins and the inquiries it brought",
    identity: { mark: "B", name: "Brask & Weller CPAs", line: "Denver and Boulder", color: "#3b3f6b" },
    scenes: [
      {
        key: "practice",
        label: "Practice",
        caption: "Pages that pass the expertise check",
        duration: 4600,
        view: (
          <Audit
            scene="practice"
            plain
            app={crawl(["Practice areas", "People", "Offices"])}
            title="Practice areas and people"
            meta="186 pages read"
            score={{ from: 38, to: 79, label: "Practice depth" }}
            rows={[
              { path: "Cost segregation studies", kind: "Practice area", issue: "Two paragraphs; no process or fit", fix: "Who qualifies, the study, the deliverable", at: 900, open: "Problem" },
              { path: "Partner bios (9)", kind: "People", issue: "No credentials, sectors or articles", fix: "Licenses, industries and their writing", at: 1350, open: "Problem" },
              { path: "Boulder office", kind: "Office", issue: "Shares the Denver address in markup", fix: "Its own page, hours and map", at: 1800, open: "Problem" },
              { path: "Selling a dental practice: taxes", kind: "Insight", issue: "No author; links nowhere", fix: "Partner byline; links to the service", at: 2250, open: "Problem" },
              { path: "R&D tax credit", kind: "Practice area", issue: "Missing for a searched service", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Firm", items: [{ k: "Practice areas", v: "14" }, { k: "Partners", v: "9" }, { k: "Offices", v: "2" }, { k: "Insights", v: "121" }] }}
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
        caption: "Inquiries that became engagements",
        duration: 4200,
        view: (
          <Report
            scene="inquiries"
            app={analytics(["Inquiries", "Engagements"])}
            title="Organic inquiries, matched to engagements"
            range="Last 6 months"
            filters={["Organic search", "Qualified by intake"]}
            kpis={[
              { label: "Qualified inquiries", value: 146, from: 83, delta: "+63" },
              { label: "Became engagements", value: 51, from: 24, delta: "+27" },
              { label: "Entrances to bios", value: 3920, from: 1410, delta: "+2,510" },
            ]}
            chart={{
              label: "Qualified inquiries per month",
              series: [13, 14, 16, 19, 23, 26, 28, 30],
              compare: [12, 13, 14, 13, 14, 14, 13, 14],
              compareLabel: "Prior period",
              xs: ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"],
              mark: { i: 2, text: "Bios rebuilt" },
            }}
            table={{
              head: ["Practice area", "Inquiries", "Engaged"],
              rows: [
                { label: "Cost segregation", value: "38", delta: "17" },
                { label: "Practice sales", value: "29", delta: "11" },
                { label: "Multi-state payroll", value: "24", delta: "8" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A plumbing company across the East Valley: town pages with real jobs, a complete profile, booked jobs by town. */
  "seo/home-services": {
    tagline: "Booked, not ranked.",
    label: "SEO demonstration: a plumbing company's town pages, its business profile and booked jobs by town",
    identity: { mark: "D", name: "Dunmarra Plumbing", line: "Mesa, Chandler and Gilbert, Arizona", color: "#1d4e89" },
    scenes: [
      {
        key: "towns",
        label: "Towns",
        caption: "Town pages built from real jobs",
        duration: 4600,
        view: (
          <Audit
            scene="towns"
            plain
            app={crawl(["Services", "Towns", "Calls"])}
            title="Service and town pages"
            meta="74 pages read"
            score={{ from: 29, to: 77, label: "Pages with local proof" }}
            rows={[
              { path: "Chandler, Gilbert and Mesa", kind: "Town pages", issue: "Same paragraph, names swapped", fix: "Each town's jobs, permits and photos", at: 900, open: "Problem" },
              { path: "Tankless water heaters", kind: "Service", issue: "No page; booked from the homepage", fix: "Sizing, hard water notes, financing", at: 1350, open: "Gap" },
              { path: "Emergency plumbing", kind: "Service", issue: "Phone number below the fold", fix: "Tap to call, open now, arrival window", at: 1800, open: "Problem" },
              { path: "Call tracking numbers", kind: "Citations", issue: "Three numbers listed across directories", fix: "One main line; tracking on the site", at: 2250, open: "Problem" },
              { path: "Water softener installs", kind: "Seasonal", issue: "Page goes live after demand starts", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Service area", items: [{ k: "Towns", v: "9" }, { k: "Services", v: "16" }, { k: "Jobs logged", v: "2,940" }, { k: "Reviews", v: "611" }] }}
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
        caption: "Booked jobs by town",
        duration: 4200,
        view: (
          <Report
            scene="jobs"
            app={analytics(["Jobs", "Calls"])}
            title="Booked jobs from search, from the field service system"
            range="Last 12 weeks"
            filters={["Organic and map", "Booked, not just called"]}
            kpis={[
              { label: "Booked jobs", value: 486, from: 301, delta: "+185" },
              { label: "Profile calls", value: 1240, from: 870, delta: "+370" },
              { label: "Average ticket", value: 1380, from: 1120, prefix: "$", delta: "+$260" },
            ]}
            chart={{
              label: "Booked jobs per week",
              series: [24, 25, 26, 29, 33, 37, 40, 42, 44, 46, 48, 50],
              compare: [24, 25, 24, 26, 25, 26, 27, 26, 27, 26, 27, 28],
              compareLabel: "Same weeks last year",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Town pages relaunched" },
            }}
            table={{
              head: ["Town", "Booked jobs", "Change"],
              rows: [
                { label: "Mesa", value: "171", delta: "+62" },
                { label: "Chandler", value: "148", delta: "+59" },
                { label: "Gilbert", value: "122", delta: "+47" },
              ],
            }}
          />
        ),
      },
    ],
  },
};
