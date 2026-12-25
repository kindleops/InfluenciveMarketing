import { Ads, FeedAd } from "../windows/Ads";
import { PhoneApp, StillLife } from "../windows/Art";
import { Note, Stat } from "../windows/Aside";
import { Board } from "../windows/Board";
import { Chat } from "../windows/Chat";
import { Console } from "../windows/Console";
import { Doc } from "../windows/Doc";
import { Flow } from "../windows/Flow";
import { Report } from "../windows/Report";
import { Sheet } from "../windows/Sheet";
import { Icon, Mark } from "../windows/ui";
import { adsApp, reportApp } from "./helpers";
import type { Demo } from "./types";

/*
 * The six use cases, each as a film in the tools the situation is handled
 * in: the launch channel, the redirect map and Search Console, the ad
 * account, the finance model, the handover runbook. Every business here is
 * fictional.
 */

const tracker = (nav = ["Board", "Timeline", "Docs"]) => ({ name: "Projects", mark: <Mark slug="asana" size={16} />, nav });

export const USE_CASE_DEMOS: Record<string, Demo> = {
  /* A home energy app's new feature: launched in waves, wave two by behavior, then the read in the launch channel. */
  "product-launch": {
    film: "An energy app, launched in waves",
    label: "Product launch demonstration: a home energy app’s launch waves, its email and the launch channel’s read",
    identity: { mark: "O", name: "Ondrel", line: "Home energy app · ondrel.example", color: "#0f766e" },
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
                { title: "In-app note and walkthrough", owner: "Product", status: { text: "Sent" } },
                { title: "Feedback calls, 12 users", owner: "Product", status: { text: "Done" } },
                { title: "Fixes from the calls", owner: "Engineering", status: { text: "Done" }, more: true },
              ] },
              { name: "Wave 2: all users", cards: [
                { title: "Email and push", owner: "Lifecycle", status: { text: "Scheduled", tone: "info" }, change: { at: 1500, text: "Sent" } },
                { title: "Banner for homes with solar", owner: "Product", status: { text: "Live", tone: "good" }, more: true },
                { title: "Help center article", owner: "Support", arrive: 1000, status: { text: "Published" } },
              ] },
              { name: "Wave 3: new buyers", cards: [
                { title: "Installer partner kit", owner: "Partnerships", note: "After wave 2 numbers" },
                { title: "Launch post and press", owner: "Comms", note: "Holds until adoption is clear" },
                { title: "App store screenshots", owner: "Comms", note: "With the launch post", more: true },
              ] },
            ]}
            side={{ title: "Launch question", items: [{ k: "Not", v: "How loud?" }, { k: "But", v: "Who keeps using it?" }, { k: "Read at", v: "Week six" }] }}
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
              from: "Ondrel",
              subject: "Tomorrow looks sunny on your roof",
              art: <PhoneApp color="#0f766e" rows={3} />,
              lines: ["Your panels should make most of their power between 11 and 3.", "Run the dishwasher then and use your own power."],
              cta: "Open the forecast",
            }}
          />
        ),
      },
      {
        key: "read",
        label: "Read",
        caption: "Who uses it, and why",
        duration: 5900,
        view: (
          <Chat
            workspace="Ondrel"
            channel="launch-solar-forecast"
            channels={["general", "launch-solar-forecast", "support", "growth"]}
            topic="Solar forecast · after launch"
            msgs={[
              { who: "Product analyst", color: "#d3ebe7", when: "9:05 AM", text: "Six weeks in. The people still using it are the ones who set a charging window, not the ones who opened the forecast once.", attach: { icon: "chart", title: "Retention by first action", sub: "Set a window vs. viewed only" } },
              { who: "Support lead", color: "#e9dcc4", when: "9:12 AM", text: "Matches tickets. Most questions are “why did it pick 1 PM”, so they care about the window.", at: 1300 },
              { who: "Lifecycle", color: "#dde3f0", when: "9:20 AM", text: "Changing wave three’s email to lead with setting a window, not the forecast chart.", at: 2300, tag: { text: "Changed", tone: "good" } },
              { who: "Product lead", color: "#e4e2dc", when: "9:24 AM", text: "Agreed. Paid stays off until the window step holds.", at: 3300 },
            ]}
            compose={{ text: "Shipping the new onboarding step to wave three", at: 3900, who: "Engineer", color: "#d8dfe9", when: "9:27 AM" }}
          />
        ),
        aside: (
          <Stat
            scene="read"
            app="Product analytics"
            title="Set a charging window"
            value={41}
            from={18}
            suffix=" in 100"
            label="Wave two users, week six"
            spark={[12, 18, 22, 27, 33, 37, 41]}
          />
        ),
        asideAt: 700,
      },
    ],
  },

  /* An outdoor gear store moving platforms: every URL mapped, staging checked, then Search Console after launch. */
  "website-migration": {
    film: "An outdoor store moves every address",
    label: "Website migration demonstration: an outdoor store’s redirect map, staging checks and Search Console after launch",
    identity: { mark: "F", name: "Fenlowe Outdoor", line: "fenlowe.example", color: "#365314" },
    scenes: [
      {
        key: "map",
        label: "Map",
        caption: "Every URL, one to one",
        duration: 5000,
        view: (
          <Sheet
            title="Redirect map · old platform to new"
            head={["Old URL", "New URL", "Clicks (12 mo)", "Status"]}
            widths={["minmax(0, 1.5fr)", "minmax(0, 1.5fr)", "minmax(0, 0.8fr)", "minmax(0, 0.8fr)"]}
            wide={[2]}
            rows={[
              ["/c/tents-2-person", "/collections/2-person-tents", "14,220", { v: "301", tone: "good", at: 600 }],
              ["/p/ridgeback-2p-tent", "/products/ridgeback-2p", "6,840", { v: "301", tone: "good", at: 900 }],
              ["/c/sleeping-bags?temp=20", { v: "(none)", to: "/collections/20-degree-bags", at: 1500, cue: true }, "2,310", { v: "Missing", to: "301", at: 1700, tone: "good" }],
              ["/blog/how-to-layer", { v: "/", to: "/guides/layering", at: 2300 }, "9,060", { v: "To home", to: "301", at: 2500, tone: "good" }],
              ["/p/trailhead-pack-old", "/products/trailhead-35", "1,120", { v: "Chain", to: "301", at: 3100, tone: "good" }],
            ]}
            formulas={[
              { cell: "B4", text: "=XLOOKUP(A4, Products!old, Products!new)", at: 0 },
              { cell: "B5", text: "/guides/layering · not the home page", at: 2300 },
            ]}
            tabs={["Redirects", "Templates", "Benchmark"]}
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
                { title: "All 11,240 redirects, one hop", owner: "SEO", status: { text: "Pass", tone: "good" } },
                { title: "Canonical tags", owner: "Developer", arrive: 1400, status: { text: "Pass", tone: "good" } },
                { title: "Sitemap", owner: "Developer", arrive: 2000, status: { text: "Pass", tone: "good" } },
                { title: "Analytics and purchase events", owner: "Analytics", status: { text: "Pass", tone: "good" } },
                { title: "Forms and checkout", owner: "Developer", status: { text: "Pass", tone: "good" } },
              ] },
            ]}
            side={{ title: "Decision", items: [{ k: "Blocking issues", v: "0" }, { k: "Launch", v: "Approved" }, { k: "Rollback plan", v: "Written" }] }}
          />
        ),
      },
      {
        key: "after",
        label: "After",
        caption: "Clicks held through the switch",
        duration: 4800,
        view: (
          <Console
            scene="after"
            site="fenlowe.example"
            mode="performance"
            range="Date: Compare 6 weeks"
            metrics={[
              { label: "Total clicks", value: 61400, from: 58200, color: "clicks" },
              { label: "Total impressions", value: 1820000, from: 1790000, color: "impr" },
              { label: "Average position", value: 8.4, from: 8.9, decimals: 1, color: "pos" },
            ]}
            chart={{ a: [40, 41, 42, 41, 43, 38, 40, 43, 44, 45, 46, 46], b: [60, 61, 62, 61, 63, 58, 60, 63, 64, 66, 66, 67], mark: { i: 5, text: "New platform live", at: 1500 } }}
            tab="Pages"
            rows={[
              { label: "/collections/2-person-tents", clicks: "4,910", impr: "88,200", delta: "+340" },
              { label: "/guides/layering", clicks: "2,980", impr: "61,400", delta: "+120" },
              { label: "/collections/20-degree-bags", clicks: "1,210", impr: "30,900", delta: "+80" },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Crawl monitor", icon: "search", color: "#365314" }}
            title="Day 3 after launch"
            lines={[
              { k: "Old URLs checked", v: "11,240" },
              { k: "Redirecting in one hop", v: "11,232", tone: "good", at: 2200 },
              { k: "Not found", v: "8, fixed", at: 2600 },
            ]}
          />
        ),
        asideAt: 1900,
      },
    ],
  },

  /* An eyewear brand: budget raised in steps, then the marginal cost guardrail. */
  "scaling-paid-media": {
    film: "An eyewear budget, raised in steps",
    label: "Scaling demonstration: an eyewear brand’s ad account raised in steps and its cost guardrail",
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
            total={{ label: "New customers", value: 1095, from: 910, at: 2000 }}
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
                art={<StillLife kind="frames" bg="#e3e7f1" accent="#1e3a8a" />}
                cta="Try at home"
                caption="New creative, week 3 of 8"
                swap={{ at: 2700, line: "Your prescription, your face shape, five frames to try.", art: <StillLife kind="glasses" bg="#efe7da" accent="#1e3a8a" /> }}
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
            app={reportApp(["Spend", "Margins"])}
            title="Spend against the marginal cost guardrail"
            range="Last 10 weeks"
            filters={["Paid social and search", "New customers only"]}
            kpis={[
              { label: "Weekly spend", value: 52500, from: 40600, prefix: "$", delta: "+$11,900", tone: "plain" },
              { label: "Cost per new customer", value: 44, from: 39, prefix: "$", delta: "Guardrail $48", tone: "warn" },
              { label: "Ads in rotation", value: 46, from: 9, delta: "+37", tone: "plain" },
            ]}
            chart={{
              label: "Cost per new customer",
              series: [39, 40, 40, 41, 42, 42, 43, 44, 44, 44],
              compare: [48, 48, 48, 48, 48, 48, 48, 48, 48, 48],
              compareLabel: "Guardrail",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 5, text: "Third budget step", low: true },
            }}
            table={{
              head: ["Budget step", "Cost each", "Decision"],
              rows: [
                { label: "Step 1: +$800/day", value: "$40", delta: "Go" },
                { label: "Step 2: +$300/day", value: "$42", delta: "Go" },
                { label: "Step 3: +$600/day", value: "$44", delta: "Hold", tone: "warn" },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Slack · #growth", icon: "chat", color: "#4a154b" }}
            who={{ name: "CFO", color: "#dfe7d6", when: "11:02 AM" }}
            title="Step 4 waits"
            body="The next customer costs $44 against the $48 line. Hold here until the new creative has run."
          />
        ),
        asideAt: 2600,
      },
    ],
  },

  /* A recipe publisher: where it fell in Search Console, each hypothesis tested in the team's channel, then the recovery. */
  "organic-traffic-drop": {
    film: "A recipe site’s drop, traced and fixed",
    label: "Traffic drop demonstration: a recipe site’s fall located in Search Console, the causes tested and the recovery",
    identity: { mark: "H", name: "Hearthwick", line: "Recipes · hearthwick.example", color: "#9f1239" },
    scenes: [
      {
        key: "locate",
        label: "Locate",
        caption: "One section, one date",
        duration: 5000,
        view: (
          <Console
            scene="locate"
            site="hearthwick.example"
            mode="performance"
            range="Date: Compare 28 days"
            metrics={[
              { label: "Total clicks", value: 291700, from: 467200, color: "clicks" },
              { label: "Total impressions", value: 11700000, from: 12200000, color: "impr" },
              { label: "Average position", value: 10.4, from: 6, decimals: 1, color: "pos" },
            ]}
            chart={{ a: [70, 71, 72, 70, 71, 56, 46, 44, 43, 44, 43, 44], b: [80, 81, 80, 81, 82, 79, 78, 78, 79, 78, 79, 79], mark: { i: 5, text: "Template change shipped", at: 1600 } }}
            tab="Pages"
            rows={[
              { label: "/recipes/ (all)", clicks: "212,000", impr: "9.1M", delta: "−176,000", tone: "bad" },
              { label: "/guides/ (all)", clicks: "61,300", impr: "1.9M", delta: "+800" },
              { label: "/collections/ (all)", clicks: "18,400", impr: "0.7M", delta: "−300", tone: "plain" },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "GitHub · deploys", mark: <Mark slug="github" size={12} />, color: "#fff" }}
            title="Recipe template v8 deployed, Oct 2"
            lines={[
              { k: "Recipe card", v: "Moved below the ads" },
              { k: "Cook time markup", v: "Removed" },
              { k: "Same day as the drop", v: "Yes", tone: "bad", at: 2400 },
            ]}
          />
        ),
        asideAt: 1900,
      },
      {
        key: "causes",
        label: "Causes",
        caption: "Each hypothesis, tested in the open",
        duration: 5200,
        view: (
          <Chat
            workspace="Hearthwick"
            channel="traffic-drop"
            channels={["general", "traffic-drop", "releases", "editorial"]}
            topic="Recipes lost clicks from Oct 2. One hypothesis per thread, with its evidence."
            msgs={[
              { who: "SEO lead", color: "#f0dde2", role: "Hearthwick", when: "Mon 9:10 AM", text: "Search update the same week? Guides held steady through it, so not the whole story.", tag: { text: "Ruled out", tone: "plain" } },
              { who: "Analytics", color: "#dfe6f0", role: "Hearthwick", when: "Mon 10:05 AM", text: "Tracking matches Search Console. The drop is real, not a tag change.", at: 900, tag: { text: "Ruled out", tone: "plain" } },
              { who: "Developer", color: "#dde7e1", role: "Hearthwick", when: "Mon 11:40 AM", text: "Template v8 moved the recipe card below the ads and dropped cook time from the markup.", at: 1900, attach: { icon: "link", title: "Recipe template v8 · diff", sub: "Shipped Oct 2" }, tag: { text: "Confirmed", tone: "bad" } },
              { who: "SEO lead", color: "#f0dde2", role: "Hearthwick", when: "Mon 2:15 PM", text: "Rolling the card back above the ads and restoring the markup. Validated on 40 sample pages first.", at: 3100, tag: { text: "Fix agreed", tone: "good" } },
            ]}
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
            view="bars"
            scene="recover"
            app={{ name: "Search performance", mark: <Icon name="search" size={16} />, nav: ["Pages", "Queries", "Devices"] }}
            title="Recipes section after the fixes"
            range="Last 10 weeks"
            filters={["Web search", "Recipes only"]}
            kpis={[
              { label: "Clicks to recipes, 28 days", value: 371000, from: 212000, delta: "+159,000" },
              { label: "Recipe rich results", value: 5810, from: 1120, delta: "+4,690" },
              { label: "Pages still down", value: 210, from: 1840, delta: "−1,630", tone: "good" },
            ]}
            chart={{
              label: "Clicks, 28 days, thousands",
              series: [212, 213, 219, 250, 291, 326, 349, 360, 367, 371],
              compare: [388, 388, 388, 388, 388, 388, 388, 388, 388, 388],
              compareLabel: "Before the drop",
              xs: ["Oct", "Nov", "Dec"],
              mark: { i: 2, text: "Template and markup fixed" },
            }}
            table={{
              head: ["Fix", "Shipped", "Clicks back"],
              rows: [
                { label: "Recipe card above ads", value: "Week 3", delta: "+94,000" },
                { label: "Cook time markup", value: "Week 3", delta: "+56,000" },
                { label: "Internal links to recipes", value: "Week 5", delta: "+9,000" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A payroll API after its Series A: channels tested, then payback in finance's model. */
  "post-funding-growth": {
    film: "A payroll API finds the channel that repeats",
    label: "Post-funding demonstration: a payroll API’s channel tests and payback by channel in the finance model",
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
                { title: "LinkedIn: HR tech founders", owner: "Paid media", note: "Stop if no signups by test end", status: { text: "Running", tone: "info" }, change: { at: 2100, text: "Stopped", tone: "bad" } },
                { title: "Software review sites", owner: "Growth", note: "Stop if trials don’t go live", status: { text: "Running", tone: "info" }, more: true },
                { title: "Developer docs search", owner: "Growth", status: { text: "Running", tone: "info" }, change: { at: 1500, text: "Earned it" }, leave: 2500 },
              ] },
              { name: "Scale", cards: [
                { title: "Partner integrations listing", owner: "Partnerships", status: { text: "Scaling", tone: "good" } },
                { title: "Referrals from accountants", owner: "Partnerships", status: { text: "Scaling", tone: "good" }, more: true },
                { title: "Developer docs search", owner: "Growth", arrive: 2600, status: { text: "Scaling", tone: "good" } },
              ] },
              { name: "Next", cards: [
                { title: "Payroll compliance guides", owner: "Content", note: "Queued behind the hire" },
                { title: "Conference sponsorship", owner: "Founder", note: "Only with a meeting plan" },
                { title: "Webinar with an HR platform", owner: "Partnerships", note: "Starts when a test ends", more: true },
              ] },
            ]}
            side={{ title: "Rules", items: [{ k: "Every test", v: "Has a stop rule" }, { k: "Measured on", v: "Paid accounts" }, { k: "Scale", v: "Only what earned it" }] }}
          />
        ),
      },
      {
        key: "payback",
        label: "Payback",
        caption: "What repeats, in months to pay back",
        duration: 5200,
        view: (
          <Sheet
            title="Nimbrel · payback by channel"
            head={["Channel", "New paying accounts", "Cost each", "Months to pay back"]}
            widths={["minmax(0, 1.5fr)", "minmax(0, 1fr)", "minmax(0, 0.9fr)", "minmax(0, 1fr)"]}
            wide={[1]}
            rows={[
              ["Developer docs search", "142", "$610", { v: "5.8", tone: "good", at: 800, cue: true }],
              ["Partner integrations", "61", "$1,140", { v: "9.4", tone: "good", at: 1400 }],
              ["Paid search: payroll API", "38", "$2,950", { v: "21.0", tone: "bad", at: 2000 }],
              ["Sponsored newsletters", "17", "$3,400", { v: "26.5", tone: "bad", at: 2600 }],
              ["Founder-led outbound", "24", "$1,980", { v: "13.1", tone: "warn", at: 3100 }],
            ]}
            total={["Plan for the next two quarters", "", "", { v: "Docs and partners", at: 3600, tone: "info" }]}
            formulas={[
              { cell: "D2", text: "=C2 / (MonthlyRevenue × GrossMargin)", at: 0 },
              { cell: "D4", text: "21.0 months · above the 12-month limit set with the board", at: 2000 },
            ]}
            tabs={["Payback", "Cohorts", "Assumptions"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Slack · #leadership", icon: "chat", color: "#4a154b" }}
            who={{ name: "CEO", color: "#dde3f0", when: "5:02 PM" }}
            title="Moving the paid search budget to partner integrations"
            body="Docs and partners pay back inside a year. The rest waits until they stop scaling."
          />
        ),
        asideAt: 3200,
      },
    ],
  },

  /* A credit union's team of four: gaps mapped, then the runbook handed over. */
  "in-house-team-support": {
    film: "Who covers what, and a runbook the team keeps",
    label: "Team support demonstration: a credit union’s coverage map and a runbook handed over to the team",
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
                { title: "Rate pages and disclosures", owner: "In-house", ownerColor: "#cfe3e8", more: true },
                { title: "Branch signs and flyers", owner: "In-house", ownerColor: "#cfe3e8", more: true },
              ] },
              { name: "Embedded specialist", cards: [
                { title: "Paid search for auto loans", owner: "Specialist", ownerColor: "#e6dccb", arrive: 1000 },
                { title: "Analytics and reporting setup", owner: "Specialist", ownerColor: "#e6dccb", arrive: 1500 },
                { title: "Runbook, written as they work", owner: "Specialist", ownerColor: "#e6dccb", arrive: 1900, more: true },
              ] },
              { name: "Handed back", cards: [
                { title: "Landing page testing", owner: "In-house", ownerColor: "#cfe3e8", status: { text: "Learning", tone: "info" }, change: { at: 2300, text: "Team owns it" } },
                { title: "Monthly board report", owner: "In-house", ownerColor: "#cfe3e8", status: { text: "Learning", tone: "info" }, more: true },
              ] },
            ]}
            side={{ title: "Operating model", items: [{ k: "Decisions", v: "Marketing manager" }, { k: "Specialists", v: "Work in your tools" }, { k: "Goal", v: "Skills stay" }] }}
          />
        ),
      },
      {
        key: "handover",
        label: "Handover",
        caption: "A runbook the team owns",
        duration: 5200,
        view: (
          <Doc
            title="Runbook · paid search for auto loans"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["Owner: Quenlow marketing team · written together"] },
              { kind: "h1", runs: ["Running the auto loan campaigns"] },
              { kind: "h2", runs: ["When rates change"] },
              { kind: "li", runs: ["Update the rate asset and the landing page ", { hi: "on the same day", at: 1200 }] },
              { kind: "li", runs: ["Compliance reviews any new rate claim before it runs"] },
              { kind: "h2", runs: ["What to check, and where"] },
              { kind: "li", runs: ["Applications started and funded, in the loan system, not the ad platform"] },
              { kind: "li", runs: [{ ins: "Search terms with “refinance” go to the refi campaign", at: 2400 }] },
            ]}
            comments={[
              { who: "Team lead", color: "#d3e8ee", role: "Quenlow", text: "We ran the last rate change ourselves with this. Took an hour.", at: 900, resolve: 2000 },
              { who: "Marketing coordinator", color: "#e9dcc4", role: "Quenlow", text: "Added the refi rule from Tuesday’s session.", at: 2600, reply: { who: "Specialist", color: "#e4e2dc", text: "Good. That one’s yours now.", at: 3500 } },
            ]}
          />
        ),
      },
    ],
  },
};
