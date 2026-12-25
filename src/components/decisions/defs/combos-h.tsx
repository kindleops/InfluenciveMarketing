import { HouseDusk } from "../windows/Art";
import { Note } from "../windows/Aside";
import { Board } from "../windows/Board";
import { Desk } from "../windows/Chat";
import { Doc } from "../windows/Doc";
import { Flow } from "../windows/Flow";
import { Planner } from "../windows/Planner";
import { Record } from "../windows/Record";
import { Report } from "../windows/Report";
import { Run } from "../windows/Run";
import { Schedule } from "../windows/Schedule";
import { Sheet } from "../windows/Sheet";
import { Icon, Mark, Mono } from "../windows/ui";
import { analytics } from "./combos-seo";
import { runApp } from "./helpers";
import type { Demo } from "./types";

/*
 * Social media for an employment law firm and for a painting contractor,
 * content marketing for a sleep clinic, marketing automation for a
 * brokerage and AI automation for an accounting firm. Each film works where
 * the trade does the work (the social planner checked against bar rules and
 * its inbox, a neighborhood thread and the estimate calendar, the editorial
 * board and a clinician's review, the lead routing run and a saved-search
 * flow, the document intake run and the bank feed) and closes where the
 * owner checks the result: the intake record, tomorrow's estimates,
 * appointment requests, lead response, and the season's work board. Every
 * business here is fictional.
 */

/** A lawyer explaining at a desk, filmed for a short video: shelves, a lamp and the caption bar. No text, no face. */
function OnCamera({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#e4e1dc" />
      <rect x="18" y="22" width="104" height="118" rx="3" fill="#cfc8bd" />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x="18" y={58 + r * 38} width="104" height="4" fill="#b3aa9c" />
          {[0, 1, 2, 3, 4, 5].map((b) => (
            <rect key={b} x={26 + b * 15 + (r % 2) * 4} y={30 + r * 38} width="10" height={26 - ((b + r) % 3) * 4} rx="1.5" fill={["#7d6a55", "#5d6b78", "#8b5e4a", "#6f7a5c"][(b + r) % 4]} />
          ))}
        </g>
      ))}
      <rect x="250" y="46" width="4" height="64" fill="#8a8072" />
      <path d="M236 46 h32 l-8 -20 h-16 Z" fill="#efe6cf" />
      <path d="M118 200 C120 150 140 128 168 122 C196 128 216 150 218 200 Z" fill={color} />
      <path d="M158 122 L168 150 L178 122 Z" fill="#f4f2ee" />
      <circle cx="168" cy="96" r="24" fill="#b99a80" />
      <path d="M144 92 C146 72 190 70 192 92 C186 82 152 82 144 92 Z" fill="#4a3a30" />
      <rect x="0" y="164" width="320" height="10" fill="#a89a86" />
      <rect x="16" y="176" width="168" height="16" rx="4" fill="#17191d" opacity="0.82" />
      <rect x="24" y="182" width="96" height="4" rx="2" fill="#f4f2ee" />
      <rect x="126" y="182" width="50" height="4" rx="2" fill="#c9cdd4" />
    </svg>
  );
}

/** A porch and clapboard front, half before (gray, peeling) and half after (fresh cream, colored trim). No text. */
function Porch({ trim }: { trim: string }) {
  const clap = (x: number, w: number, fill: string, line: string) =>
    Array.from({ length: 9 }, (_, i) => <rect key={`${x}-${i}`} x={x} y={44 + i * 12} width={w} height="12" fill={fill} stroke={line} strokeWidth="1" />);
  return (
    <svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
      <rect width="320" height="200" fill="#cfdbe3" />
      <path d="M20 44 L160 6 L300 44 Z" fill="#6b6f76" />
      {clap(20, 140, "#a9aaa4", "#8f908a")}
      {clap(160, 140, "#efe6d2", "#dcd2bd")}
      {[34, 70, 104, 132].map((x) => (
        <path key={x} d={`M${x} ${60 + (x % 5) * 6} l6 4 l-3 5 l5 3`} stroke="#6e6e68" strokeWidth="1.4" fill="none" />
      ))}
      <rect x="44" y="62" width="34" height="40" fill="#5d6670" stroke="#8f908a" strokeWidth="4" />
      <rect x="236" y="62" width="34" height="40" fill="#4f6474" stroke={trim} strokeWidth="4" />
      <rect x="20" y="150" width="280" height="10" fill="#8a7d6c" />
      <rect x="20" y="140" width="140" height="10" fill="#9b9b94" />
      <rect x="160" y="140" width="140" height="10" fill={trim} />
      {[30, 80, 130].map((x) => (
        <rect key={x} x={x} y="112" width="8" height="28" fill="#b2b2ab" />
      ))}
      {[180, 230, 280].map((x) => (
        <rect key={x} x={x} y="112" width="8" height="28" fill="#f6f1e6" />
      ))}
      <rect x="20" y="108" width="140" height="6" fill="#9b9b94" />
      <rect x="160" y="108" width="140" height="6" fill={trim} />
      <rect x="0" y="160" width="320" height="40" fill="#7f9a6a" />
      <rect x="159" y="0" width="2" height="200" fill="#ffffff" opacity="0.9" />
    </svg>
  );
}

const hootsuite = (nav = ["Planner", "Inbox", "Analytics"]) => ({ name: "Hootsuite", mark: <Icon name="chat" size={16} />, nav });
const buffer = (nav = ["Publish", "Engage", "Analyze"]) => ({ name: "Buffer", mark: <Icon name="layers" size={16} />, nav });

export const COMBOS_H: Record<string, Demo> = {
  /* An employment firm for workers: an explainer Reel through the bar-rules check, a public comment moved to private intake, then a conflict-checked consultation. */
  "social-media/law-firms": {
    film: "An explainer video, checked against the bar rules",
    label: "Social media demonstration: an employment law firm’s explainer video checked against attorney advertising rules, a comment moved to private intake, and the consultation in the intake system",
    identity: { mark: "O", name: "Oxenhurst Law", line: "Employment law · Milwaukee", color: "#3a3f5c" },
    scenes: [
      {
        key: "planner",
        label: "Planner",
        caption: "An explainer, checked before it posts",
        duration: 5000,
        view: (
          <Planner
            scene="planner"
            app={hootsuite()}
            range="Mar 9 – 13"
            days={[
              {
                day: "Mon",
                date: 9,
                posts: [{ title: "Is unpaid overtime ever legal?", channel: "Instagram Reel", icon: "play", time: "12:00 PM", status: { text: "Scheduled", tone: "good" } }],
              },
              {
                day: "Tue",
                date: 10,
                posts: [
                  { title: "Severance agreements: what to read twice", channel: "LinkedIn", icon: "doc", time: "8:00 AM", status: { text: "Scheduled", tone: "good" } },
                  { title: "What a first call with intake covers", channel: "Facebook", icon: "users", time: "1:00 PM", status: { text: "Scheduled", tone: "good" } },
                ],
              },
              {
                day: "Wed",
                date: 11,
                posts: [{ title: "Can your hours be cut after you report harassment?", channel: "Instagram Reel", icon: "play", time: "12:30 PM", status: { text: "In review", tone: "warn" }, change: { at: 3600, text: "Scheduled", tone: "good" }, on: true }],
              },
              {
                day: "Thu",
                date: 12,
                posts: [{ title: "Noncompetes, explained by a partner", channel: "YouTube Short", icon: "play", time: "5:00 PM", status: { text: "Draft" } }],
              },
              {
                day: "Fri",
                date: 13,
                posts: [{ title: "Final paychecks: what the law says", channel: "TikTok", icon: "play", time: "11:00 AM", status: { text: "Scheduled", tone: "good" } }],
              },
            ]}
            open={{
              account: "Oxenhurst Employment Law",
              handle: "oxenhurstlaw",
              color: "#3a3f5c",
              channel: "Instagram Reel · Wed 12:30 PM",
              art: <OnCamera color="#3a3f5c" />,
              caption: [
                { del: "Fired for complaining? We’ll win your case!", at: 1100 },
                { ins: "Federal law protects workers who report harassment from retaliation, which can include cut hours.", at: 1300 },
                " A lawyer on our team explains. ",
                { ins: "General information, not legal advice. Oxenhurst Employment Law, Milwaukee.", at: 2400 },
              ],
              checks: [
                { k: "Promises a result", v: "Yes", to: "Removed", at: 1500 },
                { k: "“Specialist” or “expert”", v: "None", tone: "good" },
                { k: "Responsible firm named", v: "Missing", to: "Added", at: 2500 },
                { k: "Client details", v: "None", tone: "good" },
              ],
              schedule: { at: 3400, done: "Scheduled" },
            }}
          />
        ),
      },
      {
        key: "inbox",
        label: "Inbox",
        caption: "A question in public, moved to private intake",
        duration: 4800,
        view: (
          <Desk
            scene="inbox"
            app={{ name: "Hootsuite · Inbox", mark: <Icon name="inbox" size={16} /> }}
            queue={[
              { subject: "Fired a day after I complained about overtime. Do I have a case?", who: "Instagram comment", tag: "New", tone: "good", on: true, at: 2600, to: "To intake" },
              { subject: "Do you do free consultations?", who: "Facebook message", tag: "Open" },
              { subject: "Nobody called me back. Avoid.", who: "Google review", tag: "Needs reply" },
              { subject: "Sharing this with my team", who: "LinkedIn comment", tag: "Liked" },
            ]}
            ticket="Instagram comment · on the retaliation Reel"
            thread={[{ who: "Commenter, Milwaukee", color: "#d6d8e3", text: "I got fired the day after I complained about unpaid overtime. Do I have a case??", when: "12:52 PM" }]}
            draft={{ label: "Public reply · approved wording", text: "We’re sorry you’re dealing with this. We can’t discuss anyone’s situation in comments, but our intake team can talk privately: oxenhurst.example/start or (414) 555-0136.", at: 1100, sent: 2400 }}
            order={{
              title: "Before it posts",
              lines: [
                { k: "Legal advice given", v: "None" },
                { k: "Facts asked in public", v: "None" },
                { k: "Next step", v: "Private intake" },
              ],
              items: ["Conflict check before any details", "Logged in the intake system"],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Comment rules", icon: "shield", color: "#3a3f5c" }}
            title="Set with the managing partner"
            lines={[
              { k: "Public replies", v: "General, no advice", at: 900 },
              { k: "Unprompted messages", v: "Never sent", at: 1300 },
              { k: "Bad reviews", v: "No client details", tone: "good", at: 1700 },
            ]}
            status={{ text: "Applied", tone: "good", at: 2300 }}
          />
        ),
        asideAt: 500,
      },
      {
        key: "intake",
        label: "Intake",
        caption: "Conflicts cleared, then a consultation",
        duration: 5000,
        view: (
          <Record
            app={{ name: "Lawmatics", mark: <Mono ch="O" color="#3a3f5c" />, color: "#2b2f45" }}
            nav={["Intakes", "Matters", "Campaigns", "Reports"]}
            navOn={0}
            person={{ name: "Prospective client, Milwaukee", line: "Wage and retaliation inquiry", initials: "PC", color: "#6a6f90" }}
            props={[
              { k: "Source", v: "Instagram comment" },
              { k: "First post", v: "Retaliation Reel" },
              { k: "Conflict check", v: "Pending", to: "Cleared", at: 1500 },
              { k: "Consultation", v: "Not booked", to: "Thu 10:00 AM", at: 2600 },
            ]}
            timeline={[
              { icon: "play", title: "Watched the retaliation Reel", when: "Wed 12:44 PM" },
              { icon: "chat", title: "Commented; the reply pointed to private intake", when: "Wed 12:58 PM", tone: "info" },
              { icon: "doc", title: "Intake form sent, former employer listed", when: "Wed 1:20 PM", tone: "info" },
              { icon: "shield", title: "Conflict check cleared by an attorney", when: "Wed 3:05 PM", tone: "good", at: 1500 },
              { icon: "calendar", title: "Consultation booked with an attorney", when: "Wed 3:12 PM", tone: "good", tag: "Not yet a client", at: 2600 },
            ]}
            deal={{ label: "Matter", name: "Wage and retaliation · prospective", stage: "Intake", to: "Consultation", at: 2600, lines: [{ k: "Practice area", v: "Employment" }, { k: "Engagement letter", v: "After the consult" }, { k: "Source", v: "Social, organic" }] }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Hootsuite · Analytics", icon: "chart", color: "#3a3f5c" }}
            title="Retaliation Reel · since Wednesday"
            lines={[
              { k: "Views in Wisconsin", v: "21,300", at: 3100 },
              { k: "Comments moved to intake", v: "7", at: 3300 },
              { k: "Consultations booked", v: "3", tone: "good", at: 3500 },
            ]}
          />
        ),
        asideAt: 2900,
      },
    ],
  },

  /* A painting contractor: a porch before-and-after held for permission and lead-safe practice, a Nextdoor thread answered, then the estimate calendar. */
  "social-media/home-services": {
    film: "A before-and-after and the estimates it brings",
    label: "Social media demonstration: a painting contractor’s before-and-after checked for the homeowner’s permission and lead-safe work, a Nextdoor thread answered by the owner, and estimates booked from social",
    identity: { mark: "G", name: "Gildmere Painting", line: "Painting · Cincinnati, Ohio", color: "#7a4e24" },
    scenes: [
      {
        key: "planner",
        label: "Planner",
        caption: "A before-and-after, cleared to post",
        duration: 5000,
        view: (
          <Planner
            scene="planner"
            app={buffer()}
            range="Apr 20 – 24"
            days={[
              {
                day: "Mon",
                date: 20,
                posts: [{ title: "Scraping a 1920s porch, the lead-safe way", channel: "Instagram Reel", icon: "play", time: "7:00 AM", status: { text: "Scheduled", tone: "good" } }],
              },
              {
                day: "Tue",
                date: 21,
                posts: [{ title: "Before and after: a Northside porch", channel: "Instagram", icon: "image", time: "6:00 PM", status: { text: "Held", tone: "warn" }, change: { at: 2800, text: "Cleared", tone: "good" }, on: true }],
              },
              {
                day: "Wed",
                date: 22,
                posts: [
                  { title: "Spring openings in Oakley and Hyde Park", channel: "Nextdoor", icon: "home", time: "9:00 AM", status: { text: "Scheduled", tone: "good" } },
                  { title: "Why bare wood gets primer first", channel: "Facebook", icon: "image", time: "12:00 PM", status: { text: "Draft" } },
                ],
              },
              {
                day: "Thu",
                date: 23,
                posts: [{ title: "Three grays on one Clifton house", channel: "Instagram", icon: "image", time: "5:00 PM", status: { text: "Scheduled", tone: "good" } }],
              },
              {
                day: "Fri",
                date: 24,
                posts: [{ title: "Meet the crew lead on the Covington job", channel: "Instagram Story", icon: "users", time: "4:00 PM", status: { text: "Scheduled", tone: "good" } }],
              },
            ]}
            open={{
              account: "Gildmere Painting",
              handle: "gildmerepainting",
              color: "#7a4e24",
              channel: "Instagram · Tue 6:00 PM",
              art: <Porch trim="#5e7a8a" />,
              caption: [
                { del: "Cheapest painters in Cincinnati, book now!", at: 1100 },
                { ins: "A Northside porch, scraped, spot-primed and finished in two coats of satin.", at: 1300 },
                " Thanks to the owners for letting us share it. ",
                { ins: "EPA lead-safe certified firm.", at: 2400 },
              ],
              checks: [
                { k: "House number in frame", v: "Visible", to: "Blurred", at: 1500 },
                { k: "Homeowner permission", v: "Signed", tone: "good" },
                { k: "Prep clip", v: "Power sanding", to: "Wet scraping", at: 2300 },
                { k: "Lead-safe certificate", v: "Current", tone: "good" },
              ],
              schedule: { at: 3400, done: "Scheduled" },
            }}
          />
        ),
      },
      {
        key: "thread",
        label: "Thread",
        caption: "A neighbor asks; the owner answers",
        duration: 4800,
        view: (
          <Desk
            scene="thread"
            app={{ name: "Messages and mentions", mark: <Icon name="inbox" size={16} /> }}
            queue={[
              { subject: "Any painter you’d recommend for an old house?", who: "Nextdoor · Clifton", tag: "New", tone: "good", on: true, at: 2600, to: "Answered" },
              { subject: "How much for a two-story exterior?", who: "Facebook comment", tag: "Open" },
              { subject: "Do you paint kitchen cabinets?", who: "Instagram DM", tag: "Open" },
              { subject: "They did our porch. Very tidy crew.", who: "Nextdoor recommendation", tag: "Thanked" },
            ]}
            ticket="Nextdoor · Clifton neighborhood thread"
            thread={[
              { who: "Neighbor, Clifton", color: "#e3dccf", text: "Any painter you’d recommend for an old house? Ours is from 1910 and the trim is peeling.", when: "8:14 AM" },
              { who: "Neighbor, Northside", color: "#dde3d6", text: "Gildmere did our porch last spring. Careful with the old paint, cleaned up every day.", when: "8:40 AM" },
            ]}
            draft={{ label: "Reply as the owner", text: "Thanks for the mention! On a 1910 house we test the trim for lead and work lead-safe. Happy to look and give a written estimate: (513) 555-0148.", at: 1100, sent: 2400 }}
            order={{
              title: "Estimate request · Jobber",
              lines: [
                { k: "Source", v: "Nextdoor thread" },
                { k: "Neighborhood", v: "Clifton" },
                { k: "Job", v: "1910 house, exterior trim" },
              ],
              items: ["Estimate visit requested", "Price given after the visit"],
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Review requests", icon: "star", color: "#7a4e24" }}
            title="After every finished job"
            lines={[
              { k: "Who is asked", v: "Every customer", at: 900 },
              { k: "Discount for stars", v: "Never", tone: "good", at: 1300 },
              { k: "Photos of the house", v: "Written OK first", at: 1700 },
            ]}
          />
        ),
        asideAt: 500,
      },
      {
        key: "estimates",
        label: "Estimates",
        caption: "Thursday’s estimates, from social",
        duration: 5000,
        view: (
          <Schedule
            scene="estimates"
            app={{ name: "Jobber · Schedule", mark: <Mono ch="G" color="#7a4e24" />, color: "#7a4e24" }}
            day="Thu, Apr 23"
            cols={[
              { name: "Estimator", sub: "Cincinnati" },
              { name: "Estimator", sub: "Kentucky" },
              { name: "Crew A", sub: "Exterior" },
              { name: "Crew B", sub: "Interior" },
            ]}
            hours={["8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM", "2 PM"]}
            slots={[
              { col: 2, start: 0, len: 14, title: "Northside porch", sub: "Day 3 of 4", c: 0 },
              { col: 3, start: 0, len: 14, title: "Oakley interior", sub: "Repeat customer", c: 0 },
              { col: 0, start: 0, len: 2, title: "Clifton trim", sub: "Nextdoor thread", c: 1, at: 1200, cue: true },
              { col: 0, start: 4, len: 2, title: "Hyde Park exterior", sub: "Instagram DM", c: 1, at: 1800 },
              { col: 1, start: 2, len: 2, title: "Covington cabinets", sub: "Facebook comment", c: 1, at: 2400 },
              { col: 1, start: 8, len: 2, title: "Fort Thomas porch", sub: "Repeat customer", c: 2 },
              { col: 0, start: 10, len: 2, title: "Oakley exterior", sub: "Nextdoor recommendation", c: 1, at: 3000 },
            ]}
            open={{ label: "Open estimate hours", from: 13, to: 9 }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Jobber · Reports", icon: "chart", color: "#7a4e24" }}
            title="Estimates from social · April"
            lines={[
              { k: "Nextdoor", v: "11", at: 1500 },
              { k: "Instagram and Facebook", v: "8", at: 1900 },
              { k: "Booked jobs", v: "9", tone: "good", at: 2400 },
            ]}
          />
        ),
        asideAt: 1000,
      },
    ],
  },

  /* A sleep clinic: front-desk questions on the board, a CPAP article through the sleep physician's review, then appointment requests with no ad pixels. */
  "content-marketing/healthcare": {
    film: "A sleep article, edited by the physician",
    label: "Content marketing demonstration: a sleep clinic’s editorial board built from front-desk questions, an article in clinician review, and appointment requests from readers measured without ad pixels",
    identity: { mark: "K", name: "Kellingrove Sleep Medicine", line: "Omaha, Nebraska", color: "#2d4f6e" },
    scenes: [
      {
        key: "board",
        label: "Board",
        caption: "Patients’ questions, each with a reviewer",
        duration: 4800,
        view: (
          <Board
            app={{ name: "Asana", mark: <Mark slug="asana" size={16} />, nav: ["Board", "List", "Timeline"] }}
            title="Patient education · sleep clinic"
            meta="A clinical reviewer on every card"
            columns={[
              {
                name: "Briefed",
                cards: [
                  { title: "Is a home sleep test covered?", owner: "Content lead", note: "Top front-desk question" },
                  { title: "Restless legs at night", owner: "Content lead", note: "Front-desk question", more: true },
                  { title: "CPAP masks: when to try another style", owner: "Content lead", leave: 1100 },
                ],
              },
              {
                name: "In draft",
                cards: [
                  { title: "CPAP isn’t working for me. What now?", owner: "Writer", note: "Interview done" },
                  { title: "Sleeping after a night shift", owner: "Writer", note: "Interview done", more: true },
                  { title: "CPAP masks: when to try another style", owner: "Writer", arrive: 1200, status: { text: "Drafting", tone: "info" } },
                ],
              },
              {
                name: "Clinical review",
                cards: [
                  { title: "Insomnia without pills: what CBT-I involves", owner: "Sleep psychologist", status: { text: "In review", tone: "warn" }, change: { at: 2600, text: "Approved", tone: "good" } },
                  { title: "Snoring, or sleep apnea?", owner: "Sleep physician", status: { text: "In review", tone: "warn" }, more: "desk" },
                ],
              },
              {
                name: "Ready",
                cards: [
                  { title: "Your sleep study night, step by step", owner: "Sleep technologist", note: "Patient story · authorization signed" },
                  { title: "Caring for a CPAP at home", owner: "Clinic nurse", more: true },
                ],
              },
            ]}
            side={{
              title: "Brief · home sleep test coverage",
              items: [
                { k: "Reader", v: "Referred patient, first visit" },
                { k: "Source", v: "Front-desk call log, no names" },
                { k: "Reviewer", v: "Sleep physician, MD" },
                { k: "Next step", v: "Request an appointment" },
              ],
            }}
          />
        ),
      },
      {
        key: "review",
        label: "Review",
        caption: "The physician’s edits, not marketing claims",
        duration: 5200,
        view: (
          <Doc
            title="Article: CPAP isn’t working for me. What now?"
            app="Docs · clinical review"
            share="Share"
            blocks={[
              { kind: "meta", runs: ["Draft 2 · for review by the sleep physician · no patient details"] },
              { kind: "h1", runs: ["CPAP isn’t working for you. Here’s what to try next."] },
              { kind: "p", runs: [{ del: "CPAP cures sleep apnea for good.", at: 1000 }, { ins: "CPAP treats sleep apnea while you use it. It doesn’t cure it, which is why fit and comfort matter so much.", at: 1200 }] },
              { kind: "h2", runs: ["Why it can feel hard"] },
              { kind: "li", runs: ["Leaks or sore spots, often fixed with a different mask size or style"] },
              { kind: "li", runs: [{ hi: "Pressure that feels too strong at first", at: 2200 }, { ins: ", which many machines can ramp up slowly", at: 2400 }] },
              { kind: "p", runs: [{ del: "Our oral appliances work for everyone who can’t use CPAP.", at: 2900 }, { ins: "An oral appliance or another treatment may help some people; your sleep physician can tell you whether you’re a candidate.", at: 3100 }] },
            ]}
            comments={[
              { who: "Sleep physician", color: "#d6e1ea", role: "Clinical reviewer", text: "CPAP doesn’t cure apnea. Say it treats it while in use.", at: 800, resolve: 1900 },
              { who: "Sleep physician", color: "#d6e1ea", role: "Clinical reviewer", text: "Mention the ramp setting. It’s the fix patients ask about most.", at: 2000, resolve: 2900 },
              { who: "Privacy officer", color: "#e3dfd6", role: "Reviewer", text: "The mask story in the sidebar has a signed authorization on file. Fine to run.", at: 3400 },
            ]}
          />
        ),
      },
      {
        key: "requests",
        label: "Requests",
        caption: "Readers who asked for an appointment",
        duration: 5000,
        view: (
          <Report
            scene="requests"
            app={analytics(["Reports", "Explore", "Admin"])}
            title="Clinical articles to appointment requests"
            range="Last 6 months"
            filters={["Article pages", "No ad pixels", "No health details in events"]}
            kpis={[
              { label: "Organic entrances to articles", value: 48.2, from: 21.6, decimals: 1, suffix: "K", delta: "+26.6K", tone: "good" },
              { label: "Appointment requests after reading", value: 386, from: 142, delta: "+244", tone: "good" },
              { label: "Articles past their review date", value: 0, from: 7, delta: "−7" },
            ]}
            chart={{
              label: "Appointment requests from article readers, by month",
              series: [11, 12, 12, 14, 18, 22, 25, 27, 31, 33, 36, 38],
              compare: [11, 11, 12, 11, 12, 12, 13, 12, 13, 12, 13, 13],
              compareLabel: "Same months last year",
              xs: ["Jul", "Sep", "Nov"],
              mark: { i: 4, text: "CPAP guide live" },
            }}
            table={{
              head: ["Article", "Readers", "Requests"],
              rows: [
                { label: "CPAP isn’t working for me", value: "9,840", delta: "112" },
                { label: "Is a home sleep test covered?", value: "7,210", delta: "96" },
                { label: "What CBT-I involves", value: "5,530", delta: "61" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* A brokerage: a portal lead routed by area and requested language with consent checked, a saved-search flow with a fair housing check, then lead response by source. */
  "marketing-automation/real-estate": {
    film: "A portal lead reaches the right agent",
    label: "Marketing automation demonstration: a brokerage’s portal lead routed to the right agent with texting consent checked, a saved-search nurture reviewed for fair housing, and lead response in the CRM",
    identity: { mark: "G", name: "Galebrook Realty", line: "Spokane, Washington", color: "#35575f" },
    scenes: [
      {
        key: "route",
        label: "Route",
        caption: "A portal lead to the right agent",
        duration: 4800,
        view: (
          <Run
            app={{ name: "Make", mark: <Icon name="link" size={16} />, nav: ["Scenarios", "Connections", "History"] }}
            meta="Runs on every portal and website lead"
            trigger={{ app: <Icon name="home" size={15} />, label: "Portal lead", title: "Buyer · 3 bed under $525K", from: "Zillow inquiry on a South Hill listing", lines: ["Opened the listing four times", "Text consent given, wording saved", "Asked for a Spanish-speaking agent"] }}
            steps={[
              { icon: <Icon name="search" size={14} />, label: "Look for an existing agent", detail: "Not a past client; no agent assigned", at: 800, done: "New lead" },
              { icon: <Icon name="users" size={14} />, label: "Route by area, price and language", detail: "South Hill, under $600K, Spanish", at: 1400, done: "Assigned" },
              { icon: <Icon name="chat" size={14} />, label: "Text from the agent’s number", detail: "Consent on file; two showing times offered", at: 2000, done: "Sent" },
              { icon: <Icon name="clock" size={14} />, label: "Hold for the agent to claim", detail: "Unclaimed leads go to the agent on duty", at: 2600, done: "Claimed" },
            ]}
            result={{ app: <Icon name="home" size={14} />, label: "BoldTrail", title: "Lead assigned and claimed", fields: [{ k: "Agent", v: "Buyer’s agent, South Hill" }, { k: "Next", v: "Call before any showing" }, { k: "Buyer agreement", v: "Sent for signature", at: 2900 }] }}
            approve={{ who: "Managing broker", action: "Approve routing rules", done: "Rules live", rule: "Routing changes need the broker’s sign-off", at: 3300 }}
          />
        ),
      },
      {
        key: "nurture",
        label: "Nurture",
        caption: "Matches from the buyer’s own search",
        duration: 5000,
        view: (
          <Flow
            app={{ name: "BoldTrail · Campaigns", mark: <Icon name="mail" size={16} />, nav: ["Campaigns", "Saved searches", "Templates"] }}
            name="Buyer nurture: saved search"
            meta="Live · from IDX site activity"
            trigger="Saved a search"
            wait="Wait for new matches"
            split={{ label: "Opened one home 3+ times?", at: 1400 }}
            yes={{ title: "Call task for the agent", note: "With the home and how often it was opened" }}
            no={{ title: "New matches email", note: "Inside the buyer’s saved criteria" }}
            preview={{
              from: "Your agent at Galebrook Realty",
              subject: "Two new 3-bed homes on the South Hill",
              art: <HouseDusk glow="#f0c27a" />,
              lines: ["Both are under $525K with a garage, the search you saved.", "One has an open house Saturday from 1 to 3."],
              cta: "See the two homes",
            }}
          />
        ),
        aside: (
          <Note
            app={{ name: "Fair housing check", icon: "shield", color: "#35575f" }}
            title="Template · new matches"
            lines={[
              { k: "“Perfect for young families”", v: "Removed", tone: "good", at: 2400 },
              { k: "Homes chosen by", v: "Buyer’s criteria only", at: 2700 },
              { k: "Equal Housing Opportunity", v: "In the footer", tone: "good", at: 3000 },
            ]}
          />
        ),
        asideAt: 2100,
      },
      {
        key: "response",
        label: "Response",
        caption: "How fast leads hear from an agent",
        duration: 5000,
        view: (
          <Report
            view="ledger"
            scene="response"
            app={{ name: "BoldTrail · Reports", mark: <Icon name="chart" size={16} />, nav: ["Leads", "Agents", "Sources"] }}
            title="Lead response and appointments"
            range="Last 90 days"
            filters={["All lead sources", "South Hill and Valley teams"]}
            kpis={[
              { label: "Median minutes to first contact", value: 4, from: 47, delta: "−43 min", tone: "good" },
              { label: "Showings with a signed buyer agreement", value: 118, from: 64, delta: "+54", tone: "good" },
              { label: "Leads reassigned after the window", value: 21, from: 58, delta: "−37" },
            ]}
            chart={{
              label: "Appointments set from portal and website leads, by week",
              series: [14, 15, 13, 16, 19, 22, 24, 23, 26, 27, 29, 30],
              compare: [14, 13, 15, 14, 14, 15, 14, 15, 14, 16, 15, 15],
              compareLabel: "Before the new routing",
              xs: ["Sep", "Oct", "Nov"],
              mark: { i: 3, text: "Routing rules live" },
            }}
            table={{
              head: ["Source", "Leads", "Appointments"],
              rows: [
                { label: "Zillow", value: "412", delta: "61" },
                { label: "Website, saved searches", value: "288", delta: "54" },
                { label: "Open house sign-ins", value: "96", delta: "23" },
              ],
            }}
          />
        ),
      },
    ],
  },

  /* An accounting firm in tax season: client uploads sorted and chased, the bank feed's suggestions reviewed by staff, then the season's board by who each return waits on. */
  "ai-automation/professional-services": {
    film: "Tax documents, sorted as clients upload them",
    label: "AI automation demonstration: an accounting firm’s client uploads classified and matched to the organizer, bank feed suggestions reviewed by staff, and the tax season board by who each return is waiting on",
    identity: { mark: "C", name: "Calvermoor Accounting", line: "Grand Rapids, Michigan", color: "#4a5a2c" },
    scenes: [
      {
        key: "intake",
        label: "Intake",
        caption: "Uploads sorted, the gap named",
        duration: 4800,
        view: (
          <Run
            app={runApp()}
            meta="Runs on each client portal upload"
            trigger={{ app: <Icon name="lock" size={15} />, label: "TaxDome upload", title: "Six files from a household client", from: "Returning 1040 client", lines: ["IMG_2231.jpg, scan 14.pdf and four more", "Organizer answered", "Engagement letter signed"] }}
            steps={[
              { icon: <Icon name="doc" size={14} />, label: "Read and classify each file", detail: "Two W-2s, a 1099-DIV, a 1098, a property tax bill", at: 800, done: "5 of 6 read" },
              { icon: <Icon name="list" size={14} />, label: "Match to the organizer", detail: "K-1 from the rental partnership missing", at: 1400, tone: "warn", done: "1 missing" },
              { icon: <Icon name="mail" size={14} />, label: "Ask for exactly what’s missing", detail: "Names the K-1; asks to retake one blurry photo", at: 2000, done: "Sent" },
              { icon: <Icon name="box" size={14} />, label: "Rename and file", detail: "Year, form and payer in every file name", at: 2600, done: "Filed" },
            ]}
            result={{ app: <Icon name="grid" size={14} />, label: "Karbon", title: "2026 Form 1040 · documents", fields: [{ k: "Received", v: "5 of 6" }, { k: "Waiting on", v: "Client, K-1" }, { k: "Reminders", v: "Stop on upload", at: 2900 }] }}
            approve={{ who: "Tax preparer", action: "Confirm the sorting", done: "Confirmed", rule: "A preparer confirms documents before prep starts", at: 3300 }}
          />
        ),
      },
      {
        key: "books",
        label: "Books",
        caption: "Suggestions a person accepts or fixes",
        duration: 5000,
        view: (
          <Sheet
            title="Bank feed from QuickBooks · suggestions to review"
            head={["Transaction", "Suggested", "Confidence", "Status"]}
            widths={["minmax(0, 1.5fr)", "minmax(0, 1.2fr)", "minmax(0, 0.9fr)", "minmax(0, 1.3fr)"]}
            wide={[2]}
            rows={[
              ["Electric utility", "Utilities", "High", { v: "Accepted", tone: "good" }],
              ["Online marketplace, $1,240", "Office supplies", { v: "Low", tone: "warn" }, { v: "To review", to: "Split: equipment", at: 1400, cue: true }],
              ["Payment app, $600", "Contract labor", { v: "Low", tone: "warn" }, { v: "To review", to: "Asked the client", at: 2200 }],
              ["Grocery store", "Meals", "Medium", { v: "To review", to: "Changed: supplies", at: 2800 }],
            ]}
            formulas={[
              { cell: "D3", text: "Rule: marketplace orders over $500 go to a person", at: 0 },
              { cell: "D3", text: "Split by the staff accountant", at: 1400 },
              { cell: "D4", text: "Question sent through the client portal", at: 2200 },
            ]}
            tabs={["To review", "Accepted", "Rules"]}
          />
        ),
        aside: (
          <Note
            app={{ name: "Data handling", icon: "lock", color: "#4a5a2c" }}
            title="AI vendors · signed off by the partner"
            lines={[
              { k: "Training on client data", v: "Off by contract", tone: "good", at: 3100 },
              { k: "Tax return information", v: "Preparation use only", at: 3300 },
              { k: "Security plan", v: "Workflow listed", tone: "good", at: 3500 },
            ]}
          />
        ),
        asideAt: 2900,
      },
      {
        key: "season",
        label: "Season",
        caption: "Who each return is waiting on",
        duration: 5000,
        view: (
          <Board
            app={{ name: "Karbon", mark: <Icon name="grid" size={16} />, nav: ["Work", "Clients", "Triage"] }}
            title="Tax season · individual returns"
            meta="Blocked by the client, or by the firm"
            columns={[
              {
                name: "Waiting on client",
                cards: [
                  { title: "Sole proprietor, Schedule C", owner: "Client", note: "Mileage log requested" },
                  { title: "Two W-2s and a home sale", owner: "Client", note: "Closing papers requested", more: true },
                  { title: "Household 1040", owner: "Client", note: "K-1 requested", leave: 1600 },
                ],
              },
              {
                name: "Ready to prepare",
                cards: [
                  { title: "Retired couple, RMDs", owner: "Tax preparer" },
                  { title: "Teacher, second job", owner: "Tax preparer", more: true },
                  { title: "Household 1040", owner: "Tax preparer", arrive: 1700, status: { text: "Documents in", tone: "good" } },
                ],
              },
              {
                name: "In review",
                cards: [
                  { title: "Rental owner, Schedule E", owner: "Manager", status: { text: "In review", tone: "warn" }, change: { at: 2600, text: "Approved", tone: "good" } },
                  { title: "Consultant, home office", owner: "Manager", status: { text: "In review", tone: "warn" }, more: true },
                ],
              },
              {
                name: "Filed",
                cards: [
                  { title: "S corporation owner", owner: "Partner", note: "E-file accepted" },
                  { title: "First joint return", owner: "Partner", note: "E-file accepted", more: true },
                ],
              },
            ]}
            side={{
              title: "This week",
              items: [
                { k: "Files sorted by the workflow", v: "1,212" },
                { k: "Corrected by staff", v: "41" },
                { k: "Reminders sent", v: "96" },
                { k: "Returns released", v: "By a preparer, each" },
              ],
            }}
          />
        ),
      },
    ],
  },
};
