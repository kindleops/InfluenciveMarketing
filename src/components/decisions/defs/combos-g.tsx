import { Note } from "../windows/Aside";
import { Board } from "../windows/Board";
import { Events } from "../windows/Chat";
import { Cms } from "../windows/Cms";
import { Doc } from "../windows/Doc";
import { Flow } from "../windows/Flow";
import { Planner } from "../windows/Planner";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Run } from "../windows/Run";
import { Sheet } from "../windows/Sheet";
import { Icon, Mark, Mono } from "../windows/ui";
import { analytics } from "./combos-seo";
import { runApp } from "./helpers";
import type { Demo } from "./types";

/*
 * Social media, marketing automation and marketing analytics for three
 * online stores, and web app development and content marketing for two
 * fintechs. Each film works where the team does the work (the social
 * planner and the creator roster, the n8n run and the email and SMS flow,
 * the analytics debug view and a reconciliation sheet, a design doc and
 * the release pipeline, the content board and the CMS) and closes where
 * the owner checks it: orders from social, the customer's reorder, revenue
 * net of returns, the payee record in the product's own admin, the partner
 * record in the CRM. Every business here is fictional.
 */

/** A dog on a lead in a front-clip harness, on a trail at dusk: a creator's walk. No text. */
function Harness() {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#d8cdb8" />
      <path d="M0 150 Q80 128 160 140 T320 132 V200 H0Z" fill="#8a9a6c" />
      <path d="M0 172 Q90 156 180 166 T320 160 V200 H0Z" fill="#6f7f55" />
      <circle cx="262" cy="46" r="18" fill="#efd9a8" />
      <g transform="translate(118 92)">
        <ellipse cx="44" cy="34" rx="52" ry="22" fill="#5a4030" />
        <rect x="6" y="44" width="11" height="34" rx="5" fill="#4d3628" />
        <rect x="24" y="46" width="11" height="32" rx="5" fill="#5a4030" />
        <rect x="62" y="46" width="11" height="32" rx="5" fill="#4d3628" />
        <rect x="80" y="44" width="11" height="34" rx="5" fill="#5a4030" />
        <path d="M92 28 q14 -6 22 -22" stroke="#5a4030" strokeWidth="9" strokeLinecap="round" fill="none" />
        <ellipse cx="-4" cy="14" rx="22" ry="18" fill="#5a4030" />
        <ellipse cx="-22" cy="22" rx="12" ry="9" fill="#4d3628" />
        <circle cx="-30" cy="20" r="3" fill="#1d1510" />
        <path d="M6 0 l-4 -14 l-10 10Z" fill="#4d3628" />
        <path d="M8 16 C 18 30, 34 40, 48 40 C 58 40, 64 30, 66 16" stroke="#8a4b24" strokeWidth="8" fill="none" strokeLinecap="round" />
        <path d="M10 22 C 4 34, 4 42, 10 50" stroke="#8a4b24" strokeWidth="7" fill="none" strokeLinecap="round" />
        <circle cx="8" cy="34" r="4" fill="#d9b25a" />
      </g>
      <path d="M126 126 C 96 110, 70 80, 54 30" stroke="#2c2622" strokeWidth="2.5" fill="none" />
    </svg>
  );
}

/** A filter pitcher, a glass and a spare cartridge on a kitchen counter: a reorder reminder, drawn for a wide strip. No text. */
function Pitcher({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 400 110" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="400" height="110" fill="#e3eaec" />
      <rect y="88" width="400" height="22" fill="#c9d2d4" />
      <path d="M112 54 h26 l-3 34 h-20Z" fill="#f6fafb" stroke="#b8c4c8" strokeWidth="1.5" />
      <path d="M113 66 h24 l-2 22 h-20Z" fill="#cfe3ea" />
      <path d="M160 16 h64 l6 72 h-76Z" fill="#f6fafb" stroke="#b8c4c8" strokeWidth="2" />
      <path d="M157 50 h70 l3 38 h-76Z" fill="#cfe3ea" />
      <path d="M224 26 q26 4 23 28 q-3 20 -20 24" stroke="#b8c4c8" strokeWidth="6" fill="none" strokeLinecap="round" />
      <rect x="176" y="18" width="32" height="30" rx="5" fill="#fff" stroke={color} strokeWidth="2" />
      <rect x="181" y="26" width="22" height="5" rx="2.5" fill={color} />
      <rect x="262" y="50" width="30" height="38" rx="6" fill="#fff" stroke={color} strokeWidth="2" />
      <rect x="267" y="59" width="20" height="5" rx="2.5" fill={color} />
      <rect x="267" y="69" width="14" height="3" rx="1.5" fill="#b8c4c8" />
    </svg>
  );
}

/** A grid of state tiles, some shaded for a state program and one picked out: a mandate tracker. No text. */
function Tracker({ color }: { color: string }) {
  const on = new Set([2, 5, 9, 12, 14, 19, 23, 27, 30, 33, 38, 41]);
  return (
    <svg viewBox="0 0 600 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="600" height="96" fill="#f1ecee" />
      {Array.from({ length: 48 }, (_, i) => {
        const x = 24 + (i % 16) * 35;
        const y = 12 + Math.floor(i / 16) * 25;
        return <rect key={i} x={x} y={y} width="29" height="19" rx="4" fill={on.has(i) ? color : "#ddd5d8"} opacity={on.has(i) ? 0.75 : 1} stroke={i === 9 ? "#2a2c31" : "none"} strokeWidth="2" />;
      })}
    </svg>
  );
}

const omnisend = (nav = ["Automations", "Audience", "Reports"]) => ({ name: "Omnisend", mark: <Icon name="mail" size={16} />, nav });

export const COMBOS_G: Record<string, Demo> = {
  /* Dog walking gear: a creator's Reel checked before it posts, the creator roster with rights and disclosure, then orders from social. */
  "social-media/ecommerce": {
    film: "A creator’s Reel, from first check to orders",
    label: "Social media demonstration: a dog gear store’s creator Reel checked for claims and disclosure, its creator roster with ad rights, and orders from social by post",
    identity: { mark: "B", name: "Burrowell", line: "Dog walking gear · Asheville, NC", color: "#8a4b24" },
    scenes: [
      {
        key: "planner",
        label: "Planner",
        caption: "A creator’s Reel, checked before it posts",
        duration: 5000,
        view: (
          <Planner
            scene="planner"
            app={{ name: "Later", mark: <Icon name="calendar" size={16} />, nav: ["Calendar", "Media", "Analytics"] }}
            range="Mar 9 – 13"
            days={[
              {
                day: "Mon",
                date: 9,
                posts: [{ title: "Fitting a harness on a puppy", channel: "TikTok", icon: "play", time: "7:00 PM", status: { text: "Scheduled", tone: "good" } }],
              },
              {
                day: "Tue",
                date: 10,
                posts: [
                  { title: "Customer photo, shared with permission", channel: "Instagram", icon: "image", time: "12:00 PM", status: { text: "Scheduled", tone: "good" } },
                  { title: "Which leash length for which walk", channel: "Pinterest", icon: "image", time: "8:00 PM", status: { text: "Scheduled", tone: "good" } },
                ],
              },
              {
                day: "Wed",
                date: 11,
                posts: [{ title: "Trainer’s walk with a dog that pulls", channel: "Instagram Reel", icon: "play", time: "12:00 PM", status: { text: "Flagged", tone: "warn" }, change: { at: 2600, text: "Approved", tone: "good" }, on: true }],
              },
              {
                day: "Thu",
                date: 12,
                posts: [{ title: "Rain shell back in all sizes", channel: "Instagram Story", icon: "image", time: "9:00 AM", status: { text: "Draft" } }],
              },
              {
                day: "Fri",
                date: 13,
                posts: [{ title: "Weekend trail kit, TikTok Shop", channel: "TikTok", icon: "play", time: "5:00 PM", status: { text: "Scheduled", tone: "good" } }],
              },
            ]}
            open={{
              account: "Burrowell",
              handle: "burrowell.dog",
              color: "#8a4b24",
              channel: "Instagram Reel · Wed 12:00 PM",
              art: <Harness />,
              caption: [
                { del: "The only harness vets trust to stop pulling!", at: 1100 },
                { ins: "A front clip turns a dog that pulls back toward you.", at: 1300 },
                " Sized by chest girth, XS to XL. ",
                { ins: "Tap the harness to see sizes.", at: 2300 },
              ],
              checks: [
                { k: "Claim: vets trust it", v: "No support", to: "Removed", at: 1500 },
                { k: "Paid partnership label", v: "On", tone: "good" },
                { k: "Creator’s ad rights", v: "To Jun 30", tone: "good" },
                { k: "Sound", v: "Commercial library", tone: "good" },
              ],
              schedule: { at: 3400, done: "Scheduled" },
            }}
          />
        ),
      },
      {
        key: "creators",
        label: "Creators",
        caption: "Every creator disclosed, rights in writing",
        duration: 5000,
        view: (
          <Sheet
            title="Creator program · spring"
            head={["Creator", "Paid with", "Disclosure", "Ad rights"]}
            widths={["minmax(0, 1.5fr)", "minmax(0, 1fr)", "minmax(0, 1.1fr)", "minmax(0, 1.1fr)"]}
            rows={[
              ["Dog trainer", "Fee and product", { v: "Label on", tone: "good" }, "To Jun 30"],
              ["Husky hikers", "Commission code", { v: "Caption only", to: "Label, spoken", at: 1300, tone: "warn", cue: true }, "Not granted"],
              ["Rescue volunteer", "Free harness", { v: "Missing", to: "Label added", at: 2000, tone: "warn" }, { v: "Asked", to: "90 days", at: 2600 }],
              ["Groomer", "Commission code", { v: "Label on", tone: "good" }, "To May 31"],
            ]}
            formulas={[
              { cell: "C3", text: "=IF(MATERIAL_LINK(B3), \"Label, spoken\", \"None\")", at: 0 },
              { cell: "C3", text: "Label, spoken", at: 1300 },
              { cell: "D4", text: "90 days, paid use · signed", at: 2600 },
            ]}
            tabs={["Roster", "Briefs", "Payouts"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Meta Ads Manager", icon: "bolt", color: "#8a4b24" }}
            title="Partnership ad · trainer’s Reel"
            lines={[
              { k: "Creator’s permission", v: "Granted in app", tone: "good", at: 3300 },
            ]}
            action={{ text: "Publish", at: 4000, done: "In review" }}
          />
        ),
        asideAt: 3100,
      },
      {
        key: "orders",
        label: "Orders",
        caption: "Orders from social, post by post",
        duration: 5000,
        view: (
          <Report
            view="bars"
            scene="orders"
            app={analytics(["Reports", "Acquisition", "Explore"])}
            title="Orders from social"
            range="Last 12 weeks"
            filters={["Social sessions, tagged links", "TikTok Shop orders added"]}
            kpis={[
              { label: "Orders from social", value: 1284, from: 742, delta: "+542", tone: "good" },
              { label: "TikTok Shop orders", value: 391, from: 120, delta: "+271" },
              { label: "Survey: saw it on social", value: 612, from: 288, delta: "+324", tone: "good" },
            ]}
            chart={{
              label: "Orders from social and TikTok Shop, by week",
              series: [58, 61, 57, 63, 72, 88, 104, 112, 118, 126, 131, 139],
              compare: [58, 57, 60, 59, 61, 60, 62, 61, 63, 62, 64, 63],
              compareLabel: "Same weeks last year",
              xs: ["Jan", "Feb", "Mar"],
              mark: { i: 5, text: "Trainer’s Reel runs as an ad" },
            }}
            table={{
              head: ["Post", "Orders", "Revenue"],
              rows: [
                { label: "Trainer’s walk, partnership ad", value: "214", delta: "$9,860" },
                { label: "Puppy fitting, TikTok Shop", value: "177", delta: "$6,120" },
                { label: "Leash length guide, Pinterest", value: "63", delta: "$2,240" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* Water filters: an order read for when the filters run out, a reminder that checks consent, then the reorder on the customer's profile. */
  "marketing-automation/ecommerce": {
    film: "A reminder that goes out when the filter is due",
    label: "Marketing automation demonstration: a water filter store’s order workflow that works out when filters run out, a reminder flow split by SMS consent, and the reorder on the customer’s profile",
    identity: { mark: "R", name: "Rillmont", line: "Water filters · Duluth, Minnesota", color: "#1d5d7a" },
    scenes: [
      {
        key: "order",
        label: "Order",
        caption: "When this customer’s filters run out",
        duration: 4800,
        view: (
          <Run
            app={runApp(["Runs", "Workflows", "Credentials"])}
            meta="Runs on every BigCommerce order"
            trigger={{ app: <Icon name="cart" size={16} />, label: "Order placed · BigCommerce", title: "Order #48213 · pitcher filter 3-pack", from: "Returning customer, second order", lines: ["Household of four, from the sign-up quiz", "Ships to Duluth, MN"] }}
            steps={[
              { icon: <Icon name="link" size={14} />, label: "Match the customer", detail: "Same email as last year’s order: one profile, not two", at: 800, done: "Matched" },
              { icon: <Icon name="calendar" size={14} />, label: "Work out when filters run out", detail: "Three filters, about seven weeks each for four people", at: 1400, done: "Due Jun 2" },
              { icon: <Icon name="shield" size={14} />, label: "Check consent by channel", detail: "Email: yes. SMS: keyword opt-in, Mar 3", at: 2000, done: "Checked" },
              { icon: <Icon name="users" size={14} />, label: "Business order?", detail: "No. Offices go to the sales rep in Pipedrive", at: 2600, done: "Skipped" },
            ]}
            result={{ app: <Icon name="mail" size={14} />, label: "Profile updated · Omnisend", title: "Reorder reminder set", fields: [{ k: "Filter due", v: "Jun 2" }, { k: "Reminder", v: "May 26, text first" }, { k: "Skip if", v: "Reordered or subscribed", at: 3000 }] }}
            approve={{ who: "Ecommerce manager", action: "Approve changes", done: "Workflow live", rule: "Changes to customer messaging need sign-off", at: 3300 }}
          />
        ),
      },
      {
        key: "reminder",
        label: "Reminder",
        caption: "Text or email, by the consent on file",
        duration: 4800,
        view: (
          <Flow
            app={omnisend()}
            name="Filter reminder · by product"
            meta="Live · skips anyone who reordered"
            trigger="Due date set by the n8n workflow"
            wait="Until 7 days before it’s due"
            split={{ label: "SMS consent on file?", at: 1400 }}
            yes={{ title: "Text with a reorder link", note: "10 AM to 6 PM, customer’s time", channel: "SMS" }}
            no={{ title: "Email with a reorder link", note: "Same cart, one tap to confirm" }}
            preview={{
              from: "Rillmont",
              subject: "Your pitcher filter is due June 2",
              art: <Pitcher color="#1d5d7a" />,
              lines: ["Your March 3-pack covers a household of four until about June 2.", "The same filters are in your cart, ready to ship."],
              cta: "Reorder the 3-pack",
            }}
          />
        ),
      },
      {
        key: "reorder",
        label: "Reorder",
        caption: "Reordered, and the next one set",
        duration: 5000,
        view: (
          <Record
            view="file"
            app={{ name: "Omnisend", mark: <Icon name="mail" size={16} />, color: "#1d5d7a" }}
            nav={["Contacts", "Segments", "Automations", "Reports"]}
            navOn={0}
            tabs={["Activity", "Orders", "Consent"]}
            person={{ name: "Customer, Duluth", line: "Pitcher and shower filters · since 2025", initials: "CD", color: "#5f8798" }}
            props={[
              { k: "Next filter due", v: "Jun 2", to: "Aug 18", at: 3000 },
              { k: "SMS consent", v: "Keyword, Mar 3" },
              { k: "Reminder", v: "Scheduled", to: "Sent May 26", at: 1200 },
              { k: "Status", v: "Reminded", to: "Reordered", at: 2400 },
            ]}
            timeline={[
              { icon: "cart", title: "Ordered a pitcher filter 3-pack", when: "Mar 3" },
              { icon: "phone", title: "Reminder text sent", when: "May 26, 10:04 AM", tone: "info", at: 1200 },
              { icon: "check", title: "Reordered the 3-pack from the link", when: "May 26, 10:31 AM", tone: "good", tag: "Reordered", at: 2400 },
              { icon: "calendar", title: "Next reminder moved to Aug 11", when: "May 26, 10:31 AM", at: 3000 },
            ]}
            deal={{ label: "Order", name: "#51907 · filter 3-pack", stage: "Cart", to: "Paid", at: 2400, tone: "good", lines: [{ k: "Source", v: "Reminder text" }, { k: "Discount", v: "None" }, { k: "Ships", v: "May 27" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Reminder report", icon: "chart", color: "#1d5d7a" }}
            title="Reorders within 14 days of due"
            lines={[
              { k: "Reminded", v: "612 of 2,410", at: 3500 },
              { k: "Holdout, not reminded", v: "41 of 268", at: 3800 },
            ]}
          />
        ),
        asideAt: 3300,
      },
    ],
  },

  /* Swimwear: one purchase counted once with consent respected, platform claims reconciled to orders net of returns, then contribution by channel. */
  "marketing-analytics/ecommerce": {
    film: "One purchase, counted once and net of returns",
    label: "Marketing analytics demonstration: a swimwear store’s purchase event deduplicated with consent respected, ad platform claims reconciled to orders net of returns, and contribution by channel in a dashboard",
    identity: { mark: "K", name: "Kelpmoor Swim", line: "Swimwear · San Diego", color: "#3b6b4f" },
    scenes: [
      {
        key: "events",
        label: "Events",
        caption: "One purchase, counted once",
        duration: 4800,
        view: (
          <Events
            device="iPhone · Safari · San Diego"
            events={[
              { name: "view_item", when: "0:00", note: "/one-pieces/marlo", at: 300 },
              { name: "add_to_cart", when: "1:12", note: "size M, two colors", at: 800 },
              { name: "begin_checkout", when: "2:40", note: "Adobe Commerce", at: 1300 },
              { name: "purchase", when: "4:12", key: true, note: "Browser and server, merged", at: 1900 },
            ]}
            params={{
              title: "purchase · parameters",
              at: 2100,
              rows: [
                { k: "transaction_id", v: "K-30417" },
                { k: "value", v: "$148.00, after discount" },
                { k: "server copy", v: "Same ID, counted once", tone: "good", at: 2600 },
                { k: "Global Privacy Control", v: "On: not sent to ads", tone: "good", at: 3100 },
                { k: "name, email, address", v: "Never sent", tone: "good", at: 3500 },
              ],
            }}
          />
        ),
      },
      {
        key: "reconcile",
        label: "Reconcile",
        caption: "Platform claims against real orders",
        duration: 5200,
        view: (
          <Sheet
            title="Revenue by source · week of Jun 8"
            head={["Source", "Platform claims", "Analytics", "Net of returns"]}
            widths={["minmax(0, 1.2fr)", "minmax(0, 1fr)", "minmax(0, 1fr)", "minmax(0, 1fr)"]}
            wide={[2]}
            rows={[
              ["Meta", "$41,200", "$18,400", { v: "$18,400", to: "$12,950", at: 1300, tone: "warn", cue: true }],
              ["Google Ads", "$33,800", "$24,100", { v: "$24,100", to: "$19,600", at: 1700 }],
              ["TikTok", "$9,700", "$3,100", { v: "$3,100", to: "$2,300", at: 2000 }],
              ["Email", "Not claimed", "$14,300", { v: "$14,300", to: "$11,900", at: 2300 }],
              ["Organic search", "Not claimed", "$9,800", { v: "$9,800", to: "$8,100", at: 2600 }],
            ]}
            total={["All orders", { v: "$84,700 claimed", tone: "warn" }, "$69,700", { v: "$54,850", bold: true }]}
            formulas={[
              { cell: "D2", text: "=SUMIFS(net_revenue, source, A2)", at: 0 },
              { cell: "D2", text: "$12,950 after returns", at: 1300 },
              { cell: "B7", text: "Three platforms claim $15,000 more than all orders", at: 3200 },
            ]}
            tabs={["This week", "Returns", "Changelog"]}
          />
        ),
      },
      {
        key: "contribution",
        label: "Contribution",
        caption: "What each channel adds, after returns",
        duration: 5000,
        view: (
          <Report
            view="ledger"
            scene="contribution"
            app={{ name: "Looker Studio", mark: <Icon name="chart" size={16} />, nav: ["Overview", "Channels", "Tests"] }}
            title="Contribution after returns"
            range="Last 12 weeks"
            filters={["BigQuery · orders net of returns", "New customers"]}
            kpis={[
              { label: "New-customer revenue, net", value: 212, from: 188, prefix: "$", suffix: "K", delta: "+$24K", tone: "good" },
              { label: "Net revenue per ad dollar", value: 2.4, from: 2.1, decimals: 2, prefix: "$", delta: "+$0.30" },
              { label: "Orders returned, all channels", value: 1890, from: 2340, delta: "−450", tone: "good" },
            ]}
            chart={{
              label: "New-customer revenue, net, by week",
              series: [15, 16, 15, 16, 17, 18, 19, 19, 20, 20, 21, 21],
              compare: [15, 15, 16, 15, 16, 15, 16, 16, 15, 16, 16, 15],
              compareLabel: "Before net reporting",
              xs: ["Apr", "May", "Jun"],
              mark: { i: 4, text: "Meta budget moved off try-on bundles" },
            }}
            table={{
              head: ["Channel", "Net revenue", "Per ad dollar"],
              rows: [
                { label: "Google Ads", value: "$78.4K", delta: "$2.90" },
                { label: "Meta", value: "$61.2K", delta: "$1.80" },
                { label: "TikTok", value: "$9.1K", delta: "$1.10" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* Bill pay for contractors: payee bank changes designed against fraud, the release pipeline for payment code, then a fraud attempt stopped in the product's own admin. */
  "web-app-development/fintech": {
    film: "A fake bank change, caught before money moves",
    label: "Web app development demonstration: a bill pay app’s design doc for payee bank changes, its release pipeline for payment code, and a fraudulent bank change stopped in the app’s audit trail",
    identity: { mark: "Q", name: "Quarlen", line: "Contractor bill pay · Charlotte", color: "#3c3f8f" },
    scenes: [
      {
        key: "design",
        label: "Design",
        caption: "Payee changes, designed against fraud",
        duration: 5200,
        view: (
          <Doc
            title="Design doc: payee bank changes"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["Draft 3 · reviewers: security engineer, payments lead, partner bank"] },
              { kind: "h1", runs: ["Changing a payee’s bank details without paying a fraudster"] },
              { kind: "p", runs: [{ del: "Any admin can edit a payee’s account number.", at: 900 }, { ins: "A change to a payee’s bank details needs a second approver and a call-back to a number already on file.", at: 1100 }] },
              { kind: "h2", runs: ["Payments in the meantime"] },
              { kind: "p", runs: ["Scheduled payments to that payee are held, not canceled, until the change is verified. ", { ins: "Every payment request carries an idempotency key, so a retry never pays twice.", at: 2200 }] },
              { kind: "li", runs: [{ hi: "Ledger: append-only entries; balances derived, never edited", at: 2700 }] },
              { kind: "p", runs: [{ del: "Log the full request for debugging.", at: 3000 }, { ins: "Logs keep the last four digits only.", at: 3200 }] },
            ]}
            comments={[
              { who: "Security engineer", color: "#dfe0f0", role: "Reviewer", text: "Email confirmation is the attack itself. Call back on the number from before the change.", at: 700, resolve: 1800 },
              { who: "Payments lead", color: "#e6e0d4", role: "Reviewer", text: "Hold, don’t cancel. A contractor’s draw payment can’t just disappear.", at: 1900, resolve: 2900 },
              { who: "Partner bank", color: "#dbe6e0", role: "Reviewer", text: "This matches our program requirements. Attach the test evidence to the release.", at: 3500 },
            ]}
          />
        ),
      },
      {
        key: "release",
        label: "Release",
        caption: "Payment code, tested and flagged",
        duration: 4800,
        view: (
          <Run
            app={{ name: "GitHub Actions", mark: <Mark slug="github" size={16} />, nav: ["Runs", "Workflows", "Environments"] }}
            meta="Required for anything under /payments"
            trigger={{ app: <Mark slug="github" size={16} />, label: "Pull request merged", title: "#412 · payee changes need a second approver", from: "payments-api · main", lines: ["Two approvals, one from payments", "Migration adds a column, drops nothing"] }}
            steps={[
              { icon: <Icon name="check" size={14} />, label: "Ledger rules", detail: "Every transfer’s entries sum to zero, 12,000 generated cases", at: 800, done: "Passed" },
              { icon: <Icon name="lock" size={14} />, label: "Sensitive data scan", detail: "No full account numbers in logs or fixtures", at: 1400, done: "Clean" },
              { icon: <Icon name="layers" size={14} />, label: "Deploy to staging", detail: "Bank sandbox, ACH returns simulated", at: 2000, done: "Deployed" },
              { icon: <Icon name="flag" size={14} />, label: "Release behind a flag", detail: "Three pilot companies first", at: 2600, done: "Released" },
            ]}
            result={{ app: <Icon name="flag" size={14} />, label: "Flag updated", title: "payee-dual-approval", fields: [{ k: "On for", v: "3 pilot companies" }, { k: "Rollback", v: "Flag off, no deploy" }, { k: "Alerts", v: "Held payments, returns", at: 3000 }] }}
            approve={{ who: "Engineering lead", action: "Approve release", done: "Released to pilot", rule: "Payment code ships with two reviewers", at: 3300 }}
          />
        ),
      },
      {
        key: "audit",
        label: "Audit",
        caption: "A fake bank change, stopped",
        duration: 5000,
        view: (
          <Record
            view="rail"
            app={{ name: "Quarlen admin", mark: <Mono ch="Q" color="#3c3f8f" />, color: "#3c3f8f" }}
            nav={["Payments", "Payees", "Approvals", "Audit log"]}
            navOn={1}
            tabs={["Audit trail", "Payments", "Bank details"]}
            person={{ name: "Payee: concrete supplier", line: "Paid by a framing contractor · 14 payments", initials: "CS", color: "#7a7da8" }}
            props={[
              { k: "Bank change", v: "Requested", to: "Rejected", at: 1600 },
              { k: "Requested by", v: "Bookkeeper, from an email" },
              { k: "Second approver", v: "Waiting", to: "Owner", at: 1600 },
              { k: "Payments to payee", v: "Held", to: "Sent to account on file", at: 2600 },
            ]}
            timeline={[
              { icon: "mail", title: "Email asks to change the supplier’s bank", when: "Tue 9:02 AM", body: "From a lookalike domain" },
              { icon: "lock", title: "Change entered; payments held", when: "Tue 9:10 AM", tone: "info" },
              { icon: "phone", title: "Call-back: the supplier made no change", when: "Tue 11:24 AM", tone: "bad", tag: "Fraud attempt", at: 1000 },
              { icon: "x", title: "Change rejected by the owner", when: "Tue 11:30 AM", at: 1600 },
              { icon: "card", title: "Draw payment sent to the verified account", when: "Tue 11:31 AM", tone: "good", at: 2600 },
            ]}
            deal={{ label: "Payment", name: "Draw #7 · $18,400", stage: "Held", to: "Sent, ACH", at: 2600, tone: "good", lines: [{ k: "Account", v: "…4471, verified" }, { k: "Idempotency key", v: "pay_7f3c" }, { k: "Audit entries", v: "6, read-only" }] }}
          />
        ),
      },
    ],
  },

  /* Small-business 401(k) plans: the content board with compliance on every card, a guide published with its approval and archive, then a CPA partner's referrals. */
  "content-marketing/fintech": {
    film: "A 401(k) guide, from compliance to publication",
    label: "Content marketing demonstration: a 401(k) provider’s content board with compliance review, a state mandate guide published with its disclosure, approval and archive, and plans referred by an accounting firm",
    identity: { mark: "B", name: "Brimvale", line: "401(k) plans · Milwaukee", color: "#7a2f45" },
    scenes: [
      {
        key: "board",
        label: "Board",
        caption: "Compliance on every card",
        duration: 4800,
        view: (
          <Board
            app={{ name: "Asana", mark: <Mark slug="asana" size={16} />, nav: ["Board", "Timeline", "Reviews"] }}
            title="Content · owners and accountants"
            meta="A compliance reviewer on every card"
            columns={[
              {
                name: "Briefed",
                cards: [
                  { title: "Safe harbor 401(k), in plain numbers", owner: "Content lead", note: "From twelve sales calls" },
                  { title: "Moving a plan to a new provider", owner: "Content lead", note: "From support calls", more: true },
                  { title: "What payroll sync actually does", owner: "Content lead", leave: 1100 },
                ],
              },
              {
                name: "Drafting",
                cards: [
                  { title: "Tax credits for a new plan", owner: "Writer", note: "Interview: plan consultant" },
                  { title: "Which employees are eligible", owner: "Writer", note: "Outline approved", more: true },
                  { title: "What payroll sync actually does", owner: "Writer", arrive: 1200, status: { text: "Drafting", tone: "info" } },
                ],
              },
              {
                name: "Compliance review",
                cards: [
                  { title: "Does your state require a retirement plan?", owner: "Chief compliance officer", status: { text: "In review", tone: "warn" }, change: { at: 2600, text: "Approved" } },
                  { title: "Plan fees, line by line", owner: "Compliance", status: { text: "In review", tone: "warn" }, more: "desk" },
                ],
              },
              {
                name: "Live, archived",
                cards: [
                  { title: "Accountant’s checklist for a first plan", owner: "Compliance", note: "Archived copy kept" },
                  { title: "Deadlines for calendar-year plans", owner: "Compliance", note: "Archived copy kept", more: true },
                ],
              },
            ]}
            side={{
              title: "Brief · state mandates",
              items: [
                { k: "Reader", v: "Owner with 5 to 50 staff" },
                { k: "Trigger", v: "A letter from the state" },
                { k: "Source", v: "Questions accountants forward" },
                { k: "Next step", v: "Compare a plan with the state program" },
              ],
            }}
          />
        ),
      },
      {
        key: "publish",
        label: "Publish",
        caption: "Dated, disclosed, approved, archived",
        duration: 5000,
        view: (
          <Cms
            app={{ name: "WordPress", mark: <Icon name="doc" size={16} /> }}
            site="brimvale.example"
            tree={[
              { label: "Guides", status: "14" },
              { label: "Mandates", on: true, status: "Review", tone: "warn" },
              { label: "Tax credits", depth: 1 },
              { label: "Safe harbor", depth: 1 },
              { label: "For accountants", status: "5" },
              { label: "Newsletter", status: "22" },
            ]}
            page={{
              kicker: "Guides · State retirement mandates",
              title: "Does your state require you to offer a retirement plan?",
              lines: [
                "Several states, including California, Illinois and Oregon, require employers without a plan to register for a state program or offer their own.",
                "Who must act, and by when, depends on the state and your headcount.",
              ],
              art: <Tracker color="#7a2f45" />,
              blocks: ["State-by-state tracker", "Plan or state program?", "Adviser disclosure"],
            }}
            fields={[
              { k: "As of", v: "Not set", to: "Dec 1, 2026", at: 1200 },
              { k: "Disclosure", v: "Missing", to: "Adviser disclosure", at: 1800 },
              { k: "Compliance approval", v: "Pending", to: "Approved, #214", at: 2600 },
              { k: "Archive copy", v: "None", to: "Saved on publish", at: 3200 },
            ]}
            publish={{ at: 3800 }}
          />
        ),
      },
      {
        key: "partners",
        label: "Partners",
        caption: "Plans referred by an accountant",
        duration: 5000,
        view: (
          <Record
            app={{ name: "HubSpot", mark: <Mark slug="hubspot" size={16} />, color: "#2d3e50" }}
            nav={["Contacts", "Companies", "Partners", "Reports"]}
            navOn={2}
            person={{ name: "Accounting firm partner", line: "CPA firm, nine staff · Milwaukee", initials: "AF", color: "#9a6a78" }}
            props={[
              { k: "Guides shared", v: "4" },
              { k: "Clients referred", v: "5", to: "6", at: 1400 },
              { k: "Plans started", v: "2", to: "3", at: 2600 },
              { k: "Partner stage", v: "Referring" },
            ]}
            timeline={[
              { icon: "doc", title: "Read the state mandate guide", when: "Oct 6" },
              { icon: "mail", title: "Shared it in the firm’s client newsletter", when: "Oct 14", tone: "info" },
              { icon: "calendar", title: "Bakery client, 14 staff, booked a call from the link", when: "Oct 15", tone: "info", at: 1400 },
              { icon: "check", title: "Plan started: bakery client", when: "Nov 20", tone: "good", tag: "Plan started", at: 2600 },
            ]}
            deal={{ label: "Plan", name: "Bakery, 14 staff · safe harbor", stage: "Proposal", to: "Plan started", at: 2600, tone: "good", lines: [{ k: "Source", v: "Partner, state guide" }, { k: "Payroll", v: "Connected" }, { k: "First deferral", v: "Jan 2027" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Partner report", icon: "chart", color: "#7a2f45" }}
            title="Partner referrals · last 6 months"
            lines={[
              { k: "Accountants sharing guides", v: "37", at: 3300 },
              { k: "Plans from shared guides", v: "31", at: 3600 },
            ]}
          />
        ),
        asideAt: 3100,
      },
    ],
  },
};
