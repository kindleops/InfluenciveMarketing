import { HouseDusk } from "../windows/Art";
import { Invite, Note, Phone } from "../windows/Aside";
import { Cms } from "../windows/Cms";
import { Listing, RankGrid } from "../windows/Local";
import { Perf } from "../windows/Perf";
import { Record } from "../windows/Record";
import { Sheet } from "../windows/Sheet";
import { Icon, Mono } from "../windows/ui";
import { localGrid, profileApp, ranks } from "./helpers";
import type { Demo } from "./types";

/*
 * Local SEO for four kinds of business, each closing in the place its owner
 * would check: the intake system for a law firm, Business Profile
 * Performance for a practice, a franchise and a contractor. Every business
 * here is fictional.
 */

export const LOCAL_DEMOS: Record<string, Demo> = {
  /* A personal injury firm with two offices: the county grid, a careful review reply, then the consult in intake. */
  "local-seo/law-firms": {
    tagline: "On the shortlist.",
    label: "Local SEO demonstration: a law firm's map visibility, its profile and a consultation in intake",
    identity: { mark: "V", name: "Vantreece & Orme", line: "Personal injury · Atlanta and Marietta", color: "#4a2f2a" },
    scenes: [
      {
        key: "map",
        label: "Map",
        caption: "Visible across the county",
        duration: 4400,
        view: (
          <RankGrid
            scene="map"
            app={localGrid()}
            keyword="truck accident lawyer"
            area="Cobb County, Georgia"
            before={ranks(11, 2.2, 3, 16)}
            after={ranks(2, 1.2, 3, 16)}
            at={700}
            keywords={["truck accident lawyer", "car accident attorney", "personal injury lawyer", "wrongful death attorney"]}
            summary={{ label: "Grid points in the top three", from: 2, to: 19 }}
          />
        ),
      },
      {
        key: "profile",
        label: "Profile",
        caption: "A reply that discloses nothing",
        duration: 4800,
        view: (
          <Listing
            app={profileApp()}
            business={{ name: "Vantreece & Orme, Injury Lawyers", rating: "4.9", reviews: "284", address: "Marietta Square office", hours: "Open 24 hours for new cases", phone: "(770) 555-0182" }}
            categories={["Personal injury attorney", "Trucking accident attorney"]}
            add={{ label: "Wrongful death attorney", at: 900 }}
            fields={[{ k: "Office", v: "Marietta profile verified", was: "Shared the Atlanta address", at: 1400 }]}
            review={{
              who: "Client, Marietta",
              stars: 5,
              text: "They explained every step after my crash on I-75 and returned every call the same day.",
              reply: "Thank you for taking the time to write this. We are glad the process felt clear.",
              checks: ["Confirms no attorney-client relationship", "No case details", "No promise of results"],
              at: 2100,
            }}
          />
        ),
      },
      {
        key: "consults",
        label: "Consults",
        caption: "A map call, logged in intake",
        duration: 5000,
        view: (
          <Record
            app={{ name: "Intake", mark: <Mono ch="V" color="#4a2f2a" />, color: "#3a2622" }}
            person={{ name: "Caller ending 0147", line: "Truck collision · Cobb County", initials: "07", color: "#7a5a52" }}
            props={[
              { k: "Source", v: "Google Business Profile · call" },
              { k: "Office", v: "Marietta" },
              { k: "Conflict check", v: "Pending", to: "Clear", at: 2000 },
              { k: "Consult", v: "Not booked", to: "Thu 10:00 AM", at: 2900 },
            ]}
            timeline={[
              { icon: "phone", title: "Call from the Marietta profile", when: "9:12 AM", body: "Searched “truck accident lawyer marietta”, called from the map result." },
              { icon: "doc", title: "Intake questions completed", when: "9:26 AM", tone: "info", at: 1100 },
              { icon: "shield", title: "Conflict check cleared", when: "9:40 AM", tone: "good", tag: "Clear", at: 2000 },
              { icon: "calendar", title: "Consultation booked with an attorney", when: "9:44 AM", tone: "good", at: 2900 },
            ]}
            deal={{ label: "Matter", name: "Truck collision · Cobb County", stage: "New inquiry", to: "Consult booked", at: 2900, lines: [{ k: "Office", v: "Marietta" }, { k: "Source", v: "Local search" }, { k: "Statute check", v: "Done" }] }}
          />
        ),
        aside: (
          <Invite title="Consultation · truck collision" when="Thu, Oct 8 · 10:00 to 10:45 AM" where="Marietta office" who={["Attorney on intake", "Paralegal"]} at={3300} />
        ),
        asideAt: 2700,
      },
    ],
  },

  /* A dental practice: categories that match the chairs, implants visible on the grid, then calls and bookings from the profile. */
  "local-seo/dental-medical-practices": {
    tagline: "Checkups and implants.",
    label: "Local SEO demonstration: a dental practice's profile, implant visibility on the grid and profile performance",
    identity: { mark: "M", name: "Mirabeck Dental", line: "North Park, San Diego", color: "#2c6e8f" },
    scenes: [
      {
        key: "profile",
        label: "Profile",
        caption: "Categories that match the chairs",
        duration: 4800,
        view: (
          <Listing
            app={profileApp()}
            business={{ name: "Mirabeck Dental", rating: "4.9", reviews: "512", address: "30th Street, North Park", hours: "Open today 7 am to 6 pm", phone: "(619) 555-0127" }}
            categories={["Dentist", "Cosmetic dentist"]}
            add={{ label: "Dental implants periodontist", at: 900 }}
            fields={[
              { k: "Insurance", v: "12 PPO plans listed", was: "Not listed", at: 1400 },
              { k: "Booking", v: "New-patient link to online scheduling", was: "Phone only", at: 1800 },
            ]}
            review={{
              who: "Patient, North Park",
              stars: 5,
              text: "My implant consult was clear about the steps and the cost before anything started.",
              reply: "Thank you for the kind words. We are glad the consultation answered your questions.",
              checks: ["No treatment details repeated", "No confirmation they are a patient", "Signed by the office"],
              at: 2300,
            }}
          />
        ),
      },
      {
        key: "map",
        label: "Map",
        caption: "Visible for implants, not only cleanings",
        duration: 4400,
        view: (
          <RankGrid
            scene="map"
            app={localGrid()}
            keyword="dental implants"
            area="Central San Diego"
            before={ranks(12, 2.0, 5)}
            after={ranks(2, 1.3, 5)}
            at={700}
            keywords={["dental implants", "dentist near me", "emergency dentist", "invisalign dentist"]}
            summary={{ label: "Grid points in the top three", from: 1, to: 17 }}
          />
        ),
      },
      {
        key: "calls",
        label: "Calls",
        caption: "Calls and bookings from the profile",
        duration: 4800,
        view: (
          <Perf
            scene="calls"
            name="Mirabeck Dental"
            range="Last 6 months"
            total={{ label: "Profile interactions", value: 2486, from: 1312 }}
            splits={[
              { icon: "phone", label: "Calls", value: 1142, from: 610, on: true },
              { icon: "calendar", label: "Bookings", value: 318, from: 96 },
              { icon: "pin", label: "Directions", value: 704, from: 455 },
              { icon: "globe", label: "Website", value: 322, from: 151 },
            ]}
            bars={[{ v: 120 }, { v: 134 }, { v: 151 }, { v: 189 }, { v: 236 }, { v: 312 }]}
            months={["Oct", "Nov", "Dec", "Jan", "Feb", "Mar"]}
            searches={[
              { term: "dentist north park", count: "4,210" },
              { term: "dental implants san diego", count: "1,880", at: 1600 },
              { term: "emergency dentist near me", count: "1,240", at: 1800 },
              { term: "invisalign north park", count: "690", at: 2000 },
            ]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Practice schedule", icon: "calendar", color: "#2c6e8f" }}
            title="New patient booked from Google"
            lines={[
              { k: "Visit", v: "Implant consult" },
              { k: "When", v: "Fri 2:30 PM, Op 3" },
              { k: "Source", v: "Business Profile · Book", tone: "good" },
            ]}
            status={{ text: "Confirmed", tone: "good", at: 2600 }}
          />
        ),
        asideAt: 2100,
      },
    ],
  },

  /* Fourteen auto service shops: one source of truth for location data, the grid for one market, then every location's actions. */
  "local-seo/multi-location": {
    tagline: "Fourteen shops, one truth.",
    label: "Local SEO demonstration: an auto service chain's location data, a market grid and performance by location",
    identity: { mark: "G", name: "Gearloft Auto Service", line: "14 shops across Texas", color: "#3d4a5c" },
    scenes: [
      {
        key: "listings",
        label: "Listings",
        caption: "One sheet, pushed to every profile",
        duration: 5000,
        view: (
          <Sheet
            title="Gearloft locations · source of truth"
            head={["Shop", "Hours (Sat)", "Primary category", "Phone"]}
            widths={["minmax(0, 1.4fr)", "minmax(0, 1fr)", "minmax(0, 1.3fr)", "minmax(0, 1fr)"]}
            wide={[3]}
            rows={[
              ["Austin · Burnet Rd", "8 AM–4 PM", "Auto repair shop", "(512) 555-0114"],
              ["Austin · South Lamar", { v: "Closed", to: "8 AM–4 PM", at: 1100, cue: true }, "Auto repair shop", "(512) 555-0126"],
              ["Round Rock", "8 AM–2 PM", { v: "Car dealer", to: "Brake shop", at: 1700, tone: "good" }, "(512) 555-0131"],
              ["San Marcos", "8 AM–4 PM", "Auto repair shop", { v: "(800) 555-0100", to: "(512) 555-0142", at: 2300 }],
              ["Houston · Heights", "8 AM–4 PM", "Auto repair shop", "(713) 555-0157"],
              ["Houston · Katy", { v: "8 AM–6 PM", to: "8 AM–4 PM", at: 2900 }, "Oil change service", "(281) 555-0163"],
            ]}
            formulas={[
              { cell: "B3", text: "8 AM–4 PM", at: 1100 },
              { cell: "C4", text: "Brake shop", at: 1700 },
              { cell: "D5", text: "(512) 555-0142  · local number, not the call center", at: 2300 },
            ]}
            tabs={["Locations", "Holiday hours", "Change log"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Business Profile · bulk update", icon: "pin", color: "#1e8e3e" }}
            title="14 profiles synced from the sheet"
            lines={[
              { k: "Fields changed", v: "9", at: 3000 },
              { k: "Edits by others", v: "2 reverted", at: 3300 },
            ]}
            status={{ text: "Published", tone: "good", at: 3600 }}
          />
        ),
        asideAt: 2600,
      },
      {
        key: "grid",
        label: "Grid",
        caption: "One market, block by block",
        duration: 4400,
        view: (
          <RankGrid
            scene="grid"
            app={localGrid(["Markets", "Locations", "Keywords"])}
            keyword="brake repair near me"
            area="North Austin market"
            before={ranks(8, 2.1, 7, 10)}
            after={ranks(2, 1.0, 7, 10)}
            at={700}
            keywords={["brake repair near me", "oil change", "state inspection", "check engine light"]}
            summary={{ label: "Grid points in the top three", from: 6, to: 24 }}
          />
        ),
      },
      {
        key: "locations",
        label: "Locations",
        caption: "Every shop's calls and directions",
        duration: 4800,
        view: (
          <Perf
            scene="locations"
            name="Gearloft Auto Service · 14 locations"
            range="Last 3 months"
            total={{ label: "Profile interactions, all locations", value: 18420, from: 12760 }}
            splits={[
              { icon: "phone", label: "Calls", value: 7120, from: 4980, on: true },
              { icon: "pin", label: "Directions", value: 8460, from: 6120 },
              { icon: "globe", label: "Website", value: 2190, from: 1410 },
              { icon: "calendar", label: "Bookings", value: 650, from: 250 },
            ]}
            bars={[{ v: 3900 }, { v: 4100 }, { v: 4300 }, { v: 4900 }, { v: 5400 }, { v: 5900 }]}
            months={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]}
            locations={{
              head: ["Shop", "Calls", "Directions"],
              rows: [
                { name: "Austin · South Lamar", a: "612", b: "540", to: "781", at: 1800 },
                { name: "Round Rock", a: "588", b: "702" },
                { name: "San Marcos", a: "431", b: "390", to: "512", at: 2400 },
                { name: "Houston · Katy", a: "702", b: "866" },
                { name: "Houston · Heights", a: "655", b: "731" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A foundation repair contractor: an area drawn from the jobs it wants, project pages that prove the work, then the profile's calls. */
  "local-seo/home-services": {
    tagline: "Before the paid lead.",
    label: "Local SEO demonstration: a foundation contractor's service area, a project page and profile performance",
    identity: { mark: "S", name: "Steadfoot Foundation Repair", line: "Kansas City metro", color: "#5a4632" },
    scenes: [
      {
        key: "area",
        label: "Area",
        caption: "Drawn from the jobs you want",
        duration: 4400,
        view: (
          <RankGrid
            scene="area"
            app={localGrid()}
            keyword="foundation repair"
            area="Johnson County, Kansas"
            before={ranks(13, 1.8, 9, 18)}
            after={ranks(2, 1.4, 9, 18)}
            at={700}
            keywords={["foundation repair", "basement waterproofing", "pier installation", "bowed basement wall"]}
            summary={{ label: "Grid points in the top three", from: 0, to: 15 }}
          />
        ),
      },
      {
        key: "projects",
        label: "Projects",
        caption: "A finished job, as a page",
        duration: 5000,
        view: (
          <Cms
            app={{ name: "WordPress", mark: <Icon name="globe" size={16} /> }}
            site="steadfoot.example"
            tree={[
              { label: "Services", status: "6" },
              { label: "Projects", status: "38" },
              { label: "Overland Park, pier install", depth: 1, on: true, status: "Draft", tone: "warn" },
              { label: "Lee's Summit, wall bracing", depth: 1 },
              { label: "Olathe, crawl space", depth: 1 },
            ]}
            page={{
              kicker: "Project · Overland Park, Kansas",
              title: "Settling corner on a 1978 split-level, stabilized with 11 steel piers",
              lines: ["Cracks over the garage door and a sticking back door. Piers driven to load-bearing strata, then the corner lifted back toward level.", "Crew of four, permit pulled with the city, done in three days."],
              art: <HouseDusk glow="#e9b866" />,
            }}
            fields={[
              { k: "URL", v: "/projects/overland-park-piers", mono: true },
              { k: "Linked from", v: "None", to: "/overland-park, /services/piers", at: 1500 },
              { k: "Photos", v: "0", to: "6, with alt text", at: 2300 },
              { k: "Post to profile", v: "No", to: "Yes, as an update", at: 3100 },
            ]}
            publish={{ at: 3900 }}
          />
        ),
      },
      {
        key: "calls",
        label: "Calls",
        caption: "Calls from the profile, not a lead seller",
        duration: 4800,
        view: (
          <Perf
            scene="calls"
            name="Steadfoot Foundation Repair"
            range="Last 6 months"
            total={{ label: "Profile interactions", value: 1384, from: 702 }}
            splits={[
              { icon: "phone", label: "Calls", value: 611, from: 284, on: true },
              { icon: "globe", label: "Website", value: 402, from: 210 },
              { icon: "chat", label: "Messages", value: 96, from: 31 },
              { icon: "pin", label: "Directions", value: 275, from: 177 },
            ]}
            bars={[{ v: 58 }, { v: 66 }, { v: 81 }, { v: 97 }, { v: 133 }, { v: 176 }]}
            months={["Apr", "May", "Jun", "Jul", "Aug", "Sep"]}
            searches={[
              { term: "foundation repair overland park", count: "2,310" },
              { term: "foundation repair near me", count: "1,960" },
              { term: "basement wall cracks kansas city", count: "880", at: 1700 },
              { term: "pier and beam repair", count: "540", at: 1900 },
            ]}
          />
        ),
        aside: (
          <Phone
            contact="Homeowner, Olathe"
            sub="Message from Google"
            msgs={[
              { text: "Saw your Overland Park pier project. Our garage corner is doing the same thing. Can someone look?", at: 1500 },
              { me: true, text: "Yes. We can inspect Thursday morning. What's the address?", at: 2700 },
            ]}
          />
        ),
        asideAt: 1200,
      },
    ],
  },
};
