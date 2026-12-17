import { Ads, SideList } from "../windows/Ads";
import { ProductUI, Regions } from "../windows/Art";
import { Audit } from "../windows/Audit";
import { Board } from "../windows/Board";
import { Brand } from "../windows/Brand";
import { Builder } from "../windows/Builder";
import { Credit } from "../windows/Credit";
import { Test } from "../windows/Experiment";
import { Report } from "../windows/Report";
import { Run } from "../windows/Run";
import { Icon, Mark } from "../windows/ui";
import { analytics, crawl } from "./combos-seo";
import { adsApp, runApp } from "./helpers";
import type { Demo } from "./types";

/*
 * The six solutions, each set in one fictional business: what the work
 * looks like in the tools it happens in. Every business is fictional.
 */

const tracker = (nav = ["Board", "Timeline", "Docs"]) => ({ name: "Projects", mark: <Mark slug="linear" size={16} />, nav });

export const SOLUTION_DEMOS: Record<string, Demo> = {
  /* An industrial pump maker: keep what the old site earns, rebuild as a system, launch and watch. */
  "website-redesign": {
    tagline: "Keep what it earns.",
    label: "Website redesign demonstration: a pump manufacturer's old site audited, the new templates built and the launch measured",
    identity: { mark: "V", name: "Velloran Pumps", line: "velloran.example", color: "#1e4f7a" },
    scenes: [
      {
        key: "audit",
        label: "Audit",
        caption: "What the current site earns",
        duration: 4600,
        view: (
          <Audit
            scene="audit"
            done="Decided"
            plain
            app={crawl(["Pages", "Links", "Conversions"])}
            title="What the current site earns"
            meta="1,940 URLs · 12 months of data"
            score={{ from: 0, to: 312, label: "Pages that must survive", max: 400 }}
            rows={[
              { path: "Pump selection guide", kind: "Guide", issue: "Brings 1 in 5 quote requests", fix: "Kept; rebuilt as a selector", at: 900, open: "Earns" },
              { path: "Model spec sheets (PDF)", kind: "Downloads", issue: "180 sites link to them", fix: "Kept at the same URLs", at: 1350, open: "Earns" },
              { path: "News archive, 2011 to 2018", kind: "Content", issue: "No visits, no links", fix: "Retired, with redirects", at: 1800, open: "Retire" },
              { path: "Request a quote", kind: "Form", issue: "14 fields; half abandon", fix: "Five fields; the rest after contact", at: 2250, open: "Fix" },
              { path: "Distributor locator", kind: "Tool", issue: "Heavily used; slow on phones", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Inventory", items: [{ k: "Pages", v: "1,940" }, { k: "With links", v: "286" }, { k: "With conversions", v: "71" }, { k: "Page types", v: "9" }] }}
          />
        ),
      },
      {
        key: "build",
        label: "Build",
        caption: "A system, not pages",
        duration: 5200,
        view: (
          <Builder
            app={{ name: "Site editor", mark: <Icon name="layers" size={16} />, nav: ["Pages", "Templates", "Blocks"] }}
            page={{
              brand: { name: "Velloran", color: "#1e4f7a" },
              nav: ["Pumps", "Industries", "Support"],
              h1: "Centrifugal pumps for water treatment",
              sub: "Select by flow, head and fluid. Spec sheets for every model.",
              cta: "Request a quote",
              visual: <ProductUI color="#1e4f7a" />,
              blocks: [
                { title: "Selector", body: "Flow and head to a shortlist." },
                { title: "Spec sheets", body: "Same links as before." },
              ],
              added: { title: "Models in this range", cells: [{ k: "VP-40", v: "40 gpm" }, { k: "VP-120", v: "120 gpm", note: "Most quoted" }, { k: "VP-300", v: "300 gpm" }] },
            }}
            library={["Hero", "Selector", "Model table", "Spec downloads", "Case note", "Distributor map"]}
            drag={{ block: "Model table", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "Product range" }, { k: "Used by", v: "14 ranges" }, { k: "Old URL", v: "Redirect mapped" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "launch",
        label: "Launch",
        caption: "After launch, measured",
        duration: 4200,
        view: (
          <Report
            scene="launch"
            app={analytics(["Launch", "Pages"])}
            title="Eight weeks either side of launch"
            range="16 weeks"
            filters={["All traffic", "Quote requests"]}
            kpis={[
              { label: "Quote requests", value: 412, from: 266, delta: "+146" },
              { label: "Organic visits", value: 38400, from: 37100, delta: "Held through launch" },
              { label: "Broken links found", value: 0, from: 214, delta: "−214", tone: "good" },
            ]}
            chart={{
              label: "Quote requests per week",
              series: [32, 33, 34, 33, 34, 33, 35, 34, 41, 46, 49, 52, 54, 55, 57, 58],
              compare: [32, 33, 33, 34, 33, 34, 33, 34, 34, 33, 34, 35, 34, 34, 35, 34],
              compareLabel: "Same weeks last year",
              xs: ["Aug", "Sep", "Oct", "Nov"],
              mark: { i: 8, text: "New site live" },
            }}
            table={{
              head: ["Page type", "Quote requests", "Change"],
              rows: [
                { label: "Product range", value: "188", delta: "+71" },
                { label: "Selector", value: "126", delta: "+52" },
                { label: "Industry pages", value: "98", delta: "+23" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A regional insurer: positioning first, then the identity, then a rollout across every touchpoint. */
  rebrand: {
    tagline: "Then what they see.",
    label: "Rebrand demonstration: a regional insurer's positioning, its new identity and the rollout",
    identity: { mark: "M", name: "Marrowby Mutual", line: "Home and auto insurance", color: "#21463d" },
    scenes: [
      {
        key: "diagnose",
        label: "Diagnose",
        caption: "What needs to change",
        duration: 4600,
        view: (
          <Audit
            scene="diagnose"
            done="Agreed"
            plain
            app={{ name: "Brand audit", mark: <Mark slug="notion" size={16} />, nav: ["Findings", "Interviews", "Competitors"] }}
            title="What people understand today"
            meta="24 interviews · 6 competitors"
            score={{ from: 0, to: 5, label: "Decisions agreed", max: 5 }}
            rows={[
              { path: "“Old-fashioned, but they pay claims”", kind: "Customers", issue: "Trust is high; relevance is low", fix: "Keep the trust; say why it's earned", at: 900, open: "Finding" },
              { path: "Agents describe it six ways", kind: "Agents", issue: "No shared story", fix: "One narrative, three proof points", at: 1350, open: "Finding" },
              { path: "Name is fine; the mark isn't", kind: "Identity", issue: "Unreadable at app-icon size", fix: "Keep the name; redraw the mark", at: 1800, open: "Decision" },
              { path: "Competitors all use blue", kind: "Market", issue: "Category sameness", fix: "A green that's ours", at: 2250, open: "Decision" },
              { path: "Claims letters", kind: "Voice", issue: "Read like legal notices", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Heard from", items: [{ k: "Policyholders", v: "12" }, { k: "Agents", v: "8" }, { k: "Staff", v: "4" }, { k: "Competitors read", v: "6" }] }}
          />
        ),
      },
      {
        key: "identity",
        label: "Identity",
        caption: "The identity, applied",
        duration: 5000,
        view: (
          <Brand
            app={{ name: "Brand system", mark: <Icon name="layers" size={16} />, nav: ["Identity", "Components", "Guidelines"] }}
            before={{ name: "MARROWBY MUTUAL", color: "#22407a", serif: true, palette: ["#22407a", "#8a96ad", "#c9cfda", "#f2f2f2"], type: "Times, Arial" }}
            after={{ name: "Marrowby", color: "#21463d", palette: ["#21463d", "#7fb08f", "#e9dcc4", "#f7f4ee"], type: "One sans family, two weights" }}
            line="Insurance from neighbors who pay what they promise."
            at={700}
            touch={["Website header", "App icon", "Agent's card", "Social profile"]}
          />
        ),
      },
      {
        key: "rollout",
        label: "Rollout",
        caption: "Planned, then run",
        duration: 4600,
        view: (
          <Board
            app={tracker()}
            title="Rollout"
            meta="Agents first, then customers"
            columns={[
              { name: "Ready", cards: [
                { title: "Agent kit and talk track", owner: "Brand lead", status: { text: "Ready" } },
                { title: "Claims letter templates", owner: "Claims ops", status: { text: "Ready" } },
              ] },
              { name: "Launching", cards: [
                { title: "Website and app", owner: "Digital", status: { text: "Staging", tone: "info" }, change: { at: 1600, text: "Live" } },
                { title: "Agent office signs", owner: "Facilities", arrive: 1100, status: { text: "Ordered", tone: "info" } },
              ] },
              { name: "Later", cards: [
                { title: "Policy documents", owner: "Underwriting", note: "At each renewal" },
                { title: "Vehicle decals", owner: "Facilities", leave: 1100 },
              ] },
            ]}
            side={{ title: "Rollout rules", items: [{ k: "Agents hear first", v: "Yes" }, { k: "Old stock", v: "Used up" }, { k: "Guidelines", v: "Published" }] }}
          />
        ),
      },
    ],
  },

  /* HR software: qualification agreed with sales, routing in the CRM, pipeline as the measure. */
  "lead-generation": {
    tagline: "More become pipeline.",
    label: "Lead generation demonstration: an HR software company's lead routing, its pipeline board and pipeline by program",
    identity: { mark: "C", name: "Cindral", line: "cindral.example", color: "#7c3aed" },
    scenes: [
      {
        key: "route",
        label: "Route",
        caption: "Qualified, then routed",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs on each demo request"
            trigger={{ app: <Icon name="doc" size={15} />, label: "Demo request", title: "Head of People, 420 employees", from: "Logistics company, Ohio", lines: ["Uses spreadsheets for reviews", "Asked about payroll sync", "Came from the comparison page"] }}
            steps={[
              { icon: <Icon name="search" size={14} />, label: "Check the profile", detail: "Size, industry and role match the agreed profile", at: 800, done: "Fits" },
              { icon: <Icon name="users" size={14} />, label: "Find the account", detail: "Existing account; owned by the Midwest rep", at: 1400, done: "Matched" },
              { icon: <Icon name="calendar" size={14} />, label: "Offer times", detail: "The rep's calendar, within one business day", at: 2000, done: "Booked" },
            ]}
            result={{ app: <Mark slug="hubspot" size={14} />, label: "CRM", title: "Sales-qualified lead", fields: [{ k: "Owner", v: "Midwest account executive" }, { k: "Source", v: "Organic, comparison page" }, { k: "Stage", v: "Meeting booked", at: 2500 }] }}
            approve={{ who: "Sales lead", action: "Accept lead", done: "Accepted", rule: "Sales accepts or returns every lead with a reason", at: 2900 }}
          />
        ),
      },
      {
        key: "pipeline",
        label: "Pipeline",
        caption: "Leads that move",
        duration: 4600,
        view: (
          <Board
            app={{ name: "Deals", mark: <Mark slug="hubspot" size={16} />, nav: ["Pipeline", "Forecast", "Reports"] }}
            title="New business pipeline"
            meta="This quarter"
            columns={[
              { name: "Meeting booked", note: "$410,000", cards: [
                { title: "Logistics company, Ohio", note: "420 employees", owner: "Midwest AE", arrive: 900 },
                { title: "Dental group, Arizona", note: "180 employees", owner: "West AE" },
              ] },
              { name: "Qualified", note: "$620,000", cards: [
                { title: "Credit union, Georgia", note: "260 employees", owner: "South AE" },
                { title: "Food distributor, Iowa", note: "540 employees", owner: "Midwest AE", leave: 1700 },
              ] },
              { name: "Proposal", note: "$380,000", cards: [
                { title: "Food distributor, Iowa", note: "540 employees", owner: "Midwest AE", arrive: 1800, status: { text: "Sent", tone: "info" } },
                { title: "Hotel group, Florida", note: "900 employees", owner: "South AE", status: { text: "Sent", tone: "info" }, change: { at: 2600, text: "Signed" } },
              ] },
            ]}
          />
        ),
      },
      {
        key: "programs",
        label: "Programs",
        caption: "Measured on pipeline",
        duration: 4200,
        view: (
          <Report
            scene="programs"
            app={analytics(["Pipeline", "Programs"])}
            title="Pipeline by program"
            range="Two quarters"
            filters={["Sales-accepted only", "From the CRM"]}
            kpis={[
              { label: "Sales-accepted leads", value: 284, from: 162, delta: "+122" },
              { label: "Leads returned by sales", value: 41, from: 188, delta: "−147", tone: "good" },
              { label: "Pipeline", value: 3100000, from: 1700000, prefix: "$", delta: "+$1,400,000" },
            ]}
            chart={{
              label: "Sales-accepted leads per month",
              series: [24, 26, 25, 31, 38, 44, 49, 52],
              compare: [25, 24, 26, 25, 27, 26, 27, 28],
              compareLabel: "Prior two quarters",
              xs: ["Jan", "Mar", "May", "Jul"],
              mark: { i: 3, text: "Shared definition live" },
            }}
            table={{
              head: ["Program", "Pipeline", "Change"],
              rows: [
                { label: "Comparison and demo pages", value: "$1,240,000", delta: "+$620,000" },
                { label: "Paid search, high intent", value: "$980,000", delta: "+$410,000" },
                { label: "Account-based, top 200", value: "$880,000", delta: "+$370,000" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A meal-kit company: the real number first, waste found, a holdout before more spend. */
  "lower-acquisition-cost": {
    tagline: "Without starving growth.",
    label: "Acquisition cost demonstration: a meal-kit company's blended cost per customer, the waste in its spend and a holdout test",
    identity: { mark: "T", name: "Thimbleway", line: "thimbleway.example", color: "#9a3412" },
    scenes: [
      {
        key: "number",
        label: "Number",
        caption: "The real number, agreed",
        duration: 4200,
        view: (
          <Report
            scene="number"
            app={analytics(["Acquisition", "Payback"])}
            title="Blended cost per new customer, agreed with finance"
            range="Last 6 months"
            filters={["All spend, incl. discounts", "First orders only"]}
            kpis={[
              { label: "Blended cost per customer", value: 118, from: 64, prefix: "$", delta: "Platforms said $64", tone: "warn" },
              { label: "Months to pay back", value: 7.5, from: 3, decimals: 1, delta: "Target: 5", tone: "warn" },
              { label: "New customers", value: 9840, from: 9840, delta: "Last 6 months" },
            ]}
            chart={{
              label: "Blended cost per customer, monthly",
              series: [96, 101, 107, 112, 116, 118],
              compare: [62, 63, 64, 63, 65, 64],
              compareLabel: "What the platforms report",
              xs: ["Jun", "Aug", "Oct"],
              mark: { i: 3, text: "First-order discount raised" },
            }}
            table={{
              head: ["Cost line", "Per customer", "Share"],
              rows: [
                { label: "Paid media", value: "$71", delta: "Largest" },
                { label: "First-order discount", value: "$34", delta: "Rising" },
                { label: "Affiliates and creators", value: "$13", delta: "Flat" },
              ],
            }}
          />
        ),
      },
      {
        key: "waste",
        label: "Waste",
        caption: "Spend that adds nothing",
        duration: 4600,
        view: (
          <Ads
            scene="waste"
            app={adsApp()}
            account="Thimbleway · US"
            columns={["Goal", "New customers", "Spend"]}
            campaigns={[
              { name: "Retargeting: site visitors, 30 days", type: "Paid social", on: true, budget: "$2,100/day", goal: "Purchases", result: "1,420", cost: "$61,400", flip: 1100, note: "Most of these buyers were already in checkout; the holdout will confirm." },
              { name: "Brand search", type: "Search", on: true, budget: "$900/day", goal: "Purchases", result: "2,010", cost: "$24,800", edit: { at: 1700, field: "budget", to: "$400/day" } },
              { name: "Prospecting: video", type: "Paid social", on: true, budget: "$3,000/day", goal: "New customers", result: "1,880", cost: "$88,900" },
              { name: "Search: meal kit delivery", type: "Search", on: true, budget: "$1,400/day", goal: "New customers", result: "1,150", cost: "$39,700" },
            ]}
            side={<SideList title="Found so far" items={[{ k: "Overlapping retargeting", v: "$61,400", tone: "warn" }, { k: "Brand terms bid up", v: "$14,200", tone: "warn", at: 1800 }, { k: "Discount stacking", v: "$9,600", tone: "warn", at: 2200 }]} />}
          />
        ),
      },
      {
        key: "holdout",
        label: "Holdout",
        caption: "Tested before more is spent",
        duration: 4600,
        view: (
          <Test
            scene="holdout"
            app={{ name: "Experiments", mark: <Icon name="split" size={16} />, nav: ["Tests", "Regions", "Results"] }}
            name="Geo holdout: retargeting off in 12 regions"
            meta="6 weeks · 24 matched regions"
            a={{ label: "Retargeting on", art: <Regions on color="#9a3412" /> }}
            b={{ label: "Retargeting off", art: <Regions on={false} color="#9a3412" /> }}
            metric={{ label: "New customers per 10,000 households", a: 14.2, b: 13.9, decimals: 1, lowA: 13.1, highA: 15.3, lowB: 12.8, highB: 15.0, min: 11, max: 17 }}
            result={{ status: "No clear lift", text: "Turning retargeting off barely moved new customers. Its budget moves to prospecting tests.", at: 2400 }}
          />
        ),
      },
    ],
  },

  /* A furniture brand with stores and a site: tracking fixed, credit redrawn, causality tested. */
  "marketing-attribution": {
    tagline: "Enough to move budget.",
    label: "Attribution demonstration: a furniture brand's tracking audit, credit by channel under two models and a holdout test",
    identity: { mark: "T", name: "Tamsell Home", line: "Furniture · online and 9 stores", color: "#5b4636" },
    scenes: [
      {
        key: "tracking",
        label: "Tracking",
        caption: "The data, before the model",
        duration: 4600,
        view: (
          <Audit
            scene="tracking"
            plain
            app={{ name: "Measurement audit", mark: <Mark slug="googlesheets" size={16} />, nav: ["Tags", "Campaign links", "Consent"] }}
            title="Tracking, checked end to end"
            meta="42 checks"
            score={{ from: 19, to: 39, label: "Checks passing", max: 42 }}
            rows={[
              { path: "Purchase event", kind: "Analytics", issue: "Fires twice on the thank-you page", fix: "Deduplicated by order ID", at: 900, open: "Problem" },
              { path: "Campaign links", kind: "Links", issue: "31 spellings of “paid social”", fix: "One naming convention, enforced", at: 1350, open: "Problem" },
              { path: "Consent banner", kind: "Consent", issue: "Tags load before a choice", fix: "Tags wait for consent", at: 1800, open: "Problem" },
              { path: "Store sales", kind: "Offline", issue: "Not joined to online journeys", fix: "Loyalty ID joins them", at: 2250, open: "Problem" },
              { path: "Design consultations", kind: "CRM", issue: "Booked by phone; no source", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Sources", items: [{ k: "Site analytics", v: "Fixed" }, { k: "Ad platforms", v: "3" }, { k: "Store sales", v: "Joined" }, { k: "CRM", v: "In progress" }] }}
          />
        ),
      },
      {
        key: "credit",
        label: "Credit",
        caption: "Credit, redrawn",
        duration: 4600,
        view: (
          <Credit
            app={{ name: "Attribution", mark: <Icon name="chart" size={16} />, nav: ["Channels", "Paths", "Models"] }}
            title="Revenue credited by channel, last quarter"
            models={{ from: "Last click", to: "Position-based", at: 1300 }}
            rows={[
              { channel: "Brand search", a: 410, b: 250, aLabel: "$410k", bLabel: "$250k" },
              { channel: "Paid social", a: 120, b: 260, aLabel: "$120k", bLabel: "$260k" },
              { channel: "Email", a: 210, b: 170, aLabel: "$210k", bLabel: "$170k" },
              { channel: "Organic search", a: 140, b: 190, aLabel: "$140k", bLabel: "$190k" },
              { channel: "Showroom visit", a: 40, b: 120, aLabel: "$40k", bLabel: "$120k" },
            ]}
            paths={[
              { steps: ["Paid social", "Organic", "Showroom", "Brand search"], outcome: "Sofa, $3,400" },
              { steps: ["Email", "Brand search"], outcome: "Rug, $620" },
              { steps: ["Paid social", "Showroom", "Email"], outcome: "Dining set, $2,900" },
            ]}
          />
        ),
      },
      {
        key: "test",
        label: "Test",
        caption: "Causality, tested",
        duration: 4600,
        view: (
          <Test
            scene="test"
            app={{ name: "Experiments", mark: <Icon name="split" size={16} />, nav: ["Tests", "Regions", "Results"] }}
            name="Geo test: paid social paused in 8 markets"
            meta="5 weeks · 16 matched markets"
            a={{ label: "Paid social on", art: <Regions on color="#5b4636" /> }}
            b={{ label: "Paid social off", art: <Regions on={false} color="#5b4636" /> }}
            metric={{ label: "Revenue per 1,000 households", prefix: "$", a: 412, b: 351, lowA: 392, highA: 432, lowB: 331, highB: 371, min: 300, max: 460 }}
            result={{ status: "Clear lift", text: "Pausing paid social cost real revenue, more than last click credited. Its budget stays.", at: 2400 }}
          />
        ),
      },
    ],
  },

  /* Construction finance software entering a new segment: choices made, a plan the teams can run, the launch read weekly. */
  "go-to-market-strategy": {
    tagline: "Run from the first week.",
    label: "Go-to-market demonstration: a construction finance product's core choices, its launch plan and the first weeks' results",
    identity: { mark: "L", name: "Ledgerpine", line: "ledgerpine.example", color: "#166534" },
    scenes: [
      {
        key: "choices",
        label: "Choices",
        caption: "The core choices, made",
        duration: 4600,
        view: (
          <Board
            app={{ name: "Strategy", mark: <Mark slug="notion" size={16} />, nav: ["Choices", "Evidence", "Plan"] }}
            title="Go-to-market choices"
            meta="Specialty subcontractors"
            columns={[
              { name: "Open", cards: [
                { title: "Which segment first?", note: "Electrical, mechanical or concrete", owner: "CEO", leave: 1100 },
                { title: "Sell to owners or controllers?", owner: "Sales lead", leave: 1700 },
              ] },
              { name: "Decided", cards: [
                { title: "Electrical subs, 20 to 150 staff", note: "Most retainage pain in interviews", owner: "CEO", arrive: 1200, status: { text: "Decided", tone: "good" } },
                { title: "Controller buys; owner signs", note: "Demo for the controller first", owner: "Sales lead", arrive: 1800, status: { text: "Decided", tone: "good" } },
                { title: "Price per active project", owner: "Finance", status: { text: "Decided", tone: "good" } },
              ] },
            ]}
            side={{ title: "Evidence", items: [{ k: "Buyer interviews", v: "31" }, { k: "Win and loss reviews", v: "18" }, { k: "Competitors read", v: "7" }] }}
          />
        ),
      },
      {
        key: "plan",
        label: "Plan",
        caption: "A plan the teams can run",
        duration: 4600,
        view: (
          <Board
            app={tracker()}
            title="Launch plan: electrical subcontractors"
            meta="Owners named"
            columns={[
              { name: "Marketing", cards: [
                { title: "Retainage calculator page", owner: "Content", status: { text: "Building", tone: "info" }, change: { at: 1500, text: "Live" } },
                { title: "Search: retainage software", owner: "Paid media", status: { text: "Ready" } },
              ] },
              { name: "Sales", cards: [
                { title: "Controller demo script", owner: "Sales lead", status: { text: "Ready" } },
                { title: "Trade association list, 600", owner: "SDR team", arrive: 1100, status: { text: "Loaded", tone: "info" } },
              ] },
              { name: "Product", cards: [
                { title: "Lien waiver templates", owner: "Product", status: { text: "Beta", tone: "info" }, change: { at: 2200, text: "Shipped" } },
              ] },
            ]}
          />
        ),
      },
      {
        key: "read",
        label: "Read",
        caption: "Read weekly, adjusted",
        duration: 4200,
        view: (
          <Report
            scene="read"
            app={analytics(["Launch", "Segments"])}
            title="Electrical subcontractors, first eight weeks"
            range="8 weeks"
            filters={["New segment only", "From the CRM"]}
            kpis={[
              { label: "Demos held", value: 64, from: 0, delta: "Target 50" },
              { label: "Trials started", value: 29, from: 0, delta: "Target 25" },
              { label: "Paying customers", value: 11, from: 0, delta: "Target 8" },
            ]}
            chart={{
              label: "Demos held per week",
              series: [2, 4, 5, 7, 9, 11, 12, 14],
              compare: [5, 5, 6, 6, 7, 7, 7, 7],
              compareLabel: "Plan",
              xs: ["Week 1", "Week 4", "Week 8"],
              mark: { i: 3, text: "Calculator page live" },
            }}
            table={{
              head: ["Channel", "Demos", "Customers"],
              rows: [
                { label: "Trade association list", value: "26", delta: "5" },
                { label: "Search", value: "21", delta: "4" },
                { label: "Calculator page", value: "17", delta: "2" },
              ],
            }}
          />
        ),
      },
    ],
  },
};
