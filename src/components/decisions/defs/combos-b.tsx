import { Ads, SearchAd } from "../windows/Ads";
import { Interior } from "../windows/Art";
import { Note, Phone } from "../windows/Aside";
import { Builder } from "../windows/Builder";
import { Implant } from "../windows/Clinical";
import { Cms } from "../windows/Cms";
import { Doc } from "../windows/Doc";
import { Bungalow } from "../windows/Places";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Run } from "../windows/Run";
import { Schedule } from "../windows/Schedule";
import { Speed } from "../windows/Speed";
import { Icon, Mono } from "../windows/ui";
import { adsApp } from "./helpers";
import { analytics } from "./combos-seo";
import type { Demo } from "./types";

/*
 * Paid media for a defense firm and a dental practice, and web design for a
 * immigration firm, a dental practice and a brokerage. Each film works in the
 * tools the job runs through (the bar review of ad copy, server-side
 * conversions, the site editor, the fair housing read of a neighborhood
 * page) and ends where the owner checks the result: intake, the chair
 * schedule, the intake inbox, bookings and the CRM. Every business here is
 * fictional.
 */

const googleAds = (nav = ["Campaigns", "Keywords", "Conversions"]) => adsApp("Google Ads", nav);
const editor = { name: "Site editor", mark: <Icon name="layers" size={16} />, nav: ["Pages", "Templates", "Blocks"] };

export const COMBOS_B: Record<string, Demo> = {
  /* A criminal defense and DUI firm: ad copy through the bar rules, campaigns bid on signed cases, then a night call in intake. */
  "paid-media/law-firms": {
    film: "A night call from an ad becomes a signed case",
    label: "Paid media demonstration: a defense firm’s ad copy in bar-rule review, its Google Ads campaigns and a paid call through intake",
    identity: { mark: "C", name: "Cassomere Defense", line: "DUI defense · Tampa, Florida", color: "#3b3550" },
    scenes: [
      {
        key: "copy",
        label: "Ad copy",
        caption: "Checked against the bar rules",
        duration: 5200,
        view: (
          <Doc
            roomy
            title="DUI search ads · Hillsborough and Pinellas"
            app="Docs · ad copy for review"
            blocks={[
              { kind: "meta", runs: ["For review by the managing partner · Florida Bar advertising rules"] },
              { kind: "h2", runs: ["Headline 1"] },
              { kind: "p", runs: [{ del: "Tampa’s Best DUI Lawyer", at: 1100 }, { ins: "Tampa DUI Defense Lawyer", at: 1300 }] },
              { kind: "h2", runs: ["Headline 2"] },
              { kind: "p", runs: [{ del: "Expert DUI Attorneys", at: 2000 }, { ins: "DUI and Criminal Defense Only", at: 2200 }] },
              { kind: "h2", runs: ["Description"] },
              { kind: "p", runs: [{ del: "Hundreds of DUI charges dismissed.", at: 2900 }, { ins: "Florida gives you 10 days to request a license hearing.", at: 3100 }, " Talk to a defense lawyer tonight."] },
            ]}
            comments={[
              { who: "Managing partner", color: "#e0dcea", role: "Reviewer", text: "“Best” is a comparison we can’t verify. Describe the practice instead.", at: 900, resolve: 1800 },
              { who: "Managing partner", color: "#e0dcea", role: "Reviewer", text: "Florida limits when a lawyer may say “expert”. Say what we do.", at: 1800, resolve: 2700 },
              { who: "Managing partner", color: "#e0dcea", role: "Reviewer", text: "Results need context an ad can’t hold. The hearing deadline is true and useful.", at: 2700, resolve: 3600 },
            ]}
          />
        ),
      },
      {
        key: "campaigns",
        label: "Campaigns",
        caption: "Bidding on signed cases",
        duration: 4600,
        view: (
          <Ads
            scene="campaigns"
            app={googleAds()}
            account="Cassomere · Tampa Bay"
            columns={["Goal", "Signed", "Cost"]}
            total={{ label: "Cost per signed case", value: 1180, from: 2140, prefix: "$", at: 2200 }}
            campaigns={[
              { name: "Search: DUI lawyer, Tampa", type: "Search · call assets", on: true, budget: "$380/day", goal: "Calls", result: "41", cost: "$11,900", edit: { at: 1000, field: "goal", to: "Signed cases" }, note: "Bids now learn from cases signed in intake, not every call that rang." },
              { name: "Search: felony and drug defense", type: "Search · exact and phrase", on: true, budget: "$260/day", goal: "Signed cases", result: "17", cost: "$7,400" },
              { name: "Local Services Ads: DUI, criminal", type: "Local Services · per lead", on: true, budget: "$200/day", goal: "Signed cases", result: "23", cost: "$5,600" },
              { name: "Search: lawyer near me", type: "Search · broad", on: true, budget: "$300/day", goal: "Calls", result: "3", cost: "$8,700", flip: 1700 },
            ]}
            side={
              <SearchAd
                host="cassomere.example"
                headline="Tampa DUI Defense Lawyer | DUI and Criminal Defense Only"
                lines="Florida gives you 10 days to request a license hearing. Talk to a defense lawyer tonight."
                sitelinks={["License hearings", "DUI defense", "Our lawyers"]}
              />
            }
          />
        ),
      },
      {
        key: "intake",
        label: "Intake",
        caption: "A night call, signed and sent back",
        duration: 5000,
        view: (
          <Record
            app={{ name: "Intake", mark: <Mono ch="C" color="#3b3550" />, color: "#2e2a40" }}
            nav={["Inquiries", "Matters", "Calendar", "Reports"]}
            navOn={0}
            person={{ name: "Caller ending 0163", line: "DUI, first offense · Hillsborough County", initials: "63", color: "#6b6385" }}
            props={[
              { k: "Source", v: "Google Ads · call from ad" },
              { k: "Campaign", v: "Search: DUI lawyer, Tampa" },
              { k: "Conflict check", v: "Pending", to: "Clear", at: 1100 },
              { k: "Engagement", v: "Not signed", to: "Signed", at: 2400 },
            ]}
            timeline={[
              { icon: "phone", title: "Call from a search ad", when: "Sat 1:48 AM", body: "Answered by the after-hours intake line. Hearing deadline explained." },
              { icon: "shield", title: "Conflict check cleared", when: "Sat 9:05 AM", tone: "good", tag: "Clear", at: 1100 },
              { icon: "calendar", title: "Consultation with an attorney", when: "Sat 11:00 AM", tone: "info", at: 1700 },
              { icon: "doc", title: "Engagement signed, hearing requested", when: "Sat 12:20 PM", tone: "good", tag: "Signed", at: 2400 },
            ]}
            deal={{ label: "Matter", name: "DUI defense · Hillsborough", stage: "Consult", to: "Retained", at: 2400, lines: [{ k: "Fee", v: "Flat, $3,500" }, { k: "License hearing", v: "Requested" }, { k: "Source", v: "Paid search" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Google Ads · Conversions", icon: "bolt", color: "#1a73e8" }}
            title="Offline conversion imported"
            lines={[
              { k: "Action", v: "Signed case", at: 2900 },
              { k: "Value", v: "$3,500", at: 3100 },
              { k: "Case details sent", v: "None", tone: "good", at: 3300 },
            ]}
            status={{ text: "Matched", tone: "good", at: 3500 }}
          />
        ),
        asideAt: 2600,
      },
    ],
  },

  /* An implant and family practice: a booking sent to the ad platform without health details, campaigns on consults, then the chairs. */
  "paid-media/dental-medical-practices": {
    film: "Implant ads, judged by the consults they book",
    label: "Paid media demonstration: a dental practice’s server-side conversion, its Google Ads campaigns and the day’s chair schedule",
    identity: { mark: "H", name: "Halberwick Dental", line: "Implants · Columbus, Ohio", color: "#1f6f78" },
    scenes: [
      {
        key: "signals",
        label: "Signals",
        caption: "A booking, sent without health details",
        duration: 5000,
        view: (
          <Run
            app={{ name: "Server-side tagging", mark: <Icon name="shield" size={16} />, nav: ["Events", "Rules", "Destinations"] }}
            meta="Runs on each completed booking"
            trigger={{ app: <Icon name="calendar" size={15} />, label: "Online booking completed", title: "New patient · implant consult", from: "Booking page, after a search ad", lines: ["Reason for visit entered", "Insurance and member ID entered", "Ad click ID on the session"] }}
            steps={[
              { icon: <Icon name="x" size={14} />, label: "Strip health details", detail: "Visit reason, insurance and name removed", at: 800, done: "Removed" },
              { icon: <Icon name="bolt" size={14} />, label: "Send to Google Ads", detail: "Consult booked, with the click ID only", at: 1400, done: "Sent" },
              { icon: <Icon name="eye" size={14} />, label: "Check the booking flow", detail: "No ad pixels on booking or forms", at: 2000, done: "Clean" },
              { icon: <Icon name="flag" size={14} />, label: "Paid social event", detail: "Not sent from booking pages", at: 2600, tone: "warn", done: "Held back" },
            ]}
            result={{ app: <Icon name="lock" size={14} />, label: "Practice management", title: "Implant consult · Thu 8:00 AM", fields: [{ k: "Patient record", v: "Stays in the practice" }, { k: "Shared with ads", v: "Click ID, event name" }, { k: "Tagging vendor", v: "BAA on file", at: 2900 }] }}
            approve={{ who: "Privacy officer", action: "Approve mapping", done: "Mapping live", rule: "No health details leave the practice", at: 3300 }}
          />
        ),
      },
      {
        key: "campaigns",
        label: "Campaigns",
        caption: "Implants judged on consults",
        duration: 4600,
        view: (
          <Ads
            scene="campaigns"
            app={googleAds(["Campaigns", "Audiences", "Conversions"])}
            account="Halberwick · Columbus"
            columns={["Goal", "Consults", "Cost"]}
            total={{ label: "Cost per booked consult", value: 212, from: 388, prefix: "$", at: 2200 }}
            campaigns={[
              { name: "Search: dental implants Columbus", type: "Search · exact and phrase", on: true, budget: "$240/day", goal: "Form fills", result: "38", cost: "$7,900", edit: { at: 1000, field: "goal", to: "Consults booked" }, note: "Implant bids learn from booked consults, then from treatment accepted." },
              { name: "Search: emergency dentist", type: "Search · call assets", on: true, budget: "$90/day", goal: "Calls, office hours", result: "64", cost: "$2,300" },
              { name: "Search: new patients near me", type: "Search", on: true, budget: "$70/day", goal: "New-patient visits", result: "51", cost: "$1,900" },
              { name: "Remarketing: implant page visitors", type: "Display · audience list", on: true, budget: "$60/day", goal: "Form fills", result: "2", cost: "$1,700", flip: 1700 },
            ]}
            side={
              <SearchAd
                host="halberwick.example"
                headline="Dental Implant Consults in Columbus | Imaging at Your Visit"
                lines="Your treatment plan and costs explained before you decide. Financing options available."
                sitelinks={["Implant consults", "Financing", "Meet our dentists"]}
              />
            }
          />
        ),
      },
      {
        key: "chairs",
        label: "Chairs",
        caption: "Ad patients, on the schedule",
        duration: 5200,
        view: (
          <Schedule
            scene="chairs"
            app={{ name: "Practice schedule", mark: <Icon name="calendar" size={16} />, color: "#1f6f78" }}
            day="Thursday · Mar 18"
            cols={[
              { name: "Op 1", sub: "Implant consults" },
              { name: "Op 2", sub: "Restorative" },
              { name: "Op 3", sub: "Hygiene" },
              { name: "Op 4", sub: "Same-day" },
            ]}
            hours={["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"]}
            slots={[
              { col: 0, start: 0, len: 2, title: "Implant consult", sub: "Ad · Search: implants", c: 2, at: 1000, cue: true },
              { col: 0, start: 3, len: 2, title: "Implant consult", sub: "Referral", c: 0 },
              { col: 0, start: 7, len: 2, title: "Implant consult", sub: "Ad · Search: implants", c: 2, at: 1800 },
              { col: 1, start: 0, len: 4, title: "Crown prep", sub: "Existing patient", c: 0 },
              { col: 1, start: 5, len: 3, title: "Implant placement", sub: "Accepted at consult", c: 1, at: 2600 },
              { col: 2, start: 0, len: 2, title: "Cleaning", sub: "Recall", c: 0 },
              { col: 2, start: 2, len: 2, title: "New patient exam", sub: "Ad · new patients", c: 2, at: 2200 },
              { col: 3, start: 1, len: 2, title: "Emergency", sub: "Ad call · office hours", c: 2, at: 1400 },
              { col: 3, start: 6, len: 2, title: "Emergency", sub: "Held for same-day", c: 3 },
            ]}
            open={{ label: "Open chair hours", from: 9, to: 3.5, decimals: 1 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Practice management", icon: "list", color: "#1f6f78" }}
            title="Consult outcome recorded"
            lines={[
              { k: "Treatment plan", v: "Accepted", tone: "good", at: 2900 },
              { k: "Source", v: "Paid search, implants" },
              { k: "Sent to Google Ads", v: "Value only", at: 3200 },
            ]}
            status={{ text: "Imported", tone: "good", at: 3500 }}
          />
        ),
        asideAt: 2600,
      },
    ],
  },

  /* An immigration firm in Queens: the bar's statements in every template, a practice page in three languages, then launch into intake. */
  "web-design/law-firms": {
    film: "A practice page, from template to launch",
    label: "Web design demonstration: an immigration firm’s page templates, a practice page in the site editor and the launch check with intake",
    identity: { mark: "I", name: "Ivelstone Immigration Law", line: "Queens, New York", color: "#2d4a5a" },
    scenes: [
      {
        key: "templates",
        label: "Templates",
        caption: "The rules, built into every page",
        duration: 4800,
        view: (
          <Cms
            app={{ name: "Site CMS", mark: <Mono ch="I" color="#2d4a5a" /> }}
            site="ivelstonelaw.example"
            tree={[
              { label: "Home" },
              { label: "Practice areas", status: "6" },
              { label: "Permits", depth: 1, on: true, status: "Draft", tone: "warn" },
              { label: "Family petitions", depth: 1 },
              { label: "Attorneys", status: "4" },
              { label: "Español", status: "Live", tone: "good" },
            ]}
            page={{
              kicker: "Practice areas · Work permits",
              title: "When your work permit is close to expiring",
              lines: ["What a renewal involves, what a first meeting covers, and who will handle your case. Also in Spanish and Chinese."],
              art: <Interior wall="#e7e3dc" sofa="#2d4a5a" accent="#9a7b4f" />,
              blocks: ["Hero", "How it unfolds", "Your attorney", "Consultation form", "Disclaimers"],
            }}
            fields={[
              { k: "Template", v: "Practice page", mono: true },
              { k: "Responsible firm and phone", v: "Missing", to: "Set by the template", at: 1300 },
              { k: "Form asks for", v: "Tell us what happened", to: "Names for conflicts, phone, language", at: 2200 },
              { k: "No-relationship notice", v: "Footer only", to: "Beside the button", at: 3000 },
            ]}
            publish={{ at: 3900 }}
          />
        ),
      },
      {
        key: "page",
        label: "Page",
        caption: "A practice page, checked on a phone",
        duration: 5200,
        view: (
          <Builder
            app={editor}
            page={{
              brand: { name: "Ivelstone Immigration Law", color: "#2d4a5a" },
              nav: ["Practice areas", "Attorneys", "Contact"],
              h1: "Immigration questions, answered by the lawyer who will handle them",
              sub: "Consultations in English, Spanish and Mandarin, in person or by video.",
              cta: "Request a consultation",
              visual: <Interior wall="#e7e3dc" sofa="#2d4a5a" accent="#9a7b4f" />,
              blocks: [
                { title: "Work permits", body: "Renewals, and what to have ready." },
                { title: "Family petitions", body: "Sponsoring a spouse or a parent." },
              ],
              added: { title: "Your attorney", cells: [{ k: "Admitted", v: "New York, 2011" }, { k: "Practice", v: "USCIS, immigration court", note: "Most cases" }, { k: "Languages", v: "English, Spanish" }] },
            }}
            library={["Hero", "Attorney profile", "Languages", "Consultation form", "FAQ", "Disclaimers"]}
            drag={{ block: "Attorney profile", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "Practice page" }, { k: "Path", v: "/work-permits" }, { k: "Footer", v: "Responsible firm, phone" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "launch",
        label: "Launch",
        caption: "Quick on a phone, straight to intake",
        duration: 5000,
        view: (
          <Speed
            scene="launch"
            url="ivelstonelaw.example/work-permits"
            gauges={[
              { label: "Performance", value: 94 },
              { label: "Accessibility", value: 100 },
              { label: "Best practices", value: 96 },
              { label: "SEO", value: 100 },
            ]}
            vitals={[
              { k: "Largest paint", v: "1.8 s", tone: "good" },
              { k: "Interaction", v: "120 ms", tone: "good" },
              { k: "Layout shift", v: "0.01", tone: "good" },
            ]}
            items={[
              { title: "Attorney photos sized per screen", detail: "Modern formats, nothing larger than shown", who: "Fixed", tone: "good", at: 1700 },
              { title: "Spanish and Chinese pages", detail: "Full translations, each marked with its language", who: "Fixed", tone: "good", at: 2200 },
              { title: "Form fields named for screen readers", detail: "Labels, errors and focus order", who: "Fixed", tone: "good", at: 2700 },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Intake inbox", icon: "inbox", color: "#2d4a5a" }}
            title="New consultation request"
            lines={[
              { k: "Practice", v: "Work permit renewal" },
              { k: "Language", v: "Spanish" },
              { k: "Conflict check", v: "Names received", at: 3000 },
              { k: "Case details", v: "Not collected yet", tone: "good", at: 3200 },
            ]}
            status={{ text: "Routed to intake", tone: "good", at: 3500 }}
          />
        ),
        asideAt: 2700,
      },
    ],
  },

  /* A family practice with two offices: a new-patient page the front desk owns, health data kept out of forms and tags, then bookings. */
  "web-design/dental-medical-practices": {
    film: "A new patient books online",
    label: "Web design demonstration: a dental practice’s new-patient page in the site editor, its forms and tags reviewed, and online bookings after launch",
    identity: { mark: "S", name: "Sorvanne Family Dentistry", line: "Edina and Richfield, Minnesota", color: "#2f6d5a" },
    scenes: [
      {
        key: "page",
        label: "New patients",
        caption: "Insurance, cost and booking up top",
        duration: 5200,
        view: (
          <Builder
            app={editor}
            page={{
              brand: { name: "Sorvanne Family Dentistry", color: "#2f6d5a" },
              nav: ["New patients", "Treatments", "Insurance"],
              h1: "New patients in Edina, seen this week",
              sub: "In network with most PPO plans, and a membership plan if you have no insurance.",
              cta: "Book online",
              visual: <Interior wall="#e4ece6" sofa="#2f6d5a" accent="#c49a5a" />,
              blocks: [
                { title: "First visit", body: "Exam, X-rays and a cleaning." },
                { title: "Emergencies", body: "Same-day slots held each morning." },
              ],
              added: { title: "Insurance and payment", cells: [{ k: "PPO plans", v: "9 in network" }, { k: "No insurance", v: "Membership plan", note: "Most asked" }, { k: "Larger treatment", v: "Monthly financing" }] },
            }}
            library={["Hero", "Booking widget", "Insurance table", "Dentist profiles", "Treatment cards", "FAQ"]}
            drag={{ block: "Insurance table", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "New patient page" }, { k: "Path", v: "/new-patients" }, { k: "Owner", v: "Office manager" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "privacy",
        label: "Privacy",
        caption: "Forms and tags kept off health data",
        duration: 4800,
        view: (
          <Cms
            app={{ name: "Site CMS", mark: <Mono ch="S" color="#2f6d5a" /> }}
            site="sorvanne.example"
            tree={[
              { label: "New patients", status: "Live", tone: "good" },
              { label: "Treatments", status: "7" },
              { label: "Implants", depth: 1, on: true, status: "Draft", tone: "warn" },
              { label: "Aligners", depth: 1 },
              { label: "Book online" },
              { label: "Patient forms" },
            ]}
            page={{
              kicker: "Treatments · Implants",
              title: "Replacing a missing tooth with an implant",
              lines: ["Who it suits, what the visits involve, how cost and financing work, and the dentist who places them."],
              art: <Implant accent="#2f6d5a" />,
              blocks: ["Hero", "Who it suits", "Visits and healing", "Cost and financing", "Before and after"],
            }}
            fields={[
              { k: "Ad pixels on booking", v: "Two ad platforms", to: "None", at: 1200 },
              { k: "Medical history form", v: "Emailed to the desk", to: "Patient portal, under a BAA", at: 2000 },
              { k: "Before-and-after photos", v: "6 cases", to: "4, each with signed consent", at: 2800 },
              { k: "Analytics on booking", v: "Page views only" },
            ]}
            publish={{ at: 3700 }}
          />
        ),
      },
      {
        key: "bookings",
        label: "Bookings",
        caption: "Booked online, straight into the chairs",
        duration: 4800,
        view: (
          <Report
            view="bars"
            scene="bookings"
            app={analytics(["Reports", "Explore"])}
            title="Appointments booked on the site"
            range="Last 12 weeks"
            filters={["Website", "Booking confirmed"]}
            kpis={[
              { label: "Booked online", value: 286, from: 41, delta: "+245", tone: "good" },
              { label: "Booked on a phone", value: 198, from: 22, delta: "+176", tone: "good" },
              { label: "Forms sent by email", value: 0, from: 112, delta: "−112", tone: "good" },
            ]}
            chart={{
              label: "Online bookings",
              series: [3, 4, 3, 5, 9, 14, 18, 21, 24, 26, 27, 29],
              compare: [3, 4, 3, 4, 3, 4, 4, 3, 4, 4, 3, 4],
              compareLabel: "Request form, before",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 4, text: "New site with booking" },
            }}
            table={{
              head: ["Visit", "Booked", "Change"],
              rows: [
                { label: "New patient", value: "142", delta: "+118" },
                { label: "Cleaning", value: "96", delta: "+84" },
                { label: "Implant consult", value: "31", delta: "+27" },
                { label: "Aligner consult", value: "17", delta: "+16" },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Practice schedule", icon: "calendar", color: "#2f6d5a" }}
            title="New patient booked online"
            lines={[
              { k: "Visit", v: "New patient exam" },
              { k: "When", v: "Tue 8:00 AM, Op 2" },
              { k: "Forms", v: "Sent to the portal", at: 2400 },
            ]}
            status={{ text: "Confirmed", tone: "good", at: 2800 }}
          />
        ),
        asideAt: 2100,
      },
    ],
  },

  /* A Boise brokerage: a neighborhood guide through fair housing review, IDX search on its own domain, then a saved search reaching an agent. */
  "web-design/real-estate": {
    film: "A neighborhood guide and the buyer it brings in",
    label: "Web design demonstration: a brokerage’s neighborhood guide in fair housing review, an IDX search page in the site editor and a lead in the CRM",
    identity: { mark: "P", name: "Prandell Realty", line: "Brokerage · Boise, Idaho", color: "#6b4f2a" },
    scenes: [
      {
        key: "guide",
        label: "Guide",
        caption: "Neighborhood copy, fair housing review",
        duration: 5200,
        view: (
          <Doc
            roomy
            title="North End neighborhood guide"
            app="Docs · site content"
            blocks={[
              { kind: "meta", runs: ["For review by the managing broker · fair housing check"] },
              { kind: "h1", runs: ["Living in the North End"] },
              { kind: "p", runs: ["Tree-lined streets of early 1900s bungalows, ", { del: "a perfect fit for young families", at: 1100 }, { ins: "a short walk from Camel’s Back Park and the Hyde Park shops", at: 1300 }, "."] },
              { kind: "h2", runs: ["Schools"] },
              { kind: "p", runs: [{ del: "Some of the best, safest schools in Boise.", at: 2100 }, { ins: "Check which schools serve an address with the district’s boundary lookup.", at: 2300 }] },
              { kind: "h2", runs: ["On every page"] },
              { kind: "li", runs: [{ hi: "Equal Housing Opportunity logo and statement", at: 3100, c: 1 }] },
            ]}
            comments={[
              { who: "Managing broker", color: "#ece2d3", role: "Fair housing review", text: "Say what the area has, not who it suits. Familial status is protected.", at: 900, resolve: 1900 },
              { who: "Managing broker", color: "#ece2d3", role: "Fair housing review", text: "Don’t rate schools or call them safe. Link the district’s lookup.", at: 1900, resolve: 2900 },
              { who: "Managing broker", color: "#ece2d3", role: "Fair housing review", text: "Approved for the site and for ads in the housing category.", at: 3500 },
            ]}
          />
        ),
      },
      {
        key: "search",
        label: "Search",
        caption: "IDX listings, credited and quick",
        duration: 5200,
        view: (
          <Builder
            app={editor}
            page={{
              brand: { name: "Prandell Realty", color: "#6b4f2a" },
              nav: ["Search homes", "Neighborhoods", "Sell"],
              h1: "Homes for sale in Boise’s North End",
              sub: "Listings from the MLS, with saved searches and alerts.",
              cta: "Save this search",
              visual: <Bungalow siding="#8a9aa3" door="#7a4a2a" />,
              blocks: [
                { title: "Recent sales", body: "North End closings, month by month." },
                { title: "Commute", body: "Downtown, Boise State, the foothills." },
              ],
              added: { title: "Listings · IDX", cells: [{ k: "3 bd · 1,720 sq ft", v: "$689,000" }, { k: "2 bd · 1,140 sq ft", v: "$529,000", note: "New" }, { k: "4 bd · 2,380 sq ft", v: "$915,000" }] },
            }}
            library={["Hero", "Listing grid (IDX)", "Map search", "Saved search", "Market stats", "Agent card"]}
            drag={{ block: "Listing grid (IDX)", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "Neighborhood search" }, { k: "Path", v: "/north-end/homes" }, { k: "Attribution", v: "Listing broker on each card" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "lead",
        label: "Lead",
        caption: "A saved search, to the right agent",
        duration: 5000,
        view: (
          <Record
            view="rail"
            app={{ name: "Lofty CRM", mark: <Icon name="home" size={16} />, color: "#2a2f3a" }}
            nav={["Leads", "Listings", "Tasks", "Reports"]}
            navOn={0}
            person={{ name: "Buyer, saved search", line: "North End · 3 bed · under $700K", initials: "NE", color: "#8a6d45" }}
            props={[
              { k: "Source", v: "Website · saved search" },
              { k: "Listings viewed", v: "7 in the North End" },
              { k: "Agent", v: "Unassigned", to: "North End agent", at: 1400 },
              { k: "Stage", v: "New", to: "Showing requested", at: 2600 },
            ]}
            timeline={[
              { icon: "search", title: "Saved a search on the site", when: "8:41 PM", body: "North End, 3 or more beds, under $700K, alerts on." },
              { icon: "eye", title: "Viewed the same bungalow three times", when: "8:52 PM", tone: "info", at: 900 },
              { icon: "user", title: "Assigned, with listings viewed attached", when: "8:53 PM", tone: "info", at: 1400 },
              { icon: "calendar", title: "Asked to see it Saturday", when: "9:03 PM", tone: "good", tag: "Showing", at: 2600 },
            ]}
            deal={{ label: "Opportunity", name: "North End buyer", stage: "New lead", to: "Showing set", at: 2600, lines: [{ k: "Buyer agreement", v: "Before the tour" }, { k: "Pre-approval", v: "Asked" }, { k: "Area", v: "North End" }] }}
          />
        ),
        aside: (
          <Phone
            contact="Prandell Realty"
            sub="Listing alert"
            msgs={[
              { text: "New in the North End: 3 bed bungalow, $689,000. prandell.example/l/2201", at: 500 },
              { me: true, text: "Could we see it Saturday?", at: 1800 },
              { text: "Saturday at 10 works. Your agent will confirm tonight.", at: 2900 },
            ]}
          />
        ),
        asideAt: 300,
      },
    ],
  },
};
