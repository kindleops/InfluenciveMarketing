import { StillLife } from "../windows/Art";
import { Audit } from "../windows/Audit";
import { Call } from "../windows/Call";
import { Flow } from "../windows/Flow";
import { Report } from "../windows/Report";
import { Run } from "../windows/Run";
import { Icon, Mark } from "../windows/ui";
import { analytics } from "./combos-seo";
import { agentApp, runApp } from "./helpers";
import type { Demo } from "./types";

/*
 * AI automation for a law firm, a brokerage, a dental practice, a store and
 * an electrician, and a voice agent for a pediatric practice. Every
 * business, person and record here is fictional. A person approves
 * everything that carries legal, clinical or financial weight.
 */

export const AI_DEMOS: Record<string, Demo> = {
  /* An estate planning firm: intake and conflicts, document chasing, attorney sign-off. */
  "ai-automation/law-firms": {
    tagline: "Around the lawyering.",
    label: "AI automation demonstration: an estate planning firm's intake, its document follow-up and admin hours per matter",
    identity: { mark: "Q", name: "Quorrel Estate Law", line: "Portland, Oregon", color: "#3f3a5a" },
    scenes: [
      {
        key: "intake",
        label: "Intake",
        caption: "Inquiry to cleared conflicts",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs on each new inquiry"
            trigger={{ app: <Icon name="doc" size={15} />, label: "Website inquiry", title: "Trust for a blended family", from: "Prospective client, Lake Oswego", lines: ["Married, two children from a prior marriage", "Owns a home and a rental", "Asks about a consultation next week"] }}
            steps={[
              { icon: <Icon name="users" size={14} />, label: "List the parties", detail: "Client, spouse, two children, former spouse", at: 800, done: "5 parties" },
              { icon: <Icon name="search" size={14} />, label: "Pre-screen conflicts", detail: "Against open and closed matters", at: 1400, tone: "warn", done: "1 possible match" },
              { icon: <Icon name="doc" size={14} />, label: "Fill the intake record", detail: "No retyping into the practice system", at: 2000, done: "Filled" },
            ]}
            result={{ app: <Icon name="list" size={14} />, label: "Practice management", title: "New matter · pending conflicts", fields: [{ k: "Type", v: "Estate plan, trust" }, { k: "Consult", v: "Held for Tue 10:00" }, { k: "Possible match", v: "Former spouse, 2019 matter", at: 2500 }] }}
            approve={{ who: "Attorney", action: "Clear conflict", done: "Cleared, consult booked", rule: "An attorney clears every conflict", at: 3000 }}
          />
        ),
      },
      {
        key: "documents",
        label: "Documents",
        caption: "Client documents, chased politely",
        duration: 4600,
        view: (
          <Audit
            scene="documents"
            done="Handled"
            plain
            app={{ name: "Matter documents", mark: <Icon name="inbox" size={16} />, nav: ["Open matters", "Requests", "Templates"] }}
            title="Outstanding client documents"
            meta="37 open matters"
            score={{ from: 61, to: 17, label: "Documents outstanding", max: 61 }}
            rows={[
              { path: "Trust · blended family", kind: "Deed", issue: "Rental property deed not received", fix: "Portal request with where to find it", at: 900, open: "Waiting" },
              { path: "Will update · widowed client", kind: "Beneficiaries", issue: "Retirement account forms missing", fix: "Reminder sent, second of three", at: 1350, open: "Waiting" },
              { path: "Probate · sibling estate", kind: "Certificate", issue: "Death certificate copies", fix: "Received; filed to the matter", at: 1800, open: "Waiting" },
              { path: "Trust funding · couple", kind: "Accounts", issue: "Brokerage statements", fix: "Received; summary drafted for review", at: 2250, open: "Waiting" },
              { path: "Guardianship · minor", kind: "Court", issue: "Needs the attorney's call", fix: "", tone: "warn", open: "Attorney" },
            ]}
            side={{ title: "Rules", items: [{ k: "Reminders", v: "Three, then a person" }, { k: "Tone", v: "Firm template" }, { k: "Legal advice", v: "Never" }, { k: "Drafts", v: "Attorney signs" }] }}
          />
        ),
      },
      {
        key: "hours",
        label: "Hours",
        caption: "Admin hours per matter",
        duration: 4200,
        view: (
          <Report
            scene="hours"
            app={analytics(["Matters", "Time"])}
            title="Non-billable admin, sampled before and after"
            range="Two 8-week samples"
            filters={["All estate matters", "From time entries"]}
            kpis={[
              { label: "Admin hours per matter", value: 3.1, from: 6.8, decimals: 1, delta: "−3.7 h", tone: "good" },
              { label: "Days to a booked consult", value: 2, from: 6, delta: "−4 days", tone: "good" },
              { label: "Attorney edits per draft", value: 4, from: 11, delta: "−7", tone: "good" },
            ]}
            chart={{
              label: "Outstanding documents per open matter",
              series: [1.7, 1.8, 1.6, 1.5, 1.2, 0.9, 0.8, 0.7, 0.6, 0.5, 0.5, 0.5],
              compare: [1.7, 1.7, 1.8, 1.7, 1.6, 1.7, 1.8, 1.7, 1.7, 1.6, 1.7, 1.7],
              compareLabel: "Before",
              xs: ["Aug", "Sep", "Oct"],
              mark: { i: 4, text: "Reminders live" },
            }}
            table={{
              head: ["Error caught in review", "Count", "Fixed at source"],
              rows: [
                { label: "Wrong party name", value: "6", delta: "Intake form" },
                { label: "Outdated clause", value: "4", delta: "Template" },
                { label: "Missed asset", value: "2", delta: "Questionnaire" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A brokerage: replies while the agent is in a showing, nurture that follows what each person asked for. */
  "ai-automation/real-estate": {
    tagline: "Answered mid-showing.",
    label: "AI automation demonstration: a brokerage's first replies, its nurture flow and time to first reply",
    identity: { mark: "O", name: "Orlinde Realty", line: "Charlotte, North Carolina", color: "#2e5a4c" },
    scenes: [
      {
        key: "reply",
        label: "Reply",
        caption: "First reply while the agent shows",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs on each new inquiry"
            trigger={{ app: <Icon name="home" size={15} />, label: "Listing portal inquiry", title: "3 bed, Plaza Midwood", from: "Buyer, by text", lines: ["Is it still available?", "Could we see it Saturday?", "We're pre-approved."] }}
            steps={[
              { icon: <Icon name="chat" size={14} />, label: "Reply by text", detail: "Available; two Saturday times offered", at: 700, done: "Sent in 1 min" },
              { icon: <Icon name="search" size={14} />, label: "Match more homes", detail: "Two similar listings within their budget", at: 1300, done: "2 found" },
              { icon: <Icon name="calendar" size={14} />, label: "Book the showing", detail: "Saturday 11:00 on the agent's calendar", at: 1900, done: "Held" },
            ]}
            result={{ app: <Mark slug="hubspot" size={14} />, label: "CRM", title: "New buyer contact", fields: [{ k: "Source", v: "Listing portal" }, { k: "Pre-approval", v: "Says yes; letter requested" }, { k: "Area", v: "Plaza Midwood, NoDa", at: 2400 }] }}
            approve={{ who: "Listing agent", action: "Confirm showing", done: "Confirmed", rule: "Agents confirm every showing", at: 2900 }}
          />
        ),
      },
      {
        key: "nurture",
        label: "Nurture",
        caption: "Messages that follow the person",
        duration: 4800,
        view: (
          <Flow
            app={{ name: "CRM sequences", mark: <Mark slug="hubspot" size={16} />, nav: ["Sequences", "Contacts", "Templates"] }}
            name="Buyer, 6 to 12 months out"
            meta="1,940 contacts"
            trigger="Saved search, no reply in 30 days"
            wait="Wait for a new match"
            split={{ label: "Viewed a listing this week?", at: 1400 }}
            yes={{ title: "Agent text, drafted", note: "Agent reviews before it sends" }}
            no={{ title: "Monthly neighborhood note", note: "Sales near their saved search" }}
            preview={{
              from: "Your agent at Orlinde Realty",
              subject: "Two new homes in NoDa under your budget",
              art: <StillLife kind="bottle" bg="#e6ece8" accent="#2e5a4c" />,
              lines: ["You saved a search for 3 beds near the light rail.", "Two came on this week; one has the yard you asked about."],
              cta: "See both homes",
            }}
          />
        ),
      },
      {
        key: "speed",
        label: "Speed",
        caption: "Time to first reply",
        duration: 4200,
        view: (
          <Report
            scene="speed"
            app={analytics(["Leads", "Sources"])}
            title="Inquiries and first replies"
            range="Last 12 weeks"
            filters={["All sources", "From the CRM"]}
            kpis={[
              { label: "Median first reply", value: 1, from: 47, suffix: " min", delta: "−46 min", tone: "good" },
              { label: "Booked appointments", value: 188, from: 121, delta: "+67" },
              { label: "Contacts who replied", value: 612, from: 284, delta: "+328" },
            ]}
            chart={{
              label: "Appointments booked per week",
              series: [10, 11, 10, 12, 14, 16, 17, 18, 18, 19, 20, 21],
              compare: [10, 10, 11, 10, 11, 10, 11, 11, 10, 11, 11, 11],
              compareLabel: "Before",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Text replies live" },
            }}
            table={{
              head: ["Source", "Appointments", "Signed"],
              rows: [
                { label: "Listing portals", value: "96", delta: "14" },
                { label: "Website", value: "54", delta: "9" },
                { label: "Database replies", value: "38", delta: "7" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A dental practice: routine calls answered, eligibility checked overnight. */
  "ai-automation/dental-medical-practices": {
    tagline: "Back to the patient.",
    label: "AI automation demonstration: a dental practice's phone assistant, its insurance checks and the calls it answered",
    identity: { mark: "O", name: "Ovenden Dental", line: "Plano, Texas", color: "#2f6f8f" },
    scenes: [
      {
        key: "phone",
        label: "Phone",
        caption: "A routine call, handled",
        duration: 5000,
        view: (
          <Call
            app={agentApp()}
            line="Main line · 8:04 am"
            caller="Existing patient"
            turns={[
              { who: "caller", text: "Hi, I need to move my cleaning on Thursday.", at: 400 },
              { who: "agent", text: "I can help. Can you confirm your date of birth?", at: 1100 },
              { who: "caller", text: "March 3rd, 1988.", at: 1800 },
              { who: "agent", text: "Thanks. I have Thursday 4:30 or Friday 8:00 with your hygienist.", at: 2500 },
              { who: "caller", text: "Friday at eight works.", at: 3200 },
            ]}
            checks={[
              { k: "Patient", v: "Verified", tone: "good", at: 1900 },
              { k: "Insurance", v: "Active, checked last night", tone: "good", at: 2300 },
              { k: "Booked", v: "Fri 8:00, hygiene", tone: "good", at: 3600 },
            ]}
            slots={{ title: "Hygiene openings", items: [{ t: "Thu 4:30" }, { t: "Fri 8:00", pick: 3400 }, { t: "Fri 1:30" }] }}
            rules={["No clinical advice", "Pain, swelling or bleeding goes to staff", "Never reads back chart details"]}
          />
        ),
      },
      {
        key: "eligibility",
        label: "Eligibility",
        caption: "Tomorrow's insurance, checked tonight",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs nightly at 9 pm"
            trigger={{ app: <Icon name="calendar" size={15} />, label: "Tomorrow's schedule", title: "26 patients, 3 new", from: "Practice management", lines: ["19 PPO, 4 in-network HMO", "3 self-pay"] }}
            steps={[
              { icon: <Icon name="shield" size={14} />, label: "Check eligibility", detail: "Each payer's portal, by member ID", at: 800, done: "23 checked" },
              { icon: <Icon name="doc" size={14} />, label: "Summarize benefits", detail: "Frequency limits and remaining maximum", at: 1400, done: "Attached" },
              { icon: <Icon name="flag" size={14} />, label: "Flag problems", detail: "2 coverages ended; 1 frequency limit reached", at: 2000, tone: "warn", done: "3 flagged" },
            ]}
            result={{ app: <Icon name="list" size={14} />, label: "Front desk list", title: "Before the first patient", fields: [{ k: "Call before visit", v: "2 patients" }, { k: "Cleaning not covered", v: "1 patient, tell at check-in" }, { k: "Ready", v: "23 patients", at: 2500 }] }}
            approve={{ who: "Office manager", action: "Approve calls", done: "Calls assigned", rule: "Staff talk to patients about money", at: 2900 }}
          />
        ),
      },
      {
        key: "calls",
        label: "Calls",
        caption: "Calls answered at the peaks",
        duration: 4200,
        view: (
          <Report
            scene="calls"
            app={analytics(["Calls", "Schedule"])}
            title="Phones and schedule"
            range="Last 8 weeks"
            filters={["Main line", "Assistant and staff"]}
            kpis={[
              { label: "Calls abandoned at peaks", value: 14, from: 96, delta: "−82", tone: "good" },
              { label: "Cancelled hours refilled", value: 41, from: 12, delta: "+29" },
              { label: "Desk hours on insurance", value: 6, from: 19, suffix: " a week", delta: "−13", tone: "good" },
            ]}
            chart={{
              label: "Calls answered per week",
              series: [610, 620, 615, 640, 690, 720, 735, 744],
              compare: [560, 555, 570, 565, 560, 575, 570, 568],
              compareLabel: "Before",
              xs: ["Oct", "Nov"],
              mark: { i: 3, text: "Assistant on the main line" },
            }}
            table={{
              head: ["Transferred to staff", "Calls", "Why"],
              rows: [
                { label: "Tooth pain", value: "38", delta: "Clinical" },
                { label: "Billing question", value: "27", delta: "Money" },
                { label: "Asked for a person", value: "19", delta: "Choice" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* An outdoor apparel store: order lookups from real data, exchanges inside policy, refunds to a person. */
  "ai-automation/ecommerce": {
    tagline: "The repeats, handled.",
    label: "AI automation demonstration: an outdoor apparel store's support triage, its catalog fixes and tickets resolved",
    identity: { mark: "H", name: "Halvery Outfitters", line: "halvery.example", color: "#4d5b3a" },
    scenes: [
      {
        key: "ticket",
        label: "Ticket",
        caption: "An exchange, inside policy",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs on each new ticket"
            trigger={{ app: <Mark slug="zendesk" size={16} />, label: "New ticket", title: "Jacket too small, can I swap?", from: "Customer, order #20418", lines: ["Ordered a men's medium rain shell", "Would like a large instead", "Tags still on"] }}
            steps={[
              { icon: <Mark slug="shopify" size={14} />, label: "Look up the order", detail: "Delivered 9 days ago; within 30-day policy", at: 800, done: "Eligible" },
              { icon: <Icon name="box" size={14} />, label: "Check stock", detail: "Large in the same color: 14 in stock", at: 1400, done: "In stock" },
              { icon: <Icon name="mail" size={14} />, label: "Reply with a label", detail: "Exchange created; prepaid label attached", at: 2000, done: "Sent" },
            ]}
            result={{ app: <Mark slug="shopify" size={14} />, label: "Store", title: "Exchange #EX-3307", fields: [{ k: "Out", v: "Rain shell, men's L" }, { k: "Back", v: "Rain shell, men's M" }, { k: "Refund", v: "None; same price", at: 2500 }] }}
            approve={{ who: "Support lead", action: "Spot-check", done: "Checked", rule: "Refunds over $150 always go to a person", at: 2900 }}
          />
        ),
      },
      {
        key: "catalog",
        label: "Catalog",
        caption: "Missing attributes, drafted",
        duration: 4600,
        view: (
          <Audit
            scene="catalog"
            done="Drafted"
            plain
            app={{ name: "Catalog", mark: <Mark slug="shopify" size={16} />, nav: ["Products", "Attributes", "Drafts"] }}
            title="Products with gaps"
            meta="2,180 products"
            score={{ from: 412, to: 96, label: "Products with missing attributes", max: 412 }}
            rows={[
              { path: "Ridge fleece, women's", kind: "Attributes", issue: "No fabric weight or fit", fix: "Filled from the supplier sheet", at: 900, open: "Gap" },
              { path: "Trail pant, 32 inseam", kind: "Sizing", issue: "No size chart linked", fix: "Chart linked by product type", at: 1350, open: "Gap" },
              { path: "Down vest, kids'", kind: "Description", issue: "Supplier copy only", fix: "Draft written; awaiting approval", at: 1800, open: "Gap" },
              { path: "Rain shell, men's", kind: "Reviews", issue: "12 reviews say it runs small", fix: "Fit note drafted for the page", at: 2250, open: "Insight" },
              { path: "Wool socks, 3 pack", kind: "Images", issue: "One image for six colors", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Drafts", items: [{ k: "Waiting approval", v: "64" }, { k: "Approved this week", v: "211" }, { k: "Rejected", v: "9" }, { k: "Approver", v: "Merchandising" }] }}
          />
        ),
      },
      {
        key: "support",
        label: "Support",
        caption: "Resolved, and stayed resolved",
        duration: 4200,
        view: (
          <Report
            scene="support"
            app={{ name: "Support analytics", mark: <Mark slug="zendesk" size={16} />, nav: ["Tickets", "Quality"] }}
            title="Tickets resolved without a person"
            range="Last 8 weeks"
            filters={["Order status, returns, sizing", "Checked against reopens"]}
            kpis={[
              { label: "Resolved without a person", value: 3410, from: 0, delta: "of 5,960" },
              { label: "Reopened", value: 71, from: 0, suffix: " tickets", tone: "warn" },
              { label: "First response", value: 2, from: 340, suffix: " min", delta: "−338 min", tone: "good" },
            ]}
            chart={{
              label: "Tickets waiting at day's end",
              series: [210, 220, 205, 190, 150, 110, 80, 64],
              compare: [212, 215, 220, 218, 221, 219, 224, 222],
              compareLabel: "Before",
              xs: ["Oct", "Nov"],
              mark: { i: 3, text: "Order lookups live" },
            }}
            table={{
              head: ["Ticket type", "Automated", "Satisfaction"],
              rows: [
                { label: "Where is my order", value: "1,940", delta: "4.6 of 5" },
                { label: "Exchanges", value: "820", delta: "4.5 of 5" },
                { label: "Sizing questions", value: "650", delta: "4.4 of 5" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* An electrician: the after-hours call answered and routed, estimates followed up. */
  "ai-automation/home-services": {
    tagline: "Answered from the job site.",
    label: "AI automation demonstration: an electrician's after-hours call, an estimate follow-up and calls answered by hour",
    identity: { mark: "T", name: "Tarnby Electric", line: "Tampa and St. Petersburg", color: "#b45309" },
    scenes: [
      {
        key: "call",
        label: "Call",
        caption: "An emergency, routed",
        duration: 5000,
        view: (
          <Call
            app={agentApp()}
            line="After hours · 9:42 pm"
            caller="Homeowner, Seminole Heights"
            turns={[
              { who: "caller", text: "A breaker keeps tripping and there's a burning smell by the panel.", at: 400 },
              { who: "agent", text: "If you see smoke or flames, leave the house and call 911 now.", at: 1200 },
              { who: "caller", text: "No smoke, just the smell.", at: 2000 },
              { who: "agent", text: "Leave that breaker off. I'm paging our on-call electrician; he'll call you in a few minutes.", at: 2700 },
            ]}
            checks={[
              { k: "Urgency", v: "Emergency", tone: "bad", at: 1000 },
              { k: "Safety line", v: "Given", tone: "good", at: 1500 },
              { k: "On-call tech", v: "Paged, acknowledged", tone: "good", at: 3300 },
            ]}
            rules={["Burning smell, sparks or water near power: emergency", "Never tells anyone to open the panel", "Prices come from a person"]}
          />
        ),
      },
      {
        key: "estimate",
        label: "Estimate",
        caption: "An estimate, followed up",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs daily on open estimates"
            trigger={{ app: <Icon name="doc" size={15} />, label: "Open estimate", title: "Panel upgrade, 200 amp", from: "Sent 5 days ago, no reply", lines: ["$4,850 estimate", "Homeowner in Clearwater"] }}
            steps={[
              { icon: <Icon name="chat" size={14} />, label: "Text a follow-up", detail: "Asks if questions remain; offers a call", at: 700, done: "Sent" },
              { icon: <Icon name="chat" size={14} />, label: "Read the reply", detail: "“Can you start Friday?”", at: 1400, done: "Ready to book" },
              { icon: <Icon name="calendar" size={14} />, label: "Hold a slot", detail: "Friday, 8 am, two-person crew", at: 2000, done: "Held" },
            ]}
            result={{ app: <Icon name="list" size={14} />, label: "Field service", title: "Job #7716 · Panel upgrade", fields: [{ k: "Status", v: "Estimate accepted" }, { k: "Permit", v: "Requested" }, { k: "Crew", v: "Friday 8 am", at: 2500 }] }}
            approve={{ who: "Dispatcher", action: "Confirm Friday", done: "Booked", rule: "Dispatch confirms every booking", at: 2900 }}
          />
        ),
      },
      {
        key: "hours",
        label: "Hours",
        caption: "Calls answered by hour",
        duration: 4200,
        view: (
          <Report
            scene="hours"
            app={analytics(["Calls", "Jobs"])}
            title="Calls answered, and what they became"
            range="Last 8 weeks"
            filters={["Main line", "Person or assistant"]}
            kpis={[
              { label: "Calls to voicemail", value: 22, from: 318, delta: "−296", tone: "good" },
              { label: "Jobs booked from those calls", value: 146, from: 0, delta: "New" },
              { label: "Estimates accepted", value: 61, from: 38, delta: "+23" },
            ]}
            chart={{
              label: "Calls answered per week",
              series: [180, 182, 179, 205, 224, 231, 236, 240],
              compare: [180, 178, 181, 179, 182, 180, 179, 181],
              compareLabel: "Before",
              xs: ["Oct", "Nov"],
              mark: { i: 3, text: "Assistant on overflow" },
            }}
            table={{
              head: ["Hour", "Answered", "Booked"],
              rows: [
                { label: "7 to 9 am", value: "212", delta: "48" },
                { label: "Noon to 2 pm", value: "164", delta: "37" },
                { label: "After 6 pm", value: "139", delta: "41" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A pediatric practice's voice agent: books against real availability, escalates what it must not handle. */
  "ai-agent-development/healthcare": {
    tagline: "Built to know its limits.",
    label: "AI agent demonstration: a pediatric practice's phone agent booking a sick visit, routing a message and its call results",
    identity: { mark: "L", name: "Larkmoor Pediatrics", line: "Nashville, Tennessee", color: "#2f6d6a" },
    scenes: [
      {
        key: "call",
        label: "Call",
        caption: "A sick visit, booked",
        duration: 5000,
        view: (
          <Call
            app={agentApp()}
            line="Main line · 8:12 am"
            caller="Parent of a patient"
            turns={[
              { who: "caller", text: "My son has had a fever since last night. Can he be seen today?", at: 400 },
              { who: "agent", text: "I can help. Is he having any trouble breathing, or is he under three months old?", at: 1200 },
              { who: "caller", text: "No, he's four, and he's breathing fine.", at: 2000 },
              { who: "agent", text: "Thanks. I have 10:20 or 11:40 today at the Green Hills office.", at: 2700 },
            ]}
            checks={[
              { k: "Caller", v: "Guardian verified", tone: "good", at: 1000 },
              { k: "Red flags", v: "None reported", tone: "good", at: 2200 },
              { k: "Booked", v: "Sick visit, 10:20", tone: "good", at: 3700 },
            ]}
            slots={{ title: "Same-day sick visits", items: [{ t: "10:20", pick: 3400 }, { t: "11:40" }, { t: "2:15" }] }}
            rules={["No medical advice", "Breathing trouble or infants with fever go to a nurse now", "Verifies the guardian before any detail"]}
          />
        ),
      },
      {
        key: "message",
        label: "Message",
        caption: "A message to the right queue",
        duration: 4800,
        view: (
          <Run
            app={runApp(["Messages", "Queues", "Rules"])}
            meta="After-hours mode"
            trigger={{ app: <Icon name="phone" size={15} />, label: "After-hours voicemail", title: "Refill request", from: "Parent, verified by date of birth", lines: ["Asks for an inhaler refill", "Pharmacy on file"] }}
            steps={[
              { icon: <Icon name="split" size={14} />, label: "Sort the message", detail: "Refill request, not urgent", at: 700, done: "Refills" },
              { icon: <Icon name="inbox" size={14} />, label: "File to the queue", detail: "Nurse refill queue in the records system", at: 1300, done: "Filed" },
              { icon: <Icon name="chat" size={14} />, label: "Confirm by text", detail: "Received; no medication named in the text", at: 1900, done: "Sent" },
            ]}
            result={{ app: <Icon name="list" size={14} />, label: "Nurse queue", title: "Refill request · morning review", fields: [{ k: "Priority", v: "Routine" }, { k: "Pharmacy", v: "On file" }, { k: "Callback", v: "If the nurse needs it", at: 2400 }] }}
            approve={{ who: "Triage nurse", action: "Review", done: "Sent to provider", rule: "Only clinicians act on refills", at: 2900 }}
          />
        ),
      },
      {
        key: "results",
        label: "Results",
        caption: "Holds, handoffs and misses",
        duration: 4200,
        view: (
          <Report
            scene="results"
            app={analytics(["Calls", "Reviews"])}
            title="The phone agent, sampled and reviewed"
            range="Last 8 weeks"
            filters={["Main line", "Weekly call review"]}
            kpis={[
              { label: "Average time to answer", value: 4, from: 162, suffix: " s", delta: "−158 s", tone: "good" },
              { label: "Calls abandoned", value: 31, from: 412, delta: "−381", tone: "good" },
              { label: "Escalations missed", value: 0, from: 0, delta: "In sampled calls" },
            ]}
            chart={{
              label: "Calls handled fully by the agent, per week",
              series: [120, 180, 240, 290, 330, 350, 362, 371],
              compare: [0, 0, 0, 0, 0, 0, 0, 0],
              compareLabel: "Before",
              xs: ["Oct", "Nov"],
              mark: { i: 2, text: "Booking opened to the agent" },
            }}
            table={{
              head: ["Handed to staff", "Calls", "Reason"],
              rows: [
                { label: "Nurse line", value: "214", delta: "Symptoms" },
                { label: "Billing", value: "96", delta: "Money" },
                { label: "Asked for a person", value: "88", delta: "Choice" },
              ],
            }}
          />
        ),
      },
    ],
  },
};
