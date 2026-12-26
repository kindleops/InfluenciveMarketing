import { Interior } from "../windows/Art";
import { Note } from "../windows/Aside";
import { Board, type BoardCard } from "../windows/Board";
import { Builder } from "../windows/Builder";
import { Chat } from "../windows/Chat";
import { Console } from "../windows/Console";
import { Credit } from "../windows/Credit";
import { Doc } from "../windows/Doc";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Schedule } from "../windows/Schedule";
import { Serp } from "../windows/Serp";
import { Sheet } from "../windows/Sheet";
import { Speed } from "../windows/Speed";
import { Icon, Mark } from "../windows/ui";
import { reportApp } from "./helpers";
import type { Demo } from "./types";

/*
 * Comparisons and alternatives. These films name no business: they show
 * the same piece of work under each arrangement, in the tools it would be
 * run in (a project board, a team channel, a scope document, a capacity
 * sheet, a calendar, a speed report), so neither side is set up to lose.
 * Figures inside the screens are working data for the illustration, not
 * findings.
 */

const plan = (name = "Projects") => ({ name, mark: <Mark slug="asana" size={16} />, nav: ["Board", "Timeline", "People"] });
const YOU = "#d9d4ca";
const THEM = "#cfdcea";
const THIRD = "#e3d6e8";
const card = (title: string, owner: string, color: string, more: Partial<BoardCard> = {}): BoardCard => ({ title, owner, ownerColor: color, ...more });

export const COMPARE_DEMOS: Record<string, Demo> = {
  "seo-vs-ppc": {
    film: "One results page, before and after the budget stops",
    label: "SEO and PPC demonstration: a results page with paid and organic listings, and what happens to each when spend stops",
    scenes: [
      {
        key: "page",
        label: "Results page",
        caption: "Paid on top, organic below",
        duration: 5000,
        view: (
          <Serp
            scene="page"
            query="standing desk for small spaces"
            tabs={["All", "Shopping", "Images", "Videos", "Forums"]}
            ads={[
              { site: "Your ad", crumb: "yourstore.example › compact-desks", title: "Compact Standing Desks | Ships This Week", snippet: "Desks from 36 inches wide. Free delivery and 30-night trial.", lit: 1300 },
              { site: "Furniture retailer", crumb: "furniture.example › desks", title: "Standing Desks on Sale", snippet: "Shop electric and manual desks." },
            ]}
            results={[
              { site: "Home office reviews", crumb: "homeofficereviews.example › desks", title: "The best small standing desks", snippet: "Seven desks under 48 inches, tested for wobble." },
              { site: "Your site", crumb: "yourstore.example › guides › small-standing-desks", title: "How to fit a standing desk in a small room", snippet: "Measurements, cable routing and the three widths that work.", target: true, lit: 2900 },
              { site: "Apartment forum", crumb: "smallspaces.example › threads", title: "Standing desk in a studio?", snippet: "Went with a 40 inch top; no regrets." },
            ]}
          />
        ),
      },
      {
        key: "stop",
        label: "When spend stops",
        caption: "What each leaves behind",
        duration: 4200,
        view: (
          <Report
            scene="stop"
            app={reportApp(["Acquisition", "Channels"])}
            title="Clicks by channel, before and after a budget pause"
            range="12 weeks"
            filters={["Paid search and organic"]}
            kpis={[
              { label: "Paid clicks, after the pause", value: 0, from: 4200, delta: "Budget paused", tone: "warn" },
              { label: "Organic clicks, after the pause", value: 3300, from: 2900, delta: "+400" },
              { label: "Pages ranking", value: 64, from: 52, delta: "+12" },
            ]}
            chart={{
              label: "Paid clicks",
              series: [41, 42, 43, 42, 44, 43, 42, 0, 0, 0, 0, 0],
              compare: [26, 26, 27, 27, 28, 28, 29, 30, 31, 31, 32, 33],
              compareLabel: "Organic clicks",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 6, text: "Budget paused", low: true },
            }}
            table={{
              head: ["Trait", "Paid search", "Organic"],
              rows: [
                { label: "First results", value: "Same day", delta: "Months", tone: "plain" },
                { label: "When you stop", value: "Stops", delta: "Decays slowly", tone: "plain" },
                { label: "What you keep", value: "Data", delta: "Pages", tone: "plain" },
              ],
            }}
          />
        ),
      },
    ],
  },

  "agency-vs-in-house": {
    film: "The same quarter, planned twice",
    label: "Agency and in-house demonstration: the same quarter planned with an in-house team, then run with an agency in a shared channel",
    scenes: [
      {
        key: "inhouse",
        label: "In-house",
        caption: "Deep context, roles to fill",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Next quarter, in-house"
            meta="Team of two"
            columns={[
              { name: "Doing now", cards: [card("Customer email program", "Marketer", YOU, { note: "Knows every segment" }), card("Sales enablement deck", "Marketer", YOU), card("Webinar with the product team", "Marketer", YOU, { more: true }), card("Customer story, second draft", "Marketer", YOU, { note: "Interviewed in person", more: true })] },
              { name: "Hiring for", cards: [card("Paid search", "Open role", YOU, { status: { text: "Interviewing", tone: "info" } }), card("Ad and page design", "Freelancer", "#d6e6d6", { note: "Covers until the hire", more: true }), card("Analytics setup", "Open role", YOU, { arrive: 1300, status: { text: "Not started", tone: "warn" } })] },
              { name: "Waiting", cards: [card("Website refresh", "Marketer", YOU, { note: "After the hires" }), card("Pricing page test", "Marketer", YOU, { note: "Needs the analytics", more: true })] },
            ]}
            side={{ title: "Strong on", items: [{ k: "Business context", v: "Deep" }, { k: "Small requests", v: "Fast" }, { k: "Specialist skills", v: "One at a time" }] }}
          />
        ),
      },
      {
        key: "agency",
        label: "Agency",
        caption: "Specialists in one shared channel",
        duration: 5200,
        view: (
          <Chat
            workspace="Your company"
            channel="ext-agency"
            channels={["general", "marketing", "ext-agency", "sales"]}
            topic="Shared with the agency team"
            msgs={[
              { who: "Agency lead", color: THEM, role: "Agency", when: "9:02 AM", text: "Paid search specialist and analytics specialist are both on this channel now. Analytics setup starts today." },
              { who: "Analytics specialist", color: THEM, role: "Agency", when: "11:40 AM", text: "Conversion tracking is live on the demo form. Need a yes on which CRM stage counts as qualified.", at: 1300, attach: { icon: "doc", title: "Tracking plan v2", sub: "Doc · 3 open questions" } },
              { who: "You", color: YOU, role: "Marketing manager", when: "12:15 PM", text: "Qualified is “meeting held”. Sales agreed this morning.", at: 2400 },
              { who: "Paid search specialist", color: THEM, role: "Agency", when: "2:30 PM", text: "Campaigns will optimize to that stage. Brand terms stay separate.", at: 3400, tag: { text: "Decided", tone: "good" } },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Context to build", icon: "users", color: "#17191d" }}
            title="What the agency still needs from you"
            lines={[
              { k: "Which customers are best", v: "You" },
              { k: "What sales hears", v: "You" },
              { k: "Final calls on budget", v: "You", at: 2600 },
            ]}
          />
        ),
        asideAt: 2000,
      },
    ],
  },

  "agency-vs-freelancers": {
    film: "One campaign, coordinated two ways",
    label: "Agency and freelancer demonstration: the same campaign coordinated by you across freelancers, then by one agency lead",
    scenes: [
      {
        key: "freelancers",
        label: "Freelancers",
        caption: "Chosen people, you hold the handoffs",
        duration: 5200,
        view: (
          <Sheet
            title="Spring campaign · freelancer tracker"
            head={["Piece", "Who", "Waiting on", "Status"]}
            widths={["minmax(0, 1.3fr)", "minmax(0, 1fr)", "minmax(0, 1.2fr)", "minmax(0, 0.9fr)"]}
            rows={[
              ["Campaign copy", "Copywriter", "Your brief", { v: "Done", tone: "good" }],
              ["Ad designs", "Designer", { v: "Final copy", to: "Your approval", at: 1200, cue: true }, { v: "Waiting", to: "In review", at: 1400, tone: "info" }],
              ["Landing page build", "Developer", { v: "Designs", to: "Designs, then you", at: 2000 }, { v: "Not started", tone: "warn" }],
              ["Ads setup", "Paid specialist", "Page URL and tracking", { v: "Not started", tone: "warn" }],
              ["Cover if one is out", { v: "–", to: "You", at: 2800, tone: "warn" }, "", ""],
            ]}
            formulas={[
              { cell: "C3", text: "Copy is final; designer needs your approval to export", at: 1200 },
              { cell: "B6", text: "No one else holds this in a freelancer setup", at: 2800 },
            ]}
            tabs={["Tracker", "Contacts", "Invoices"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Inbox", icon: "mail", color: "#17191d" }}
            title="Developer: out next week, can we shift?"
            body="Happy to start the page the week after. Or I can recommend someone."
            status={{ text: "Needs you", tone: "warn", at: 3100 }}
          />
        ),
        asideAt: 2900,
      },
      {
        key: "agency",
        label: "Agency",
        caption: "One point of contact",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Spring campaign, agency"
            meta="One lead"
            columns={[
              { name: "In progress", cards: [card("Copy, designs and page", "Agency team", THEM, { status: { text: "In review", tone: "info" }, change: { at: 1600, text: "Ready" } }), card("Ads setup and tracking", "Agency team", THEM, { more: true }), card("Cover if one is out", "Agency lead", THEM, { note: "Someone else steps in", more: true })] },
              { name: "Handoffs", cards: [card("Inside the agency", "Agency lead", THEM, { note: "Not your job" }), card("Copy to designer", "Agency lead", THEM, { status: { text: "Done", tone: "good" }, more: true }), card("Designs to developer", "Agency lead", THEM, { status: { text: "Done", tone: "good" }, more: true }), card("Page URL to ads", "Agency lead", THEM, { status: { text: "Next" }, more: true })] },
              { name: "Needs you", cards: [card("One brief, to the lead", "You", YOU, { status: { text: "Done", tone: "good" }, more: true }), card("Approve the page", "You", YOU, { arrive: 1800 })] },
            ]}
            side={{ title: "Strong on", items: [{ k: "Accountability", v: "One contract" }, { k: "Cover", v: "Built in" }, { k: "Choice of who", v: "Less" }] }}
          />
        ),
      },
    ],
  },

  "full-service-vs-specialist-agency": {
    film: "One channel in depth, then all of them together",
    label: "Full-service and specialist demonstration: one channel worked in depth, then every channel read together",
    scenes: [
      {
        key: "specialist",
        label: "Specialist",
        caption: "One channel, in depth",
        duration: 5000,
        view: (
          <Console
            scene="specialist"
            site="yourcompany.example"
            mode="performance"
            filter="Query: contains “pricing”"
            metrics={[
              { label: "Total clicks", value: 4120, from: 1960, color: "clicks" },
              { label: "Total impressions", value: 96000, from: 71000, color: "impr" },
              { label: "Average position", value: 5.3, from: 12.7, decimals: 1, color: "pos" },
            ]}
            chart={{ a: [10, 11, 11, 12, 14, 17, 21, 24, 26, 27, 29, 30], b: [40, 41, 42, 42, 45, 49, 53, 56, 58, 59, 61, 62], mark: { i: 3, text: "Pricing pages rebuilt", at: 1500 } }}
            rows={[
              { label: "invoice software pricing", clicks: "1,310", impr: "21,400", delta: "+880" },
              { label: "pricing for small business invoicing", clicks: "760", impr: "14,200", delta: "+530" },
              { label: "free vs paid invoicing tools", clicks: "420", impr: "18,900", delta: "+260" },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Specialist’s notes", icon: "doc", color: "#17191d" }}
            title="Outside this engagement"
            lines={[
              { k: "Paid search", v: "Another team" },
              { k: "Email", v: "Another team" },
              { k: "How they fit", v: "You join them", at: 2600 },
            ]}
          />
        ),
        asideAt: 2200,
      },
      {
        key: "full",
        label: "Full-service",
        caption: "Every channel, together",
        duration: 4600,
        view: (
          <Credit
            app={{ name: "Channel review", mark: <Icon name="chart" size={16} />, nav: ["Channels", "Paths", "Budget"] }}
            title="Pipeline by channel, read together"
            models={{ from: "Each channel’s own report", to: "One shared model", at: 1300 }}
            rows={[
              { channel: "Paid search", a: 420, b: 300, aLabel: "$420k", bLabel: "$300k" },
              { channel: "Paid social", a: 260, b: 210, aLabel: "$260k", bLabel: "$210k" },
              { channel: "Email", a: 190, b: 150, aLabel: "$190k", bLabel: "$150k" },
              { channel: "Organic", a: 120, b: 180, aLabel: "$120k", bLabel: "$180k" },
            ]}
            paths={[
              { steps: ["Organic", "Paid social", "Paid search"], outcome: "Deal, $24,000" },
              { steps: ["Paid search", "Email"], outcome: "Deal, $9,500" },
            ]}
          />
        ),
      },
    ],
  },

  "retainer-vs-project": {
    film: "A change request, under a project and a retainer",
    label: "Retainer and project demonstration: a scoped project meeting a change request, then a retainer’s hours re-planned",
    scenes: [
      {
        key: "project",
        label: "Project",
        caption: "A fixed scope meets a change",
        duration: 5400,
        view: (
          <Doc
            roomy
            title="Scope of work · website rebuild"
            share="Share"
            blocks={[
              { kind: "h1", runs: ["Website rebuild: scope"] },
              { kind: "h2", runs: ["In scope"] },
              { kind: "li", runs: ["Home, product, solutions (3), about, contact"] },
              { kind: "li", runs: ["Redirect map for every existing URL"] },
              { kind: "h2", runs: ["Out of scope"] },
              { kind: "li", runs: ["Blog migration beyond the top 40 posts"] },
              { kind: "h2", runs: ["Change request 1"] },
              { kind: "p", runs: [{ ins: "Add a pricing page with a plan comparison table. Estimated 24 hours of design and build. Changes the launch date unless another page moves out.", at: 1400 }] },
              { kind: "p", runs: [{ hi: "Decision: swap it for the third solutions page", at: 3200 }] },
            ]}
            comments={[
              { who: "Project lead", color: THEM, role: "Delivery", text: "Pricing page wasn’t in the signed scope. Here are the two ways to add it.", at: 1000 },
              { who: "You", color: YOU, role: "Client", text: "Swap it for the third solutions page. Same launch.", at: 2500, resolve: 3600 },
            ]}
          />
        ),
      },
      {
        key: "retainer",
        label: "Retainer",
        caption: "The same hours, re-planned",
        duration: 5200,
        view: (
          <Sheet
            title="Retainer · hours plan, this cycle"
            head={["Work", "Planned hours", "Re-planned", "Why"]}
            widths={["minmax(0, 1.3fr)", "minmax(0, 0.8fr)", "minmax(0, 0.8fr)", "minmax(0, 1.5fr)"]}
            wide={[3]}
            rows={[
              ["Search content", "30", { v: "30", to: "18", at: 1300, cue: true, tone: "warn" }, { v: "", to: "Two articles wait", at: 1500 }],
              ["Pricing page test", "0", { v: "0", to: "16", at: 2000, tone: "good" }, { v: "", to: "Sales asked; quick to learn from", at: 2200 }],
              ["Paid search", "24", "24", "No change"],
              ["Conversion fixes", "14", { v: "14", to: "10", at: 2800 }, { v: "", to: "Form fix ships first", at: 3000 }],
              ["Analysis", "12", { v: "12", to: "12", at: 3400 }, "No change"],
            ]}
            total={["Total", "80", { v: "80", to: "80", at: 3600, tone: "info" }, "Same hours, new order"]}
            formulas={[
              { cell: "C2", text: "=B2 − 12  · moved to the pricing test", at: 1300 },
              { cell: "C7", text: "=SUM(C2:C6)", at: 3600 },
            ]}
            tabs={["This cycle", "Next cycle", "Done"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Slack · #marketing", icon: "chat", color: "#4a154b" }}
            who={{ name: "Head of sales", color: YOU, when: "10:14 AM" }}
            title="Prospects keep asking how pricing compares"
            body="Can we test a pricing page before the next round of articles?"
          />
        ),
        asideAt: 600,
      },
    ],
  },

  "fractional-cmo-vs-agency": {
    film: "The leader’s decisions, then the agency’s work",
    label: "Fractional CMO and agency demonstration: a leader’s decisions in a plan document, then an agency’s work on a board",
    scenes: [
      {
        key: "cmo",
        label: "Fractional CMO",
        caption: "Decisions, written down",
        duration: 5200,
        view: (
          <Doc
            roomy
            title="Marketing plan · next two quarters"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["Drafted by the fractional CMO · for the CEO and sales lead"] },
              { kind: "h1", runs: ["Where we focus"] },
              { kind: "p", runs: ["Mid-market manufacturers first. ", { del: "Enterprise in parallel.", at: 1200 }, { ins: "Enterprise waits until two reference customers exist.", at: 1400 }] },
              { kind: "h2", runs: ["Budget"] },
              { kind: "p", runs: [{ hi: "Most of it to search and partner co-marketing", at: 2400 }, "; events cut to one trade show."] },
              { kind: "h2", runs: ["People"] },
              { kind: "p", runs: [{ ins: "Hire a content marketer. Keep an agency for paid search.", at: 3200 }] },
            ]}
            comments={[
              { who: "CEO", color: YOU, role: "Your company", text: "Agreed on enterprise waiting. Sales will push back; I’ll take that.", at: 1800, resolve: 2800 },
              { who: "Fractional CMO", color: THIRD, role: "Part-time", text: "I’ll write the content role and interview with you.", at: 3600 },
            ]}
          />
        ),
      },
      {
        key: "agency",
        label: "Agency",
        caption: "Execution at depth",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Agency: this quarter"
            meta="Several specialists"
            columns={[
              { name: "Running", cards: [card("Paid search and social", "Agency team", THEM), card("Landing pages", "Agency team", THEM, { status: { text: "Building", tone: "info" }, change: { at: 1500, text: "Live" } }), card("Partner co-marketing page", "Agency team", THEM, { status: { text: "In review", tone: "info" }, more: true }), card("Trade show follow-up emails", "Agency team", THEM, { more: true })] },
              { name: "Reporting", cards: [card("Tracking check", "Agency team", THEM, { status: { text: "Done", tone: "good" }, more: true }), card("Spend by channel", "Agency lead", THEM, { note: "Sent every Monday", more: true }), card("Results read-out", "Agency lead", THEM, { arrive: 1800 })] },
              { name: "Needs a leader", cards: [card("Budget split", "Your CEO", YOU, { note: "The agency advises; you decide", status: { text: "Open", tone: "warn" } }), card("Which segment comes first", "Your CEO", YOU, { status: { text: "Open", tone: "warn" }, more: true }), card("Who to hire next", "Your CEO", YOU, { status: { text: "Open", tone: "warn" }, more: true })] },
            ]}
          />
        ),
      },
    ],
  },
};

export const ALTERNATIVE_DEMOS: Record<string, Demo> = {
  "in-house-marketing-team": {
    film: "A year of marketing work, and who covers it",
    label: "Alternatives demonstration: the year’s marketing work mapped to who covers it, then a month of it on the calendar",
    scenes: [
      {
        key: "cover",
        label: "Coverage",
        caption: "The work, and who covers it",
        duration: 5200,
        view: (
          <Sheet
            title="Marketing coverage plan · first year"
            head={["Work", "Hours a month", "Steady or bursts", "Covered by"]}
            widths={["minmax(0, 1.4fr)", "minmax(0, 0.8fr)", "minmax(0, 0.9fr)", "minmax(0, 1.2fr)"]}
            rows={[
              ["Content and email", "60", "Steady", { v: "Open", to: "First hire", at: 1100, tone: "good", cue: true }],
              ["Paid search", "20", "Steady", { v: "Open", to: "Agency", at: 1700 }],
              ["Website rebuild", "–", "Burst", { v: "Open", to: "Project", at: 2300 }],
              ["Analytics setup", "–", "Burst", { v: "Open", to: "Freelancer", at: 2900 }],
              ["Strategy, budget", "8", "Steady", { v: "Open", to: "Fractional", at: 3500 }],
            ]}
            formulas={[
              { cell: "D2", text: "Steady and over 40 hours → hire", at: 1100 },
              { cell: "D4", text: "Burst with an end → project", at: 2300 },
            ]}
            tabs={["Coverage", "Costs", "Hiring"]}
          />
        ),
      },
      {
        key: "month",
        label: "A month",
        caption: "The plan, on the calendar",
        duration: 5000,
        view: (
          <Schedule
            scene="month"
            app={{ name: "Marketing calendar", mark: <Icon name="calendar" size={16} />, color: "#3a4a8c" }}
            day="A month of the first year"
            views={["Week", "Month"]}
            view="Month"
            phone={[0, 1, 2]}
            cols={[
              { name: "First hire", sub: "In-house" },
              { name: "Agency", sub: "Paid search" },
              { name: "Freelancer", sub: "Bursts" },
              { name: "Fractional", sub: "Plan, budget" },
            ]}
            hours={["Week 1", "Week 2", "Week 3", "Week 4"]}
            slots={[
              { col: 0, start: 0, len: 2, title: "Newsletter and blog", sub: "Steady, every week", c: 0 },
              { col: 0, start: 2, len: 2, title: "Customer stories", sub: "Interviews, drafts", c: 0 },
              { col: 0, start: 4, len: 4, title: "Launch emails", sub: "Owned in-house", c: 1, at: 800, cue: true },
              { col: 1, start: 0, len: 8, title: "Search campaigns", sub: "Too narrow for a hire", c: 2, at: 1400 },
              { col: 2, start: 2, len: 3, title: "Analytics setup", sub: "Once, then handed over", c: 3, at: 2000 },
              { col: 2, start: 6, len: 2, title: "Launch page design", sub: "A burst with an end", c: 3, at: 2500 },
              { col: 3, start: 0, len: 1, title: "Budget review", sub: "With the founder", c: 1, at: 3000 },
              { col: 3, start: 5, len: 1, title: "Plan for next quarter", c: 1, at: 3400 },
            ]}
            open={{ label: "Work with no owner", from: 9, to: 0, decimals: 0 }}
          />
        ),
      },
    ],
  },

  "traditional-marketing-agency": {
    film: "Last year’s agency work, handed out again",
    label: "Alternatives demonstration: a team thread on what the next arrangement has to fix, then last year’s agency work reassigned",
    scenes: [
      {
        key: "review",
        label: "Review",
        caption: "What the change has to fix",
        duration: 5200,
        view: (
          <Chat
            workspace="Your company"
            channel="agency-review"
            channels={["general", "agency-review", "marketing", "finance"]}
            topic="Before the renewal: what the next arrangement has to fix"
            msgs={[
              { who: "Marketing lead", color: THIRD, role: "Your company", when: "Tue 9:20 AM", text: "Senior people at the pitch, juniors on the work. The next contract names who does it.", tag: { text: "Must fix", tone: "bad" } },
              { who: "CFO", color: YOU, role: "Your company", when: "Tue 9:41 AM", text: "Reports on clicks, and nobody tied them to sales. Pipeline from our CRM, not platform numbers.", at: 1100, attach: { icon: "chart", title: "Agency report · last quarter", sub: "Clicks and impressions only" }, tag: { text: "Must fix", tone: "bad" } },
              { who: "Sales lead", color: THEM, role: "Your company", when: "Tue 10:02 AM", text: "Three teams who didn’t talk to each other. One owner across channels, ours or theirs.", at: 2200 },
              { who: "Marketing lead", color: THIRD, role: "Your company", when: "Tue 10:15 AM", text: "Each of these points to a different kind of help. Listing them next.", at: 3200, tag: { text: "Next step", tone: "good" } },
            ]}
          />
        ),
      },
      {
        key: "split",
        label: "Split",
        caption: "The same work, other routes",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Last year’s agency work, reassigned"
            meta="Same goals"
            columns={[
              { name: "Outside specialists", cards: [card("Search and content", "Specialist", THEM, { more: true }), card("Website changes", "Freelancer", "#d6e6d6", { more: true }), card("Paid media", "Specialist", THEM, { arrive: 1000 }), card("Design", "Freelancer", "#d6e6d6", { arrive: 2000 })] },
              { name: "Fractional", cards: [card("Reports from your CRM", "Fractional", THIRD, { note: "Pipeline, not clicks", more: true }), card("Briefs for the specialists", "Fractional", THIRD, { more: true }), card("Plan and budget", "Fractional", THIRD, { arrive: 1500 })] },
              { name: "In-house", cards: [card("Social and email", "In-house", YOU), card("One owner across channels", "Marketing lead", YOU, { note: "What sales asked for", more: true }), card("Events and sales materials", "In-house", YOU, { more: true })] },
            ]}
            side={{ title: "Trade-off", items: [{ k: "Depth", v: "Higher" }, { k: "Coordination", v: "More yours" }, { k: "One contract", v: "No" }] }}
          />
        ),
      },
    ],
  },

  "diy-website-builders": {
    film: "A studio site, up to the builder’s limits",
    label: "Alternatives demonstration: a studio site built well in a hosted builder, then where it runs out",
    scenes: [
      {
        key: "builder",
        label: "Builder",
        caption: "Used well, it goes far",
        duration: 5200,
        view: (
          <Builder
            app={{ name: "Site builder", mark: <Icon name="layers" size={16} />, nav: ["Pages", "Design", "Apps"] }}
            page={{
              brand: { name: "Your studio", color: "#5b4636" },
              nav: ["Work", "Services", "Contact"],
              h1: "Interior design for small spaces",
              sub: "Room plans, sourcing and installation.",
              cta: "Book a consult",
              visual: <Interior />,
              blocks: [
                { title: "Room plans", body: "Measured, drawn, priced." },
                { title: "Sourcing", body: "Trade pricing, one order." },
              ],
              added: { title: "Packages", cells: [{ k: "Consult", v: "Two hours" }, { k: "One room", v: "Plan and sourcing", note: "Most booked" }, { k: "Whole home", v: "Full service" }] },
            }}
            library={["Hero", "Gallery", "Services", "Testimonials", "Booking", "FAQ"]}
            drag={{ block: "Booking", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "Studio" }, { k: "Apps", v: "Booking" }, { k: "Domain", v: "Connected" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "limits",
        label: "Limits",
        caption: "Where the builder runs out",
        duration: 5000,
        view: (
          <Speed
            scene="limits"
            url="yourstudio.example"
            gauges={[
              { label: "Performance", value: 41 },
              { label: "Accessibility", value: 88 },
              { label: "Best practices", value: 78 },
              { label: "SEO", value: 92 },
            ]}
            vitals={[
              { k: "Largest paint", v: "4.8 s", tone: "bad" },
              { k: "Interaction", v: "310 ms", tone: "warn" },
              { k: "Layout shift", v: "0.04", tone: "good" },
            ]}
            items={[
              { title: "Compress gallery images", detail: "Upload smaller files", who: "Yes, in the builder", tone: "good", at: 1700 },
              { title: "Serve a client portal", detail: "Logins and shared files", who: "Not supported", tone: "bad", at: 2200 },
              { title: "Reduce unused JavaScript", detail: "Template and app scripts load on every page", who: "No: the platform’s code", tone: "bad", at: 2700 },
              { title: "Third-party code blocks the page", detail: "The booking app’s widget", who: "Partly: swap the app", tone: "warn", at: 3200 },
            ]}
          />
        ),
      },
    ],
  },

  "freelance-marketplaces": {
    film: "Three marketplace hires in one channel",
    label: "Alternatives demonstration: freelancers from a marketplace coordinated in one channel, then the checks that replace ratings",
    scenes: [
      {
        key: "roster",
        label: "Roster",
        caption: "Good people, connected by you",
        duration: 5200,
        view: (
          <Chat
            roomy
            workspace="Your company"
            channel="freelance-roster"
            channels={["general", "freelance-roster", "launch", "design"]}
            topic="Three marketplace hires, one channel"
            msgs={[
              { who: "You", color: YOU, role: "Marketing lead", when: "9:00 AM", text: "Welcome all three. Writer drafts, designer lays out, developer builds. I approve between each step." },
              { who: "Writer", color: THEM, role: "Marketplace, 4 projects with you", when: "1:20 PM", text: "Draft is in the doc. Where do the screenshots come from?", at: 1300, attach: { icon: "doc", title: "Launch page copy", sub: "Doc · ready for review" } },
              { who: "Designer", color: THIRD, role: "Marketplace, first project", when: "3:05 PM", text: "I can’t start until the copy is approved, and I don’t have the brand files.", at: 2400, tag: { text: "Blocked", tone: "warn" } },
              { who: "You", color: YOU, role: "Marketing lead", when: "3:40 PM", text: "Approving now. Brand files shared. Screenshots from product by Thursday.", at: 3400 },
            ]}
          />
        ),
      },
      {
        key: "checks",
        label: "Checks",
        caption: "Checks that replace ratings",
        duration: 5000,
        view: (
          <Record
            view="file"
            app={{ name: "Contractors", mark: <Mark slug="notion" size={16} light />, color: "#2b2b2b" }}
            nav={["People", "Projects", "Contracts", "Invoices"]}
            navOn={0}
            tabs={["Checks", "Work", "Notes", "Files"]}
            person={{ name: "Designer, hired directly", line: "Found on the marketplace · first project with you", initials: "DS", color: "#5b6f8f" }}
            props={[
              { k: "Work like yours", v: "Asked", to: "Two relevant samples", at: 800 },
              { k: "References", v: "Not called", to: "Both would hire again", at: 1500 },
              { k: "Paid trial task", v: "Not set", to: "Delivered on time", at: 2200 },
              { k: "Ownership", v: "Unclear", to: "Yours, in the contract", at: 2900 },
            ]}
            timeline={[
              { icon: "image", title: "Samples reviewed", when: "Tue", body: "A launch page and an email system for a software company." },
              { icon: "phone", title: "Two past clients called", when: "Wed", tone: "good", at: 1500 },
              { icon: "doc", title: "Trial: one landing page section, paid", when: "Fri", tone: "good", at: 2200, tag: "On time" },
              { icon: "lock", title: "Contract signed; files and access shared", when: "Mon", tone: "good", at: 2900 },
            ]}
            deal={{ label: "Engagement", name: "Launch page design", stage: "Vetting", to: "Hired directly", at: 3300, lines: [{ k: "Backup", v: "Ask who covers time off" }, { k: "Access", v: "Ends with the project" }, { k: "Brand files", v: "Shared, view only" }] }}
          />
        ),
      },
    ],
  },
};
