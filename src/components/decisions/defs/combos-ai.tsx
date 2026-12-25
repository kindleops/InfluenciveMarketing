import { StillLife } from "../windows/Art";
import { Note, Phone } from "../windows/Aside";
import { Call } from "../windows/Call";
import { Cms } from "../windows/Cms";
import { Desk } from "../windows/Chat";
import { Doc } from "../windows/Doc";
import { Flow } from "../windows/Flow";
import { Bungalow } from "../windows/Places";
import { Record } from "../windows/Record";
import { Run } from "../windows/Run";
import { Schedule } from "../windows/Schedule";
import { Icon, Mark, Mono } from "../windows/ui";
import { agentApp, runApp } from "./helpers";
import type { Demo } from "./types";

/*
 * AI automation and agents for six industries. Each film works in the
 * systems the business already runs (intake and documents for a firm, the
 * CRM and texts for an agent, the practice schedule for a dentist, the
 * support desk for a store, dispatch for a contractor) with a person
 * signing off where it matters. Every business here is fictional.
 */

export const AI_DEMOS: Record<string, Demo> = {
  /* An estate planning firm: intake to cleared conflicts, the engagement letter drafted for review, then the matter record. */
  "ai-automation/law-firms": {
    film: "An estate plan inquiry becomes an open matter",
    label: "AI automation demonstration: an estate planning firm’s intake, a drafted engagement letter and the matter record",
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
        key: "letter",
        label: "Letter",
        caption: "Drafted from intake, signed by an attorney",
        duration: 5200,
        view: (
          <Doc
            title="Engagement letter · trust for a blended family"
            app="Docs · drafted from the intake form"
            blocks={[
              { kind: "meta", runs: ["Draft for attorney review · not sent"] },
              { kind: "h1", runs: ["Engagement letter"] },
              { kind: "p", runs: ["You have asked us to prepare a revocable living trust, pour-over wills and powers of attorney for ", { hi: "both spouses", at: 1100 }, ", with provisions for children from prior marriages."] },
              { kind: "h2", runs: ["Scope"] },
              { kind: "li", runs: ["Trust, two wills, two durable powers of attorney, two health care directives"] },
              { kind: "li", runs: ["Funding instructions for the house ", { del: "and retirement accounts", at: 2300 }, { ins: "only; retirement accounts are handled by beneficiary designation", at: 2500 }] },
              { kind: "h2", runs: ["Joint representation"] },
              { kind: "p", runs: [{ hi: "Disclosure of joint representation and its limits", at: 3200, c: 1 }, " attached for both signatures."] },
            ]}
            comments={[
              { who: "Drafting agent", color: "#e1def0", role: "From the intake form", text: "Two prior marriages noted on intake. Joint representation disclosure added from the firm’s template.", at: 800 },
              { who: "Attorney", color: "#d9d4ca", role: "Reviewer", text: "Retirement accounts pass by designation. Narrow the funding scope, then send.", at: 2000, resolve: 3000, reply: { who: "Drafting agent", color: "#e1def0", text: "Narrowed. Ready for your signature.", at: 3500 } },
            ]}
          />
        ),
      },
      {
        key: "matter",
        label: "Matter",
        caption: "Opened, with nothing retyped",
        duration: 4800,
        view: (
          <Record
            view="file"
            app={{ name: "Practice management", mark: <Mono ch="Q" color="#3f3a5a" />, color: "#2f2b45" }}
            person={{ name: "Client couple, Beaverton", line: "Estate plan · blended family", initials: "BF", color: "#6b6590" }}
            props={[
              { k: "Matter type", v: "Estate planning" },
              { k: "Conflicts", v: "Cleared" },
              { k: "Engagement letter", v: "Draft", to: "Signed by both", at: 2200 },
              { k: "Status", v: "Pending", to: "Open", at: 3000 },
            ]}
            timeline={[
              { icon: "doc", title: "Intake form received", when: "Mon 8:14 AM", body: "Fields mapped to the matter. Nothing retyped." },
              { icon: "shield", title: "Conflict check cleared", when: "Mon 8:20 AM", tone: "good" },
              { icon: "mail", title: "Letter sent for e-signature", when: "Mon 2:05 PM", tone: "info", at: 1200 },
              { icon: "check", title: "Signed by both clients", when: "Tue 9:31 AM", tone: "good", tag: "Signed", at: 2200 },
            ]}
            deal={{ label: "Matter", name: "Estate plan · blended family", stage: "Intake", to: "Open", at: 3000, lines: [{ k: "Attorney", v: "Assigned" }, { k: "Documents", v: "4 requested" }, { k: "Admin entries", v: "Automatic" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Client portal", icon: "lock", color: "#3f3a5a" }}
            title="Document request sent"
            lines={[
              { k: "Deed to the house", v: "Requested", at: 3200 },
              { k: "Prior trust, if any", v: "Requested", at: 3400 },
            ]}
            status={{ text: "Secure link", tone: "info" }}
          />
        ),
        asideAt: 2800,
      },
    ],
  },

  /* A brokerage team: the lead answered mid-showing, the run behind that reply, then a nurture that follows the person. */
  "ai-automation/real-estate": {
    film: "A buyer texts while the agent is showing a home",
    label: "AI automation demonstration: a brokerage team’s lead record and text thread, the run behind the first reply, and the nurture flow",
    identity: { mark: "O", name: "Orlinde Realty", line: "Charlotte, North Carolina", color: "#2e5a4c" },
    scenes: [
      {
        key: "lead",
        label: "Lead",
        caption: "Answered in 38 seconds, mid-showing",
        duration: 5000,
        view: (
          <Record
            app={{ name: "Follow Up Boss", mark: <Icon name="home" size={16} />, color: "#1f3d36" }}
            person={{ name: "Buyer, Plaza Midwood", line: "3 bed · under $650K · portal inquiry", initials: "PM", color: "#2e5a4c" }}
            props={[
              { k: "Source", v: "Listing portal" },
              { k: "First reply", v: "38 seconds" },
              { k: "Agent", v: "Round robin", to: "Showing agent on duty", at: 1800 },
              { k: "Stage", v: "New", to: "Showing set", at: 2800 },
            ]}
            timeline={[
              { icon: "inbox", title: "Inquiry on 1218 Thomas Ave", when: "6:52 PM", body: "Is the backyard fenced? Can we see it this weekend?" },
              { icon: "chat", title: "Text reply with the listing answers", when: "6:52 PM", tone: "good", tag: "38 s", body: "Fenced on three sides. Saturday 11 or 2?" },
              { icon: "calendar", title: "Showing booked, Sat 11:00 AM", when: "7:03 PM", tone: "good", at: 2800 },
              { icon: "user", title: "Agent notified with the conversation", when: "7:03 PM", tone: "info", at: 3300 },
            ]}
            deal={{ label: "Opportunity", name: "Plaza Midwood buyer", stage: "New lead", to: "Showing set", at: 2800, lines: [{ k: "Pre-approved", v: "Asked" }, { k: "Timeline", v: "Spring" }, { k: "Areas", v: "Plaza Midwood, NoDa" }] }}
          />
        ),
        aside: (
          <Phone
            contact="Orlinde Realty"
            sub="Text thread"
            msgs={[
              { text: "Fenced on three sides, and the gate is on the alley. Saturday 11 or 2?", at: 800 },
              { me: true, text: "11 works. Can we also see the one on Belvedere?", at: 1900 },
              { text: "Added. Your agent will meet you at Thomas Ave at 11.", at: 3000 },
            ]}
          />
        ),
        asideAt: 500,
      },
      {
        key: "reply",
        label: "Behind it",
        caption: "The run that sent that reply",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs on each new inquiry"
            trigger={{ app: <Icon name="home" size={15} />, label: "Listing portal inquiry", title: "3 bed, Plaza Midwood", from: "Buyer, by text", lines: ["Is it still available?", "Could we see it Saturday?", "We’re pre-approved."] }}
            steps={[
              { icon: <Icon name="chat" size={14} />, label: "Reply by text", detail: "Available; two Saturday times offered", at: 700, done: "Sent in 1 min" },
              { icon: <Icon name="search" size={14} />, label: "Match more homes", detail: "Two similar listings within their budget", at: 1300, done: "2 found" },
              { icon: <Icon name="calendar" size={14} />, label: "Book the showing", detail: "Saturday 11:00 on the agent’s calendar", at: 1900, done: "Held" },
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
            no={{ title: "Neighborhood sales note", note: "Sales near their saved search" }}
            preview={{
              from: "Your agent at Orlinde Realty",
              subject: "Two new homes in NoDa under your budget",
              art: <Bungalow siding="#a7a08c" door="#3f5f6d" />,
              lines: ["You saved a search for 3 beds near the light rail.", "Two came on this week; one has the yard you asked about."],
              cta: "See both homes",
            }}
          />
        ),
      },
    ],
  },

  /* A dental office: a routine call handled, tomorrow's insurance checked tonight, then the schedule with its holes filled. */
  "ai-automation/dental-medical-practices": {
    film: "What the front desk finds done by 8 AM",
    label: "AI automation demonstration: a dental office’s phone agent, overnight eligibility and tomorrow’s schedule",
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
        caption: "Tomorrow’s insurance, checked tonight",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs nightly at 9 pm"
            trigger={{ app: <Icon name="calendar" size={15} />, label: "Tomorrow’s schedule", title: "26 patients, 3 new", from: "Practice management", lines: ["19 PPO, 4 in-network HMO", "3 self-pay"] }}
            steps={[
              { icon: <Icon name="shield" size={14} />, label: "Check eligibility", detail: "Each payer’s portal, by member ID", at: 800, done: "23 checked" },
              { icon: <Icon name="doc" size={14} />, label: "Summarize benefits", detail: "Frequency limits and remaining maximum", at: 1400, done: "Attached" },
              { icon: <Icon name="flag" size={14} />, label: "Flag problems", detail: "2 coverages ended; 1 frequency limit reached", at: 2000, tone: "warn", done: "3 flagged" },
            ]}
            result={{ app: <Icon name="list" size={14} />, label: "Front desk list", title: "Before the first patient", fields: [{ k: "Call before visit", v: "2 patients" }, { k: "Cleaning not covered", v: "1 patient, tell at check-in" }, { k: "Ready", v: "23 patients", at: 2500 }] }}
            approve={{ who: "Office manager", action: "Approve calls", done: "Calls assigned", rule: "Staff talk to patients about money", at: 2900 }}
          />
        ),
      },
      {
        key: "schedule",
        label: "Schedule",
        caption: "Cancellations refilled before 8 AM",
        duration: 5200,
        view: (
          <Schedule
            scene="schedule"
            app={{ name: "Practice schedule", mark: <Icon name="calendar" size={16} />, color: "#2f6f8f" }}
            day="Tomorrow · Wed, Mar 11"
            cols={[
              { name: "Op 1", sub: "Doctor" },
              { name: "Op 2", sub: "Hygiene · Lena" },
              { name: "Op 3", sub: "Hygiene · Marco" },
              { name: "Op 4", sub: "Restorative" },
            ]}
            hours={["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"]}
            slots={[
              { col: 0, start: 0, len: 2, title: "Crown seat", sub: "Insurance verified", c: 0 },
              { col: 1, start: 0, len: 2, title: "Cleaning", sub: "Verified", c: 0 },
              { col: 1, start: 2, len: 2, title: "Cleaning", sub: "Refilled from waitlist", c: 1, at: 1000, cue: true },
              { col: 2, start: 1, len: 2, title: "New patient exam", sub: "Booked by phone agent", c: 1, at: 1700 },
              { col: 2, start: 4, len: 2, title: "Perio maintenance", sub: "Verified", c: 0 },
              { col: 3, start: 0, len: 4, title: "Two fillings", sub: "Verified", c: 0 },
              { col: 1, start: 6, len: 2, title: "Cleaning", sub: "Refilled from waitlist", c: 1, at: 2500 },
              { col: 3, start: 6, len: 3, title: "Root canal", sub: "Benefits flagged for desk", c: 3 },
              { col: 0, start: 8, len: 2, title: "Emergency", sub: "Held for same-day", c: 2 },
            ]}
            open={{ label: "Open chair hours", from: 6, to: 1.5, decimals: 1 }}
          />
        ),
        aside: (
          <Phone
            contact="Ovenden Dental"
            sub="Waitlist text"
            msgs={[
              { text: "A 10 AM cleaning opened tomorrow with Lena. Want it? Reply YES.", at: 500 },
              { me: true, text: "YES", at: 900 },
              { text: "You’re booked. See you at 10.", at: 1200 },
            ]}
          />
        ),
        asideAt: 200,
      },
    ],
  },

  /* An outdoor apparel store: an exchange handled inside policy, catalog gaps drafted, then the desk's queue. */
  "ai-automation/ecommerce": {
    film: "An exchange and a product page, both drafted",
    label: "AI automation demonstration: an outdoor store’s support desk, an exchange workflow and catalog drafts",
    identity: { mark: "F", name: "Fernwyke Outfitters", line: "fernwyke.example", color: "#4d5b3a" },
    scenes: [
      {
        key: "desk",
        label: "Desk",
        caption: "An exchange, drafted from the order",
        duration: 5000,
        view: (
          <Desk
            app={{ name: "Support desk", mark: <Mark slug="zendesk" size={16} /> }}
            queue={[
              { subject: "Jacket too small, can I swap?", who: "Order #48213", tag: "Open", on: true, to: "Solved", at: 3600 },
              { subject: "Where is my order?", who: "Order #48190", tag: "Solved", tone: "good" },
              { subject: "Does the Ridge pant run long?", who: "Pre-sale", tag: "Solved", tone: "good" },
              { subject: "Refund to a different card", who: "Order #47988", tag: "Needs a person", tone: "warn" },
            ]}
            ticket="Jacket too small, can I swap?"
            thread={[{ who: "Customer", color: "#e3e7dc", when: "8:02 AM", text: "The Ridgeline shell in medium is tight in the shoulders. Can I swap it for a large? Same color." }]}
            draft={{ label: "Drafted from order #48213 and the returns policy", text: "Yes. Day 9 of 30, unworn, so it’s an even exchange. A large in Spruce is in stock; here is your prepaid label. We ship the large as soon as the label is scanned.", at: 1000, sent: 3200 }}
            order={{ title: "Order #48213", lines: [{ k: "Delivered", v: "Mar 2" }, { k: "Policy window", v: "Day 9 of 30" }, { k: "Large in Spruce", v: "In stock" }], items: ["Ridgeline shell · M · Spruce"] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Shopify · exchange", mark: <Mark slug="shopify" size={12} />, color: "#fff" }}
            title="Exchange created"
            lines={[
              { k: "Return", v: "Ridgeline shell · M", at: 3400 },
              { k: "Send", v: "Ridgeline shell · L", at: 3600 },
              { k: "Charge", v: "None", tone: "good", at: 3800 },
            ]}
          />
        ),
        asideAt: 3200,
      },
      {
        key: "catalog",
        label: "Catalog",
        caption: "A product page, drafted for approval",
        duration: 4800,
        view: (
          <Cms
            app={{ name: "Shopify · Products", mark: <Mark slug="shopify" size={16} /> }}
            site="fernwyke.example"
            tree={[
              { label: "Jackets", status: "64" },
              { label: "Rain shell, men’s", depth: 1, on: true, status: "Draft ready", tone: "info" },
              { label: "Ridge fleece, women’s", depth: 1, status: "Draft ready", tone: "info" },
              { label: "Down vest, kids’", depth: 1, status: "Approved", tone: "good" },
              { label: "Pants", status: "41" },
            ]}
            page={{
              kicker: "Product · Rain shell, men’s",
              title: "Packable rain shell with pit zips",
              lines: ["Fit note, from 12 reviews: runs small through the chest. Size up if you layer.", "Three-layer fabric, taped seams, hood adjusts one-handed."],
              art: <StillLife kind="shell" bg="#e4e8de" accent="#4d6b4a" />,
            }}
            fields={[
              { k: "Fabric weight", v: "Missing", to: "From the supplier sheet", at: 1200 },
              { k: "Size chart", v: "None", to: "Linked by product type", at: 1900 },
              { k: "Fit note", v: "None", to: "Drafted from reviews", at: 2600 },
              { k: "Approver", v: "Merchandising" },
            ]}
            publish={{ at: 3500, label: "Send for approval", done: "Sent for approval", state: "In review" }}
          />
        ),
      },
    ],
  },

  /* An electrical contractor: the dispatch board filled while crews worked, an estimate followed up into a job, then an emergency routed after hours. */
  "ai-automation/home-services": {
    film: "Jobs booked while the crews are out",
    label: "AI automation demonstration: an electrician’s dispatch board, an estimate followed up into a job, and an after-hours emergency call",
    identity: { mark: "T", name: "Tarnby Electric", line: "Tampa and St. Petersburg", color: "#b45309" },
    scenes: [
      {
        key: "board",
        label: "Board",
        caption: "Booked while the crews worked",
        duration: 5000,
        view: (
          <Schedule
            scene="board"
            app={{ name: "Dispatch", mark: <Mono ch="T" color="#b45309" />, color: "#b45309" }}
            day="Thu, Aug 20"
            cols={[
              { name: "Andre B.", sub: "Tampa" },
              { name: "Lucia F.", sub: "St. Petersburg" },
              { name: "Panel crew", sub: "Upgrades" },
              { name: "Nate S.", sub: "Service" },
            ]}
            hours={["7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM"]}
            slots={[
              { col: 0, start: 0, len: 3, title: "Breaker trips", sub: "Booked by phone agent, 6:41 AM", c: 1, at: 900, cue: true },
              { col: 1, start: 0, len: 2, title: "Outlet install", sub: "Repeat customer", c: 0 },
              { col: 2, start: 0, len: 12, title: "Panel upgrade, 200 amp", sub: "Estimate accepted after follow-up", c: 2, at: 1700 },
              { col: 3, start: 1, len: 2, title: "Ceiling fan", sub: "Web form", c: 0 },
              { col: 1, start: 3, len: 3, title: "Burning smell, kitchen", sub: "Emergency · routed to on-call", c: 3, at: 2500 },
              { col: 0, start: 5, len: 3, title: "EV charger quote", sub: "Booked by phone agent", c: 1, at: 3200 },
              { col: 3, start: 5, len: 2, title: "GFCI repair", sub: "Text booking", c: 1, at: 3700 },
            ]}
            open={{ label: "Unbooked hours", from: 15, to: 4, decimals: 0 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Owner’s phone", icon: "bell", color: "#b45309" }}
            title="3 jobs booked while you were on site"
            lines={[
              { k: "Missed calls", v: "0", tone: "good" },
              { k: "Emergency", v: "Sent to on-call", at: 2700 },
            ]}
          />
        ),
        asideAt: 2200,
      },
      {
        key: "job",
        label: "Job",
        caption: "An estimate, followed up into a job",
        duration: 5000,
        view: (
          <Record
            app={{ name: "Field service", mark: <Mono ch="T" color="#b45309" />, color: "#5c2d05" }}
            nav={["Schedule", "Jobs", "Estimates", "Invoices"]}
            navOn={1}
            tabs={["Timeline", "Photos", "Materials", "Invoice"]}
            person={{ name: "Panel upgrade, 200 amp", line: "Clearwater · homeowner · estimate $4,850", initials: "PU", color: "#b45309" }}
            props={[
              { k: "Estimate", v: "Sent, no reply", to: "Accepted", at: 2000 },
              { k: "Permit", v: "Not started", to: "Requested", at: 2600 },
              { k: "Crew", v: "Unassigned", to: "Panel crew, Fri 8 AM", at: 3200 },
            ]}
            timeline={[
              { icon: "doc", title: "Estimate sent", when: "Aug 14", body: "Panel upgrade with a whole-home surge protector." },
              { icon: "chat", title: "Follow-up text sent by the assistant", when: "Aug 19 · 10:02 AM", tone: "info", at: 700, body: "Any questions on the panel estimate? Happy to set up a call." },
              { icon: "chat", title: "Reply read: ready to book", when: "Aug 19 · 10:31 AM", tone: "good", at: 1400, tag: "Can you start Friday?" },
              { icon: "calendar", title: "Friday held; dispatcher confirmed", when: "Aug 19 · 10:40 AM", tone: "good", at: 3200 },
            ]}
            deal={{ label: "Job", name: "#7716 · Panel upgrade", stage: "Estimate", to: "Scheduled", at: 3200, lines: [{ k: "Crew", v: "Two people" }, { k: "Duration", v: "One day" }, { k: "Permit", v: "City of Clearwater" }] }}
          />
        ),
        aside: (
          <Phone
            contact="Tarnby Electric"
            sub="Text thread"
            msgs={[
              { text: "Any questions on the panel estimate? Happy to set up a call.", at: 600 },
              { me: true, text: "No questions. Can you start Friday?", at: 1400 },
              { text: "Friday at 8 AM is held for you. The office will confirm within the hour.", at: 2300 },
            ]}
          />
        ),
        asideAt: 400,
      },
      {
        key: "call",
        label: "After hours",
        caption: "An emergency, routed to on-call",
        duration: 5000,
        view: (
          <Call
            app={agentApp()}
            line="After hours · 9:42 pm"
            caller="Homeowner, Seminole Heights"
            turns={[
              { who: "caller", text: "A breaker keeps tripping and there’s a burning smell by the panel.", at: 400 },
              { who: "agent", text: "If you see smoke or flames, leave the house and call 911 now.", at: 1200 },
              { who: "caller", text: "No smoke, just the smell.", at: 2000 },
              { who: "agent", text: "Leave that breaker off. I’m paging our on-call electrician; he’ll call you in a few minutes.", at: 2700 },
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
    ],
  },

  /* A pediatric practice: overnight messages sorted for the nurses, a sick visit booked, then the day's schedule. */
  "ai-agent-development/healthcare": {
    film: "Overnight messages, sorted before the clinic opens",
    label: "AI agent demonstration: a pediatric practice’s overnight messages filed for the right people, a checkup moved by phone, and the day’s schedule",
    identity: { mark: "L", name: "Larkmoor Pediatrics", line: "Nashville, Tennessee", color: "#2f6d6a" },
    scenes: [
      {
        key: "queue",
        label: "Queue",
        caption: "Overnight messages, filed for the right people",
        duration: 5000,
        view: (
          <Desk
            app={{ name: "Patient messages", mark: <Icon name="inbox" size={16} /> }}
            queue={[
              { subject: "Refill request", who: "After-hours voicemail", tag: "New", on: true, to: "Refill queue", at: 3000 },
              { subject: "A question about a rash", who: "Portal message", tag: "Nurse", tone: "info" },
              { subject: "School form for sports", who: "Portal message", tag: "Front desk", tone: "plain" },
              { subject: "Trouble breathing", who: "Call at 6:12 AM", tag: "Told to call 911", tone: "bad" },
            ]}
            ticket="Refill request"
            thread={[{ who: "Parent, verified", color: "#dfe9e8", when: "9:48 PM", text: "Hi, we’d like a refill of his allergy tablets. Same pharmacy as last time. We have two weeks left." }]}
            draft={{ label: "Reply drafted from the practice’s refill rule", text: "We have your refill request. A nurse will read it in the morning and call you. If anything changes, call us. In an emergency, call 911.", at: 1000, sent: 2700 }}
            order={{ title: "Request", lines: [{ k: "Type", v: "Refill" }, { k: "Pharmacy", v: "On file" }, { k: "Acts on it", v: "Nurse, then provider" }], items: ["Allergy tablets · refill"] }}
          />
        ),
      },
      {
        key: "call",
        label: "Call",
        caption: "At 8 AM, a checkup moved",
        duration: 5000,
        view: (
          <Call
            app={agentApp()}
            line="Main line · 8:12 am"
            caller="Parent of a patient"
            turns={[
              { who: "caller", text: "Her yearly checkup is Thursday and I have to work. Could we do next week?", at: 400 },
              { who: "agent", text: "I can move it. I’m the office’s automated assistant. What is her date of birth?", at: 1200 },
              { who: "caller", text: "March 3, 2021.", at: 2000 },
              { who: "agent", text: "Thanks. I have Tuesday at 10:20 or 11:40 at the Green Hills office.", at: 2700 },
            ]}
            checks={[
              { k: "Asked for", v: "Move a checkup", tone: "good", at: 1000 },
              { k: "Caller", v: "Guardian verified", tone: "good", at: 2200 },
              { k: "Moved", v: "Tuesday, 10:20", tone: "good", at: 3700 },
            ]}
            slots={{ title: "Checkups, Tuesday", items: [{ t: "10:20", pick: 3400 }, { t: "11:40" }, { t: "2:15" }] }}
            rules={["No medical advice", "Trouble breathing: call 911", "Verifies the guardian before any detail"]}
          />
        ),
      },
      {
        key: "day",
        label: "Day",
        caption: "Checkups booked, nurses free for patients",
        duration: 5000,
        view: (
          <Schedule
            scene="day"
            app={{ name: "Practice schedule", mark: <Icon name="calendar" size={16} />, color: "#2f6d6a" }}
            day="Today · Mon, Jan 12"
            cols={[
              { name: "Checkups", sub: "Two providers" },
              { name: "New and forms", sub: "Two providers" },
              { name: "Nurse line", sub: "Callbacks" },
            ]}
            hours={["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"]}
            slots={[
              { col: 0, start: 0, len: 1, title: "Checkup, age 4", sub: "Booked by agent", c: 1, at: 700, cue: true },
              { col: 0, start: 1, len: 1, title: "Checkup, age 2", sub: "Moved by agent", c: 1, at: 1200 },
              { col: 0, start: 3, len: 1, title: "Checkup, age 7", sub: "Booked by agent", c: 1, at: 1800 },
              { col: 1, start: 0, len: 2, title: "New family visit", c: 0 },
              { col: 1, start: 3, len: 2, title: "Sports physical", c: 0 },
              { col: 2, start: 1, len: 1, title: "Trouble breathing", sub: "Told to call 911", c: 3, at: 2400 },
              { col: 2, start: 4, len: 1, title: "Refill request", sub: "Filed for a nurse", c: 0, at: 3000 },
              { col: 0, start: 6, len: 1, title: "Checkup, age 9", sub: "Booked by agent", c: 1, at: 3500 },
            ]}
            open={{ label: "Checkup times open", from: 9, to: 4, decimals: 0 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Agent review", icon: "shield", color: "#2f6d6a" }}
            title="Emergency line given, by rule"
            body="The caller said a child had trouble breathing. The agent asked nothing and booked nothing. It said the approved line, call 911, and alerted a nurse."
            status={{ text: "Correct handoff", tone: "good", at: 2900 }}
          />
        ),
        asideAt: 2300,
      },
    ],
  },
};
