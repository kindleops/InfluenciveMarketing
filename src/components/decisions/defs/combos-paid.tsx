import { Ads, FeedAd, SearchAd } from "../windows/Ads";
import { PhoneApp, StillLife } from "../windows/Art";
import { Audit } from "../windows/Audit";
import { Report } from "../windows/Report";
import { Run } from "../windows/Run";
import { Icon, Mark } from "../windows/ui";
import { analytics } from "./combos-seo";
import { adsApp, runApp } from "./helpers";
import type { Demo } from "./types";

/*
 * Paid media for a store, a software company, a heating and air company
 * and a banking app. Every business here is fictional.
 */

export const PAID_DEMOS: Record<string, Demo> = {
  /* A running shoe brand: the feed decides what the ads can say; campaigns split by margin. */
  "paid-media/ecommerce": {
    tagline: "Built from the catalog.",
    label: "Paid media demonstration: a running shoe brand's product feed, its campaigns and margin after ad spend",
    identity: { mark: "W", name: "Wendle", line: "wendle.example", color: "#c2410c" },
    scenes: [
      {
        key: "feed",
        label: "Feed",
        caption: "Fix the feed before the bids",
        duration: 4600,
        view: (
          <Audit
            scene="feed"
            plain
            app={{ name: "Merchant Center", mark: <Icon name="cart" size={16} />, nav: ["Products", "Diagnostics", "Feeds"] }}
            title="Product feed diagnostics"
            meta="1,312 products"
            score={{ from: 61, to: 93, label: "Products eligible" }}
            rows={[
              { path: "Trail Runner 4, women's", kind: "Title", issue: "No gender, size range or use", fix: "Brand, model, gender, terrain, drop", at: 900, open: "Problem" },
              { path: "41 colorways", kind: "Disapproved", issue: "Missing product identifiers", fix: "Codes mapped from the warehouse", at: 1350, open: "Problem" },
              { path: "Road Tempo 2", kind: "Price", issue: "Sale price differs from the page", fix: "Feed reads the live price", at: 1800, open: "Problem" },
              { path: "Sizes 13 and 14", kind: "Availability", issue: "Advertised while out of stock", fix: "Stock synced each hour", at: 2250, open: "Problem" },
              { path: "Lifestyle images", kind: "Images", issue: "Only white-background shots", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "This feed", items: [{ k: "Products", v: "1,312" }, { k: "Eligible", v: "1,220" }, { k: "Margin label", v: "Added" }, { k: "Returns label", v: "Added" }] }}
          />
        ),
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
            total={{ label: "Margin after ads, this week", value: 48600, from: 31200, prefix: "$", at: 2200 }}
            campaigns={[
              { name: "Shopping: high-margin road", type: "Shopping", on: true, budget: "$1,800/day", goal: "Margin", result: "1,140", cost: "$22,400" },
              { name: "Performance Max: core", type: "Performance Max", on: true, budget: "$2,400/day", goal: "Revenue", result: "1,602", cost: "$19,100", edit: { at: 1100, field: "goal", to: "Margin after returns" }, note: "Goal now counts margin after expected returns, from the feed's labels." },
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
        key: "margin",
        label: "Margin",
        caption: "Judged on margin, not clicks",
        duration: 4200,
        view: (
          <Report
            scene="margin"
            app={analytics(["Margin", "Customers"])}
            title="Contribution margin after ad spend"
            range="Last 12 weeks"
            filters={["All paid channels", "Non-brand"]}
            kpis={[
              { label: "Margin after ads", value: 412000, from: 268000, prefix: "$", delta: "+$144,000" },
              { label: "New-customer cost", value: 38, from: 54, prefix: "$", delta: "−$16", tone: "good" },
              { label: "Revenue per ad dollar", value: 4.6, from: 3.3, decimals: 1, prefix: "$", delta: "+$1.30" },
            ]}
            chart={{
              label: "Weekly margin after ads",
              series: [22, 23, 22, 25, 28, 31, 33, 35, 36, 37, 38, 39],
              compare: [22, 22, 23, 22, 23, 23, 22, 24, 23, 23, 24, 24],
              compareLabel: "Before the restructure",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Margin goal live" },
            }}
            table={{
              head: ["Campaign role", "Margin", "Change"],
              rows: [
                { label: "Prospecting", value: "$188,000", delta: "+$79,000" },
                { label: "Shopping", value: "$142,000", delta: "+$51,000" },
                { label: "Retargeting", value: "$82,000", delta: "+$14,000" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* Freight-audit software: the platforms learn from opportunities in the CRM, not form fills. */
  "paid-media/b2b-saas": {
    tagline: "Optimized to the deal.",
    label: "Paid media demonstration: a freight software company's CRM stages sent back to the ad platforms",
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
        caption: "Pipeline, not leads",
        duration: 4200,
        view: (
          <Report
            scene="pipeline"
            app={analytics(["Pipeline", "Channels"])}
            title="Pipeline created from paid"
            range="Two quarters"
            filters={["Paid search and LinkedIn", "From the CRM"]}
            kpis={[
              { label: "Paid pipeline", value: 2140000, from: 1180000, prefix: "$", delta: "+$960,000" },
              { label: "Cost per qualified opp.", value: 1240, from: 2210, prefix: "$", delta: "−$970", tone: "good" },
              { label: "Paid-sourced deals won", value: 19, from: 9, delta: "+10" },
            ]}
            chart={{
              label: "Paid pipeline per month",
              series: [15, 16, 15, 18, 22, 26, 29, 31],
              compare: [15, 15, 16, 15, 16, 15, 16, 16],
              compareLabel: "Prior two quarters",
              xs: ["Jan", "Mar", "May", "Jul"],
              mark: { i: 3, text: "Stage signals live" },
            }}
            table={{
              head: ["Channel", "Pipeline", "Change"],
              rows: [
                { label: "High-intent search", value: "$1,120,000", delta: "+$540,000" },
                { label: "LinkedIn target accounts", value: "$690,000", delta: "+$330,000" },
                { label: "Comparison search", value: "$330,000", delta: "+$90,000" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A heating and air company: repair and replacement split, calls tied to booked jobs. */
  "paid-media/home-services": {
    tagline: "Paid by the booked job.",
    label: "Paid media demonstration: a heating and air company's search campaigns, its calls matched to jobs and cost per booked job",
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
              { name: "Repair: AC not cooling", type: "Search · call ads", on: true, budget: "$420/day", goal: "Calls", result: "212", cost: "$9,800", edit: { at: 1000, field: "goal", to: "Booked jobs" }, note: "Calls count once the job is booked in the field service system." },
              { name: "Replacement: new AC system", type: "Search", on: true, budget: "$300/day", goal: "Booked estimates", result: "46", cost: "$7,100", edit: { at: 1600, field: "budget", to: "$520/day" } },
              { name: "Local Services Ads", type: "Local Services", on: true, budget: "$250/day", goal: "Booked jobs", result: "88", cost: "$5,400" },
              { name: "Search: brand", type: "Search", on: true, budget: "$60/day", goal: "Calls", result: "141", cost: "$900" },
            ]}
            side={<SearchAd host="corbelair.example" headline="AC Repair in Raleigh | Techs Out Today" lines="Licensed technicians, upfront pricing before work starts. Call now or book online." sitelinks={["AC repair", "New AC systems", "Maintenance plans"]} />}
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
            approve={{ who: "Office manager", action: "Dispute lead", done: "Dispute filed", rule: "Disputes need a recording that shows it was not a job", at: 3000 }}
          />
        ),
      },
      {
        key: "jobs",
        label: "Jobs",
        caption: "Cost per booked job",
        duration: 4200,
        view: (
          <Report
            scene="jobs"
            app={analytics(["Jobs", "Calls"])}
            title="Paid search, matched to booked jobs"
            range="Last 12 weeks"
            filters={["Paid search and Local Services", "Booked jobs only"]}
            kpis={[
              { label: "Booked jobs from paid", value: 618, from: 402, delta: "+216" },
              { label: "Cost per booked job", value: 71, from: 104, prefix: "$", delta: "−$33", tone: "good" },
              { label: "Paid calls answered", value: 1312, from: 1118, suffix: " of 1,380" },
            ]}
            chart={{
              label: "Booked jobs per week",
              series: [32, 33, 35, 34, 41, 47, 52, 55, 57, 58, 60, 61],
              compare: [32, 31, 33, 34, 33, 35, 34, 35, 33, 34, 35, 34],
              compareLabel: "Same weeks last year",
              xs: ["Jun", "Jul", "Aug"],
              mark: { i: 4, text: "Goal moved to booked jobs" },
            }}
            table={{
              head: ["Service", "Cost per job", "Change"],
              rows: [
                { label: "AC repair", value: "$58", delta: "−$29" },
                { label: "New AC system estimate", value: "$154", delta: "−$61" },
                { label: "Maintenance", value: "$41", delta: "−$12" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A small-business banking app: what each platform allows, approved claims, funded accounts as the goal. */
  "paid-media/fintech": {
    tagline: "Growth inside the lines.",
    label: "Paid media demonstration: a business banking app's approved claims, its campaigns and cost per funded account",
    identity: { mark: "P", name: "Penmoss", line: "penmoss.example", color: "#1f4f46" },
    scenes: [
      {
        key: "claims",
        label: "Claims",
        caption: "An approved claims library",
        duration: 4600,
        view: (
          <Audit
            scene="claims"
            done="Approved"
            plain
            app={{ name: "Claims library", mark: <Icon name="shield" size={16} />, nav: ["Claims", "Disclosures", "Platforms"] }}
            title="Ad claims, checked with compliance"
            meta="64 claims reviewed"
            score={{ from: 22, to: 58, label: "Claims approved for use" }}
            rows={[
              { path: "“No fees, ever”", kind: "Fees", issue: "Untrue: wires and cash deposits cost", fix: "“No monthly fees” with fee schedule link", at: 900, open: "Rejected" },
              { path: "“FDIC insured”", kind: "Banking", issue: "The app is not a bank", fix: "Banking by our partner bank, Member FDIC", at: 1350, open: "Rejected" },
              { path: "“Open an account in minutes”", kind: "Speed", issue: "True only when no documents are needed", fix: "“Apply in minutes”", at: 1800, open: "Changed" },
              { path: "Financial services verification", kind: "Platform", issue: "Not completed for two states", fix: "Filed; campaigns held there", at: 2250, open: "Pending" },
              { path: "“Earn more on idle cash”", kind: "Yield", issue: "Needs the rate and its terms", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "By platform", items: [{ k: "Search", v: "Verified" }, { k: "Paid social", v: "Verified" }, { k: "LinkedIn", v: "Verified" }, { k: "App stores", v: "In review" }] }}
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
              label: "Funded accounts per week",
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
