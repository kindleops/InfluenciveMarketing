import { Audit } from "../windows/Audit";
import { Listing, RankGrid } from "../windows/Local";
import { Report } from "../windows/Report";
import { Icon } from "../windows/ui";
import { analytics, crawl } from "./combos-seo";
import { localGrid, profileApp, ranks } from "./helpers";
import type { Demo } from "./types";

/*
 * Local SEO for a law firm, a dental practice, a multi-location auto
 * service chain and a foundation repair company. Every business here is
 * fictional; the street plans under the grids are drawn, not real places.
 */

export const LOCAL_DEMOS: Record<string, Demo> = {
  /* A personal injury firm with two offices: categories by practice, replies that disclose nothing. */
  "local-seo/law-firms": {
    tagline: "On the shortlist.",
    label: "Local SEO demonstration: a personal injury firm's map visibility, its profile and its consultations by office",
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
        caption: "Consultations by office",
        duration: 4200,
        view: (
          <Report
            scene="consults"
            app={analytics(["Intake", "Offices"])}
            title="Consultations from local search, as intake recorded them"
            range="Last 6 months"
            filters={["Map and organic", "Qualified by intake"]}
            kpis={[
              { label: "Consultation calls and forms", value: 412, from: 238, delta: "+174" },
              { label: "Signed matters", value: 63, from: 34, delta: "+29" },
              { label: "Median reply to reviews", value: 2, from: 9, suffix: " days", delta: "−7 days", tone: "good" },
            ]}
            chart={{
              label: "Consultations per month",
              series: [38, 40, 44, 52, 61, 68, 72, 77],
              compare: [37, 39, 38, 40, 39, 41, 40, 42],
              compareLabel: "Prior period",
              xs: ["Jun", "Aug", "Oct", "Dec"],
              mark: { i: 2, text: "Marietta profile split out" },
            }}
            table={{
              head: ["Practice area", "Consults", "Signed"],
              rows: [
                { label: "Truck accidents", value: "121", delta: "22" },
                { label: "Car accidents", value: "198", delta: "29" },
                { label: "Wrongful death", value: "41", delta: "8" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A dental practice: categories that match the chairs, a page for implants, insurance facts everywhere. */
  "local-seo/dental-medical-practices": {
    tagline: "Checkups and implants.",
    label: "Local SEO demonstration: a dental practice's profile, its procedure pages and new-patient bookings",
    identity: { mark: "W", name: "Wrenfield Dental", line: "North Park, San Diego", color: "#2c6e8f" },
    scenes: [
      {
        key: "profile",
        label: "Profile",
        caption: "Categories that match the chairs",
        duration: 4800,
        view: (
          <Listing
            app={profileApp()}
            business={{ name: "Wrenfield Dental", rating: "4.9", reviews: "512", address: "30th Street, North Park", hours: "Open today 7 am to 6 pm", phone: "(619) 555-0127" }}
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
        key: "pages",
        label: "Pages",
        caption: "A page for each treatment",
        duration: 4600,
        view: (
          <Audit
            scene="pages"
            plain
            app={crawl(["Treatments", "Dentists", "Insurance"])}
            title="Treatment and dentist pages"
            meta="58 pages read"
            score={{ from: 36, to: 81, label: "Treatments with a page" }}
            rows={[
              { path: "Full-arch implants", kind: "Treatment", issue: "One line on the services page", fix: "Candidates, stages, consult, financing", at: 900, open: "Gap" },
              { path: "Clear aligners", kind: "Treatment", issue: "Copy from the manufacturer", fix: "Written by the practice, with cases", at: 1350, open: "Problem" },
              { path: "Dentist bios", kind: "People", issue: "A dentist who left is still listed", fix: "Synced to the roster", at: 1800, open: "Problem" },
              { path: "Insurance we accept", kind: "Practical", issue: "PDF, last updated two years ago", fix: "A page, matching the profile", at: 2250, open: "Problem" },
              { path: "Emergency appointments", kind: "Treatment", issue: "No same-day booking path", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Practice", items: [{ k: "Chairs", v: "7" }, { k: "Dentists", v: "3" }, { k: "Hygienists", v: "4" }, { k: "Treatments", v: "18" }] }}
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
    ],
  },

  /* A fourteen-location auto service chain: one source of truth, every listing checked, per-market grids. */
  "local-seo/multi-location": {
    tagline: "Fourteen sites, one truth.",
    label: "Local SEO demonstration: a fourteen-location auto service chain's listings, a market grid and actions per location",
    identity: { mark: "G", name: "Gearloft Auto Service", line: "14 shops across Texas", color: "#3d4a5c" },
    scenes: [
      {
        key: "listings",
        label: "Listings",
        caption: "Every location, checked",
        duration: 4600,
        view: (
          <Audit
            scene="listings"
            plain
            app={{ name: "Locations", mark: <Icon name="layers" size={16} />, nav: ["All locations", "Changes", "Owners"] }}
            title="Location data, against the source of truth"
            meta="14 locations · 6 directories"
            score={{ from: 9, to: 14, label: "Locations complete and verified", max: 14 }}
            rows={[
              { path: "Round Rock", kind: "Profile", issue: "Duplicate listing from a past owner", fix: "Merged; reviews kept", at: 900, open: "Problem" },
              { path: "Pflugerville", kind: "Hours", issue: "Saturday hours wrong on 3 directories", fix: "Pushed from the location sheet", at: 1350, open: "Problem" },
              { path: "Katy", kind: "Page", issue: "No location page on the site", fix: "Page with services, bays and staff", at: 1800, open: "Gap" },
              { path: "San Marcos", kind: "Opening", issue: "Opens next month; no listing yet", fix: "On the opening checklist", at: 2250, open: "Planned" },
              { path: "Temple", kind: "Reviews", issue: "Replies average 12 days", fix: "", tone: "warn", open: "Next" },
            ]}
            side={{ title: "Markets", items: [{ k: "Austin", v: "6" }, { k: "Houston", v: "5" }, { k: "Central Texas", v: "3" }, { k: "Owners", v: "Regional managers" }] }}
          />
        ),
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
        caption: "Actions per location",
        duration: 4200,
        view: (
          <Report
            scene="locations"
            app={analytics(["Locations", "Markets"])}
            title="Profile actions per location"
            range="Last 12 weeks"
            filters={["All 14 locations", "Calls, directions, site clicks"]}
            kpis={[
              { label: "Profile actions", value: 21840, from: 15120, delta: "+6,720" },
              { label: "Complete and verified", value: 14, from: 9, suffix: " of 14" },
              { label: "Open duplicates", value: 0, from: 7, delta: "−7", tone: "good" },
            ]}
            chart={{
              label: "Profile actions per week, all locations",
              series: [1210, 1250, 1230, 1300, 1420, 1560, 1690, 1760, 1810, 1850, 1880, 1910],
              compare: [1200, 1210, 1230, 1220, 1240, 1230, 1250, 1260, 1240, 1250, 1270, 1260],
              compareLabel: "Same weeks last year",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Duplicates merged" },
            }}
            table={{
              head: ["Location", "Actions", "Change"],
              rows: [
                { label: "Round Rock", value: "2,240", delta: "+910" },
                { label: "Cedar Park", value: "1,980", delta: "+640" },
                { label: "Katy", value: "1,760", delta: "+820" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A foundation repair company: a service area drawn from the jobs it wants, project pages that prove the work. */
  "local-seo/home-services": {
    tagline: "Before the paid lead.",
    label: "Local SEO demonstration: a foundation repair company's service area, its project pages and booked jobs by town",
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
        caption: "Project pages that prove the work",
        duration: 4600,
        view: (
          <Audit
            scene="projects"
            plain
            app={crawl(["Projects", "Services", "Towns"])}
            title="Project and town pages"
            meta="92 pages read"
            score={{ from: 18, to: 72, label: "Towns with a finished project" }}
            rows={[
              { path: "Overland Park: 1962 ranch", kind: "Project", issue: "Photos only, no write-up", fix: "Cause, piers used, before and after", at: 900, open: "Problem" },
              { path: "Olathe", kind: "Town", issue: "No page; 31 jobs there last year", fix: "Page from those jobs and soils", at: 1350, open: "Gap" },
              { path: "Bowed basement walls", kind: "Service", issue: "Merged into waterproofing", fix: "Its own page with wall anchors", at: 1800, open: "Problem" },
              { path: "Spring thaw checklist", kind: "Seasonal", issue: "Published after the rains", fix: "Scheduled for February", at: 2250, open: "Problem" },
              { path: "Lee's Summit", kind: "Town", issue: "Ranks, but books few jobs", fix: "", tone: "warn", open: "Review" },
            ]}
            side={{ title: "Jobs last year", items: [{ k: "Overland Park", v: "48" }, { k: "Olathe", v: "31" }, { k: "Lenexa", v: "22" }, { k: "Shawnee", v: "19" }] }}
          />
        ),
      },
      {
        key: "jobs",
        label: "Jobs",
        caption: "Organic and ads on one sheet",
        duration: 4200,
        view: (
          <Report
            scene="jobs"
            app={analytics(["Jobs", "Sources"])}
            title="Booked jobs by source and town"
            range="Last 6 months"
            filters={["Organic, map and Local Services", "From the job log"]}
            kpis={[
              { label: "Booked jobs from organic", value: 94, from: 52, delta: "+42" },
              { label: "Average ticket", value: 11800, from: 10400, prefix: "$", delta: "+$1,400" },
              { label: "Reviews per completed job", value: 0.6, from: 0.2, decimals: 1, delta: "+0.4" },
            ]}
            chart={{
              label: "Booked jobs per month, organic",
              series: [8, 9, 11, 13, 15, 17, 18, 20],
              compare: [9, 10, 11, 12, 12, 13, 12, 13],
              compareLabel: "Local Services Ads",
              xs: ["Jun", "Aug", "Oct", "Dec"],
              mark: { i: 2, text: "Project pages live" },
            }}
            table={{
              head: ["Town", "Organic jobs", "Ads jobs"],
              rows: [
                { label: "Overland Park", value: "29", delta: "14" },
                { label: "Olathe", value: "21", delta: "11" },
                { label: "Lenexa", value: "13", delta: "9" },
              ],
            }}
          />
        ),
      },
    ],
  },
};
