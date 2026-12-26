import { Ads, SideList } from "../windows/Ads";
import { Pump, Regions } from "../windows/Art";
import { Invite, Note } from "../windows/Aside";
import { Board } from "../windows/Board";
import { Brand } from "../windows/Brand";
import { Builder } from "../windows/Builder";
import { Events } from "../windows/Chat";
import { Console } from "../windows/Console";
import { Credit } from "../windows/Credit";
import { Doc } from "../windows/Doc";
import { Test } from "../windows/Experiment";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Run } from "../windows/Run";
import { Sheet } from "../windows/Sheet";
import { Icon, Mark } from "../windows/ui";
import { adsApp, reportApp, runApp } from "./helpers";
import type { Demo } from "./types";

/*
 * The six solutions, each as a film of the work in the tools it is done
 * in: a content inventory and Search Console for a redesign, the identity
 * and the messaging document for a rebrand, the CRM for lead generation,
 * the finance model for acquisition cost, the analytics debug stream for
 * attribution, the positioning document for go-to-market. Every business
 * here is fictional.
 */

const tracker = (nav = ["Board", "Timeline", "Docs"]) => ({ name: "Projects", mark: <Mark slug="linear" size={16} />, nav });

export const SOLUTION_DEMOS: Record<string, Demo> = {
  /* An industrial pump maker: what the old site earns, a page system, then the index after launch. */
  "website-redesign": {
    film: "An industrial site, counted, rebuilt and moved",
    label: "Website redesign demonstration: an industrial company’s content inventory, page system and index after launch",
    identity: { mark: "V", name: "Velloran Pumps", line: "velloran.example", color: "#1e4f7a" },
    scenes: [
      {
        key: "inventory",
        label: "Inventory",
        caption: "What the old site earns, kept",
        duration: 5000,
        view: (
          <Sheet
            title="Velloran content inventory · 1,140 URLs"
            head={["Old URL", "Clicks (12 mo)", "Quote requests", "Decision"]}
            widths={["minmax(0, 1.8fr)", "minmax(0, 0.9fr)", "minmax(0, 0.9fr)", "minmax(0, 1fr)"]}
            rows={[
              ["/products/centrifugal/vx-400", "8,412", "61", { v: "", to: "Keep, rebuild", at: 900, tone: "good", cue: true }],
              ["/datasheets/vx-400.pdf", "3,960", "9", { v: "", to: "Keep as page", at: 1400, tone: "good" }],
              ["/news/2014-trade-show", "12", "0", { v: "", to: "Retire, redirect", at: 1900, tone: "warn" }],
              ["/applications/wastewater", "5,230", "38", { v: "", to: "Keep, expand", at: 2400, tone: "good" }],
              ["/products/legacy/vx-300", "2,110", "14", { v: "", to: "Merge, redirect", at: 2900 }],
              ["/about/history", "640", "0", { v: "", to: "Keep", at: 3300, tone: "good" }],
              ["/support/spare-parts", "4,370", "27", { v: "", to: "Keep, rebuild", at: 3500, tone: "good" }],
              ["/news/new-warehouse", "9", "0", { v: "", to: "Retire, redirect", at: 3700, tone: "warn" }],
              ["/distributors", "1,890", "22", { v: "", to: "Keep", at: 3900, tone: "good" }],
            ]}
            formulas={[
              { cell: "D2", text: '=IF(B2>500, "Keep", "Review")', at: 0 },
              { cell: "D6", text: "301 to /pumps/vx-400", at: 2900 },
            ]}
            tabs={["Inventory", "Redirects", "Templates"]}
          />
        ),
      },
      {
        key: "build",
        label: "Build",
        caption: "One system for every page",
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
              visual: <Pump />,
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
        caption: "Indexed and redirected, checked",
        duration: 4800,
        view: (
          <Console
            scene="launch"
            site="velloran.example"
            mode="indexing"
            indexed={{ from: 620, to: 1010 }}
            excluded={{ from: 1840, to: 310 }}
            bars={[
              { ok: 60, no: 180 },
              { ok: 61, no: 182 },
              { ok: 62, no: 184 },
              { ok: 50, no: 150 },
              { ok: 74, no: 90 },
              { ok: 88, no: 52 },
              { ok: 96, no: 38 },
              { ok: 101, no: 31 },
            ]}
            reasons={[
              { reason: "Page with redirect (old URLs, on purpose)", source: "Website", from: 0, to: 262, at: 1100 },
              { reason: "Not found (404)", source: "Website", from: 1210, to: 9, at: 1700, tone: "good" },
              { reason: "Duplicate, Google chose different canonical", source: "Google systems", from: 430, to: 22, at: 2300, tone: "good" },
              { reason: "Blocked by robots.txt (staging)", source: "Website", from: 200, to: 17, at: 2900, tone: "good" },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Inbox · sales", icon: "mail", color: "#1e4f7a" }}
            title="Quote request: VX-400 for a lift station"
            lines={[
              { k: "Landing page", v: "/pumps/vx-400" },
              { k: "Came from", v: "Google · old datasheet URL", tone: "good" },
            ]}
            status={{ text: "New", tone: "info" }}
          />
        ),
        asideAt: 2600,
      },
    ],
  },

  /* A mutual insurer: the identity leads, the messaging is rewritten with the people who say it, then the rollout. */
  rebrand: {
    film: "An insurer’s new identity, from the mark to the rollout",
    label: "Rebrand demonstration: an insurer’s new identity, its messaging in review and the rollout",
    identity: { mark: "C", name: "Cradwell Mutual", line: "Home and auto insurance", color: "#21463d" },
    scenes: [
      {
        key: "identity",
        label: "Identity",
        caption: "The identity, applied",
        duration: 5000,
        view: (
          <Brand
            app={{ name: "Brand system", mark: <Icon name="layers" size={16} />, nav: ["Identity", "Components", "Guidelines"] }}
            before={{ name: "CRADWELL MUTUAL", color: "#22407a", serif: true, palette: ["#22407a", "#8a96ad", "#c9cfda", "#f2f2f2"], type: "Times, Arial" }}
            after={{ name: "Cradwell", color: "#21463d", palette: ["#21463d", "#7fb08f", "#e9dcc4", "#f7f4ee"], type: "One sans family, two weights" }}
            line="Insurance from neighbors who pay what they promise."
            at={700}
            touch={["Website header", "App icon", "Agent’s card", "Social profile"]}
          />
        ),
      },
      {
        key: "voice",
        label: "Voice",
        caption: "The message, said the new way",
        duration: 5200,
        view: (
          <Doc
            title="Cradwell messaging · agent talk track"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["Positioning: owned by members, priced for the long run"] },
              { kind: "h1", runs: ["What we say when someone asks why Cradwell"] },
              { kind: "p", runs: [{ del: "We’re the low-cost leader in home and auto.", at: 1200 }, { ins: "We’re owned by the people we insure, so we price for keeping you, not for this year’s quote.", at: 1400 }] },
              { kind: "h2", runs: ["On a claim"] },
              { kind: "p", runs: ["One adjuster from first call to check, ", { hi: "and a person answers the phone", at: 2600 }, "."] },
              { kind: "h2", runs: ["What we no longer say"] },
              { kind: "li", runs: [{ del: "“Cheapest rates in the state”", at: 3200 }] },
            ]}
            comments={[
              { who: "Agent council", color: "#d7e3dc", role: "12 agents", text: "We lose on price to the national carriers every time we lead with it. Members stay because claims are handled well.", at: 800, resolve: 2000 },
              { who: "Claims lead", color: "#e9dcc4", role: "Reviewer", text: "True for home and auto. Keep it to those lines.", at: 2400, reply: { who: "Brand lead", color: "#e4e2dc", text: "Scoped to home and auto.", at: 3400 } },
            ]}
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
                { title: "Call center script", owner: "Member service", status: { text: "Ready" }, more: true },
                { title: "Email signatures", owner: "IT", status: { text: "Ready" }, more: true },
              ] },
              { name: "Launching", cards: [
                { title: "Website and app", owner: "Digital", status: { text: "Staging", tone: "info" }, change: { at: 1600, text: "Live" } },
                { title: "Social profiles", owner: "Digital", status: { text: "Scheduled", tone: "info" }, more: true },
                { title: "Agent office signs", owner: "Facilities", arrive: 1100, status: { text: "Ordered", tone: "info" } },
              ] },
              { name: "Later", cards: [
                { title: "Policy documents", owner: "Underwriting", note: "At each renewal" },
                { title: "Vehicle decals", owner: "Facilities", note: "After the office signs", more: true },
                { title: "Agent office signs", owner: "Facilities", leave: 1100 },
              ] },
            ]}
            side={{ title: "Rollout rules", items: [{ k: "Agents hear first", v: "Yes" }, { k: "Old stock", v: "Used up" }, { k: "Guidelines", v: "Published" }] }}
          />
        ),
      },
    ],
  },

  /* HR software: qualified, then routed, then the record sales works from. */
  "lead-generation": {
    film: "A demo request, from the form to the deal",
    label: "Lead generation demonstration: an HR software company’s routing, a deal record and pipeline by program",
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
            trigger={{ app: <Icon name="doc" size={15} />, label: "Demo request", title: "Head of People, 420 employees", from: "Logistics company, Ohio", lines: ["Read the PTO accrual guide, from search", "Runs three shift patterns", "Asked if accrual can differ by site"] }}
            steps={[
              { icon: <Icon name="search" size={14} />, label: "Check the profile", detail: "Size, industry and role match the agreed profile", at: 800, done: "Fits" },
              { icon: <Icon name="users" size={14} />, label: "Find the owner", detail: "420 staff in Ohio: mid-market, Central", at: 1400, done: "Matched" },
              { icon: <Icon name="calendar" size={14} />, label: "Offer times", detail: "The rep’s calendar, within one business day", at: 2000, done: "Booked" },
            ]}
            result={{ app: <Mark slug="hubspot" size={14} />, label: "CRM", title: "Logistics company · 420 seats", fields: [{ k: "Owner", v: "Mid-market AE, Central" }, { k: "Source", v: "Search, PTO accrual guide" }, { k: "Stage", v: "Meeting booked", at: 2500 }] }}
            approve={{ who: "Sales lead", action: "Accept lead", done: "Accepted", rule: "Sales accepts or returns every lead with a reason", at: 2900 }}
          />
        ),
      },
      {
        key: "deal",
        label: "Deal",
        caption: "The context sales needs, on the record",
        duration: 5000,
        view: (
          <Record
            view="file"
            app={{ name: "HubSpot", mark: <Mark slug="hubspot" size={16} />, color: "#2d3e50" }}
            person={{ name: "Head of People", line: "Logistics company · 420 employees", initials: "HP", color: "#7c3aed" }}
            props={[
              { k: "Fit", v: "Ideal: 200–1,000 staff" },
              { k: "Program", v: "Search: PTO policy software" },
              { k: "Routed to", v: "Queue", to: "Mid-market AE, Central", at: 1500 },
              { k: "Lifecycle", v: "MQL", to: "Sales accepted", at: 2700 },
            ]}
            timeline={[
              { icon: "search", title: "Read the PTO accrual guide", when: "Tue", body: "From search, then the pricing page twice." },
              { icon: "doc", title: "Demo request with a real question", when: "Wed 9:10 AM", body: "We run three shift patterns. Can accrual differ by site?", tone: "info" },
              { icon: "calendar", title: "Meeting booked from the request", when: "Wed 9:52 AM", tone: "good", tag: "Booked", at: 1500 },
              { icon: "check", title: "Accepted by sales after the call", when: "Fri", tone: "good", at: 2700 },
            ]}
            deal={{ label: "Deal", name: "Logistics company · 420 seats", stage: "Meeting booked", to: "Qualified", at: 2900, lines: [{ k: "Program", v: "Search" }, { k: "Seats", v: "420" }, { k: "Next step", v: "Pilot at one site" }] }}
          />
        ),
        aside: <Invite title="Cindral demo · shift-based accrual" when="Wed · 2:00 to 2:30 PM" who={["Head of People", "Mid-market AE"]} at={1900} />,
        asideAt: 1400,
      },
      {
        key: "programs",
        label: "Programs",
        caption: "Measured on pipeline",
        duration: 4200,
        view: (
          <Report
            view="ledger"
            scene="programs"
            app={reportApp(["Pipeline", "Programs"])}
            title="Pipeline by program"
            range="Two quarters"
            filters={["Sales-accepted only", "From the CRM"]}
            kpis={[
              { label: "Sales-accepted leads", value: 284, from: 162, delta: "+122" },
              { label: "Leads returned by sales", value: 41, from: 188, delta: "−147", tone: "good" },
              { label: "Pipeline", value: 3100000, from: 1700000, prefix: "$", delta: "+$1,400,000" },
            ]}
            chart={{
              label: "Sales-accepted leads",
              series: [24, 26, 25, 31, 38, 44, 47, 49],
              compare: [19, 20, 19, 20, 21, 20, 21, 22],
              compareLabel: "Prior two quarters",
              xs: ["Jan", "Mar", "May", "Jul"],
              mark: { i: 2, text: "Shared definition live" },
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

  /* A meal kit brand: the real number in finance's model, spend that adds nothing, then a holdout. */
  "lower-acquisition-cost": {
    film: "One brand’s cost per customer, worked out and tested",
    label: "Acquisition cost demonstration: a direct-to-consumer brand’s cost model, wasted spend and a holdout test",
    identity: { mark: "T", name: "Thimbleway", line: "thimbleway.example", color: "#9a3412" },
    scenes: [
      {
        key: "number",
        label: "Number",
        caption: "The real number, in finance’s model",
        duration: 5000,
        view: (
          <Sheet
            title="Acquisition cost · agreed with finance"
            head={["Channel", "Spend", "New customers", "Cost each"]}
            widths={["minmax(0, 1.4fr)", "minmax(0, 1fr)", "minmax(0, 1fr)", "minmax(0, 1fr)"]}
            rows={[
              ["Paid social", "$412,000", "2,060", "$200"],
              ["Search: non-brand", "$188,000", "1,210", "$155"],
              ["Search: brand", "$96,000", { v: "1,840", to: "310", at: 1300, tone: "warn", cue: true }, { v: "$52", to: "$310", at: 1500, tone: "warn" }],
              ["Retargeting", "$140,000", { v: "1,120", to: "190", at: 2100, tone: "warn" }, { v: "$125", to: "$737", at: 2300, tone: "bad" }],
              ["Affiliates", "$64,000", "540", "$119"],
            ]}
            total={["Blended, new customers only", "$900,000", { v: "6,770", to: "4,310", at: 2900 }, { v: "$133", to: "$209", at: 3100, tone: "info" }]}
            formulas={[
              { cell: "C4", text: "=NewCustomers(brand) − returning − would-have-bought", at: 1300 },
              { cell: "D7", text: "=B7 / C7", at: 3100 },
            ]}
            tabs={["By channel", "Payback", "Assumptions"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Slack · #finance", icon: "chat", color: "#4a154b" }}
            who={{ name: "Controller", color: "#e9dcc4", when: "4:18 PM" }}
            title="$209 is the number we’ll plan on"
            body="Brand search and retargeting were counting returning customers as new. Agreed."
          />
        ),
        asideAt: 3200,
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
              { name: "Retargeting: site visitors, 30 days", type: "Paid social", on: true, budget: "$1,550/day", goal: "Purchases", result: "1,120", cost: "$140,000", flip: 1100, note: "Most of these buyers were already in checkout; the holdout will confirm." },
              { name: "Brand search", type: "Search", on: true, budget: "$1,050/day", goal: "Purchases", result: "1,840", cost: "$96,000", edit: { at: 1700, field: "budget", to: "$500/day" } },
              { name: "Prospecting: video", type: "Paid social", on: true, budget: "$4,600/day", goal: "New customers", result: "2,060", cost: "$412,000" },
              { name: "Search: meal kit delivery", type: "Search", on: true, budget: "$2,100/day", goal: "New customers", result: "1,210", cost: "$188,000" },
            ]}
            side={<SideList title="Found so far" items={[{ k: "Overlapping retargeting", v: "$140,000", tone: "warn" }, { k: "Brand terms bid up", v: "$14,200", tone: "warn", at: 1800 }, { k: "Discount stacking", v: "$9,600", tone: "warn", at: 2200 }]} />}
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

  /* A furniture retailer online and in nine stores: events checked as they fire, credit redrawn, then a geo test. */
  "marketing-attribution": {
    film: "One furniture sale and the channels that claim it",
    label: "Attribution demonstration: a furniture retailer’s tracking checked in the debug stream, credit by model and a geo test",
    identity: { mark: "T", name: "Tamsell Home", line: "Furniture · online and 9 stores", color: "#5b4636" },
    scenes: [
      {
        key: "tracking",
        label: "Tracking",
        caption: "Each event checked as it fires",
        duration: 5000,
        view: (
          <Events
            device="iPhone · Safari · Dallas"
            events={[
              { name: "page_view", when: "0:00", note: "/sofas/marlow-sectional", at: 300 },
              { name: "view_item", when: "0:04", note: "Marlow sectional, oat", at: 800 },
              { name: "store_appointment", when: "0:52", key: true, note: "Key event · Dallas store", at: 1500 },
              { name: "purchase", when: "–", tone: "bad", note: "Missing: in-store sales not imported", at: 2200 },
            ]}
            params={{
              title: "store_appointment · parameters",
              at: 1700,
              rows: [
                { k: "store_id", v: "DAL-02" },
                { k: "consent", v: "granted" },
                { k: "crm_lead_id", v: "Passed to CRM", tone: "good", at: 2400 },
                { k: "gclid / fbclid", v: "Kept", tone: "good", at: 2900 },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Point of sale import", icon: "card", color: "#5b4636" }}
            title="In-store sales, matched to leads"
            lines={[
              { k: "Matched by", v: "CRM lead and email" },
              { k: "Last 90 days", v: "1,284 sales", at: 3200 },
            ]}
            status={{ text: "Connected", tone: "good", at: 3500 }}
          />
        ),
        asideAt: 2800,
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
              { channel: "Brand search", a: 450, b: 250, aLabel: "$450k", bLabel: "$250k" },
              { channel: "Paid social", a: 120, b: 260, aLabel: "$120k", bLabel: "$260k" },
              { channel: "Email", a: 230, b: 170, aLabel: "$230k", bLabel: "$170k" },
              { channel: "Organic search", a: 150, b: 190, aLabel: "$150k", bLabel: "$190k" },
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
            a={{ label: "Paid social on", art: <Regions on count={16} color="#5b4636" /> }}
            b={{ label: "Paid social off", art: <Regions on={false} count={16} color="#5b4636" /> }}
            metric={{ label: "Revenue per 1,000 households", prefix: "$", a: 412, b: 351, lowA: 392, highA: 432, lowB: 331, highB: 371, min: 300, max: 460 }}
            result={{ status: "Clear lift", text: "Pausing paid social cost real revenue, more than last click credited. Its budget stays.", at: 2400 }}
          />
        ),
      },
    ],
  },

  /* Construction finance software entering a new segment: the positioning document, the plan, then the first read. */
  "go-to-market-strategy": {
    film: "A launch plan, from positioning to the first results",
    label: "Go-to-market demonstration: a software company’s positioning document, launch plan and first read",
    identity: { mark: "L", name: "Ledgerpine", line: "ledgerpine.example", color: "#166534" },
    scenes: [
      {
        key: "position",
        label: "Position",
        caption: "Who, what and against whom, decided",
        duration: 5200,
        view: (
          <Doc
            title="Positioning · electrical subcontractors"
            share="Share"
            blocks={[
              { kind: "h1", runs: ["Ledgerpine for electrical subcontractors"] },
              { kind: "h2", runs: ["Who it is for"] },
              { kind: "p", runs: ["Electrical subs with 20 to 150 field staff ", { del: "in any trade", at: 1100 }, { ins: "doing commercial work with retainage", at: 1300 }, "."] },
              { kind: "h2", runs: ["What they use today"] },
              { kind: "p", runs: ["Spreadsheets for pay applications and a general accounting package."] },
              { kind: "h2", runs: ["Why switch"] },
              { kind: "p", runs: [{ hi: "Retainage tracked per job and released on time", at: 2400 }, ", without a second spreadsheet."] },
              { kind: "h2", runs: ["Price"] },
              { kind: "p", runs: [{ del: "Per user", at: 3200 }, { ins: "Per active project", at: 3400 }] },
            ]}
            comments={[
              { who: "Head of sales", color: "#dbe8dd", role: "Sales", text: "Residential subs never closed in the pilot. Commercial with retainage did, all eight.", at: 800, resolve: 1900 },
              { who: "CFO", color: "#e9dcc4", role: "Finance", text: "Per project matches how they bid. Seat pricing punished field staff.", at: 2800, resolve: 3800 },
            ]}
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
                { title: "Webinar: retainage at closeout", owner: "Content", status: { text: "Scheduled", tone: "info" }, more: true },
                { title: "Email to pilot companies", owner: "Lifecycle", note: "Commercial subs only", more: true },
              ] },
              { name: "Sales", cards: [
                { title: "Controller demo script", owner: "Sales lead", status: { text: "Ready" } },
                { title: "Per-project price sheet", owner: "Finance", status: { text: "Ready" }, more: true },
                { title: "Trade association list, 600", owner: "SDR team", arrive: 1100, status: { text: "Loaded", tone: "info" } },
              ] },
              { name: "Product", cards: [
                { title: "Lien waiver templates", owner: "Product", status: { text: "Beta", tone: "info" }, change: { at: 2200, text: "Shipped" } },
                { title: "Sample job for the demo", owner: "Product", status: { text: "Ready" }, more: true },
                { title: "Import from spreadsheets", owner: "Engineering", status: { text: "Beta", tone: "info" }, more: true },
              ] },
            ]}
          />
        ),
      },
      {
        key: "read",
        label: "Read",
        caption: "Read early, adjusted",
        duration: 4200,
        view: (
          <Report
            view="bars"
            scene="read"
            app={reportApp(["Launch", "Segments"])}
            title="Electrical subcontractors, first eight weeks"
            range="8 weeks"
            filters={["New segment only", "From the CRM"]}
            kpis={[
              { label: "Demos held", value: 64, from: 0, delta: "Target 50" },
              { label: "Trials started", value: 29, from: 0, delta: "Target 25" },
              { label: "Paying customers", value: 11, from: 0, delta: "Target 8" },
            ]}
            chart={{
              label: "Demos held",
              series: [2, 4, 5, 7, 9, 11, 12, 14],
              compare: [5, 5, 6, 6, 7, 7, 7, 7],
              compareLabel: "Plan",
              xs: ["Week 1", "Week 4", "Week 8"],
              mark: { i: 3, text: "Calculator page live" },
            }}
            table={{
              head: ["Channel", "Demos", "Customers"],
              rows: [
                { label: "Trade association list", value: "26", delta: "5", tone: "plain" },
                { label: "Search", value: "21", delta: "4", tone: "plain" },
                { label: "Calculator page", value: "17", delta: "2", tone: "plain" },
              ],
            }}
          />
        ),
      },
    ],
  },
};
