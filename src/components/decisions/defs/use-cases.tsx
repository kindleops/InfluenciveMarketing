import { Ads, FeedAd } from "../windows/Ads";
import { PhoneApp, StillLife } from "../windows/Art";
import { Audit } from "../windows/Audit";
import { Board } from "../windows/Board";
import { Flow } from "../windows/Flow";
import { Report } from "../windows/Report";
import { Icon, Mark } from "../windows/ui";
import { analytics, crawl } from "./combos-seo";
import { adsApp } from "./helpers";
import type { Demo } from "./types";

/*
 * The six use cases, each set in one fictional business at the moment the
 * page describes. Every business is fictional.
 */

const tracker = (nav = ["Board", "Timeline", "Docs"]) => ({ name: "Projects", mark: <Mark slug="asana" size={16} />, nav });

export const USE_CASE_DEMOS: Record<string, Demo> = {
  /* A smart-home app shipping a new feature: waves, not a single day; adoption at week six. */
  "product-launch": {
    tagline: "Week six is what counts.",
    label: "Product launch demonstration: a home energy app's launch waves, the email to early users and adoption after launch",
    identity: { mark: "K", name: "Kestova", line: "Home energy app · kestova.example", color: "#0f766e" },
    scenes: [
      {
        key: "waves",
        label: "Waves",
        caption: "Launched in waves",
        duration: 4600,
        view: (
          <Board
            app={tracker()}
            title="Launch: solar forecast feature"
            meta="Three waves"
            columns={[
              { name: "Wave 1: beta users", cards: [
                { title: "In-app note and walkthrough", owner: "Product marketing", status: { text: "Sent" } },
                { title: "Feedback calls, 12 users", owner: "Product", status: { text: "Done" } },
              ] },
              { name: "Wave 2: all users", cards: [
                { title: "Email and push", owner: "Lifecycle", status: { text: "Scheduled", tone: "info" }, change: { at: 1500, text: "Sent" } },
                { title: "Help center article", owner: "Support", arrive: 1000, status: { text: "Published" } },
              ] },
              { name: "Wave 3: new buyers", cards: [
                { title: "Installer partner kit", owner: "Partnerships", note: "After wave 2 numbers" },
                { title: "Launch post and press", owner: "Comms", note: "Holds until adoption is clear" },
              ] },
            ]}
            side={{ title: "Launch question", items: [{ k: "Not", v: "How loud?" }, { k: "But", v: "Who uses it weekly?" }, { k: "Read at", v: "Week six" }] }}
          />
        ),
      },
      {
        key: "email",
        label: "Email",
        caption: "Wave two, by behavior",
        duration: 4800,
        view: (
          <Flow
            app={{ name: "Messaging", mark: <Icon name="mail" size={16} />, nav: ["Journeys", "Segments", "Templates"] }}
            name="Solar forecast: existing users"
            meta="62,400 users with panels"
            trigger="Feature turned on for the user"
            wait="Wait 3 days"
            split={{ label: "Opened the forecast?", at: 1400 }}
            yes={{ title: "Tip: set a charging window", note: "The second useful step" }}
            no={{ title: "What the forecast shows", note: "One screen, their own roof" }}
            preview={{
              from: "Kestova",
              subject: "Tomorrow looks sunny on your roof",
              art: <PhoneApp color="#0f766e" rows={3} />,
              lines: ["Your panels should make most of their power between 11 and 3.", "Run the dishwasher then and use your own power."],
              cta: "Open the forecast",
            }}
          />
        ),
      },
      {
        key: "adoption",
        label: "Adoption",
        caption: "Adoption, not attention",
        duration: 4200,
        view: (
          <Report
            scene="adoption"
            app={analytics(["Features", "Cohorts"])}
            title="Solar forecast, six weeks after launch"
            range="6 weeks"
            filters={["Users with panels", "Weekly active"]}
            kpis={[
              { label: "Used it in week six", value: 21800, from: 0, delta: "of 62,400" },
              { label: "Set a charging window", value: 9400, from: 0, delta: "Second step" },
              { label: "Support tickets", value: 140, from: 0, delta: "Mostly setup", tone: "warn" },
            ]}
            chart={{
              label: "Weekly users of the forecast",
              series: [2, 9, 16, 19, 20, 21.8],
              compare: [40, 18, 12, 10, 9, 9],
              compareLabel: "Last launch: spike, then fade",
              xs: ["Week 1", "Week 3", "Week 6"],
              mark: { i: 1, text: "Wave 2 sent" },
            }}
            table={{
              head: ["Segment", "Week six users", "Change"],
              rows: [
                { label: "Battery owners", value: "8,900", delta: "+1,200" },
                { label: "Panels only", value: "10,400", delta: "+900" },
                { label: "New this month", value: "2,500", delta: "+600" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* An outdoor gear store moving platforms: benchmark, redirect map, monitored launch. */
  "website-migration": {
    tagline: "Keep the traffic.",
    label: "Website migration demonstration: an outdoor store's redirect map, staging checks and traffic through launch",
    identity: { mark: "F", name: "Fenlowe Outdoor", line: "fenlowe.example", color: "#365314" },
    scenes: [
      {
        key: "map",
        label: "Map",
        caption: "Every URL, mapped",
        duration: 4600,
        view: (
          <Audit
            scene="map"
            done="Mapped"
            app={crawl(["Redirects", "Benchmarks", "Staging"])}
            title="Redirect map, old platform to new"
            meta="9,412 URLs with traffic or links"
            score={{ from: 0, to: 9412, label: "URLs mapped", max: 9412 }}
            rows={[
              { path: "/collections/tents-2-person", kind: "Collection", issue: "New path: /tents/2-person", fix: "301, one hop", at: 900, open: "Changes" },
              { path: "/products/ridgeline-pack-45l", kind: "Product", issue: "Handle changes on the new platform", fix: "301 to /packs/ridgeline-45", at: 1350, open: "Changes" },
              { path: "/blogs/news/how-to-layer", kind: "Guide", issue: "212 links from other sites", fix: "301 to /guides/layering", at: 1800, open: "Changes" },
              { path: "/pages/old-sale-2019", kind: "Page", issue: "No traffic, no links", fix: "Allowed to return 410", at: 2250, open: "Retired" },
              { path: "/collections/*?filter=*", kind: "Filters", issue: "New filter parameters", fix: "", tone: "warn", open: "Testing" },
            ]}
            side={{ title: "Benchmark", items: [{ k: "Organic visits/week", v: "48,200" }, { k: "Ranking pages", v: "3,140" }, { k: "Linked pages", v: "1,026" }, { k: "Frozen on", v: "Launch minus 2 wks" }] }}
          />
        ),
      },
      {
        key: "staging",
        label: "Staging",
        caption: "Tested before launch",
        duration: 4600,
        view: (
          <Board
            app={{ name: "Launch checklist", mark: <Mark slug="jira" size={16} />, nav: ["Checks", "Issues", "Owners"] }}
            title="Staging checks"
            meta="Go or no-go on Thursday"
            columns={[
              { name: "Failing", cards: [
                { title: "Canonical tags point to staging", owner: "Developer", leave: 1300 },
                { title: "Sitemap lists old URLs", owner: "Developer", leave: 1900 },
              ] },
              { name: "Passing", cards: [
                { title: "All 9,412 redirects, one hop", owner: "SEO", status: { text: "Pass", tone: "good" } },
                { title: "Canonical tags", owner: "Developer", arrive: 1400, status: { text: "Pass", tone: "good" } },
                { title: "Sitemap", owner: "Developer", arrive: 2000, status: { text: "Pass", tone: "good" } },
                { title: "Analytics and purchase events", owner: "Analytics", status: { text: "Pass", tone: "good" } },
              ] },
            ]}
            side={{ title: "Decision", items: [{ k: "Blocking issues", v: "0" }, { k: "Launch", v: "Approved" }, { k: "Rollback plan", v: "Written" }] }}
          />
        ),
      },
      {
        key: "monitor",
        label: "Monitor",
        caption: "Watched after launch",
        duration: 4200,
        view: (
          <Report
            scene="monitor"
            app={analytics(["Organic", "Errors"])}
            title="Organic traffic through the migration"
            range="6 weeks before and after"
            filters={["Organic search", "All pages"]}
            kpis={[
              { label: "Organic visits, week 6 after", value: 49100, from: 48200, delta: "+900" },
              { label: "Not-found errors", value: 12, from: 340, delta: "Fixed daily", tone: "good" },
              { label: "Ranking pages", value: 3188, from: 3140, delta: "+48" },
            ]}
            chart={{
              label: "Organic visits per week",
              series: [48, 47, 49, 48, 48, 48, 44, 46, 47, 48, 49, 49],
              compare: [48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48],
              compareLabel: "Benchmark",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 6, text: "New platform live" },
            }}
            table={{
              head: ["Page type", "Visits", "Change"],
              rows: [
                { label: "Collections", value: "22,400", delta: "+600" },
                { label: "Products", value: "17,300", delta: "+100" },
                { label: "Guides", value: "9,400", delta: "+200" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* An eyewear brand: guardrails, better signals, creative volume, budget raised in steps. */
  "scaling-paid-media": {
    tagline: "Better inputs are.",
    label: "Scaling demonstration: an eyewear brand's budget raised in steps against a cost guardrail, with new creative",
    identity: { mark: "T", name: "Trovella", line: "trovella.example", color: "#1e3a8a" },
    scenes: [
      {
        key: "steps",
        label: "Steps",
        caption: "Scaled in steps",
        duration: 4600,
        view: (
          <Ads
            scene="steps"
            app={adsApp()}
            account="Trovella · US"
            columns={["Goal", "New customers", "Cost each"]}
            total={{ label: "New customers this week", value: 1240, from: 910, at: 2000 }}
            campaigns={[
              { name: "Prospecting: try-at-home", type: "Paid social", on: true, budget: "$4,000/day", goal: "New customers", result: "620", cost: "$41", edit: { at: 1000, field: "budget", to: "$4,800/day" }, note: "Raised in a step under the guardrail; next step only if cost stays under $48." },
              { name: "Search: prescription glasses online", type: "Search", on: true, budget: "$1,800/day", goal: "New customers", result: "380", cost: "$37", edit: { at: 1600, field: "budget", to: "$2,100/day" } },
              { name: "Prospecting: broad video", type: "Paid social", on: true, budget: "$1,500/day", goal: "New customers", result: "95", cost: "$71", flip: 2200 },
            ]}
            side={
              <FeedAd
                account="Trovella"
                color="#1e3a8a"
                line="Five frames at home, free. Keep the pair you like."
                art={<StillLife kind="bottle" bg="#e3e7f1" accent="#1e3a8a" />}
                cta="Try at home"
                caption="New creative, week 3 of 8"
                swap={{ at: 2700, line: "Your prescription, your face shape, five frames to try.", art: <StillLife kind="jar" bg="#efe7da" accent="#1e3a8a" /> }}
              />
            }
          />
        ),
      },
      {
        key: "guardrail",
        label: "Guardrail",
        caption: "The cost of the next customer",
        duration: 4200,
        view: (
          <Report
            scene="guardrail"
            app={analytics(["Spend", "Margins"])}
            title="Spend against the marginal cost guardrail"
            range="Last 10 weeks"
            filters={["Paid social and search", "New customers only"]}
            kpis={[
              { label: "Weekly spend", value: 62000, from: 38000, prefix: "$", delta: "+$24,000" },
              { label: "Cost per new customer", value: 44, from: 39, prefix: "$", delta: "Guardrail $48", tone: "warn" },
              { label: "Ads in rotation", value: 46, from: 9, delta: "+37" },
            ]}
            chart={{
              label: "Cost per new customer, weekly",
              series: [39, 40, 40, 41, 42, 42, 43, 44, 44, 44],
              compare: [48, 48, 48, 48, 48, 48, 48, 48, 48, 48],
              compareLabel: "Guardrail",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 5, text: "Third budget step" },
            }}
            table={{
              head: ["Budget step", "Cost each", "Decision"],
              rows: [
                { label: "Step 1: +$800/day", value: "$40", delta: "Go" },
                { label: "Step 2: +$300/day", value: "$42", delta: "Go" },
                { label: "Step 3: +$600/day", value: "$44", delta: "Hold" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A recipe publisher: confirm the drop, locate it, line up the timeline, fix and watch. */
  "organic-traffic-drop": {
    tagline: "Find out why first.",
    label: "Traffic drop demonstration: a recipe site's drop located by section, the timeline of causes and the recovery",
    identity: { mark: "H", name: "Hearthwick", line: "Recipes · hearthwick.example", color: "#9f1239" },
    scenes: [
      {
        key: "locate",
        label: "Locate",
        caption: "Where it fell",
        duration: 4200,
        view: (
          <Report
            scene="locate"
            app={{ name: "Search performance", mark: <Icon name="search" size={16} />, nav: ["Pages", "Queries", "Devices"] }}
            title="Clicks from search, by section"
            range="Last 16 weeks"
            filters={["Web search", "All devices"]}
            kpis={[
              { label: "Weekly clicks", value: 212000, from: 318000, delta: "−106,000", tone: "bad" },
              { label: "Section that fell", value: 1, from: 1, delta: "Recipes only", tone: "warn" },
              { label: "Pages that lost clicks", value: 1840, from: 1840, delta: "of 6,200" },
            ]}
            chart={{
              label: "Weekly clicks, thousands",
              series: [318, 320, 316, 319, 317, 290, 244, 221, 214, 212, 213, 212, 214, 212, 213, 212],
              compare: [96, 97, 95, 98, 96, 97, 96, 97, 98, 97, 96, 97, 98, 97, 96, 97],
              compareLabel: "Guides section",
              xs: ["Jul", "Aug", "Sep", "Oct"],
              mark: { i: 5, text: "Drop starts" },
            }}
            table={{
              head: ["Section", "Weekly clicks", "Change"],
              rows: [
                { label: "Recipes", value: "116,000", delta: "−104,000", tone: "bad" },
                { label: "Guides", value: "97,000", delta: "+1,000" },
                { label: "Collections", value: "21,000", delta: "−3,000", tone: "warn" },
              ],
            }}
          />
        ),
      },
      {
        key: "timeline",
        label: "Timeline",
        caption: "The hypotheses, tested",
        duration: 4600,
        view: (
          <Audit
            scene="timeline"
            done="Tested"
            plain
            app={crawl(["Timeline", "Hypotheses", "Evidence"])}
            title="What changed in the same week"
            meta="5 hypotheses"
            score={{ from: 5, to: 1, label: "Hypotheses still open", max: 5 }}
            rows={[
              { path: "Search engine update", kind: "External", issue: "Same week; guides unaffected", fix: "Unlikely to be the whole story", at: 900, open: "Ruled out" },
              { path: "Recipe template release", kind: "Release", issue: "Moved the recipe card below ads", fix: "Recipe card first again", at: 1350, open: "Confirmed" },
              { path: "Structured data", kind: "Markup", issue: "Cook time removed in the release", fix: "Restored and validated", at: 1800, open: "Confirmed" },
              { path: "Tracking change", kind: "Analytics", issue: "None; search console agrees", fix: "Drop is real", at: 2250, open: "Ruled out" },
              { path: "New competitor app", kind: "Market", issue: "Too small to explain it", fix: "", tone: "warn", open: "Watch" },
            ]}
            side={{ title: "Evidence", items: [{ k: "Release log", v: "Checked" }, { k: "Search console", v: "Checked" }, { k: "Rank tracker", v: "Checked" }, { k: "Page samples", v: "40" }] }}
          />
        ),
      },
      {
        key: "recover",
        label: "Recover",
        caption: "Fixed, annotated, watched",
        duration: 4200,
        view: (
          <Report
            scene="recover"
            app={{ name: "Search performance", mark: <Icon name="search" size={16} />, nav: ["Pages", "Queries", "Devices"] }}
            title="Recipes section after the fixes"
            range="Last 10 weeks"
            filters={["Web search", "Recipes only"]}
            kpis={[
              { label: "Weekly clicks, recipes", value: 204000, from: 116000, delta: "+88,000" },
              { label: "Recipe rich results", value: 5810, from: 1120, delta: "+4,690" },
              { label: "Pages still down", value: 210, from: 1840, delta: "−1,630", tone: "good" },
            ]}
            chart={{
              label: "Weekly clicks to recipes, thousands",
              series: [116, 117, 121, 139, 162, 181, 193, 199, 202, 204],
              compare: [220, 220, 220, 220, 220, 220, 220, 220, 220, 220],
              compareLabel: "Before the drop",
              xs: ["Oct", "Nov", "Dec"],
              mark: { i: 2, text: "Template and markup fixed" },
            }}
            table={{
              head: ["Fix", "Shipped", "Clicks back"],
              rows: [
                { label: "Recipe card above ads", value: "Week 1", delta: "+52,000" },
                { label: "Cook time markup", value: "Week 1", delta: "+31,000" },
                { label: "Internal links to recipes", value: "Week 3", delta: "+5,000" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A payroll API company after a round: baseline, measurement, structured tests, then scale what earned it. */
  "post-funding-growth": {
    tagline: "Build what repeats.",
    label: "Post-funding growth demonstration: a payroll API company's channel tests and the payback of each",
    identity: { mark: "N", name: "Nimbrel", line: "Payroll API · nimbrel.example", color: "#4338ca" },
    scenes: [
      {
        key: "tests",
        label: "Tests",
        caption: "Channels tested, not assumed",
        duration: 4600,
        view: (
          <Board
            app={tracker()}
            title="Channel tests"
            meta="Each with a stop rule"
            columns={[
              { name: "Running", cards: [
                { title: "Developer docs search", owner: "Growth", note: "Stop if no signups by test end", status: { text: "Running", tone: "info" }, change: { at: 1600, text: "Earned it" } },
                { title: "LinkedIn: HR tech founders", owner: "Paid media", status: { text: "Running", tone: "info" }, change: { at: 2100, text: "Stopped", tone: "bad" } },
              ] },
              { name: "Scale", cards: [
                { title: "Partner integrations listing", owner: "Partnerships", status: { text: "Scaling", tone: "good" } },
                { title: "Developer docs search", owner: "Growth", arrive: 2600, status: { text: "Scaling", tone: "good" } },
              ] },
              { name: "Next", cards: [
                { title: "Payroll compliance guides", owner: "Content", note: "Queued behind the hire" },
                { title: "Conference sponsorship", owner: "Founder", note: "Only with a meeting plan" },
              ] },
            ]}
            side={{ title: "Rules", items: [{ k: "Every test", v: "Has a stop rule" }, { k: "Measured on", v: "Paid accounts" }, { k: "Scale", v: "Only what earned it" }] }}
          />
        ),
      },
      {
        key: "payback",
        label: "Payback",
        caption: "What repeats, measured",
        duration: 4200,
        view: (
          <Report
            scene="payback"
            app={analytics(["Channels", "Cohorts"])}
            title="New paying accounts and payback, by channel"
            range="Since the round"
            filters={["Paying accounts", "From billing"]}
            kpis={[
              { label: "New paying accounts", value: 146, from: 52, delta: "+94" },
              { label: "Months to pay back", value: 9, from: 14, delta: "−5", tone: "good" },
              { label: "Channels scaled", value: 2, from: 0, delta: "of 6 tested" },
            ]}
            chart={{
              label: "New paying accounts per month",
              series: [9, 10, 12, 14, 17, 21, 26, 37],
              compare: [9, 9, 10, 9, 10, 10, 11, 10],
              compareLabel: "Before the round",
              xs: ["Feb", "Apr", "Jun", "Aug"],
              mark: { i: 4, text: "Docs search scaled" },
            }}
            table={{
              head: ["Channel", "Accounts", "Payback"],
              rows: [
                { label: "Partner listings", value: "58", delta: "6 months" },
                { label: "Developer docs search", value: "47", delta: "8 months" },
                { label: "LinkedIn", value: "6", delta: "Stopped" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A credit union's in-house team: gaps mapped, specialists embedded, skills handed over. */
  "in-house-team-support": {
    tagline: "The team you already have.",
    label: "Team support demonstration: a credit union's marketing gaps mapped, specialists embedded and skills handed back",
    identity: { mark: "Q", name: "Quenlow Credit Union", line: "Marketing team of four", color: "#0e7490" },
    scenes: [
      {
        key: "gaps",
        label: "Gaps",
        caption: "Gaps mapped, owners named",
        duration: 4600,
        view: (
          <Board
            app={tracker()}
            title="Who covers what"
            meta="Team of four"
            columns={[
              { name: "Team covers", cards: [
                { title: "Member emails and branch events", owner: "In-house", ownerColor: "#cfe3e8" },
                { title: "Social and community posts", owner: "In-house", ownerColor: "#cfe3e8" },
              ] },
              { name: "Embedded specialist", cards: [
                { title: "Paid search for auto loans", owner: "Specialist", ownerColor: "#e6dccb", arrive: 1000 },
                { title: "Analytics and reporting setup", owner: "Specialist", ownerColor: "#e6dccb", arrive: 1500 },
              ] },
              { name: "Handed back", cards: [
                { title: "Landing page testing", owner: "In-house", ownerColor: "#cfe3e8", status: { text: "Learning", tone: "info" }, change: { at: 2300, text: "Team owns it" } },
              ] },
            ]}
            side={{ title: "Operating model", items: [{ k: "Decisions", v: "Marketing manager" }, { k: "Specialists", v: "Work in your tools" }, { k: "Goal", v: "Skills stay" }] }}
          />
        ),
      },
      {
        key: "handover",
        label: "Handover",
        caption: "Capability transferred",
        duration: 4600,
        view: (
          <Audit
            scene="handover"
            done="Handed over"
            plain
            app={{ name: "Handover", mark: <Mark slug="notion" size={16} />, nav: ["Playbooks", "Sessions", "Access"] }}
            title="What stays with the team"
            meta="Paid search and reporting"
            score={{ from: 1, to: 6, label: "Playbooks handed over", max: 6 }}
            rows={[
              { path: "Weekly paid search review", kind: "Playbook", issue: "Only the specialist ran it", fix: "Written; run together twice", at: 900, open: "Specialist" },
              { path: "Rate-change campaign swap", kind: "Playbook", issue: "Needed a specialist each time", fix: "Template and checklist", at: 1350, open: "Specialist" },
              { path: "Monthly board report", kind: "Report", issue: "Built by hand", fix: "Automated; team edits the notes", at: 1800, open: "Specialist" },
              { path: "Account access", kind: "Access", issue: "Specialist owned two logins", fix: "Owned by the credit union", at: 2250, open: "Fixed" },
              { path: "Bid strategy changes", kind: "Judgment", issue: "Still reviewed with a specialist", fix: "", tone: "warn", open: "Shared" },
            ]}
            side={{ title: "Sessions", items: [{ k: "Working sessions", v: "9" }, { k: "Recorded", v: "All" }, { k: "Owner", v: "Marketing manager" }] }}
          />
        ),
      },
    ],
  },
};
