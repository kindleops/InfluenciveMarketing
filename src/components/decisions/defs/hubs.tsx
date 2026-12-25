import { StillLife } from "../windows/Art";
import { Note, Stat } from "../windows/Aside";
import { Board } from "../windows/Board";
import { Chat } from "../windows/Chat";
import { Cms } from "../windows/Cms";
import { Doc } from "../windows/Doc";
import { Record } from "../windows/Record";
import { Schedule } from "../windows/Schedule";
import { Sheet } from "../windows/Sheet";
import { Icon } from "../windows/ui";
import type { Demo } from "./types";

/*
 * The four indexes' own films. None reuses a child page's scene: each shows
 * the decision the index helps with, in the tool a team would make it in.
 * They name no business; the people are roles, and the figures are working
 * data for the illustration.
 */

const YOU = "#d9d4ca";
const THEM = "#cfdcea";
const THIRD = "#e3d6e8";

/* /solutions: an inquiry matched to a system, then that system's outline. */
export const SOLUTIONS_HUB: Demo = {
  film: "An inquiry, matched to the system that fixes it",
  label: "Solutions demonstration: an inquiry matched to the system that fixes it, then that system’s parts in build order",
  scenes: [
    {
      key: "match",
      label: "Match",
      caption: "The problem, in their words",
      duration: 5000,
      view: (
        <Record
          view="rail"
          app={{ name: "CRM", mark: <Icon name="users" size={16} />, color: "#334155" }}
          person={{ name: "Operations director", line: "Regional HVAC company · 60 staff", initials: "OD", color: "#0f766e" }}
          props={[
            { k: "Source", v: "Website brief" },
            { k: "Problem", v: "Slow replies to leads" },
            { k: "Matched to", v: "Unsorted", to: "Customer acquisition", at: 1700 },
            { k: "Stage", v: "New", to: "First call", at: 3000 },
          ]}
          timeline={[
            { icon: "doc", title: "Brief submitted", when: "Mon 7:40 AM", body: "We get leads from three places and nobody can say which ones turn into jobs. Half the good ones go cold." },
            { icon: "tag", title: "Matched to a system", when: "Mon 9:15 AM", body: "Measurement first, then follow-up. Demand is already there.", tone: "info", tag: "Matched", at: 1700 },
            { icon: "calendar", title: "First call booked", when: "Mon 9:30 AM", tone: "good", at: 3000 },
          ]}
          deal={{ label: "Inquiry", name: "HVAC company · lead handling", stage: "New", to: "First call", at: 3000, lines: [{ k: "Channels", v: "Search, paid, referrals" }, { k: "Tools", v: "CRM, call tracking" }] }}
        />
      ),
      aside: (
        <Note
          app={{ name: "System", icon: "layers", color: "#7a4a1f" }}
          title="Customer acquisition system"
          body="Every channel tracked to booked jobs, and a reply within minutes, with a person deciding what is sent."
          lines={[
            { k: "Starts with", v: "Measurement" },
            { k: "Readiness", v: "Available now", tone: "good", at: 2200 },
          ]}
        />
      ),
      asideAt: 1400,
    },
    {
      key: "outline",
      label: "Outline",
      caption: "The parts, in build order",
      duration: 5200,
      view: (
        <Doc
          roomy
          title="Customer acquisition system · outline for the HVAC company"
          share="Share"
          blocks={[
            { kind: "meta", runs: ["Drafted after the first call · for the operations director"] },
            { kind: "h1", runs: ["What gets built, in order"] },
            { kind: "li", runs: [{ hi: "Measurement: calls and forms tied to booked jobs", at: 900 }] },
            { kind: "li", runs: ["Demand: search and paid, judged on booked jobs"] },
            { kind: "li", runs: ["Conversion: the service-area pages and the booking form"] },
            { kind: "li", runs: ["Follow-up: ", { del: "a lead list in a spreadsheet", at: 2000 }, { ins: "a reply within minutes, routed to the right dispatcher", at: 2200 }] },
            { kind: "h2", runs: ["What it depends on"] },
            { kind: "p", runs: [{ ins: "Someone at the office who answers the routed leads.", at: 3400 }] },
          ]}
          comments={[
            { who: "Operations director", color: YOU, role: "Client", text: "Follow-up matters most. Our dispatchers already work from text messages.", at: 1600, resolve: 3000 },
            { who: "Strategist", color: THEM, role: "Delivery", text: "Then routing goes to their phones, not an inbox.", at: 2600 },
          ]}
        />
      ),
    },
  ],
};

/* /use-cases: situations arriving in a team channel, then the first look at one of them. */
export const USE_CASES_HUB: Demo = {
  film: "Six situations, and what to check first",
  label: "Use cases demonstration: four situations arriving in a team channel, then the first look at one of them",
  scenes: [
    {
      key: "situations",
      label: "Situations",
      caption: "Where things stand",
      duration: 5900,
      view: (
        <Chat
          roomy
          workspace="Your company"
          channel="marketing"
          channels={["general", "marketing", "launch", "web"]}
          topic="Marketing · this quarter"
          msgs={[
            { who: "CEO", color: YOU, when: "8:52 AM", text: "Launch is set for May 12. Is tracking ready before the ads go live?", tag: { text: "Product launch", tone: "info" }, at: 500 },
            { who: "Head of growth", color: THEM, when: "9:04 AM", text: "Signups from search dropped after the 3rd. Nothing changed on our side that I know of.", tag: { text: "Traffic drop", tone: "warn" }, at: 1400 },
            { who: "Engineering lead", color: THIRD, when: "9:17 AM", text: "New platform goes live in six weeks. Who owns the redirects?", tag: { text: "Migration", tone: "info" }, at: 2300 },
            { who: "CFO", color: "#dfe7d6", when: "9:30 AM", text: "The board approved more for paid. How far can it go before cost per customer slips?", tag: { text: "Scaling paid", tone: "info" }, at: 3200 },
          ]}
          compose={{ text: "Starting with the search drop. It’s costing signups now.", at: 3900, who: "You", color: "#cfe3dd", when: "9:34 AM" }}
        />
      ),
    },
    {
      key: "first",
      label: "First look",
      caption: "The first thing to check",
      duration: 5200,
      view: (
        <Doc
          title="Search drop · first look"
          share="Share"
          blocks={[
            { kind: "meta", runs: ["Working notes · shared with the head of growth"] },
            { kind: "h1", runs: ["Signups from search, since the 3rd"] },
            { kind: "p", runs: ["Clicks fell on product pages only. Blog traffic held, and brand searches are unchanged."] },
            { kind: "li", runs: [{ hi: "A theme update on the 2nd removed the canonical tags from 140 product pages", at: 1100 }] },
            { kind: "li", runs: ["No manual action, no change to robots rules"] },
            { kind: "h2", runs: ["Next"] },
            { kind: "p", runs: [{ ins: "Restore the tags in the theme, request reindexing for the product templates, then compare clicks page by page.", at: 2600 }] },
          ]}
          comments={[
            { who: "Head of growth", color: THEM, role: "Your company", text: "That update was meant to be cosmetic. Didn’t know it touched the head tags.", at: 1800 },
            { who: "Engineering lead", color: THIRD, role: "Your company", text: "Restoring them now. Adding a check to the deploy.", at: 3400, resolve: 4300 },
          ]}
        />
      ),
      aside: (
        <Stat
          scene="first"
          app="Search Console"
          title="Product page clicks"
          value={1210}
          from={2860}
          label="Per day, after the 3rd"
          spark={[2860, 2910, 2840, 2120, 1530, 1260, 1210]}
        />
      ),
      asideAt: 600,
    },
  ],
};

/* /compare: a weighted sheet whose answer moves with the weights, then the decision in the leadership channel. */
export const COMPARE_HUB: Demo = {
  film: "Give each point its weight, then add it up",
  label: "Comparisons demonstration: a weighted decision sheet whose answer changes with the weights, then the decision posted to the leadership channel",
  scenes: [
    {
      key: "weigh",
      label: "Weigh",
      caption: "Your weights, your answer",
      duration: 5400,
      view: (
        <Sheet
          title="Who does the marketing work · decision sheet"
          head={["What matters", "Weight", "In-house", "Agency", "Freelancers"]}
          widths={["minmax(0, 1.6fr)", "minmax(0, 0.7fr)", "minmax(0, 0.8fr)", "minmax(0, 0.8fr)", "minmax(0, 0.9fr)"]}
          wide={[4]}
          rows={[
            ["Speed to start", "2", "2", "4", "4"],
            ["Channel depth", "3", "2", "4", "3"],
            ["Knows us", { v: "2", to: "5", at: 1500, cue: true, tone: "info" }, "5", "2", "2"],
            ["Cost to keep", "3", "4", "3", "4"],
            ["Cover for leave", "2", "1", "4", "2"],
          ]}
          total={["Weighted score", "", { v: "34", to: "49", at: 2100, tone: "good" }, { v: "41", to: "47", at: 2300 }, { v: "37", to: "43", at: 2500 }]}
          formulas={[
            { cell: "B4", text: "5", at: 1500 },
            { cell: "C7", text: "=SUMPRODUCT($B$2:$B$6, C2:C6)", at: 2600 },
          ]}
          tabs={["Weights", "Notes"]}
        />
      ),
      aside: (
        <Note
          app={{ name: "Comment", icon: "chat", color: "#5b6b7f" }}
          title="On the weights"
          body="We sell a technical product. Whoever writes for us has to know it, so that one counts more."
          who={{ name: "CEO", color: YOU, when: "Now" }}
        />
      ),
      asideAt: 1000,
    },
    {
      key: "memo",
      label: "Decide",
      caption: "Decided, with the reasons",
      duration: 5000,
      view: (
        <Chat
          roomy
          workspace="Your company"
          channel="leadership"
          channels={["general", "leadership", "marketing"]}
          topic="Leadership · decisions"
          msgs={[
            { who: "CEO", color: YOU, when: "4:10 PM", text: "With knowing the product weighted up, in-house comes out ahead. We hire a marketing lead first.", attach: { icon: "doc", title: "Who does the marketing work", sub: "Decision sheet · Weights" } },
            { who: "CFO", color: "#dfe7d6", when: "4:18 PM", text: "Fine, if the lead owns the paid search specialist’s work and the budget.", at: 1300 },
            { who: "Head of sales", color: THEM, when: "4:25 PM", text: "Can the lead start with the comparison pages? Prospects keep asking.", at: 2300 },
            { who: "CEO", color: YOU, when: "4:31 PM", text: "Yes. Adding both to the role description. We look again once the lead has a full quarter of data.", at: 3300, tag: { text: "Decided", tone: "good" } },
          ]}
        />
      ),
    },
  ],
};

/* /alternatives: the four arrangements, each in the tool it is run from. */
export const ALTERNATIVES_HUB: Demo = {
  film: "One week of marketing, handled four ways",
  label: "Alternatives demonstration: one marketer’s week, an agency’s scope, a site builder’s settings and a roster of freelancers",
  scenes: [
    {
      key: "team",
      label: "In-house",
      caption: "One person, every request",
      duration: 4600,
      view: (
        <Schedule
          scene="team"
          app={{ name: "Calendar", mark: <Icon name="calendar" size={16} />, color: "#1a73e8" }}
          day="Marketing manager · week of Apr 6"
          view="Week"
          phone={[1, 2, 3]}
          cols={[{ name: "Mon" }, { name: "Tue" }, { name: "Wed" }, { name: "Thu" }, { name: "Fri" }]}
          hours={["9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM", "3 PM"]}
          slots={[
            { col: 0, start: 0, len: 2, title: "Leadership sync", c: 0 },
            { col: 0, start: 4, len: 4, title: "Search content", sub: "Blocked out", c: 1 },
            { col: 1, start: 1, len: 3, title: "Sales deck edits", sub: "Asked Monday", c: 3, at: 900, cue: true },
            { col: 1, start: 6, len: 3, title: "Paid search review", c: 1 },
            { col: 2, start: 0, len: 2, title: "Newsletter", c: 0 },
            { col: 2, start: 3, len: 4, title: "Trade show booth", sub: "Added Tuesday", c: 3, at: 1700 },
            { col: 3, start: 2, len: 3, title: "Website fix", sub: "Form broken", c: 2, at: 2500 },
            { col: 4, start: 0, len: 3, title: "Reporting", c: 0 },
          ]}
          open={{ label: "Hours left for search", from: 9, to: 2 }}
        />
      ),
    },
    {
      key: "agency",
      label: "Agency",
      caption: "What the scope covers",
      duration: 4600,
      view: (
        <Board
          app={{ name: "Projects", mark: <Icon name="grid" size={16} />, nav: ["Board", "Timeline", "Files"] }}
          title="Spring campaign · agency board"
          meta="Shared with the client"
          columns={[
            { name: "In scope", cards: [
              { title: "Radio and streaming spots", owner: "Agency", ownerColor: THEM, status: { text: "In production", tone: "info" } },
              { title: "Out-of-home buy", owner: "Agency", ownerColor: THEM, status: { text: "Booked", tone: "good" } },
              { title: "Campaign look and script", owner: "Agency", ownerColor: THEM, status: { text: "Done", tone: "good" }, more: true },
              { title: "Spots cut for streaming", owner: "Agency", ownerColor: THEM, note: "Three lengths", more: true },
            ] },
            { name: "Needs you", cards: [
              { title: "Approve the script", owner: "You", ownerColor: YOU, change: { at: 1500, text: "Approved", tone: "good" } },
              { title: "Pick the billboard sites", owner: "You", ownerColor: YOU, status: { text: "Done", tone: "good" }, more: true },
              { title: "Send the logo files", owner: "You", ownerColor: YOU, status: { text: "Done", tone: "good" }, more: true },
            ] },
            { name: "Outside the scope", cards: [
              { title: "Landing page for the spots", owner: "Unassigned", ownerColor: "#e4e2dc", arrive: 2200 },
              { title: "Tracking for radio traffic", owner: "Unassigned", ownerColor: "#e4e2dc", arrive: 2900 },
            ] },
          ]}
          side={{ title: "Scope", items: [{ k: "Brand campaign", v: "Included" }, { k: "Media buying", v: "Included" }, { k: "Web and search", v: "Not included" }] }}
        />
      ),
    },
    {
      key: "builder",
      label: "Builder",
      caption: "What the builder leaves to you",
      duration: 4600,
      view: (
        <Cms
          app={{ name: "Site builder", mark: <Icon name="grid" size={16} /> }}
          site="yourpottery.example"
          tree={[
            { label: "Home", on: true },
            { label: "Shop", status: "24" },
            { label: "Classes" },
            { label: "About" },
          ]}
          page={{
            kicker: "Home",
            title: "Stoneware made by hand",
            lines: ["Mugs, bowls and serving pieces, thrown and glazed in the studio.", "Classes on weekday evenings."],
            art: <StillLife kind="stoneware" bg="#ece3d4" accent="#9a5b34" />,
          }}
          fields={[
            { k: "Search title", v: "Home", to: "Handmade stoneware mugs and bowls", at: 1200 },
            { k: "Image alt text", v: "0 of 24", to: "24 of 24", at: 2200 },
            { k: "Class signups", v: "Not tracked", to: "Tracked as a goal", at: 3000 },
          ]}
          publish={{ at: 3700 }}
        />
      ),
    },
    {
      key: "roster",
      label: "Freelance",
      caption: "Who holds which piece",
      duration: 4600,
      view: (
        <Chat
          roomy
          workspace="Your company"
          channel="contractors"
          channels={["general", "contractors", "site"]}
          topic="Contractors · spring site"
          msgs={[
            { who: "Designer", role: "Contract", color: THIRD, when: "10:02 AM", text: "Final page designs are in the shared folder.", attach: { icon: "image", title: "Spring pages", sub: "6 frames" } },
            { who: "Developer", role: "Contract", color: THEM, when: "11:40 AM", text: "Built them. Who’s adding the tracking tags?", at: 1200 },
            { who: "Ads freelancer", role: "Contract", color: "#dfe7d6", when: "1:15 PM", text: "I can, but I only see the ad account, not the site.", at: 2200 },
            { who: "You", color: YOU, when: "1:30 PM", text: "Sharing site access now. I’ll keep the list of who owns what.", at: 3200, tag: { text: "Owner: you", tone: "info" } },
          ]}
        />
      ),
    },
  ],
};
