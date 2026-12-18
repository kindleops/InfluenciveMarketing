import { PhoneApp } from "../windows/Art";
import { Note } from "../windows/Aside";
import { Board } from "../windows/Board";
import { Builder } from "../windows/Builder";
import { Events } from "../windows/Chat";
import { Doc } from "../windows/Doc";
import { Funnel, Test } from "../windows/Experiment";
import { Flow } from "../windows/Flow";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Run } from "../windows/Run";
import { Sheet } from "../windows/Sheet";
import { Speed } from "../windows/Speed";
import { Icon, Mark } from "../windows/ui";
import { analytics } from "./combos-seo";
import { runApp } from "./helpers";
import type { Demo } from "./types";

/*
 * Content, email, conversion and marketing automation for four software
 * companies, and web design for a fintech. Each film works where the team
 * does the work (the editorial board and a draft in expert review, the
 * email platform's flow and its consent sheet, a funnel and a pricing test,
 * the scoring sheet and the routing run, the site builder and an
 * accessibility audit) and closes where the owner checks it: pipeline in
 * the CRM, paid workspaces, the handed-over record, the launch debug view.
 * Every business here is fictional.
 */

/** A code snippet on a light editor card with a flag switch beside it: an onboarding email's picture. No text. */
function Snippet({ color }: { color: string }) {
  const rows: [number, number, string][] = [
    [0, 64, "#8a8f98"],
    [14, 118, color],
    [14, 92, "#c8cbd1"],
    [28, 140, "#c8cbd1"],
    [14, 76, color],
    [0, 30, "#8a8f98"],
  ];
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#e9eceb" />
      <rect x="28" y="30" width="196" height="140" rx="10" fill="#fbfbfa" stroke="#d8dbd9" />
      <rect x="28" y="30" width="196" height="22" rx="10" fill="#f1f2f1" />
      <rect x="28" y="44" width="196" height="8" fill="#f1f2f1" />
      {rows.map(([x, wd, c], i) => (
        <g key={i}>
          <rect x="40" y={66 + i * 16} width="10" height="5" rx="2.5" fill="#d5d8dc" />
          <rect x={58 + x} y={66 + i * 16} width={wd} height="6" rx="3" fill={c} />
        </g>
      ))}
      <rect x="236" y="76" width="64" height="48" rx="10" fill="#fbfbfa" stroke="#d8dbd9" />
      <rect x="250" y="92" width="36" height="18" rx="9" fill={color} />
      <circle cx="277" cy="101" r="7" fill="#fff" />
    </svg>
  );
}

/** A trial sign-up form drawn small: three fields, the card field if asked for, and the button. No text. */
function Signup({ card, color }: { card: boolean; color: string }) {
  const fields = card ? 4 : 3;
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill={card ? "#ece9ea" : "#e8ecea"} />
      <rect x="86" y="16" width="148" height="176" rx="10" fill="#fbfbfa" stroke="#d9d6d7" />
      <rect x="102" y="30" width="72" height="8" rx="4" fill="#2a2c31" opacity="0.8" />
      {Array.from({ length: fields }, (_, i) => {
        const isCard = card && i === 3;
        return (
          <g key={i}>
            <rect x="102" y={50 + i * 28} width="40" height="5" rx="2.5" fill="#9aa0a8" />
            <rect x="102" y={58 + i * 28} width="116" height="14" rx="4" fill="#fff" stroke={isCard ? color : "#d6d8dc"} strokeWidth={isCard ? 1.5 : 1} />
            {isCard && <rect x="106" y={61 + i * 28} width="14" height="8" rx="2" fill={color} opacity="0.7" />}
          </g>
        );
      })}
      <rect x="102" y={58 + fields * 28} width="116" height="16" rx="5" fill={color} />
    </svg>
  );
}

const notion = (nav = ["Board", "Briefs", "Experts"]) => ({ name: "Notion", mark: <Mark slug="notion" size={16} />, nav });
const hubspot = { name: "HubSpot", mark: <Mark slug="hubspot" size={16} />, color: "#2d3e50" };

export const COMBOS_E: Record<string, Demo> = {
  /* Warehouse software for third-party logistics: the editorial board fed by sales calls, a guide through expert review, then pipeline in the CRM. */
  "content-marketing/b2b-saas": {
    tagline: "Written with experts.",
    label: "Content marketing demonstration: a warehouse software company's editorial board, a guide in review with its solutions engineer, and pipeline from content in the CRM",
    identity: { mark: "T", name: "Trundlewick", line: "Software for 3PL warehouses · trundlewick.example", color: "#8f3f17" },
    scenes: [
      {
        key: "board",
        label: "Board",
        caption: "Topics from sales calls, in production",
        duration: 4800,
        view: (
          <Board
            app={notion()}
            title="Content board · warehouse operators"
            meta="Owners and experts named"
            columns={[
              {
                name: "Briefed",
                cards: [
                  { title: "Cycle counts without stopping picking", owner: "Content lead", note: "From six support tickets" },
                  { title: "Billing for kitting and returns", owner: "Content lead", leave: 1100 },
                ],
              },
              {
                name: "In draft",
                cards: [
                  { title: "Dock scheduling tools, compared", owner: "Writer", note: "Interview done" },
                  { title: "Billing for kitting and returns", owner: "Writer", arrive: 1200, status: { text: "Drafting", tone: "info" } },
                ],
              },
              {
                name: "Expert review",
                cards: [
                  { title: "How 3PLs bill for storage", owner: "Solutions engineer", status: { text: "In review", tone: "warn" }, change: { at: 2600, text: "Approved" } },
                ],
              },
              {
                name: "Ready",
                cards: [
                  { title: "3PL client onboarding checklist", owner: "Customer success", note: "Template · ungated" },
                ],
              },
            ]}
            side={{
              title: "Brief · storage billing",
              items: [
                { k: "Reader", v: "3PL owner and controller" },
                { k: "Stage", v: "Comparing systems" },
                { k: "Source", v: "Nine discovery calls" },
                { k: "Next step", v: "Sample storage invoice" },
              ],
            }}
          />
        ),
      },
      {
        key: "draft",
        label: "Draft",
        caption: "The engineer's example, not filler",
        duration: 5200,
        view: (
          <Doc
            title="Guide: how 3PLs bill for storage"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["Draft 2 · for review by the solutions engineer and sales"] },
              { kind: "h1", runs: ["How 3PLs bill for storage: per pallet, per bin or per cubic foot"] },
              { kind: "p", runs: [{ del: "In today's fast-moving logistics world, billing matters more than ever.", at: 1000 }, { ins: "Most 3PLs charge for storage one of three ways, and each one suits a different kind of client.", at: 1200 }] },
              { kind: "h2", runs: ["One client, three invoices"] },
              { kind: "p", runs: ["A furniture brand storing 140 pallets of slow sellers, billed each way. ", { ins: "Per cubic foot charged the most; per pallet hid half the empty rack space.", at: 2200 }] },
              { kind: "li", runs: [{ hi: "Screen: a storage billing rule in Trundlewick", at: 2700 }] },
              { kind: "p", runs: [{ del: "Book a demo to learn more.", at: 3000 }, { ins: "See a sample storage invoice built from these rules.", at: 3200 }] },
            ]}
            comments={[
              { who: "Solutions engineer", color: "#ecdccf", role: "Reviewer", text: "Open with the three methods. Nobody on a call ever asks about the logistics world.", at: 800, resolve: 1900 },
              { who: "Solutions engineer", color: "#ecdccf", role: "Reviewer", text: "Use the furniture client from the Ohio call. It's the example that convinces people.", at: 2000, resolve: 2900 },
              { who: "Sales lead", color: "#dfe3ea", role: "Reviewer", text: "Reps will send this after discovery. The sample invoice is the right next step.", at: 3500 },
            ]}
          />
        ),
      },
      {
        key: "pipeline",
        label: "Pipeline",
        caption: "Deals where a guide was read first",
        duration: 5000,
        view: (
          <Report
            scene="pipeline"
            app={{ name: "HubSpot", mark: <Mark slug="hubspot" size={16} />, nav: ["Reports", "Attribution", "Content"] }}
            title="Content and pipeline"
            range="Last 6 months"
            filters={["Opportunities created", "A contact read a guide first"]}
            kpis={[
              { label: "Pipeline, guide read first", value: 1.84, from: 0.96, decimals: 2, prefix: "$", suffix: "M", delta: "+$880K", tone: "good" },
              { label: "Demo requests naming content", value: 63, from: 21, delta: "+42" },
              { label: "Guides sent by reps in deals", value: 214, from: 58, delta: "+156", tone: "good" },
            ]}
            chart={{
              label: "Opportunities where a contact read a guide first, by month",
              series: [9, 10, 9, 11, 13, 16, 18, 21, 22, 25, 27, 29],
              compare: [9, 9, 10, 9, 10, 10, 11, 10, 11, 11, 12, 11],
              compareLabel: "Same months last year",
              xs: ["Jul", "Sep", "Nov"],
              mark: { i: 4, text: "Storage billing guide live" },
            }}
            table={{
              head: ["Guide", "Opportunities", "Pipeline"],
              rows: [
                { label: "/guides/3pl-storage-billing", value: "31", delta: "$412K" },
                { label: "/templates/3pl-onboarding", value: "24", delta: "$298K" },
                { label: "/compare/dock-scheduling", value: "17", delta: "$236K" },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Demo request form", icon: "doc", color: "#8f3f17" }}
            title="How did you hear about us?"
            lines={[
              { k: "Typed in", v: "“Your storage billing guide”", at: 2900 },
              { k: "Analytics source", v: "Direct", at: 3200 },
              { k: "Credited to", v: "Content", tone: "good", at: 3500 },
            ]}
          />
        ),
        asideAt: 2700,
      },
    ],
  },

  /* A feature-flag tool for engineering teams: onboarding that branches on the SDK, consent sorted by country, then trials to paid. */
  "email-marketing/b2b-saas": {
    tagline: "Triggered by usage.",
    label: "Email demonstration: a developer tool's trial onboarding triggered by product events, consent for sign-ups by country, and trials followed to paid workspaces",
    identity: { mark: "L", name: "Lanyx", line: "Feature flags · lanyx.example", color: "#0f6b5e" },
    scenes: [
      {
        key: "flow",
        label: "Flow",
        caption: "Onboarding that waits for the SDK",
        duration: 4800,
        view: (
          <Flow
            app={{ name: "Customer.io", mark: <Icon name="mail" size={16} />, nav: ["Campaigns", "Segments", "Events"] }}
            name="Trial onboarding: first flag"
            meta="Live · events from the product"
            trigger="Trial started"
            wait="Wait 2 days"
            split={{ label: "SDK connected?", at: 1400 }}
            yes={{ title: "Roll out to a first segment", note: "Sent when their first flag is evaluated" }}
            no={{ title: "Connect the SDK", note: "In the language they chose at sign-up" }}
            preview={{
              from: "Lanyx onboarding",
              subject: "Your first flag is four lines of Go",
              art: <Snippet color="#0f6b5e" />,
              lines: ["You picked Go at sign-up, so here is the snippet for it.", "Deploy it and the flag shows up in your dashboard."],
              cta: "Copy the Go snippet",
            }}
          />
        ),
      },
      {
        key: "consent",
        label: "Consent",
        caption: "Marketing only where it's allowed",
        duration: 5000,
        view: (
          <Sheet
            title="Sign-ups this week · marketing consent"
            head={["Team", "Country", "Marketing email", "Gets"]}
            widths={["minmax(0, 1.6fr)", "minmax(0, 0.9fr)", "minmax(0, 1.2fr)", "minmax(0, 1.1fr)"]}
            wide={[1]}
            rows={[
              ["Payments startup, 12 engineers", "United States", "Opt-out link", "Onboarding, news"],
              ["Retail platform, 40 engineers", "Germany", { v: "Box pre-ticked", to: "Unticked, not given", at: 1300, tone: "warn", cue: true }, { v: "Onboarding, news", to: "Onboarding only", at: 1600 }],
              ["Game studio, 8 engineers", "France", { v: "Ticked by user", tone: "good" }, "Onboarding, news"],
              ["Freight software, 25 engineers", "Canada", { v: "Not asked", to: "Express consent asked", at: 2400 }, { v: "Onboarding, news", to: "Onboarding only", at: 2600 }],
              ["Health app, 6 engineers", "United Kingdom", "Not given", "Onboarding only"],
            ]}
            formulas={[
              { cell: "C3", text: "=IF(EU_OR_UK(B3), CONSENT_BOX(A3), \"opt-out\")", at: 0 },
              { cell: "C3", text: "Unticked, not given", at: 1300 },
              { cell: "D5", text: "Onboarding only until consent", at: 2600 },
            ]}
            tabs={["This week", "Consent log", "Suppressed"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Sending domain", icon: "shield", color: "#0f6b5e" }}
            title="lanyx.example"
            lines={[
              { k: "SPF, DKIM, DMARC", v: "Aligned", tone: "good" },
              { k: "One-click unsubscribe", v: "On, marketing only", tone: "good", at: 3200 },
              { k: "Postal address", v: "In every footer", at: 3500 },
            ]}
          />
        ),
        asideAt: 3000,
      },
      {
        key: "trials",
        label: "Trials",
        caption: "Trials followed to paid workspaces",
        duration: 5000,
        view: (
          <Report
            scene="trials"
            app={analytics(["Cohorts", "Funnels", "Explore"])}
            title="Trials to paid workspaces"
            range="Last 12 weeks"
            filters={["Trial cohorts", "From the billing system"]}
            kpis={[
              { label: "SDK connected in week one", value: 612, from: 404, delta: "+208", tone: "good" },
              { label: "Paid workspaces", value: 171, from: 118, delta: "+53", tone: "good" },
              { label: "Spam complaints", value: 3, from: 11, delta: "−8" },
            ]}
            chart={{
              label: "Trials that connected an SDK in week one, by weekly cohort",
              series: [41, 43, 40, 44, 49, 53, 55, 58, 57, 61, 63, 64],
              compare: [41, 40, 42, 41, 43, 42, 41, 43, 42, 44, 43, 42],
              compareLabel: "Before usage-triggered onboarding",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Onboarding moved to product events" },
            }}
            table={{
              head: ["Email", "Sent", "Did the step"],
              rows: [
                { label: "Connect the SDK", value: "1,240", delta: "402" },
                { label: "Roll out to a first segment", value: "688", delta: "311" },
                { label: "Invite your team", value: "530", delta: "207" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* Help desk software: where larger teams leave the sign-up, a card test judged on paid workspaces, then the pricing page after the changes. */
  "cro/b2b-saas": {
    tagline: "Paid, not sign-ups.",
    label: "Conversion demonstration: a help desk company's pricing-to-paid funnel by team size, a trial test judged on paid workspaces, and the results with security reviews",
    identity: { mark: "Q", name: "Quelby", line: "Help desk software · quelby.example", color: "#9d1f4f" },
    scenes: [
      {
        key: "funnel",
        label: "Funnel",
        caption: "Where each team size leaves",
        duration: 4400,
        view: (
          <Funnel
            app={analytics(["Funnels", "Segments"])}
            title="Pricing page to paid workspace"
            meta="Last 90 days · 38,600 visitors"
            segments={["Under 20 agents", "20 agents or more"]}
            steps={[
              { label: "Viewed pricing", a: 100, b: 100 },
              { label: "Started sign-up", a: 21, b: 12 },
              { label: "Finished sign-up", a: 15, b: 4 },
              { label: "Connected an inbox", a: 10, b: 3 },
              { label: "Paid within 30 days", a: 4, b: 1 },
            ]}
            leak={{ step: 2, text: "Larger teams stop at the card field. Their next step is a security review, and the form can't start one.", at: 1600 }}
          />
        ),
      },
      {
        key: "test",
        label: "Test",
        caption: "No card, judged on paid",
        duration: 5000,
        view: (
          <Test
            scene="test"
            app={{ name: "Experiments", mark: <Icon name="split" size={16} />, nav: ["Tests", "Metrics", "Holdouts"] }}
            name="Card at sign-up vs. card at day 14"
            meta="Under 20 agents · 6 weeks · 9,800 visitors"
            a={{ label: "A: card to start the trial", art: <Signup card color="#9d1f4f" /> }}
            b={{ label: "B: no card until day 14", art: <Signup card={false} color="#9d1f4f" /> }}
            metric={{ label: "Paid workspaces per 1,000 pricing visitors", a: 31, b: 38, lowA: 28, highA: 34, lowB: 35, highB: 41, min: 20, max: 50 }}
            result={{ status: "B wins", text: "More trials, and more paid workspaces per visitor, though a smaller share of trials pay. Read after every trial in the test had ended.", at: 2600 }}
          />
        ),
      },
      {
        key: "results",
        label: "Results",
        caption: "Paid workspaces, and security reviews",
        duration: 5000,
        view: (
          <Report
            scene="results"
            app={analytics(["Reports", "Funnels", "Explore"])}
            title="Pricing page to paid, after the changes"
            range="Last 90 days"
            filters={["Pricing page", "Billing and CRM"]}
            kpis={[
              { label: "Paid workspaces", value: 412, from: 318, delta: "+94", tone: "good" },
              { label: "Security reviews requested", value: 57, from: 12, delta: "+45" },
              { label: "Enterprise opportunities", value: 23, from: 9, delta: "+14", tone: "good" },
            ]}
            chart={{
              label: "Paid workspaces from pricing page visitors, by week",
              series: [24, 25, 23, 26, 25, 29, 32, 34, 35, 37, 38, 40],
              compare: [24, 23, 25, 24, 25, 24, 26, 25, 24, 26, 25, 26],
              compareLabel: "Before the changes",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 5, text: "No-card trial shipped" },
            }}
            table={{
              head: ["Plan", "Paid", "Change"],
              rows: [
                { label: "Starter", value: "248", delta: "+61" },
                { label: "Team", value: "141", delta: "+27" },
                { label: "Enterprise, through sales", value: "23", delta: "+6" },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Trust center", icon: "shield", color: "#9d1f4f" }}
            title="Security review · from the pricing page"
            lines={[
              { k: "SOC 2 Type II report", v: "Behind a click-through NDA", at: 2900 },
              { k: "SSO, data residency", v: "Answered on the page", at: 3200 },
              { k: "Request", v: "To the account executive", tone: "good", at: 3500 },
            ]}
          />
        ),
        asideAt: 2700,
      },
    ],
  },

  /* Fleet maintenance software: a score with fit and usage apart, routing that checks the account first, then the handoff a rep accepts. */
  "marketing-automation/b2b-saas": {
    tagline: "Handoffs with context.",
    label: "Marketing automation demonstration: a fleet software company's lead score, the routing run that hands a trial to sales, and the accepted handoff in the CRM",
    identity: { mark: "K", name: "Kerfield", line: "Fleet maintenance software · kerfield.example", color: "#7a4e0e" },
    scenes: [
      {
        key: "score",
        label: "Score",
        caption: "Fit and product usage, scored apart",
        duration: 4800,
        view: (
          <Sheet
            title="Lead score · model v4"
            head={["Signal", "Kind", "Points", "Fades"]}
            widths={["minmax(0, 1.9fr)", "minmax(0, 0.8fr)", "minmax(0, 0.7fr)", "minmax(0, 0.9fr)"]}
            wide={[3]}
            rows={[
              ["Fleet of 50 to 500 vehicles", "Fit", "+20", "Never"],
              ["Fleet or maintenance manager", "Fit", "+15", "Never"],
              ["Connected telematics", "Product", "+25", "30 days"],
              ["Invited a mechanic", "Product", "+20", "30 days"],
              ["Read the security page", "Buying", "+10", "14 days"],
              ["Registered for a webinar", "Activity", { v: "+15", to: "0", at: 1400, tone: "warn", cue: true }, "14 days"],
              ["Opened an email", "Activity", { v: "+5", to: "0", at: 2000, tone: "warn" }, "7 days"],
            ]}
            total={["Hand to sales", "", { v: "70+", bold: true }, "Fit 25+"]}
            formulas={[
              { cell: "C7", text: "=IF(webinar_registered, 15, 0)", at: 0 },
              { cell: "C7", text: "0", at: 1400 },
              { cell: "C9", text: "=AND(score >= 70, fit >= 25)", at: 2800 },
            ]}
            tabs={["Model v4", "Backtest", "Changes"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Sales operations", icon: "users", color: "#7a4e0e" }}
            title="Model v4 · review"
            lines={[
              { k: "Webinar-only leads", v: "No deals in two quarters", at: 2600 },
              { k: "Rejected most often", v: "Fleets under 20", at: 2900 },
            ]}
            action={{ text: "Approve", at: 3500, done: "Approved by sales ops" }}
          />
        ),
        asideAt: 2400,
      },
      {
        key: "route",
        label: "Route",
        caption: "The account first, then the owner",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs when a score crosses 70"
            trigger={{ app: <Mark slug="hubspot" size={16} />, label: "Score crossed 70", title: "Fleet manager · regional HVAC company", from: "Trial workspace, 140 vehicles", lines: ["Fit 35 · product 45", "Telematics connected", "Invited two mechanics"] }}
            steps={[
              { icon: <Icon name="link" size={14} />, label: "Match to the account", detail: "Company found in the CRM; no open deal", at: 800, done: "Matched" },
              { icon: <Icon name="users" size={14} />, label: "Route by territory and size", detail: "Southeast, 100 to 500 vehicles", at: 1400, done: "Assigned" },
              { icon: <Icon name="spark" size={14} />, label: "Summarize the trial for the rep", detail: "From product events only; facts, no guesses", at: 2000, done: "Drafted" },
              { icon: <Icon name="chat" size={14} />, label: "Tell the owner in Slack", detail: "#handoffs, with the summary and the record", at: 2600, done: "Sent" },
            ]}
            result={{ app: <Mark slug="hubspot" size={14} />, label: "Contact updated", title: "Marketing qualified", fields: [{ k: "Owner", v: "Account executive, Southeast" }, { k: "Task", v: "First call, today" }, { k: "Reason", v: "Fit and usage", at: 3000 }] }}
            approve={{ who: "Sales operations", action: "Approve routing", done: "Routing live", rule: "Routing changes need sales ops sign-off", at: 3300 }}
          />
        ),
      },
      {
        key: "handoff",
        label: "Handoff",
        caption: "Accepted, with the reason attached",
        duration: 5000,
        view: (
          <Record
            app={hubspot}
            person={{ name: "Fleet manager", line: "Regional HVAC company · 140 vehicles", initials: "FM", color: "#8c6a3c" }}
            props={[
              { k: "Lead score", v: "76 · fit 35, product 41" },
              { k: "Owner", v: "Account executive, Southeast" },
              { k: "Handoff", v: "Waiting", to: "Accepted", at: 1600 },
              { k: "Lifecycle stage", v: "Marketing qualified", to: "Sales qualified", at: 2600 },
            ]}
            timeline={[
              { icon: "bolt", title: "Started a trial from the pricing page", when: "Mon 9:12 AM" },
              { icon: "link", title: "Connected telematics for 140 vehicles", when: "Mon 2:40 PM", tone: "info" },
              { icon: "users", title: "Invited two mechanics", when: "Tue 8:05 AM", tone: "info" },
              { icon: "check", title: "Handoff accepted by the rep", when: "Tue 9:31 AM", tone: "good", tag: "Accepted", at: 1600 },
              { icon: "calendar", title: "Discovery call booked", when: "Wed 11:00 AM", tone: "good", at: 2600 },
            ]}
            deal={{ label: "Deal", name: "Regional HVAC company · fleet plan", stage: "New", to: "Discovery", at: 2600, lines: [{ k: "Vehicles", v: "140" }, { k: "Source", v: "Product-qualified" }, { k: "Trial ends", v: "Feb 14" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Handoff report", icon: "chart", color: "#7a4e0e" }}
            title="Handoffs · last 30 days"
            lines={[
              { k: "Accepted by sales", v: "64", at: 3100 },
              { k: "Rejected, with a reason", v: "9", at: 3300 },
              { k: "Top reason", v: "Fleet too small", at: 3500 },
            ]}
          />
        ),
        asideAt: 2900,
      },
    ],
  },

  /* A credit-builder card with savings: rates and the partner bank placed in the builder, an accessibility audit of the application, then launch with no personal data in analytics. */
  "web-design/fintech": {
    tagline: "Disclosures by design.",
    label: "Web design demonstration: a fintech's card page built with its rates, terms and partner bank, an accessibility audit of the application and a launch checked in analytics",
    identity: { mark: "R", name: "Renwyck", line: "Credit-builder card and savings · renwyck.example", color: "#2b4c7e" },
    scenes: [
      {
        key: "build",
        label: "Build",
        caption: "Rates and terms beside the claim",
        duration: 5200,
        view: (
          <Builder
            app={{ name: "Webflow", mark: <Icon name="layers" size={16} />, nav: ["Pages", "Components", "CMS"] }}
            page={{
              brand: { name: "Renwyck", color: "#2b4c7e" },
              nav: ["Card", "Savings", "Security"],
              h1: "A secured card that builds on your own deposit",
              sub: "On-time payments may help build credit; late ones can hurt it.",
              cta: "Apply",
              visual: <PhoneApp color="#2b4c7e" rows={3} />,
              blocks: [
                { title: "Card issued by Pindrel Bank", body: "Your deposit secures the card. It is not savings." },
                { title: "Savings, kept separate", body: "Held at Pindrel Bank, Member FDIC." },
              ],
              added: { title: "Rates and terms", cells: [{ k: "Card", v: "APR, variable", note: "Full terms" }, { k: "Savings", v: "APY, variable", note: "As of today" }, { k: "Annual fee", v: "None" }] },
            }}
            library={["Hero", "Rates and terms", "Partner bank", "Disclosures", "FAQ", "Security"]}
            drag={{ block: "Rates and terms", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Rates", v: "From the rate sheet" }, { k: "Member FDIC", v: "Savings block only" }, { k: "Review", v: "Partner bank compliance" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "access",
        label: "Access",
        caption: "An application anyone can finish",
        duration: 5000,
        view: (
          <Speed
            scene="access"
            url="renwyck.example/apply"
            gauges={[
              { label: "Performance", value: 92 },
              { label: "Accessibility", value: 100 },
              { label: "Best practices", value: 100 },
              { label: "SEO", value: 96 },
            ]}
            vitals={[
              { k: "Largest paint", v: "1.7 s", tone: "good" },
              { k: "Interaction", v: "110 ms", tone: "good" },
              { k: "Layout shift", v: "0.01", tone: "good" },
            ]}
            listHead={["Accessibility review", "Status"]}
            items={[
              { title: "Rates read as a table", detail: "APR and APY announced with their headings", who: "Fixed", tone: "good", at: 1700 },
              { title: "Disclosure text darkened", detail: "Footnotes pass AA contrast at 14 px", who: "Fixed", tone: "good", at: 2200 },
              { title: "Errors announced", detail: "Screen readers hear which field, and why", who: "Fixed", tone: "good", at: 2700 },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "VoiceOver test · iPhone", icon: "eye", color: "#2b4c7e" }}
            title="Application, start to submit"
            lines={[
              { k: "Keyboard and swipe path", v: "Every step", tone: "good", at: 3200 },
              { k: "ID photo upload", v: "Labeled", tone: "good", at: 3500 },
            ]}
          />
        ),
        asideAt: 3000,
      },
      {
        key: "launch",
        label: "Launch",
        caption: "Applications counted, nothing personal",
        duration: 5000,
        view: (
          <Events
            device="iPhone · Safari · Phoenix"
            events={[
              { name: "page_view", when: "0:00", note: "/card", at: 300 },
              { name: "terms_open", when: "0:22", note: "rates and terms", at: 900 },
              { name: "application_start", when: "0:51", note: "step 1 of 4", at: 1500 },
              { name: "application_submit", when: "3:38", key: true, note: "Key event", at: 2100 },
            ]}
            params={{
              title: "application_submit · parameters",
              at: 2300,
              rows: [
                { k: "product", v: "secured_card" },
                { k: "steps_completed", v: "4" },
                { k: "name, SSN, income", v: "Never sent", tone: "good", at: 2800 },
                { k: "ad pixels on /apply", v: "None", tone: "good", at: 3200 },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Pindrel Bank · compliance", icon: "shield", color: "#2b4c7e" }}
            title="Card and savings pages"
            lines={[
              { k: "Member FDIC", v: "With savings only", tone: "good", at: 3300 },
              { k: "APR and APY", v: "Named, dated", tone: "good", at: 3600 },
            ]}
            action={{ text: "Approve", at: 4000, done: "Approved for launch" }}
          />
        ),
        asideAt: 3100,
      },
    ],
  },
};
