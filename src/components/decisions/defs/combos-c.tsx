import { Ads, SearchAd, SideList } from "../windows/Ads";
import { HouseDusk } from "../windows/Art";
import { Note, Phone } from "../windows/Aside";
import { Builder } from "../windows/Builder";
import { Cms } from "../windows/Cms";
import { Doc } from "../windows/Doc";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Schedule } from "../windows/Schedule";
import { Sheet } from "../windows/Sheet";
import { Speed } from "../windows/Speed";
import { Store } from "../windows/Store";
import { Icon, Mark, Mono } from "../windows/ui";
import { adsApp } from "./helpers";
import type { Demo } from "./types";

/*
 * Web design for an orthopedic group, a roofing contractor and a linen
 * brand, and paid media for an urgent care network and a pilates
 * franchise. Each film works in the tools the job runs through (the
 * provider directory and its records, an accessibility and tag review, the
 * site editor and the field service software, a Shopify theme and its
 * redirect map, health-policy copy review, a studio budget sheet) and ends
 * where the owner checks the result: the clinic schedule, the estimate on
 * the calendar, the store's sales, tonight's check-in queue and each
 * studio's report. Every business here is fictional.
 */

const googleAds = (nav = ["Campaigns", "Locations", "Conversions"]) => adsApp("Google Ads", nav);
const editor = { name: "Site editor", mark: <Icon name="layers" size={16} />, nav: ["Pages", "Templates", "Blocks"] };

/** Folded linen on a shelf: the product picture for the linen brand's pages. */
function Linen({ bg = "#ece7df", tones = ["#c9bfae", "#8e9b87", "#e9e3d8", "#b7a48c"] }: { bg?: string; tones?: string[] }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill={bg} />
      <rect y="150" width="320" height="50" fill="#d8d0c3" />
      <rect y="148" width="320" height="4" fill="#c6bcad" />
      <ellipse cx="160" cy="152" rx="96" ry="6" fill="#000" opacity="0.12" />
      {tones.map((c, i) => (
        <g key={c}>
          <rect x={84 + (i % 2) * 6} y={124 - i * 24} width={152} height={24} rx={6} fill={c} />
          <rect x={84 + (i % 2) * 6} y={124 - i * 24 + 17} width={152} height={2} rx={1} fill="#000" opacity="0.08" />
          <path d={`M${92 + (i % 2) * 6} ${130 - i * 24} q 8 4 16 0 t 16 0`} stroke="#fff" strokeOpacity="0.35" strokeWidth="1.4" fill="none" />
        </g>
      ))}
    </svg>
  );
}

export const COMBOS_C: Record<string, Demo> = {
  /* An orthopedic group with four clinics: profiles fed by the provider records, an accessibility and tag review, then online bookings in the clinic schedule. */
  "web-design/healthcare": {
    tagline: "Every profile current.",
    label: "Web design demonstration: an orthopedic group's provider directory fed from its records, an accessibility and tracking review, and online bookings in a clinic schedule",
    identity: { mark: "B", name: "Brayholt Orthopedics", line: "Four clinics · Greenville, South Carolina", color: "#24566b" },
    scenes: [
      {
        key: "directory",
        label: "Directory",
        caption: "Profiles fed by the provider records",
        duration: 5000,
        view: (
          <Cms
            app={{ name: "Site CMS", mark: <Mono ch="B" color="#24566b" /> }}
            site="brayholt.example"
            tree={[
              { label: "Physicians", status: "18" },
              { label: "Sports medicine", depth: 1, on: true, status: "Draft", tone: "warn" },
              { label: "Spine", depth: 1 },
              { label: "Hand and wrist", depth: 1 },
              { label: "Locations", status: "4" },
              { label: "Conditions", status: "36" },
            ]}
            page={{
              kicker: "Physicians · Sports medicine",
              title: "Sports medicine: knees, shoulders and ACL care",
              lines: ["Board-certified orthopedic surgeons seeing new patients in Greer on Tuesdays and in Simpsonville on Thursdays. Referral not required."],
              blocks: ["Physicians here", "Conditions treated", "Plans accepted", "Locations and days", "Book a visit"],
            }}
            fields={[
              { k: "Source", v: "Provider records", mono: true },
              { k: "New patients", v: "Typed: Yes", to: "From scheduling: Yes", at: 1200 },
              { k: "Plans accepted", v: "List from 2024", to: "14, from credentialing", at: 2000 },
              { k: "Locations", v: "Greenville", to: "Greer, Simpsonville", at: 2800 },
            ]}
            publish={{ at: 3800 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Credentialing", icon: "shield", color: "#24566b" }}
            title="Provider record changed · Spine"
            lines={[
              { k: "Panel", v: "Closed to new patients", at: 1800 },
              { k: "Profile", v: "Booking button hidden", tone: "good", at: 2300 },
              { k: "Referrals", v: "Sent to the spine PA clinic", at: 2800 },
            ]}
            status={{ text: "Synced", tone: "good", at: 3200 }}
          />
        ),
        asideAt: 1500,
      },
      {
        key: "access",
        label: "Access",
        caption: "Accessible, and quiet about patients",
        duration: 5000,
        view: (
          <Speed
            scene="access"
            url="brayholt.example/sports-medicine"
            gauges={[
              { label: "Performance", value: 93 },
              { label: "Accessibility", value: 100 },
              { label: "Best practices", value: 96 },
              { label: "SEO", value: 100 },
            ]}
            vitals={[
              { k: "Largest paint", v: "1.9 s", tone: "good" },
              { k: "Interaction", v: "140 ms", tone: "good" },
              { k: "Layout shift", v: "0.02", tone: "good" },
            ]}
            items={[
              { title: "Scheduling reachable by keyboard", detail: "Focus order, labels and errors read aloud", who: "Fixed", tone: "good", at: 1600 },
              { title: "Intake PDF rebuilt as a form", detail: "Screen readers can fill it in", who: "Fixed", tone: "good", at: 2100 },
              { title: "Language assistance notice", detail: "English and 15 languages, linked in the footer", who: "Added", tone: "good", at: 2600 },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Tag review", icon: "lock", color: "#17191d" }}
            title="Reviewed with the privacy officer"
            lines={[
              { k: "Ad pixels on scheduling", v: "Removed", tone: "good", at: 3000 },
              { k: "Session recording on forms", v: "Off", tone: "good", at: 3300 },
              { k: "Condition pages", v: "Page views only", at: 3600 },
            ]}
            status={{ text: "Approved", tone: "good", at: 3900 }}
          />
        ),
        asideAt: 2800,
      },
      {
        key: "bookings",
        label: "Bookings",
        caption: "Booked online, into the clinic day",
        duration: 5000,
        view: (
          <Schedule
            scene="bookings"
            app={{ name: "Clinic schedule", mark: <Icon name="calendar" size={16} />, color: "#24566b" }}
            day="Greer clinic · Tue, Feb 9"
            cols={[
              { name: "Sports medicine", sub: "Surgeon" },
              { name: "Sports medicine", sub: "Physician assistant" },
              { name: "Hand and wrist", sub: "Surgeon" },
              { name: "Imaging", sub: "X-ray, MRI" },
            ]}
            hours={["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"]}
            slots={[
              { col: 0, start: 0, len: 2, title: "New patient · knee", sub: "Booked online", c: 2, at: 1000, cue: true },
              { col: 0, start: 3, len: 2, title: "Post-op visit", sub: "Existing patient", c: 0 },
              { col: 0, start: 6, len: 2, title: "New patient · shoulder", sub: "Booked online", c: 2, at: 2200 },
              { col: 1, start: 0, len: 2, title: "Follow-up", sub: "Booked online", c: 2, at: 1600 },
              { col: 1, start: 4, len: 3, title: "Injection visit", sub: "Referral", c: 0 },
              { col: 2, start: 1, len: 2, title: "Carpal tunnel consult", sub: "Request · records first", c: 3, at: 2800 },
              { col: 2, start: 5, len: 2, title: "Post-op visit", sub: "Existing patient", c: 0 },
              { col: 3, start: 0, len: 1, title: "X-ray, knee", sub: "Before the visit", c: 1, at: 1300 },
              { col: 3, start: 6, len: 1, title: "X-ray, shoulder", sub: "Before the visit", c: 1, at: 2500 },
            ]}
            open={{ label: "Open new-patient slots", from: 11, to: 4 }}
          />
        ),
        aside: (
          <Phone
            contact="Brayholt Orthopedics"
            sub="Appointment text"
            msgs={[
              { text: "You're booked with sports medicine at Greer, Tue 8:00 AM. X-ray first, so please come at 7:45.", at: 1400 },
              { me: true, text: "Do I need a referral?", at: 2400 },
              { text: "Not for this visit. Bring your insurance card.", at: 3300 },
            ]}
          />
        ),
        asideAt: 1100,
      },
    ],
  },

  /* A roofing contractor: pages for the jobs it wants and towns it works, a replacement page that books on a phone, then the estimate in field service. */
  "web-design/home-services": {
    tagline: "Built to book.",
    label: "Web design demonstration: a roofing contractor's service pages in the CMS, a roof replacement page with online booking in the site editor, and the estimate request in its field service software",
    identity: { mark: "D", name: "Darrowfield Roofing", line: "Roofing and gutters · Sacramento, California", color: "#2f4858" },
    scenes: [
      {
        key: "pages",
        label: "Pages",
        caption: "A page per job, license on every one",
        duration: 5000,
        view: (
          <Cms
            app={{ name: "Site CMS", mark: <Mono ch="D" color="#2f4858" /> }}
            site="darrowfieldroofing.example"
            tree={[
              { label: "Services", status: "6" },
              { label: "Roof replacement", depth: 1, on: true, status: "Draft", tone: "warn" },
              { label: "Storm and leak repair", depth: 1 },
              { label: "Gutters", depth: 1 },
              { label: "Towns we work in", status: "9" },
              { label: "Projects", status: "142" },
            ]}
            page={{
              kicker: "Services · Roof replacement",
              title: "Roof replacement in Sacramento County",
              lines: ["Tear-off, decking checked, new underlayment and shingle or tile. Your estimate lists materials, timing and the warranty in writing."],
              art: <HouseDusk glow="#e9b86a" />,
              blocks: ["Hero", "What the job involves", "Projects nearby", "Financing", "Book an estimate", "License and insurance"],
            }}
            fields={[
              { k: "License number", v: "Contact page only", to: "Footer, every page", at: 1200 },
              { k: "Photos", v: "Stock set", to: "37 from local jobs", at: 2000 },
              { k: "Warranty line", v: "Lifetime warranty", to: "Matches the written warranty", at: 2800 },
              { k: "Town pages", v: "24, name swapped", to: "9, with jobs to show", at: 3400 },
            ]}
            publish={{ at: 4100 }}
          />
        ),
      },
      {
        key: "page",
        label: "Page",
        caption: "Booking that reads the real calendar",
        duration: 5200,
        view: (
          <Builder
            app={editor}
            page={{
              brand: { name: "Darrowfield Roofing", color: "#2f4858" },
              nav: ["Roofing", "Gutters", "Projects"],
              h1: "Roof replacement in Sacramento, estimated at your home",
              sub: "Photos from roofs we finished near you, and the license number on every page.",
              cta: "Book an estimate",
              visual: <HouseDusk glow="#e9b86a" />,
              blocks: [
                { title: "Storm and leak repair", body: "Tarped the same day when crews are free." },
                { title: "Financing", body: "Lender terms shown before you apply." },
              ],
              added: { title: "Book an estimate", cells: [{ k: "Thu, Mar 12", v: "8 to 10 AM" }, { k: "Thu, Mar 12", v: "1 to 3 PM", note: "Open" }, { k: "Fri, Mar 13", v: "8 to 10 AM" }] },
            }}
            library={["Hero", "Online booking", "Project gallery", "Financing", "Reviews", "License block"]}
            drag={{ block: "Online booking", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "Service page" }, { k: "Path", v: "/roof-replacement" }, { k: "Booking", v: "Field service, live slots" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "estimate",
        label: "Estimate",
        caption: "Straight into the field service schedule",
        duration: 5000,
        view: (
          <Record
            app={{ name: "Field service", mark: <Icon name="list" size={16} />, color: "#2f4858" }}
            nav={["Schedule", "Requests", "Jobs", "Invoices"]}
            navOn={1}
            person={{ name: "Homeowner, Carmichael", line: "Tile roof · leak over the garage", initials: "CA", color: "#5d7383" }}
            props={[
              { k: "Source", v: "Website · roof replacement page" },
              { k: "Photos", v: "3 uploaded with the request" },
              { k: "Estimator", v: "Unassigned", to: "East county estimator", at: 1300 },
              { k: "Status", v: "Requested", to: "Estimate scheduled", at: 2400 },
            ]}
            timeline={[
              { icon: "calendar", title: "Booked an estimate on the site", when: "Sun 9:14 PM", body: "Thu 8 to 10 AM, from the open slots on the page." },
              { icon: "image", title: "Photos of the leak attached", when: "Sun 9:16 PM", tone: "info", at: 800 },
              { icon: "user", title: "Assigned by town and roof type", when: "Sun 9:16 PM", tone: "info", at: 1300 },
              { icon: "check", title: "Estimate visit confirmed", when: "Mon 7:30 AM", tone: "good", tag: "Scheduled", at: 2400 },
            ]}
            deal={{ label: "Request", name: "Tile roof replacement", stage: "Requested", to: "Estimate set", at: 2400, lines: [{ k: "Town", v: "Carmichael" }, { k: "Roof", v: "Concrete tile, 1987" }, { k: "Source", v: "Website" }] }}
          />
        ),
        aside: (
          <Phone
            contact="Darrowfield Roofing"
            sub="Estimate confirmation"
            msgs={[
              { text: "Your estimate is Thu between 8 and 10 AM. Our estimator will text when on the way.", at: 2700 },
              { me: true, text: "Thanks. The leak is over the garage.", at: 3400 },
              { text: "Noted on the job, with your photos.", at: 4000 },
            ]}
          />
        ),
        asideAt: 2500,
      },
    ],
  },

  /* A linen brand moving to Shopify: one product template built from data, every old URL redirected, then sales on phones. */
  "web-design/ecommerce": {
    tagline: "Product pages first.",
    label: "Web design demonstration: a linen brand's product template in the Shopify theme editor, its redirect map from WooCommerce, and sales after launch",
    identity: { mark: "S", name: "Selvane", line: "Linen bedding · selvane.example", color: "#55634f" },
    scenes: [
      {
        key: "template",
        label: "Template",
        caption: "One template, the whole catalog",
        duration: 5200,
        view: (
          <Builder
            app={{ name: "Shopify · theme editor", mark: <Mark slug="shopify" size={16} />, nav: ["Templates", "Sections", "Theme settings"] }}
            page={{
              brand: { name: "Selvane", color: "#55634f" },
              nav: ["Bedding", "Bath", "Fabric guide"],
              h1: "Washed linen duvet cover",
              sub: "European flax, stone-washed. Seven colors, four sizes, delivered in two to four days.",
              cta: "Add to cart",
              visual: <Linen />,
              blocks: [
                { title: "Fabric and care", body: "Washed linen. Machine wash warm." },
                { title: "Returns", body: "Free returns on unused bedding." },
              ],
              added: { title: "Size guide", cells: [{ k: "Full / Queen", v: "90 × 92 in" }, { k: "King", v: "106 × 92 in", note: "Most bought" }, { k: "Cal King", v: "110 × 96 in" }] },
            }}
            library={["Product info", "Variant picker", "Size guide", "Fabric and care", "Reviews", "Complete the bed"]}
            drag={{ block: "Size guide", at: 1100 }}
            phoneAt={2400}
            settings={[{ k: "Template", v: "product.bedding" }, { k: "Sizes from", v: "Metafields" }, { k: "Applies to", v: "46 products" }]}
            publishAt={3600}
          />
        ),
      },
      {
        key: "redirects",
        label: "Redirects",
        caption: "Every old URL, mapped before the switch",
        duration: 5000,
        view: (
          <Sheet
            title="selvane.example · WooCommerce to Shopify"
            head={["Old URL", "New URL", "Status", "Visits, 90 days"]}
            widths={["minmax(0, 1.3fr)", "minmax(0, 1.4fr)", "minmax(0, 0.6fr)", "minmax(0, 0.8fr)"]}
            wide={[3]}
            rows={[
              ["/product/linen-duvet", "/products/linen-duvet", { v: "404", to: "301", at: 1000, tone: "good", cue: true }, "9,410"],
              ["/product-category/sheets", "/collections/sheets", { v: "404", to: "301", at: 1500, tone: "good" }, "6,270"],
              ["/shop/?color=sage", "/collections/bedding", { v: "404", to: "301", at: 2000, tone: "good" }, "1,180"],
              ["/how-to-wash-linen", "/blogs/journal/how-to-wash-linen", { v: "404", to: "301", at: 2500, tone: "good" }, "4,860"],
              ["/product/linen-throw-old", { v: "none", to: "/collections/throws", at: 3000 }, { v: "404", to: "301", at: 3000, tone: "good" }, "320"],
            ]}
            formulas={[
              { cell: "B2", text: "/products/ + handle, matched on SKU", at: 0 },
              { cell: "C2", text: "301 · permanent, page to page", at: 1000 },
              { cell: "B6", text: "Discontinued: closest collection, not the home page", at: 3000 },
            ]}
            tabs={["Products", "Collections", "Blog", "Images"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Search Console", icon: "search", color: "#1a73e8" }}
            title="After the switch"
            lines={[
              { k: "Old URLs tested", v: "1,284 of 1,284", tone: "good", at: 3300 },
              { k: "Not found errors", v: "0", tone: "good", at: 3600 },
              { k: "Sitemap", v: "Submitted", at: 3900 },
            ]}
            status={{ text: "Indexing", tone: "good", at: 4200 }}
          />
        ),
        asideAt: 3100,
      },
      {
        key: "sales",
        label: "Sales",
        caption: "Product pages that sell on a phone",
        duration: 4800,
        view: (
          <Store
            scene="sales"
            store="Selvane"
            range="12 weeks since launch"
            kpis={[
              { label: "Orders on phones", value: 3420, from: 2160 },
              { label: "Average order", value: 214, from: 196, prefix: "$" },
              { label: "Sales", value: 731800, from: 486200, prefix: "$" },
            ]}
            breakdown={{
              title: "Sales by device",
              rows: [
                { label: "Phone", value: "$446,400", share: 0.78, at: 700, hot: true },
                { label: "Desktop", value: "$241,500", share: 0.42 },
                { label: "Tablet", value: "$43,900", share: 0.08 },
              ],
            }}
            list={{
              title: "Top product pages",
              head: ["Product", "Orders"],
              rows: [
                { label: "Washed linen duvet cover", sub: "/products/linen-duvet", value: "1,120", at: 1500 },
                { label: "Linen sheet set", sub: "/products/linen-sheet-set", value: "960", at: 1700 },
                { label: "Waffle bath towels", sub: "/products/waffle-towels", value: "540", at: 1900 },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Accessibility check", icon: "eye", color: "#55634f" }}
            title="Cart and checkout"
            lines={[
              { k: "Cart drawer", v: "Keyboard and screen reader", tone: "good", at: 2400 },
              { k: "Color swatches", v: "Named, not only shown", tone: "good", at: 2700 },
              { k: "Apps removed", v: "4, rebuilt in the theme", at: 3000 },
            ]}
            status={{ text: "Passed", tone: "good", at: 3400 }}
          />
        ),
        asideAt: 2200,
      },
    ],
  },

  /* An urgent care network: copy through the health ad rules, campaigns with no health-based audiences, then tonight's check-ins following the waits. */
  "paid-media/healthcare": {
    tagline: "Ads follow the wait.",
    label: "Paid media demonstration: an urgent care network's ad copy in health-policy review, its Google Ads campaigns without health audiences, and tonight's online check-ins by clinic",
    identity: { mark: "B", name: "Bexmoor Urgent Care", line: "Six clinics · San Antonio, Texas", color: "#1f5a73" },
    scenes: [
      {
        key: "copy",
        label: "Ad copy",
        caption: "Checked against the health ad rules",
        duration: 5200,
        view: (
          <Doc
            title="Winter ads · search and social"
            app="Docs · ad copy for review"
            blocks={[
              { kind: "meta", runs: ["For review by the medical director and privacy officer · Google and Meta health policies"] },
              { kind: "h2", runs: ["Meta · primary text"] },
              { kind: "p", runs: [{ del: "Got the flu? We'll have you better fast.", at: 1100 }, { ins: "Walk-in care for flu, colds and minor injuries, open until 9 PM.", at: 1300 }] },
              { kind: "h2", runs: ["Search · headline"] },
              { kind: "p", runs: [{ del: "No Wait, Ever", at: 2000 }, { ins: "See Live Wait Times", at: 2200 }, " | Bexmoor Urgent Care"] },
              { kind: "h2", runs: ["Search · description"] },
              { kind: "p", runs: ["X-rays and stitches at all six clinics. ", { del: "Cures sinus infections fast.", at: 2900 }, { ins: "Check in online, then wait at home.", at: 3100 }] },
            ]}
            comments={[
              { who: "Medical director", color: "#d6e4ea", role: "Reviewer", text: "Meta won't run ads that imply the viewer is ill. Say what we treat.", at: 900, resolve: 1800 },
              { who: "Medical director", color: "#d6e4ea", role: "Reviewer", text: "Waits pass an hour on busy nights. Point to the live times instead.", at: 1800, resolve: 2700 },
              { who: "Medical director", color: "#d6e4ea", role: "Reviewer", text: "No outcome claims. Online check-in is true; approved with these edits.", at: 2700, resolve: 3700 },
            ]}
          />
        ),
      },
      {
        key: "campaigns",
        label: "Campaigns",
        caption: "No health audiences, check-ins as the goal",
        duration: 4800,
        view: (
          <Ads
            scene="campaigns"
            app={googleAds()}
            account="Bexmoor · San Antonio"
            columns={["Goal", "Check-ins", "Cost"]}
            total={{ label: "Cost per patient visit", value: 41, from: 68, prefix: "$", at: 2200 }}
            campaigns={[
              { name: "Search: urgent care near me", type: "Search · six clinic radiuses", on: true, budget: "$520/day", goal: "Calls", result: "1,140", cost: "$14,600", edit: { at: 1000, field: "goal", to: "Online check-ins" }, note: "Counts a check-in sent from the server: clinic and time, never the reason for the visit." },
              { name: "Search: occupational health", type: "Search · employers", on: true, budget: "$110/day", goal: "Employer inquiries", result: "38", cost: "$3,100" },
              { name: "Search: sports physicals", type: "Search · seasonal", on: true, budget: "$60/day", goal: "Online check-ins", result: "212", cost: "$1,700" },
              { name: "Display: remarketing, symptom pages", type: "Display · audience list", on: true, budget: "$90/day", goal: "Clicks", result: "4", cost: "$2,600", flip: 1700 },
            ]}
            side={
              <SideList
                title="Health policy settings"
                items={[
                  { k: "Remarketing from health pages", v: "Off", tone: "good", at: 1800 },
                  { k: "Health-based audiences", v: "Not allowed", tone: "warn" },
                  { k: "Conversion source", v: "Server, click ID only", tone: "info", at: 2400 },
                  { k: "Visit reason shared", v: "Never", tone: "good", at: 2800 },
                ]}
              />
            }
          />
        ),
      },
      {
        key: "tonight",
        label: "Tonight",
        caption: "Bids follow the shortest wait",
        duration: 5200,
        view: (
          <Schedule
            scene="tonight"
            app={{ name: "Check-in queue", mark: <Mono ch="B" color="#1f5a73" />, color: "#1f5a73" }}
            day="Tonight · Mon, Jan 12"
            cols={[
              { name: "Stone Oak", sub: "Wait 15 min" },
              { name: "Alamo Heights", sub: "Wait 25 min" },
              { name: "Westover Hills", sub: "Wait 30 min" },
              { name: "Medical Center", sub: "Wait 80 min" },
            ]}
            hours={["5 PM", "6 PM", "7 PM", "8 PM", "9 PM"]}
            slots={[
              { col: 0, start: 0, len: 1, title: "Online check-in", sub: "Ad · urgent care near me", c: 2, at: 1000, cue: true },
              { col: 0, start: 2, len: 1, title: "Online check-in", sub: "Ad · urgent care near me", c: 2, at: 2000 },
              { col: 0, start: 4, len: 1, title: "Walk-in", sub: "Lobby", c: 0 },
              { col: 1, start: 1, len: 1, title: "Online check-in", sub: "Ad · sports physical", c: 2, at: 1500 },
              { col: 1, start: 3, len: 2, title: "Walk-in", sub: "Lobby", c: 0 },
              { col: 2, start: 0, len: 2, title: "Drug screen", sub: "Employer account", c: 1 },
              { col: 2, start: 5, len: 1, title: "Online check-in", sub: "Ad · urgent care near me", c: 2, at: 2600 },
              { col: 3, start: 0, len: 3, title: "Walk-ins", sub: "Lobby full", c: 3 },
              { col: 3, start: 4, len: 2, title: "Walk-ins", sub: "Lobby full", c: 3 },
            ]}
            open={{ label: "Longest wait, minutes", from: 80, to: 35 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Wait-time rule", icon: "clock", color: "#1f5a73" }}
            title="Bids follow tonight's waits"
            lines={[
              { k: "Medical Center, 80 min", v: "Bids lowered", tone: "warn", at: 1300 },
              { k: "Stone Oak, 15 min", v: "Bids raised", tone: "good", at: 1900 },
              { k: "Health data used", v: "None", tone: "good", at: 2500 },
            ]}
            status={{ text: "Running", tone: "good", at: 2900 }}
          />
        ),
        asideAt: 900,
      },
    ],
  },

  /* A pilates franchise: budgets by studio from the ad fund and open slots, one account for the brand, then each studio's results for its owner. */
  "paid-media/multi-location": {
    tagline: "Studio by studio.",
    label: "Paid media demonstration: a pilates franchise's budget sheet by studio, its Google Ads account across 31 studios, and results by studio shared with each owner",
    identity: { mark: "K", name: "Kinroth Pilates", line: "31 studios · Texas and Oklahoma", color: "#6e4256" },
    scenes: [
      {
        key: "budgets",
        label: "Budgets",
        caption: "Set by the ad fund and open classes",
        duration: 5000,
        view: (
          <Sheet
            title="Kinroth · paid budget by studio, March"
            head={["Studio", "Ad fund", "Open intro slots", "Budget per day"]}
            widths={["minmax(0, 1.5fr)", "minmax(0, 0.8fr)", "minmax(0, 0.9fr)", "minmax(0, 0.9fr)"]}
            wide={[2]}
            rows={[
              ["Frisco", "$1,400", "62", { v: "$48", to: "$61", at: 1100, tone: "good", cue: true }],
              ["Plano · Legacy", "$1,400", "9", { v: "$48", to: "$22", at: 1600, tone: "warn" }],
              ["Austin · Mueller", "$1,400", "41", { v: "$48", to: "$52", at: 2100 }],
              ["Edmond", "$1,400", "57", { v: "$48", to: "$58", at: 2600, tone: "good" }],
              ["Tulsa · Brookside, opens Apr 6", "Pre-sale", "120", { v: "$0", to: "$70", at: 3100, tone: "good" }],
            ]}
            total={["All 31 studios", "$43,400", "1,486", { v: "$1,488", to: "$1,540", at: 3400, bold: true }]}
            formulas={[
              { cell: "D2", text: "=ROUND(fund_day * MIN(1.3, C2 / target), 0) + local_spend", at: 0 },
              { cell: "D3", text: "Schedule full until April: fund held for later", at: 1600 },
              { cell: "D6", text: "Pre-opening: founding member sign-ups", at: 3100 },
            ]}
            tabs={["By studio", "Local spend", "Openings"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Franchise portal", icon: "users", color: "#6e4256" }}
            title="Plano · Legacy owner"
            lines={[
              { k: "Schedule", v: "Full until April", at: 1800 },
              { k: "Budget", v: "Lowered, fund kept for April", at: 2200 },
            ]}
            status={{ text: "Agreed", tone: "good", at: 2700 }}
          />
        ),
        asideAt: 1500,
      },
      {
        key: "campaigns",
        label: "Campaigns",
        caption: "One account, a radius per studio",
        duration: 4800,
        view: (
          <Ads
            scene="campaigns"
            app={googleAds(["Campaigns", "Locations", "Budgets"])}
            account="Kinroth · all studios"
            columns={["Goal", "First classes", "Cost"]}
            total={{ label: "Cost per first class", value: 38, from: 64, prefix: "$", at: 2200 }}
            campaigns={[
              { name: "Search: pilates near me, by studio", type: "Search · 31 radiuses", on: true, budget: "$940/day", goal: "Leads", result: "2,860", cost: "$27,900", edit: { at: 1000, field: "goal", to: "First class attended" }, note: "Each studio's radius and budget come from the sheet; bids learn from classes attended." },
              { name: "Search: brand, all studios", type: "Search · location assets", on: true, budget: "$180/day", goal: "First class booked", result: "1,320", cost: "$5,100" },
              { name: "Pre-opening: Tulsa Brookside", type: "Search and Meta · founding members", on: true, budget: "$70/day", goal: "Pre-sale sign-ups", result: "84", cost: "$1,960" },
              { name: "Plano owner's account: brand terms", type: "Search · separate account", on: true, budget: "$40/day", goal: "Clicks", result: "61", cost: "$1,240", flip: 1700 },
            ]}
            side={
              <SearchAd
                host="kinroth.example/frisco"
                headline="Pilates in Frisco | Kinroth Pilates Frisco Studio"
                lines="Reformer classes near Stonebriar. Book an intro class at the Frisco studio."
                sitelinks={["Intro class", "Class schedule", "Frisco studio"]}
              />
            }
          />
        ),
      },
      {
        key: "studios",
        label: "Studios",
        caption: "Each owner sees their own studio",
        duration: 4800,
        view: (
          <Report
            scene="studios"
            app={{ name: "Location report", mark: <Icon name="chart" size={16} />, nav: ["Studios", "Markets", "Openings"] }}
            title="First classes from paid, by studio"
            range="Last 90 days"
            filters={["Paid search and social", "All 31 studios"]}
            kpis={[
              { label: "First classes attended", value: 2140, from: 1380, delta: "+760", tone: "good" },
              { label: "Cost per first class", value: 38, from: 64, prefix: "$", delta: "−$26", tone: "good" },
              { label: "Studios with full schedules", value: 2, from: 7, delta: "−5" },
            ]}
            chart={{
              label: "First classes attended",
              series: [118, 121, 117, 126, 140, 158, 171, 183, 190, 198, 204, 211],
              compare: [118, 115, 120, 117, 121, 118, 122, 119, 121, 120, 123, 121],
              compareLabel: "Metro-wide budgets, before",
              xs: ["Dec", "Jan", "Feb"],
              mark: { i: 4, text: "Budgets set by studio" },
            }}
            table={{
              head: ["Studio", "First classes", "Cost each"],
              rows: [
                { label: "Frisco", value: "212", delta: "$31" },
                { label: "Edmond", value: "188", delta: "$34" },
                { label: "Austin · Mueller", value: "164", delta: "$41" },
              ],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Franchise portal", icon: "users", color: "#6e4256" }}
            title="Frisco studio · paid results"
            lines={[
              { k: "First classes", v: "212" },
              { k: "Cost per first class", v: "$31" },
              { k: "Other studios' figures", v: "Not shown", tone: "good", at: 2600 },
            ]}
            status={{ text: "Shared with owner", tone: "good", at: 3000 }}
          />
        ),
        asideAt: 2300,
      },
    ],
  },
};
