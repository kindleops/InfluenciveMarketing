import { Ads, FeedAd, SearchAd } from "../windows/Ads";
import { Credit } from "../windows/Credit";
import { PhoneApp, StillLife } from "../windows/Art";
import { Note, Phone } from "../windows/Aside";
import { Doc } from "../windows/Doc";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Run } from "../windows/Run";
import { Schedule } from "../windows/Schedule";
import { Sheet } from "../windows/Sheet";
import { Icon, Mark, Mono } from "../windows/ui";
import { adsApp, runApp } from "./helpers";
import { analytics } from "./combos-seo";
import type { Demo } from "./types";

/*
 * Paid media for four industries, each in the tools the work really runs
 * through: the product feed and the store's admin for retail, the CRM for
 * software, the dispatch board for a contractor, the compliance review for
 * a financial product. Every business here is fictional.
 */

export const PAID_DEMOS: Record<string, Demo> = {
  /* A running-shoe store: labels in the feed, campaigns split by margin, then revenue read for new customers only. */
  "paid-media/ecommerce": {
    film: "Shoe campaigns, split by margin",
    label: "Paid media demonstration: a shoe store’s product feed, its campaigns, and revenue by campaign type for new customers only",
    identity: { mark: "W", name: "Wendle", line: "wendle.example", color: "#c2410c" },
    scenes: [
      {
        key: "feed",
        label: "Feed",
        caption: "Margin and returns, as labels",
        duration: 5000,
        view: (
          <Sheet
            title="Wendle product feed · supplemental"
            head={["Product", "Margin band", "Return rate", "custom_label_0"]}
            widths={["minmax(0, 1.7fr)", "minmax(0, 0.9fr)", "minmax(0, 0.9fr)", "minmax(0, 1fr)"]}
            rows={[
              ["Trail Runner 4, women’s", "High", "Low", { v: "", to: "push", at: 1100, tone: "good", cue: true }],
              ["Road Tempo 2, men’s", "High", "Medium", { v: "", to: "push", at: 1500, tone: "good" }],
              ["Court Classic, white", "Low", "High", { v: "", to: "hold", at: 1900, tone: "warn" }],
              ["Trail Runner 3, clearance", "Low", "Low", { v: "", to: "clear", at: 2300 }],
              ["Recovery Slide", "Medium", "Low", { v: "", to: "steady", at: 2700 }],
              ["Road Tempo 2, wide", "High", "Low", { v: "", to: "push", at: 3100, tone: "good" }],
            ]}
            formulas={[
              { cell: "D2", text: '=IF(AND(B2="High", C2<>"High"), "push", …)', at: 0 },
              { cell: "D4", text: '=IF(C4="High", "hold", …)', at: 1900 },
            ]}
            tabs={["Labels", "Margin by SKU", "Returns"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Merchant Center", icon: "cart", color: "#1a73e8" }}
            title="Supplemental source processed"
            lines={[
              { k: "Products updated", v: "1,312", at: 2400 },
              { k: "custom_label_0", v: "4 values", at: 2700 },
              { k: "Disapproved", v: "0", tone: "good", at: 3000 },
            ]}
            status={{ text: "Processed", tone: "good", at: 3400 }}
          />
        ),
        asideAt: 1800,
      },
      {
        key: "campaigns",
        label: "Campaigns",
        caption: "Split by margin and role",
        duration: 4600,
        view: (
          <Ads
            scene="campaigns"
            app={adsApp()}
            account="Wendle · US"
            columns={["Goal", "Purchases", "Margin"]}
            total={{ label: "Margin after ads", value: 48600, from: 31200, prefix: "$", at: 2200 }}
            campaigns={[
              { name: "Shopping: high-margin road", type: "Shopping", on: true, budget: "$1,800/day", goal: "Margin", result: "1,140", cost: "$22,400" },
              { name: "Performance Max: core", type: "Performance Max", on: true, budget: "$2,400/day", goal: "Revenue", result: "1,602", cost: "$19,100", edit: { at: 1100, field: "goal", to: "Margin after returns" }, note: "Goal now counts margin after expected returns, from the feed’s labels." },
              { name: "Performance Max: clearance", type: "Performance Max", on: true, budget: "$900/day", goal: "Revenue", result: "688", cost: "$1,900", flip: 1700 },
              { name: "Search: brand", type: "Search", on: true, budget: "$300/day", goal: "Purchases", result: "940", cost: "$5,200" },
            ]}
            side={
              <FeedAd
                account="Wendle"
                color="#c2410c"
                line="Built for long Sundays. Trail Runner 4, now in wide."
                art={<StillLife kind="shoe" bg="#efe7dc" accent="#c2410c" />}
                cta="Shop now"
                caption="Paid social: creative beyond the catalog"
                swap={{ at: 2600, line: "Tested on the trail, not the treadmill. Free returns.", art: <StillLife kind="shoe" bg="#dfe6e2" accent="#2f6b57" /> }}
              />
            }
          />
        ),
      },
      {
        key: "customers",
        label: "New customers",
        caption: "Which campaigns find new buyers",
        duration: 5000,
        view: (
          <Credit
            app={adsApp("Ads reporting", ["Campaigns", "Attribution", "Customers"])}
            title="Revenue by campaign type, last 30 days"
            models={{ from: "All purchases", to: "New customers only", at: 1300 }}
            rows={[
              { channel: "Shopping, non-brand", a: 310, b: 196, aLabel: "$310k", bLabel: "$196k" },
              { channel: "Performance Max", a: 262, b: 104, aLabel: "$262k", bLabel: "$104k" },
              { channel: "Brand search", a: 224, b: 38, aLabel: "$224k", bLabel: "$38k" },
              { channel: "Retargeting", a: 181, b: 21, aLabel: "$181k", bLabel: "$21k" },
              { channel: "Paid social, prospecting", a: 138, b: 117, aLabel: "$138k", bLabel: "$117k" },
            ]}
            paths={[
              { steps: ["Paid social", "Shopping", "Email"], outcome: "First order, $148" },
              { steps: ["Brand search"], outcome: "Fourth order, $96" },
              { steps: ["Shopping", "Retargeting"], outcome: "First order, $212" },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Slack · #growth", icon: "chat", color: "#4a154b" }}
            title="Budget moves on new-customer revenue"
            lines={[
              { k: "Brand and retargeting", v: "Capped", at: 2600 },
              { k: "Shopping, non-brand", v: "Raised", tone: "good", at: 3000 },
              { k: "Judged on", v: "Margin after ads" },
            ]}
          />
        ),
        asideAt: 2300,
      },
    ],
  },

  /* Freight audit software: CRM stages back to the platforms, campaigns bid on opportunities, then the deal record. */
  "paid-media/b2b-saas": {
    film: "An ad click, followed to the deal",
    label: "Paid media demonstration: a software company’s CRM signals, campaigns and an opportunity record",
    identity: { mark: "S", name: "Stackmoor", line: "stackmoor.example", color: "#334e9e" },
    scenes: [
      {
        key: "signals",
        label: "Signals",
        caption: "CRM stages back to the platforms",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs on each stage change"
            trigger={{ app: <Mark slug="hubspot" size={16} />, label: "Deal stage changed", title: "Freight audit · 14 locations", from: "Opportunity owner", lines: ["Stage: Sales-qualified", "Source: Paid search", "Amount: $48,000"] }}
            steps={[
              { icon: <Icon name="link" size={14} />, label: "Match the first ad click", detail: "Click ID found on the original form", at: 800, done: "Matched" },
              { icon: <Icon name="bolt" size={14} />, label: "Send to search ads", detail: "Offline conversion: Sales-qualified, $48,000", at: 1400, done: "Sent" },
              { icon: <Icon name="users" size={14} />, label: "Send to LinkedIn", detail: "Conversions API: same stage and value", at: 2000, done: "Sent" },
              { icon: <Icon name="eye" size={14} />, label: "Check for duplicates", detail: "One conversion per deal and stage", at: 2600, done: "Clean" },
            ]}
            result={{ app: <Icon name="chart" size={14} />, label: "Conversion action", title: "Sales-qualified opportunity", fields: [{ k: "Counts", v: "One per deal" }, { k: "Value", v: "Deal amount" }, { k: "Window", v: "90 days from click", at: 3000 }] }}
            approve={{ who: "Revenue operations", action: "Approve mapping", done: "Mapping live", rule: "New conversion actions need sign-off", at: 3300 }}
          />
        ),
      },
      {
        key: "campaigns",
        label: "Campaigns",
        caption: "Bidding for opportunities",
        duration: 4600,
        view: (
          <Ads
            scene="campaigns"
            app={adsApp("Search ads", ["Campaigns", "Keywords", "Conversions"])}
            account="Stackmoor · North America"
            columns={["Goal", "Opportunities", "Cost"]}
            campaigns={[
              { name: "Search: freight audit software", type: "Search · exact and phrase", on: true, budget: "$650/day", goal: "Form fills", result: "31", cost: "$14,200", edit: { at: 1000, field: "goal", to: "Sales-qualified opp." }, note: "Bids now learn from deals the sales team accepted, not every form." },
              { name: "Search: alternatives and comparisons", type: "Search", on: true, budget: "$300/day", goal: "Sales-qualified opp.", result: "18", cost: "$6,900" },
              { name: "Search: broad logistics terms", type: "Search · broad", on: true, budget: "$400/day", goal: "Form fills", result: "2", cost: "$9,800", flip: 1700 },
              { name: "LinkedIn: target accounts", type: "Sponsored content", on: true, budget: "$500/day", goal: "Sales-qualified opp.", result: "12", cost: "$11,300" },
            ]}
            side={<SearchAd host="stackmoor.example" headline="Freight Audit Software | Catch Billing Errors Before You Pay" lines="Audit every carrier invoice against the rate you agreed. See a sample audit on your own lanes." sitelinks={["Sample audit", "Integrations", "Compare tools"]} />}
          />
        ),
      },
      {
        key: "pipeline",
        label: "Pipeline",
        caption: "The ad click, on the opportunity",
        duration: 5000,
        view: (
          <Record
            view="file"
            app={{ name: "Salesforce", mark: <Icon name="globe" size={16} />, color: "#0b5cab" }}
            person={{ name: "Theo R.", line: "VP Logistics · regional grocer, 14 DCs", initials: "TR", color: "#3e5c8a" }}
            props={[
              { k: "Lead source", v: "Paid search" },
              { k: "Campaign", v: "Search: freight audit software" },
              { k: "Click ID", v: "Captured" },
              { k: "Stage", v: "Discovery", to: "Qualified opportunity", at: 2400 },
            ]}
            timeline={[
              { icon: "search", title: "Clicked a search ad", when: "Feb 11", body: "freight audit software → /freight-audit" },
              { icon: "doc", title: "Downloaded the carrier invoice checklist", when: "Feb 11" },
              { icon: "calendar", title: "Discovery call held", when: "Feb 19", tone: "info", tag: "Meeting", at: 1200 },
              { icon: "bolt", title: "Stage sent back to the ad platforms", when: "Feb 19", tone: "good", tag: "Offline conversion", at: 2900 },
            ]}
            deal={{ label: "Opportunity", name: "Regional grocer · freight audit", stage: "Discovery", to: "Qualified", at: 2400, lines: [{ k: "Locations", v: "14 DCs" }, { k: "Source", v: "Paid search" }, { k: "Close date", v: "May 15" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Google Ads · Conversions", icon: "bolt", color: "#1a73e8" }}
            title="Offline conversion imported"
            lines={[
              { k: "Action", v: "Qualified opportunity", at: 3100 },
              { k: "Matched click", v: "Yes", tone: "good", at: 3300 },
            ]}
            status={{ text: "Recorded", tone: "good", at: 3500 }}
          />
        ),
        asideAt: 2700,
      },
    ],
  },

  /* An HVAC company: repair and replacement apart, every call matched, then the dispatch board. */
  "paid-media/home-services": {
    film: "Ad calls, matched to the jobs they booked",
    label: "Paid media demonstration: an HVAC company’s campaigns, call matching and tomorrow’s dispatch board",
    identity: { mark: "C", name: "Corbel Heating & Air", line: "Raleigh and Durham, North Carolina", color: "#a3361f" },
    scenes: [
      {
        key: "campaigns",
        label: "Campaigns",
        caption: "Repair and replacement apart",
        duration: 4600,
        view: (
          <Ads
            scene="campaigns"
            app={adsApp("Search ads", ["Campaigns", "Calls", "Locations"])}
            account="Corbel · Triangle"
            columns={["Goal", "Booked jobs", "Cost"]}
            campaigns={[
              { name: "Repair: AC not cooling", type: "Search · call assets", on: true, budget: "$420/day", goal: "Calls", result: "212", cost: "$9,800", edit: { at: 1000, field: "goal", to: "Booked jobs" }, note: "Calls count once the job is booked in the field service system." },
              { name: "Replacement: new AC system", type: "Search", on: true, budget: "$300/day", goal: "Booked estimates", result: "46", cost: "$7,100", edit: { at: 1600, field: "budget", to: "$520/day" } },
              { name: "Local Services Ads", type: "Local Services", on: true, budget: "$250/day", goal: "Booked jobs", result: "88", cost: "$5,400" },
              { name: "Search: brand", type: "Search", on: true, budget: "$60/day", goal: "Calls", result: "141", cost: "$900" },
            ]}
            side={<SearchAd host="corbel.example" headline="AC Repair in Raleigh | Techs Out Today" lines="Licensed technicians, upfront pricing before work starts. Call now or book online." sitelinks={["AC repair", "New AC systems", "Maintenance plans"]} />}
          />
        ),
      },
      {
        key: "calls",
        label: "Calls",
        caption: "Every call matched to a job",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs after each tracked call"
            trigger={{ app: <Icon name="phone" size={15} />, label: "Tracked call ended", title: "Repair: AC not cooling", from: "Caller in Cary, 4 min 12 s", lines: ["Answered by dispatch", "Keyword: ac not cooling cary", "Recording kept 90 days"] }}
            steps={[
              { icon: <Icon name="calendar" size={14} />, label: "Find the booking", detail: "Job created in field service, same phone number", at: 800, done: "Found" },
              { icon: <Icon name="bolt" size={14} />, label: "Report the booked job", detail: "Conversion sent with the job value", at: 1400, done: "Sent" },
              { icon: <Icon name="flag" size={14} />, label: "Check the other leads", detail: "Local Services lead: wrong service area", at: 2000, tone: "warn", done: "Flagged" },
            ]}
            result={{ app: <Icon name="list" size={14} />, label: "Field service", title: "Job #48213 · AC repair", fields: [{ k: "Scheduled", v: "Today, 2 to 4 pm" }, { k: "Ticket", v: "$640" }, { k: "Source", v: "Paid search, repair", at: 2600 }] }}
            approve={{ who: "Office manager", action: "Rate lead", done: "Lead rated", rule: "A lead is rated only after someone has heard the recording", at: 3000 }}
          />
        ),
      },
      {
        key: "jobs",
        label: "Jobs",
        caption: "Ad calls, on the board",
        duration: 5000,
        view: (
          <Schedule
            scene="jobs"
            app={{ name: "Dispatch board", mark: <Mono ch="C" color="#a3361f" />, color: "#a3361f" }}
            day="Tomorrow · Tue, Jul 14"
            cols={[
              { name: "Marcus L.", sub: "Raleigh · repair" },
              { name: "Dee W.", sub: "Durham · repair" },
              { name: "Install crew 1", sub: "Replacement" },
              { name: "Sam K.", sub: "Cary · repair" },
            ]}
            hours={["7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM"]}
            slots={[
              { col: 0, start: 0, len: 3, title: "AC not cooling", sub: "Ad call · Search: AC repair", c: 2, at: 1000, cue: true },
              { col: 1, start: 1, len: 2, title: "Maintenance", sub: "Member plan", c: 0 },
              { col: 2, start: 0, len: 10, title: "Heat pump replacement", sub: "Ad call · Replacement · North Hills", c: 2, at: 1800 },
              { col: 3, start: 2, len: 3, title: "Thermostat wiring", sub: "Referral", c: 0 },
              { col: 0, start: 4, len: 3, title: "Refrigerant leak", sub: "Google Profile", c: 1 },
              { col: 1, start: 4, len: 3, title: "AC not cooling", sub: "Ad call · Local Services", c: 2, at: 2600 },
              { col: 3, start: 6, len: 3, title: "Replacement estimate", sub: "Ad form · Cary", c: 2, at: 3300 },
            ]}
            open={{ label: "Open tech hours", from: 17, to: 5.5, decimals: 1 }}
          />
        ),
        aside: (
          <Phone
            contact="Corbel Heating & Air"
            sub="Appointment text"
            msgs={[
              { text: "Marcus will arrive between 7 and 9 AM for your AC repair. Reply C to confirm.", at: 1400 },
              { me: true, text: "C", at: 2300 },
            ]}
          />
        ),
        asideAt: 1200,
      },
    ],
  },

  /* A business checking app: claims reviewed with compliance, campaigns on funded accounts, then the cohorts. */
  "paid-media/fintech": {
    film: "Bank ads, judged by the accounts that were funded",
    label: "Paid media demonstration: a business banking app’s ad copy in compliance review, campaigns and cohorts",
    identity: { mark: "P", name: "Penmoss", line: "penmoss.example", color: "#1f4f46" },
    scenes: [
      {
        key: "claims",
        label: "Claims",
        caption: "Ad copy, through compliance",
        duration: 5200,
        view: (
          <Doc
            roomy
            title="Q3 ad copy · paid social and search"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["For review by compliance · partner bank disclosures attached"] },
              { kind: "h2", runs: ["Headline A"] },
              { kind: "p", runs: [{ del: "No fees, ever.", at: 1200 }, { ins: "No monthly fees.", at: 1400 }, " Fee schedule in the app."] },
              { kind: "h2", runs: ["Headline B"] },
              { kind: "p", runs: ["Business checking ", { del: "that’s FDIC insured", at: 2100 }, { ins: "with banking by our partner bank, Member FDIC", at: 2300 }, "."] },
              { kind: "h2", runs: ["Primary text"] },
              { kind: "p", runs: [{ del: "Open an account in minutes.", at: 3000 }, { ins: "Apply in minutes.", at: 3200 }, " Approval depends on verification."] },
            ]}
            comments={[
              { who: "Compliance", color: "#d7e6df", role: "Reviewer", text: "Wires and cash deposits carry fees, so “no fees, ever” is untrue. Monthly is accurate.", at: 900, resolve: 1900 },
              { who: "Compliance", color: "#d7e6df", role: "Reviewer", text: "The app is not a bank. Name the partner bank and keep Member FDIC.", at: 2000, resolve: 2900 },
              { who: "Compliance", color: "#d7e6df", role: "Reviewer", text: "Approved with these edits for search and paid social.", at: 3600 },
            ]}
          />
        ),
      },
      {
        key: "campaigns",
        label: "Campaigns",
        caption: "Optimized to funded accounts",
        duration: 4600,
        view: (
          <Ads
            scene="campaigns"
            app={adsApp()}
            account="Penmoss · US"
            columns={["Goal", "Funded", "Cost"]}
            campaigns={[
              { name: "Prospecting: new LLCs", type: "Paid social", on: true, budget: "$1,200/day", goal: "Sign-ups", result: "214", cost: "$31,800", edit: { at: 1000, field: "goal", to: "Funded accounts" }, note: "The platform now learns from accounts that passed verification and were funded." },
              { name: "Explainer video: how the account works", type: "Paid social · video", on: true, budget: "$500/day", goal: "Funded accounts", result: "96", cost: "$12,400" },
              { name: "Search: business checking app", type: "Search", on: true, budget: "$700/day", goal: "Funded accounts", result: "188", cost: "$17,600" },
              { name: "Retargeting: incomplete applications", type: "Paid social", on: true, budget: "$300/day", goal: "Sign-ups", result: "12", cost: "$8,100", flip: 1700 },
            ]}
            side={
              <FeedAd
                account="Penmoss"
                color="#1f4f46"
                line="Business checking with no monthly fees. Fee schedule in the app."
                art={<PhoneApp color="#1f4f46" rows={3} />}
                cta="Learn more"
                caption="Partner bank, Member FDIC"
              />
            }
          />
        ),
      },
      {
        key: "cohorts",
        label: "Cohorts",
        caption: "Paid cohorts, funded and active",
        duration: 4200,
        view: (
          <Report
            view="bars"
            scene="cohorts"
            app={analytics(["Cohorts", "Funnel"])}
            title="Paid cohorts after sign-up"
            range="Last 12 weeks"
            filters={["Paid channels", "From the account system"]}
            kpis={[
              { label: "Cost per funded account", value: 162, from: 241, prefix: "$", delta: "−$79", tone: "good" },
              { label: "Passed verification", value: 1480, from: 1210, suffix: " of 1,920" },
              { label: "Ads disapproved", value: 6, from: 41, delta: "−35", tone: "good" },
            ]}
            chart={{
              label: "Funded accounts",
              series: [58, 60, 59, 63, 70, 78, 84, 88, 91, 95, 97, 99],
              compare: [58, 57, 59, 58, 60, 59, 61, 60, 59, 61, 60, 62],
              compareLabel: "Before the change",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Goal moved to funded accounts" },
            }}
            table={{
              head: ["Cohort", "Funded", "First 30 days active"],
              rows: [
                { label: "Search", value: "1,020", delta: "812" },
                { label: "Explainer video", value: "540", delta: "431" },
                { label: "Prospecting", value: "1,260", delta: "902" },
              ],
            }}
          />
        ),
      },
    ],
  },
};
