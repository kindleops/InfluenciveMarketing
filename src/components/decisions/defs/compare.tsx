import { ProductUI } from "../windows/Art";
import { Audit } from "../windows/Audit";
import { Board, type BoardCard } from "../windows/Board";
import { Builder } from "../windows/Builder";
import { Credit } from "../windows/Credit";
import { Report } from "../windows/Report";
import { Serp } from "../windows/Serp";
import { Icon, Mark } from "../windows/ui";
import { analytics } from "./combos-seo";
import type { Demo } from "./types";

/*
 * Comparisons and alternatives. These films name no business: they show
 * the same piece of work under each arrangement, as the reader's own plan
 * would look, so neither side is set up to lose. Figures inside the screens
 * are working data for the illustration, not findings.
 */

const plan = (name = "Projects") => ({ name, mark: <Mark slug="asana" size={16} />, nav: ["Board", "Timeline", "People"] });
const YOU = "#d9d4ca";
const THEM = "#cfdcea";
const THIRD = "#e3d6e8";
const card = (title: string, owner: string, color: string, more: Partial<BoardCard> = {}): BoardCard => ({ title, owner, ownerColor: color, ...more });

export const COMPARE_DEMOS: Record<string, Demo> = {
  "seo-vs-ppc": {
    tagline: "Rented, or owned.",
    label: "SEO and PPC demonstration: a results page with paid and organic listings, and what happens to each when spend stops",
    scenes: [
      {
        key: "page",
        label: "Results page",
        caption: "Paid on top, organic below",
        duration: 4600,
        view: (
          <Serp
            scene="page"
            query="standing desk for small spaces"
            tabs={["All", "Shopping", "Images", "Videos", "Forums"]}
            ads={[
              { site: "Your ad", crumb: "yourstore.example › compact-desks", title: "Compact Standing Desks | Ships This Week", snippet: "Desks from 36 inches wide. Free delivery and 30-night trial.", target: true },
              { site: "Furniture retailer", crumb: "furniture.example › desks", title: "Standing Desks on Sale", snippet: "Shop electric and manual desks." },
            ]}
            adsOut={2600}
            results={[
              { site: "Home office reviews", crumb: "homeofficereviews.example › desks", title: "The best small standing desks", snippet: "Seven desks under 48 inches, tested for wobble." },
              { site: "Your site", crumb: "yourstore.example › guides › small-standing-desks", title: "How to fit a standing desk in a small room", snippet: "Measurements, cable routing and the three widths that work.", target: true },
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
            app={analytics(["Acquisition", "Channels"])}
            title="Clicks by channel, before and after a budget pause"
            range="12 weeks"
            filters={["Paid search and organic", "Working example"]}
            kpis={[
              { label: "Paid clicks, last week", value: 0, from: 4200, delta: "Budget paused", tone: "warn" },
              { label: "Organic clicks, last week", value: 3300, from: 2900, delta: "+400" },
              { label: "Pages ranking", value: 64, from: 52, delta: "+12" },
            ]}
            chart={{
              label: "Paid clicks per week",
              series: [41, 42, 43, 42, 44, 43, 42, 0, 0, 0, 0, 0],
              compare: [26, 26, 27, 27, 28, 28, 29, 30, 31, 31, 32, 33],
              compareLabel: "Organic clicks",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 7, text: "Budget paused" },
            }}
            table={{
              head: ["Trait", "Paid search", "Organic"],
              rows: [
                { label: "First results", value: "Same day", delta: "Months" },
                { label: "When you stop", value: "Stops", delta: "Decays slowly" },
                { label: "What you keep", value: "Data", delta: "Pages" },
              ],
            }}
          />
        ),
      },
    ],
  },

  "agency-vs-in-house": {
    tagline: "Context, or breadth.",
    label: "Agency and in-house demonstration: the same quarter's plan run by a hired team and by an agency",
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
              { name: "Doing now", cards: [card("Customer email program", "Marketing manager", YOU, { note: "Knows every segment" }), card("Sales enablement deck", "Marketing manager", YOU)] },
              { name: "Hiring for", cards: [card("Paid search", "Open role", YOU, { status: { text: "Interviewing", tone: "info" } }), card("Analytics setup", "Open role", YOU, { arrive: 1300, status: { text: "Not started", tone: "warn" } })] },
              { name: "Waiting", cards: [card("Website refresh", "Marketing manager", YOU, { note: "After the hires" })] },
            ]}
            side={{ title: "Strong on", items: [{ k: "Business context", v: "Deep" }, { k: "Small requests", v: "Fast" }, { k: "Specialist skills", v: "One at a time" }] }}
          />
        ),
      },
      {
        key: "agency",
        label: "Agency",
        caption: "Breadth now, context to build",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Next quarter, with an agency"
            meta="One lead, several specialists"
            columns={[
              { name: "Doing now", cards: [card("Paid search", "Agency specialist", THEM), card("Analytics setup", "Agency specialist", THEM), card("Website refresh", "Agency team", THEM)] },
              { name: "Needs you", cards: [card("Approve offers and claims", "Marketing manager", YOU, { arrive: 1300 }), card("Product briefing", "Marketing manager", YOU, { note: "Context the agency lacks" })] },
              { name: "Your team keeps", cards: [card("Customer email program", "Marketing manager", YOU)] },
            ]}
            side={{ title: "Strong on", items: [{ k: "Breadth of skills", v: "From week one" }, { k: "Outside view", v: "Yes" }, { k: "Context", v: "Has to be built" }] }}
          />
        ),
      },
    ],
  },

  "agency-vs-freelancers": {
    tagline: "Who holds the handoffs.",
    label: "Agency and freelancers demonstration: one campaign run by three freelancers and by an agency",
    scenes: [
      {
        key: "freelancers",
        label: "Freelancers",
        caption: "Chosen people, you coordinate",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Spring campaign, freelancers"
            meta="Three freelancers"
            columns={[
              { name: "In progress", cards: [card("Landing page copy", "Freelance writer", THIRD, { status: { text: "Drafting", tone: "info" }, change: { at: 1200, text: "Done" } }), card("Ad designs", "Freelance designer", THEM)] },
              { name: "Handoffs", cards: [card("Copy to designer", "You", YOU, { arrive: 1400, note: "You pass it on" }), card("Designs to developer", "You", YOU, { arrive: 2000, note: "You check the specs" })] },
              { name: "Next", cards: [card("Build the page", "Freelance developer", "#d6e6d6")] },
            ]}
            side={{ title: "Strong on", items: [{ k: "Choice of who", v: "Yours" }, { k: "Cost per hour", v: "Often lower" }, { k: "Coordination", v: "Yours too" }] }}
          />
        ),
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
              { name: "In progress", cards: [card("Copy, designs and page", "Agency team", THEM, { status: { text: "In review", tone: "info" }, change: { at: 1600, text: "Ready" } })] },
              { name: "Handoffs", cards: [card("Inside the agency", "Agency lead", THEM, { note: "Not your job" })] },
              { name: "Needs you", cards: [card("Approve the page", "You", YOU, { arrive: 1800 })] },
            ]}
            side={{ title: "Strong on", items: [{ k: "Accountability", v: "One contract" }, { k: "Cover", v: "Built in" }, { k: "Choice of who", v: "Less" }] }}
          />
        ),
      },
    ],
  },

  "full-service-vs-specialist-agency": {
    tagline: "Depth, or the whole picture.",
    label: "Full-service and specialist demonstration: one channel reported in depth, then every channel read together",
    scenes: [
      {
        key: "specialist",
        label: "Specialist",
        caption: "One channel, in depth",
        duration: 4200,
        view: (
          <Report
            scene="specialist"
            app={{ name: "Paid search report", mark: <Icon name="bolt" size={16} />, nav: ["Campaigns", "Search terms", "Bids"] }}
            title="Paid search, in depth"
            range="Last 12 weeks"
            filters={["Paid search only", "Working example"]}
            kpis={[
              { label: "Cost per lead", value: 62, from: 88, prefix: "$", delta: "−$26", tone: "good" },
              { label: "Search terms reviewed", value: 4120, from: 0, delta: "Weekly" },
              { label: "Wasted spend cut", value: 9400, from: 0, prefix: "$", delta: "Negatives added" },
            ]}
            chart={{
              label: "Cost per lead, weekly",
              series: [88, 86, 84, 80, 76, 73, 70, 68, 66, 64, 63, 62],
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Match types rebuilt" },
            }}
            table={{
              head: ["Campaign", "Leads", "Cost each"],
              rows: [
                { label: "High intent", value: "412", delta: "$48" },
                { label: "Competitor", value: "96", delta: "$91" },
                { label: "Brand", value: "288", delta: "$12" },
              ],
            }}
          />
        ),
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
            models={{ from: "Each channel's own report", to: "One shared model", at: 1300 }}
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
    tagline: "A finish line, or a flow.",
    label: "Retainer and project demonstration: a project board with a finish line beside a retainer's changing priorities",
    scenes: [
      {
        key: "project",
        label: "Project",
        caption: "Scoped, with a finish line",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Project: website rebuild"
            meta="Fixed scope"
            columns={[
              { name: "Scoped", cards: [card("Templates: 9 page types", "Studio", THEM), card("Content migration", "Studio", THEM)] },
              { name: "In progress", cards: [card("Design system", "Studio", THEM, { status: { text: "Review", tone: "info" }, change: { at: 1400, text: "Approved" } })] },
              { name: "Finish line", cards: [card("Launch", "Both", YOU, { arrive: 2000, note: "Done means done" }), card("New idea: pricing page", "You", YOU, { note: "Needs a change request", status: { text: "Out of scope", tone: "warn" } })] },
            ]}
          />
        ),
      },
      {
        key: "retainer",
        label: "Retainer",
        caption: "Priorities that move",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Retainer: this month's priorities"
            meta="Set together each month"
            columns={[
              { name: "This month", cards: [card("Paid search tests", "Agency", THEM), card("Pricing page test", "Agency", THEM, { arrive: 1300, note: "Moved up after sales call" })] },
              { name: "Next month", cards: [card("Email welcome series", "Agency", THEM), card("Pricing page test", "Agency", THEM, { leave: 1200 })] },
              { name: "Ongoing", cards: [card("Weekly reporting", "Agency", THEM), card("SEO content", "Agency", THEM, { note: "Compounds over time" })] },
            ]}
          />
        ),
      },
    ],
  },

  "fractional-cmo-vs-agency": {
    tagline: "Who decides, who does.",
    label: "Fractional CMO and agency demonstration: the decisions a fractional leader owns beside the work an agency runs",
    scenes: [
      {
        key: "cmo",
        label: "Fractional CMO",
        caption: "Decisions and people",
        duration: 4600,
        view: (
          <Board
            app={plan("Leadership")}
            title="Fractional CMO: this quarter"
            meta="Part-time, inside the team"
            columns={[
              { name: "Decide", cards: [card("Budget split across channels", "Fractional CMO", THIRD, { status: { text: "Proposed", tone: "info" }, change: { at: 1400, text: "Approved" } }), card("Positioning for the new tier", "Fractional CMO", THIRD)] },
              { name: "Hire and manage", cards: [card("Content marketer hire", "Fractional CMO", THIRD, { arrive: 1700 }), card("Weekly one-to-ones", "Fractional CMO", THIRD)] },
              { name: "Needs doing", cards: [card("Campaigns and pages", "Not covered", YOU, { note: "Someone has to execute", status: { text: "Open", tone: "warn" } })] },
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
              { name: "Running", cards: [card("Paid search and social", "Agency team", THEM), card("Landing pages", "Agency team", THEM, { status: { text: "Building", tone: "info" }, change: { at: 1500, text: "Live" } })] },
              { name: "Reporting", cards: [card("Monthly results", "Agency lead", THEM, { arrive: 1800 })] },
              { name: "Needs a leader", cards: [card("Budget split", "Your CEO", YOU, { note: "The agency advises; you decide", status: { text: "Open", tone: "warn" } })] },
            ]}
          />
        ),
      },
    ],
  },
};

export const ALTERNATIVE_DEMOS: Record<string, Demo> = {
  "in-house-marketing-team": {
    tagline: "Coverage, without the org chart.",
    label: "Alternatives demonstration: marketing work covered without a full in-house team",
    scenes: [
      {
        key: "cover",
        label: "Coverage",
        caption: "The work, and who covers it",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Marketing work, covered"
            meta="Before a full team"
            columns={[
              { name: "First hire", cards: [card("Strategy and customer email", "Senior generalist", YOU), card("Sales materials", "Senior generalist", YOU)] },
              { name: "Brought in", cards: [card("Paid search", "Agency or freelancer", THEM, { arrive: 1100 }), card("Design", "Freelance designer", THIRD, { arrive: 1600 })] },
              { name: "Not this year", cards: [card("Podcast", "Nobody", YOU, { note: "Done less, deliberately" }), card("Trade shows", "Nobody", YOU, { leave: 2200 })] },
            ]}
            side={{ title: "Routes", items: [{ k: "Senior generalist", v: "First" }, { k: "Fractional leader", v: "Option" }, { k: "Agency", v: "For depth" }] }}
          />
        ),
      },
      {
        key: "skills",
        label: "Skills",
        caption: "Each skill, a route",
        duration: 4600,
        view: (
          <Audit
            scene="skills"
            plain
            done="Covered"
            app={{ name: "Coverage plan", mark: <Mark slug="notion" size={16} />, nav: ["Skills", "Routes", "Costs"] }}
            title="What the first year needs"
            meta="Before a full team"
            score={{ from: 0, to: 5, label: "Skills covered", max: 6 }}
            rows={[
              { path: "Positioning and plan", kind: "Strategy", issue: "Nobody owns it", fix: "Senior generalist, first hire", at: 900, open: "Gap" },
              { path: "Paid search", kind: "Specialist", issue: "Too narrow for a hire", fix: "Agency or freelancer", at: 1350, open: "Gap" },
              { path: "Design", kind: "Craft", issue: "Needed in bursts", fix: "Freelance designer", at: 1800, open: "Gap" },
              { path: "Reporting", kind: "Analytics", issue: "Spreadsheets by hand", fix: "Set up once, then owned in-house", at: 2250, open: "Gap" },
              { path: "Events and podcast", kind: "Channels", issue: "Nice to have", fix: "", tone: "warn", open: "Not this year" },
            ]}
            side={{ title: "Hire when", items: [{ k: "The work is weekly", v: "Hire" }, { k: "It comes in bursts", v: "Freelance" }, { k: "It needs depth", v: "Agency" }] }}
          />
        ),
      },
    ],
  },
  "traditional-marketing-agency": {
    tagline: "Other shapes of help.",
    label: "Alternatives demonstration: the work a traditional agency did, split across other routes",
    scenes: [
      {
        key: "split",
        label: "Split",
        caption: "The same work, other routes",
        duration: 4600,
        view: (
          <Board
            app={plan()}
            title="Last year's agency work, reassigned"
            meta="Same goals"
            columns={[
              { name: "Specialist agency", cards: [card("Paid media", "Specialist agency", THEM, { arrive: 1000 })] },
              { name: "Fractional leader", cards: [card("Plan and budget", "Fractional leader", THIRD, { arrive: 1500 })] },
              { name: "In-house or freelance", cards: [card("Social and email", "In-house", YOU), card("Design", "Freelancer", "#d6e6d6", { arrive: 2000 })] },
            ]}
            side={{ title: "Trade-off", items: [{ k: "Depth", v: "Higher" }, { k: "Coordination", v: "More yours" }, { k: "One contract", v: "No" }] }}
          />
        ),
      },
      {
        key: "reasons",
        label: "Reasons",
        caption: "What a change should fix",
        duration: 4600,
        view: (
          <Audit
            scene="reasons"
            plain
            done="Addressed"
            app={{ name: "Agency review", mark: <Mark slug="notion" size={16} />, nav: ["Reasons", "Routes", "Notes"] }}
            title="What the next arrangement has to fix"
            meta="Your own review"
            score={{ from: 0, to: 4, label: "Reasons addressed", max: 5 }}
            rows={[
              { path: "Who does the work", kind: "People", issue: "You want to choose the practitioners", fix: "Specialist agency or freelancers", at: 900, open: "Reason" },
              { path: "Who sets the plan", kind: "Leadership", issue: "Plan and budget need an owner inside", fix: "Fractional leader", at: 1350, open: "Reason" },
              { path: "How results are read", kind: "Measurement", issue: "Measures should be yours", fix: "Your own reporting, set up once", at: 1800, open: "Reason" },
              { path: "Small requests", kind: "Speed", issue: "Need same-day turnaround", fix: "In-house or a freelancer", at: 2250, open: "Reason" },
              { path: "One point of contact", kind: "Coordination", issue: "Losing it is the cost", fix: "", tone: "warn", open: "Trade-off" },
            ]}
            side={{ title: "Routes", items: [{ k: "Specialist agency", v: "Depth" }, { k: "Fractional leader", v: "Direction" }, { k: "Freelancers", v: "Choice" }] }}
          />
        ),
      },
    ],
  },
  "diy-website-builders": {
    tagline: "When the builder runs out.",
    label: "Alternatives demonstration: a site builder's editor and the limits that push a team past it",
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
              visual: <ProductUI color="#5b4636" />,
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
        caption: "Where it runs out",
        duration: 4600,
        view: (
          <Audit
            scene="limits"
            done="Checked"
            plain
            app={{ name: "Site review", mark: <Icon name="eye" size={16} />, nav: ["Needs", "Limits", "Options"] }}
            title="What the business now needs"
            meta="Checked against the builder"
            score={{ from: 0, to: 3, label: "Needs the builder can't meet", max: 6 }}
            rows={[
              { path: "Booking with deposits", kind: "Feature", issue: "Possible with an app", fix: "Stay: builder app", at: 900, open: "Fits" },
              { path: "Client portal with files", kind: "Feature", issue: "Not supported", fix: "Custom build or headless", at: 1350, open: "Limit" },
              { path: "Page speed on phones", kind: "Performance", issue: "Heavy theme scripts", fix: "Premium theme, tuned", at: 1800, open: "Partly" },
              { path: "Multi-language pages", kind: "Content", issue: "Paid add-on, limited", fix: "Traditional CMS", at: 2250, open: "Limit" },
              { path: "Owning the code", kind: "Ownership", issue: "Stays on the platform", fix: "", tone: "warn", open: "Decide" },
            ]}
            side={{ title: "Routes", items: [{ k: "Stay, use it better", v: "Cheapest" }, { k: "Premium theme", v: "Middle" }, { k: "Custom build", v: "Most control" }] }}
          />
        ),
      },
    ],
  },
  "freelance-marketplaces": {
    tagline: "Beyond the marketplace.",
    label: "Alternatives demonstration: a roster of direct freelancers and the checks that replace marketplace ratings",
    scenes: [
      {
        key: "roster",
        label: "Roster",
        caption: "A roster you trust",
        duration: 4600,
        view: (
          <Board
            app={plan("People")}
            title="Freelance roster"
            meta="Direct relationships"
            columns={[
              { name: "Trusted", cards: [card("Copywriter, B2B", "Direct", THIRD, { note: "Three projects together" }), card("Designer, brand", "Direct", THIRD)] },
              { name: "Trial project", cards: [card("Paid search specialist", "Vetted network", THEM, { arrive: 1100, status: { text: "Trial", tone: "info" }, change: { at: 2200, text: "Trusted" } })] },
              { name: "Too big for one person", cards: [card("Site rebuild", "Agency or studio", "#d6e6d6", { note: "Several skills at once" })] },
            ]}
          />
        ),
      },
      {
        key: "checks",
        label: "Checks",
        caption: "Checks that replace ratings",
        duration: 4600,
        view: (
          <Audit
            scene="checks"
            done="Passed"
            plain
            app={{ name: "Vetting", mark: <Mark slug="notion" size={16} />, nav: ["Checklist", "References", "Trials"] }}
            title="Before you hire directly"
            meta="One freelancer"
            score={{ from: 0, to: 5, label: "Checks passed", max: 5 }}
            rows={[
              { path: "Work samples", kind: "Evidence", issue: "Asked for work like yours", fix: "Two relevant samples", at: 900, open: "To check" },
              { path: "References", kind: "Evidence", issue: "Two past clients called", fix: "Both would hire again", at: 1350, open: "To check" },
              { path: "Paid trial task", kind: "Trial", issue: "Small, real, paid", fix: "Delivered on time", at: 1800, open: "To check" },
              { path: "Contract and ownership", kind: "Terms", issue: "Work belongs to you", fix: "Written into the contract", at: 2250, open: "To check" },
              { path: "Cover when they're away", kind: "Continuity", issue: "Agree a backup", fix: "", tone: "warn", open: "Ask" },
            ]}
            side={{ title: "Routes", items: [{ k: "Direct", v: "Most choice" }, { k: "Vetted network", v: "Less vetting" }, { k: "Agency", v: "Most cover" }] }}
          />
        ),
      },
    ],
  },
};
