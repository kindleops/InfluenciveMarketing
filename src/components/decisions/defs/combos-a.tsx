import { Invite, Note } from "../windows/Aside";
import { Ads, SideList } from "../windows/Ads";
import { Cms } from "../windows/Cms";
import { Console } from "../windows/Console";
import { Doc } from "../windows/Doc";
import { Bungalow, Clinic, Courthouse } from "../windows/Places";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Schedule } from "../windows/Schedule";
import { Serp } from "../windows/Serp";
import { Sheet } from "../windows/Sheet";
import { Icon, Mono } from "../windows/ui";
import { adsApp } from "./helpers";
import { analytics } from "./combos-seo";
import type { Demo } from "./types";

/*
 * SEO for a family law firm, a dental practice, a brokerage and a group of
 * animal hospitals, and paid media for a brokerage. Each film works where
 * the trade does the work (the CMS with an ethics or fair housing review,
 * Search Console, the practice schedule, intake, the CRM, Ads Manager under
 * the housing category) and closes where the owner would check it. Every
 * business here is fictional.
 */

export const COMBOS_A: Record<string, Demo> = {
  /* A family law firm: a custody page through the ethics review, a state-law question won, then the inquiry in intake. */
  "seo/law-firms": {
    film: "A custody page, from ethics review to intake",
    label: "SEO demonstration: a family law firm’s custody page in ethics review, a results page and the inquiry in intake",
    identity: { mark: "R", name: "Redlowe Family Law", line: "Pittsburgh, Pennsylvania", color: "#3d3550" },
    scenes: [
      {
        key: "practice",
        label: "Practice",
        caption: "A custody page, cleared by ethics",
        duration: 5200,
        view: (
          <Cms
            app={{ name: "WordPress", mark: <Icon name="globe" size={16} /> }}
            site="redlowelaw.example"
            tree={[
              { label: "Practice areas", status: "7" },
              { label: "Custody", depth: 1, on: true, status: "Review", tone: "warn" },
              { label: "Divorce", depth: 1 },
              { label: "Protection orders", depth: 1 },
              { label: "Attorneys", status: "6" },
              { label: "Office", status: "1" },
            ]}
            page={{
              kicker: "Family law · Allegheny County",
              title: "Child custody in Pennsylvania: how the court decides",
              lines: [
                "Judges weigh the custody factors in 23 Pa.C.S. § 5328, with the child’s safety first. This page walks through each one and what evidence speaks to it.",
                "Written by the partner who leads the custody practice, admitted in Pennsylvania. Reviewed for the Rules of Professional Conduct.",
              ],
              art: <Courthouse />,
              blocks: ["The custody factors", "Filing in the Family Division", "Relocation", "Your first consultation"],
            }}
            fields={[
              { k: "URL", v: "/custody", mono: true },
              { k: "Author", v: "Marketing team", to: "Custody partner, PA bar", at: 1300 },
              { k: "Jurisdiction", v: "Not stated", to: "Pennsylvania · Allegheny County", at: 2000 },
              { k: "Schema", v: "WebPage", to: "LegalService + Attorney", at: 2700 },
            ]}
            publish={{ at: 4000 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Ethics review", icon: "shield", color: "#3d3550" }}
            title="Custody page · advertising rules"
            lines={[
              { k: "“Custody experts”", v: "Removed, not certified", tone: "good", at: 1500 },
              { k: "Past results", v: "None stated", tone: "good", at: 2000 },
              { k: "Form notice", v: "No relationship until engaged", at: 2500 },
            ]}
            action={{ text: "Approve", at: 3300, done: "Approved by ethics lead" }}
          />
        ),
        asideAt: 800,
      },
      {
        key: "search",
        label: "Search",
        caption: "The state-law question, answered",
        duration: 4400,
        view: (
          <Serp
            scene="search"
            query="how is custody decided in pennsylvania"
            tabs={["All", "News", "Videos", "Forums", "Images"]}
            answer={{ lines: ["Pennsylvania courts decide custody on the child’s best interest, weighing the factors in 23 Pa.C.S. § 5328, with the child’s safety given the most weight."], cite: "Redlowe Family Law" }}
            climb={{ from: 13, at: 600 }}
            results={[
              { site: "Legal directory", crumb: "lawdirectory.example › custody › pennsylvania", title: "Pennsylvania Child Custody Laws", snippet: "An overview of legal and physical custody in the state." },
              { site: "Redlowe Family Law", crumb: "redlowelaw.example › custody", title: "Child custody in Pennsylvania: how the court decides", snippet: "Each factor in § 5328, what evidence speaks to it, and how Allegheny County cases move from filing to hearing.", target: true, mark: "R", markColor: "#3d3550" },
              { site: "Parents forum", crumb: "parentstalk.example › threads", title: "Custody hearing in Pittsburgh next month, what to expect?", snippet: "Ours started with a conference before anyone saw a judge." },
              { site: "Court self-help center", crumb: "courthelp.example › custody", title: "Filing for custody on your own", snippet: "Forms and instructions for parents without a lawyer." },
            ]}
            tracker={{ label: "Tracked search", page: "/custody", from: 13, to: 2, note: "cited in the answer" }}
          />
        ),
      },
      {
        key: "intake",
        label: "Intake",
        caption: "An organic inquiry, in intake",
        duration: 5000,
        view: (
          <Record
            view="rail"
            app={{ name: "Clio Grow", mark: <Mono ch="R" color="#3d3550" />, color: "#2b2540" }}
            nav={["Inbox", "Leads", "Matters", "Reports"]}
            navOn={1}
            person={{ name: "Parent, Mt. Lebanon", line: "Custody modification · Allegheny County", initials: "ML", color: "#6d6488" }}
            props={[
              { k: "Source", v: "Organic search" },
              { k: "First page", v: "/custody" },
              { k: "Conflict check", v: "Pending", to: "Clear", at: 1900 },
              { k: "Consultation", v: "Not booked", to: "Tue 3:30 PM", at: 2800 },
            ]}
            timeline={[
              { icon: "search", title: "Read the custody page from Google", when: "10:41 PM", body: "how is custody decided in pennsylvania → /custody" },
              { icon: "doc", title: "Callback form sent", when: "10:52 PM", tone: "info", body: "Matter details kept out of analytics and ad tags." },
              { icon: "shield", title: "Conflict check cleared", when: "9:20 AM", tone: "good", tag: "Clear", at: 1900 },
              { icon: "calendar", title: "Consultation booked with the custody partner", when: "9:34 AM", tone: "good", at: 2800 },
            ]}
            deal={{ label: "Matter", name: "Custody modification", stage: "New lead", to: "Consult scheduled", at: 2800, lines: [{ k: "Practice", v: "Family law" }, { k: "Source", v: "Organic search" }, { k: "County", v: "Allegheny" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Search Console", icon: "search", color: "#1a73e8" }}
            title="/custody · last 3 months"
            lines={[
              { k: "Clicks", v: "1,240", at: 3100 },
              { k: "Top query", v: "custody factors pennsylvania", at: 3300 },
            ]}
            status={{ text: "Up from page two", tone: "good", at: 3500 }}
          />
        ),
        asideAt: 2900,
      },
    ],
  },

  /* A general practice that places implants: the page reviewed by the dentist, page one, then consults on tomorrow's schedule. */
  "seo/dental-medical-practices": {
    film: "An implant page, reviewed by the dentist first",
    label: "SEO demonstration: a dental practice’s implant page in review, a results page and tomorrow’s schedule",
    identity: { mark: "C", name: "Corvessa Dental", line: "Madison, Wisconsin", color: "#2a6f78" },
    scenes: [
      {
        key: "page",
        label: "Page",
        caption: "Reviewed by the dentist who places them",
        duration: 5200,
        view: (
          <Doc
            title="Procedure page: dental implants"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["Draft 2 · for review by the implant dentist"] },
              { kind: "h1", runs: ["Dental implants in Madison"] },
              { kind: "p", runs: [{ del: "Our implant specialists make the process painless.", at: 1200 }, { ins: "Implants are placed here by a general dentist with advanced implant training. We use local anesthetic, and the dentist explains what you may feel.", at: 1400 }] },
              { kind: "h2", runs: ["What changes the fee"] },
              { kind: "li", runs: ["How many teeth, and whether bone grafting is needed first"] },
              { kind: "li", runs: ["The crown, bridge or denture the implants hold, and ", { hi: "what dental insurance may cover", at: 2600 }] },
              { kind: "h2", runs: ["Healing"] },
              { kind: "p", runs: ["Usually three to six months before the final crown. ", { ins: "Smoking and some health conditions slow healing; the consult covers both.", at: 3300 }] },
            ]}
            comments={[
              { who: "Implant dentist", color: "#d3e6e8", role: "Reviewer", text: "We’re general dentists. The board reserves “specialist” for the recognized specialties. Say who places them.", at: 900, resolve: 2000 },
              { who: "Implant dentist", color: "#d3e6e8", role: "Reviewer", text: "Patients ask about smoking at every consult. Mention it plainly.", at: 2800, reply: { who: "Writer", color: "#e4e2dc", text: "Added under Healing.", at: 3700 } },
            ]}
          />
        ),
      },
      {
        key: "search",
        label: "Search",
        caption: "The implant page onto page one",
        duration: 4400,
        view: (
          <Serp
            scene="search"
            query="dental implants madison wi"
            tabs={["All", "Maps", "Images", "Videos", "News"]}
            climb={{ from: 12, at: 600 }}
            results={[
              { site: "Implant center", crumb: "implantcenter.example › madison", title: "Dental Implants in Madison, WI", snippet: "Single, multiple and full-arch implants. Free consult." },
              { site: "Corvessa Dental", crumb: "corvessadental.example › implants", title: "Dental implants: who they suit, the visits and what changes the fee", snippet: "Placed here by a general dentist with advanced implant training. Healing, grafting and insurance, explained.", target: true, mark: "C", markColor: "#2a6f78", rating: "4.9 (388)" },
              { site: "Health publisher", crumb: "healthguide.example › dental-implants", title: "Dental implants: procedure, recovery and risks", snippet: "What to expect before, during and after surgery." },
              { site: "Patients forum", crumb: "asktheforum.example › threads", title: "Was your implant worth it?", snippet: "Two years on, I forget which tooth it is." },
            ]}
            tracker={{ label: "Tracked search", page: "/implants", from: 12, to: 2, note: "up from page two" }}
          />
        ),
      },
      {
        key: "schedule",
        label: "Schedule",
        caption: "Consults from search, on tomorrow’s book",
        duration: 5000,
        view: (
          <Schedule
            scene="schedule"
            app={{ name: "Practice schedule", mark: <Mono ch="C" color="#2a6f78" />, color: "#2a6f78" }}
            day="Tomorrow · Wed, Mar 11"
            cols={[
              { name: "Op 1", sub: "Restorative" },
              { name: "Op 2", sub: "Implants" },
              { name: "Op 3", sub: "Hygiene" },
              { name: "Op 4", sub: "Hygiene" },
            ]}
            hours={["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"]}
            slots={[
              { col: 0, start: 0, len: 3, title: "Crown prep", sub: "Existing patient", c: 0 },
              { col: 1, start: 1, len: 2, title: "Implant consult", sub: "New patient · /implants", c: 1, at: 1200, cue: true },
              { col: 2, start: 0, len: 2, title: "Cleaning", sub: "Recall", c: 0 },
              { col: 3, start: 1, len: 2, title: "New-patient exam", sub: "Organic search", c: 1, at: 2000 },
              { col: 1, start: 6, len: 3, title: "Full-arch consult", sub: "New patient · organic", c: 1, at: 2800 },
              { col: 2, start: 3, len: 2, title: "Cleaning", sub: "Recall", c: 0 },
              { col: 0, start: 5, len: 4, title: "Implant crown", sub: "Existing patient", c: 2 },
              { col: 3, start: 6, len: 2, title: "Aligner consult", sub: "/clear-aligners", c: 1, at: 3400 },
            ]}
            open={{ label: "Open chair hours", from: 9, to: 4.5, decimals: 1 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Tag audit", icon: "shield", color: "#2a6f78" }}
            title="Booking page, before any conversion counts"
            lines={[
              { k: "Ad pixels on booking", v: "Removed", tone: "good", at: 1500 },
              { k: "Form fields sent", v: "None", tone: "good", at: 1900 },
              { k: "Counted as", v: "Booked consult, no details", at: 2300 },
            ]}
            status={{ text: "Privacy officer signed off", tone: "good", at: 3000 }}
          />
        ),
        asideAt: 900,
      },
    ],
  },

  /* A Boise brokerage: a community page through fair housing review, IDX cleaned up in the index, then a seller in the CRM. */
  "seo/real-estate": {
    film: "A community page and the seller it brings in",
    label: "SEO demonstration: a brokerage’s community page in fair housing review, its index and a seller lead in the CRM",
    identity: { mark: "W", name: "Wickbury Realty", line: "Boise, Idaho", color: "#3b5a40" },
    scenes: [
      {
        key: "community",
        label: "Community",
        caption: "Facts about the place, not the people",
        duration: 5200,
        view: (
          <Cms
            app={{ name: "WordPress", mark: <Icon name="globe" size={16} /> }}
            site="wickbury.example"
            tree={[
              { label: "Communities", status: "18" },
              { label: "North End", depth: 1, on: true, status: "Review", tone: "warn" },
              { label: "East End", depth: 1 },
              { label: "Harris Ranch", depth: 1 },
              { label: "Sell", status: "4" },
              { label: "Agents", status: "22" },
            ]}
            page={{
              kicker: "Boise · North End",
              title: "Living in the North End: homes, lots and recent sales",
              lines: [
                "Mostly 1900s to 1940s bungalows and Craftsman homes on narrow lots, many with alley garages. Hyde Park’s shops sit at the north edge.",
                "Recent sales from the MLS, with each listing broker named. School boundaries from the district’s own map.",
              ],
              art: <Bungalow />,
            }}
            fields={[
              { k: "URL", v: "/communities/north-end", mono: true },
              { k: "Fair housing", v: "2 phrases flagged", to: "Clear", at: 1600 },
              { k: "Listings", v: "Vendor iframe", to: "IDX on our domain", at: 2400 },
              { k: "Written by", v: "Unassigned", to: "Agent who sells there", at: 3100 },
            ]}
            publish={{ at: 4000 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Fair housing review", icon: "shield", color: "#3b5a40" }}
            title="North End page · flagged phrases"
            lines={[
              { k: "“Family-friendly streets”", v: "Lot sizes instead", tone: "good", at: 1300 },
              { k: "“Great schools”", v: "Linked the district map", tone: "good", at: 1700 },
            ]}
            action={{ text: "Mark reviewed", at: 2900, done: "Reviewed by the broker" }}
          />
        ),
        asideAt: 700,
      },
      {
        key: "index",
        label: "Index",
        caption: "Expired listings out, communities in",
        duration: 5000,
        view: (
          <Console
            scene="index"
            site="wickbury.example"
            mode="indexing"
            indexed={{ from: 6120, to: 1460 }}
            excluded={{ from: 18300, to: 24900 }}
            bars={[
              { ok: 60, no: 180 },
              { ok: 61, no: 190 },
              { ok: 62, no: 205 },
              { ok: 58, no: 220 },
              { ok: 40, no: 236 },
              { ok: 26, no: 244 },
              { ok: 18, no: 246 },
              { ok: 15, no: 248 },
              { ok: 15, no: 249 },
              { ok: 15, no: 249 },
            ]}
            reasons={[
              { reason: "Soft 404, sold and expired listings", source: "Website", from: 4820, to: 35, at: 1200, tone: "good" },
              { reason: "Duplicate, Google chose a different canonical", source: "Google systems", from: 7410, to: 610, at: 1800, tone: "good" },
              { reason: "Excluded by noindex tag (search filters, on purpose)", source: "Website", from: 2100, to: 22870, at: 2400 },
              { reason: "Crawled, currently not indexed", source: "Google systems", from: 3970, to: 1385, at: 3000, tone: "good" },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "IDX settings", icon: "home", color: "#3b5a40" }}
            title="Listing pages on wickbury.example"
            lines={[
              { k: "Sold or expired", v: "Redirect to the community", at: 1400 },
              { k: "Search filters", v: "noindex, follow", at: 1700 },
              { k: "Attribution", v: "Listing broker on every page", at: 2000 },
            ]}
            status={{ text: "Saved", tone: "good", at: 2600 }}
          />
        ),
        asideAt: 600,
      },
      {
        key: "seller",
        label: "Seller",
        caption: "A valuation request, to a listing appointment",
        duration: 5000,
        view: (
          <Record
            view="file"
            app={{ name: "Brokerage CRM", mark: <Icon name="home" size={16} />, color: "#2c4430" }}
            nav={["People", "Deals", "Tasks", "Reports"]}
            navOn={0}
            person={{ name: "Homeowner, North End", line: "3 bed bungalow · valuation request", initials: "NE", color: "#5f7d62" }}
            props={[
              { k: "Source", v: "Organic search" },
              { k: "First page", v: "/communities/north-end" },
              { k: "Agent", v: "Unassigned", to: "North End listing agent", at: 1500 },
              { k: "Stage", v: "New", to: "Listing appointment", at: 2700 },
            ]}
            timeline={[
              { icon: "search", title: "Read the North End page from Google", when: "Sun 8:05 PM", body: "north end boise bungalow prices → /communities/north-end" },
              { icon: "home", title: "Asked for a home value", when: "Sun 8:14 PM", tone: "info", tag: "Seller" },
              { icon: "doc", title: "Pricing review prepared from recent sales", when: "Mon 11:20 AM", tone: "good", at: 1900 },
              { icon: "calendar", title: "Listing appointment set", when: "Mon 2:10 PM", tone: "good", at: 2700 },
            ]}
            deal={{ label: "Deal", name: "North End bungalow · listing", stage: "Valuation", to: "Appointment set", at: 2700, lines: [{ k: "Side", v: "Seller" }, { k: "Source", v: "Organic search" }, { k: "Area", v: "North End" }] }}
          />
        ),
        aside: (
          <Invite title="Listing appointment · North End" when="Thu, Apr 16 · 4:00 to 5:00 PM" where="At the home" who={["Listing agent", "Homeowner"]} at={3300} />
        ),
        asideAt: 2900,
      },
    ],
  },

  /* Twenty-three animal hospitals: a location page from the database, an acquired hospital's site redirected, then requests by location. */
  "seo/multi-location": {
    film: "One page template for every animal hospital",
    label: "SEO demonstration: an animal hospital group’s location page, an acquired hospital’s redirect map and appointment requests by location",
    identity: { mark: "K", name: "Kelderwick Veterinary", line: "23 hospitals · TN and KY", color: "#6a4a2c" },
    scenes: [
      {
        key: "template",
        label: "Template",
        caption: "One template, each hospital’s own detail",
        duration: 5000,
        view: (
          <Cms
            app={{ name: "Contentful", mark: <Icon name="layers" size={16} /> }}
            site="kelderwick.example"
            tree={[
              { label: "Locations", status: "23" },
              { label: "Midtown", depth: 1, on: true, status: "Draft", tone: "warn" },
              { label: "Bearden", depth: 1 },
              { label: "Highlands", depth: 1 },
              { label: "Services", status: "11" },
              { label: "Pet health", status: "40" },
            ]}
            page={{
              kicker: "Nashville, Tennessee · Midtown",
              title: "Kelderwick Veterinary, Midtown: sick visits, dentistry and surgery",
              lines: [
                "Three veterinarians and a surgical suite. Open until 8 PM on weekdays, with parking behind the building.",
                "Formerly Marlbeck Animal Clinic: the same team, in the same building.",
              ],
              art: <Clinic kind="animals" accent="#2f6b57" />,
              blocks: ["Veterinarians here", "Services at this hospital", "Hours and parking", "Nearby hospitals"],
            }}
            fields={[
              { k: "URL", v: "/nashville/midtown", mono: true },
              { k: "Services listed", v: "All 11", to: "8 offered here", at: 1400 },
              { k: "Veterinarians", v: "None", to: "3, from the roster", at: 2100 },
              { k: "Schema", v: "Organization", to: "VeterinaryCare, this hospital", at: 2800 },
            ]}
            publish={{ at: 3900 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Location database", icon: "list", color: "#6a4a2c" }}
            title="Midtown · fields feeding the page"
            lines={[
              { k: "Hours", v: "Mon to Fri 7 AM to 8 PM", at: 1000 },
              { k: "Exotics", v: "Not offered here", at: 1500 },
              { k: "Locator", v: "Linked from Nashville page", tone: "good", at: 2200 },
            ]}
            status={{ text: "Synced", tone: "good", at: 2600 }}
          />
        ),
        asideAt: 600,
      },
      {
        key: "redirects",
        label: "Redirects",
        caption: "An acquired hospital’s site, folded in",
        duration: 5000,
        view: (
          <Sheet
            title="marlbeckvet.example · redirect map"
            head={["Old URL", "Goes to", "Status", "Clicks, 90 days"]}
            widths={["minmax(0, 1fr)", "minmax(0, 1.4fr)", "minmax(0, 0.7fr)", "minmax(0, 0.9fr)"]}
            wide={[3]}
            rows={[
              ["/", "Midtown", { v: "200", to: "301", at: 1000, tone: "good", cue: true }, "2,840"],
              ["/dental", "Midtown dental", { v: "200", to: "301", at: 1500, tone: "good" }, "610"],
              ["/our-vets", "Midtown vets", { v: "200", to: "301", at: 2000, tone: "good" }, "380"],
              ["/new-clients", "New clients", { v: "200", to: "301", at: 2500, tone: "good" }, "295"],
              ["/heartworm", "Heartworm guide", { v: "200", to: "301", at: 3000, tone: "good" }, "1,120"],
              ["/specials", { v: "none", to: "Midtown", at: 3400 }, { v: "404", to: "301", at: 3400, tone: "good" }, "40"],
            ]}
            formulas={[
              { cell: "B2", text: "kelderwick.example/nashville/midtown", at: 0 },
              { cell: "C2", text: "301 · permanent, page to page", at: 1000 },
              { cell: "B3", text: "kelderwick.example/nashville/midtown#dentistry", at: 1500 },
              { cell: "B7", text: "Closest match, not the home page", at: 3400 },
            ]}
            tabs={["Marlbeck", "Bearden acquisition", "Closed sites"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Change of address", icon: "search", color: "#1a73e8" }}
            title="marlbeckvet.example → kelderwick.example"
            lines={[
              { k: "Redirects checked", v: "Sample passed", tone: "good", at: 3600 },
              { k: "Profile name", v: "Changes with the signs", at: 3900 },
            ]}
            status={{ text: "Move started", tone: "good", at: 4200 }}
          />
        ),
        asideAt: 3100,
      },
      {
        key: "requests",
        label: "Requests",
        caption: "Appointment requests, hospital by hospital",
        duration: 4600,
        view: (
          <Report
            view="ledger"
            scene="requests"
            app={analytics(["Reports", "Locations", "Explore"])}
            title="Appointment requests from location pages"
            range="Last 6 months"
            filters={["Organic search", "All 23 hospitals"]}
            kpis={[
              { label: "Appointment requests", value: 3140, from: 1980, delta: "+1,160", tone: "good" },
              { label: "Location pages indexed", value: 23, from: 17, suffix: " of 23" },
              { label: "Organic entrances", value: 41800, from: 27300, delta: "+14,500", tone: "good" },
            ]}
            chart={{
              label: "Appointment requests, all hospitals",
              series: [262, 270, 268, 281, 300, 336, 372, 401, 428, 452, 470, 486],
              compare: [262, 258, 266, 260, 270, 264, 272, 268, 275, 271, 278, 274],
              compareLabel: "Before the new template",
              xs: ["Jul", "Sep", "Nov"],
              mark: { i: 4, text: "Template and locator live" },
            }}
            table={{
              head: ["Location page", "Requests", "Change"],
              rows: [
                { label: "Nashville · Midtown", value: "312", delta: "+141" },
                { label: "Louisville · Highlands", value: "268", delta: "+96" },
                { label: "Knoxville · Bearden", value: "241", delta: "+118" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A Tampa Bay brokerage: ad copy through a fair housing check, campaigns inside the housing category, then a signed buyer in the CRM. */
  "paid-media/real-estate": {
    film: "Housing ads, written and run inside the rules",
    label: "Paid media demonstration: a brokerage’s ad copy in fair housing review, campaigns under the housing category and a signed buyer in the CRM",
    identity: { mark: "H", name: "Halsetter Realty", line: "Tampa Bay, Florida", color: "#24566e" },
    scenes: [
      {
        key: "copy",
        label: "Copy",
        caption: "The home and the place, never the people",
        duration: 5200,
        view: (
          <Doc
            title="Spring ads · listings, sellers and buyers"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["For review by the broker · Meta and Google"] },
              { kind: "h2", runs: ["Listing ad · Seminole Heights"] },
              { kind: "p", runs: [{ del: "Perfect for young families!", at: 1100 }, { ins: "Three bedrooms, a fenced yard and a screened porch, a short walk to the river.", at: 1300 }] },
              { kind: "h2", runs: ["Seller ad · South Tampa"] },
              { kind: "p", runs: ["See what homes near you sold for, and get a pricing plan from a local agent. ", { ins: "Halsetter Realty, licensed Florida brokerage.", at: 2400 }] },
              { kind: "h2", runs: ["Buyer ad · Riverview"] },
              { kind: "p", runs: [{ del: "Exclusive community.", at: 3100 }, { ins: "New construction, community pool, about 20 minutes to downtown.", at: 3300 }] },
              { kind: "h2", runs: ["Open house · Seminole Heights"] },
              { kind: "p", runs: ["Open Saturday 11 to 2. Three bedrooms, two baths, 1,640 square feet. ", { hi: "Halsetter Realty · Equal Housing Opportunity", at: 3500 }] },
            ]}
            comments={[
              { who: "Broker", color: "#d3e3ea", role: "Reviewer", text: "“Young families” states a preference under the Fair Housing Act. Describe the house.", at: 800, resolve: 1900 },
              { who: "Broker", color: "#d3e3ea", role: "Reviewer", text: "Florida requires the brokerage name in every ad. Add it to the seller line.", at: 2000, resolve: 2900 },
              { who: "Broker", color: "#d3e3ea", role: "Reviewer", text: "Approved for Meta and Google with these edits.", at: 3800 },
            ]}
          />
        ),
      },
      {
        key: "campaigns",
        label: "Campaigns",
        caption: "Built inside the housing category",
        duration: 4800,
        view: (
          <Ads
            scene="campaigns"
            app={adsApp("Meta Ads Manager", ["Campaigns", "Ad sets", "Ads"])}
            account="Halsetter Realty · Tampa Bay"
            columns={["Goal", "Signed clients", "Cost"]}
            campaigns={[
              { name: "Sellers: home value, South Tampa", type: "Housing · lead form, higher intent", on: true, budget: "$140/day", goal: "Leads", result: "9", cost: "$3,920", edit: { at: 1100, field: "goal", to: "Listing appointment" }, note: "Bids now learn from listing appointments and signed agreements sent from the CRM, not every form." },
              { name: "Listings: new this week", type: "Housing · traffic", on: true, budget: "$90/day", goal: "Landing page views", result: "4", cost: "$2,410" },
              { name: "Buyers: Riverview new construction", type: "Housing · lead form", on: true, budget: "$110/day", goal: "Signed buyer agreement", result: "7", cost: "$3,060" },
              { name: "Buyers: instant form, all areas", type: "Housing · lead form, more volume", on: true, budget: "$120/day", goal: "Leads", result: "1", cost: "$3,580", flip: 1800 },
            ]}
            side={
              <SideList
                title="Special ad category · Housing"
                items={[
                  { k: "Age and gender", v: "Locked" },
                  { k: "Location", v: "15-mile minimum radius", tone: "info", at: 1500 },
                  { k: "ZIP code targeting", v: "Not available", tone: "warn", at: 2000 },
                  { k: "Lookalike audiences", v: "Not available", tone: "warn", at: 2400 },
                ]}
              />
            }
          />
        ),
      },
      {
        key: "client",
        label: "Client",
        caption: "A signed buyer, sent back to the platforms",
        duration: 5000,
        view: (
          <Record
            view="rail"
            app={{ name: "Brokerage CRM", mark: <Icon name="home" size={16} />, color: "#1d4152" }}
            nav={["People", "Deals", "Tasks", "Reports"]}
            navOn={1}
            person={{ name: "Buyer, Brandon", line: "New construction · Riverview", initials: "BR", color: "#4f7d92" }}
            props={[
              { k: "Source", v: "Meta lead form" },
              { k: "Campaign", v: "Buyers: Riverview new construction" },
              { k: "Buyer agreement", v: "Not signed", to: "Signed", at: 2200 },
              { k: "Stage", v: "Nurture", to: "Active buyer", at: 2200 },
            ]}
            timeline={[
              { icon: "inbox", title: "Lead form from a Riverview ad", when: "Sat 9:12 AM", body: "Asked about builder incentives and community fees." },
              { icon: "chat", title: "Agent texted back", when: "Sat 9:19 AM", tone: "info" },
              { icon: "doc", title: "Written buyer agreement signed", when: "Tue 5:40 PM", tone: "good", tag: "Before touring", at: 2200 },
              { icon: "bolt", title: "Sent to Meta and Google as a conversion", when: "Tue 5:41 PM", tone: "good", tag: "Offline", at: 3000 },
            ]}
            deal={{ label: "Deal", name: "Riverview buyer", stage: "Nurture", to: "Active buyer", at: 2200, lines: [{ k: "Side", v: "Buyer" }, { k: "Source", v: "Paid social" }, { k: "Tours", v: "Sat, 3 homes" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Meta Conversions API", icon: "bolt", color: "#1877f2" }}
            title="Event received: SignedBuyerAgreement"
            lines={[
              { k: "Matched to", v: "Riverview ad set", at: 3200 },
              { k: "Also sent", v: "Google Ads offline import", at: 3500 },
            ]}
            status={{ text: "Received", tone: "good", at: 3800 }}
          />
        ),
        asideAt: 2900,
      },
    ],
  },
};
