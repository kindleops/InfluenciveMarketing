import type { IndustryHub } from "../types";
import { Boundary } from "./Boundary";
import { tollenbyFace } from "./fonts";
import { Agent } from "./moments/Agent";
import { Board } from "./moments/Board";
import { Book } from "./moments/Book";
import { Cro } from "./moments/Cro";
import { Guide } from "./moments/Guide";
import { Intake } from "./moments/Intake";
import { Local } from "./moments/Local";
import { Paid } from "./moments/Paid";
import { Recall } from "./moments/Recall";
import { Social } from "./moments/Social";
import { Visits } from "./moments/Visits";
import t from "./theme.module.css";

/*
 * Healthcare, as an industry hub: practices, clinics and outpatient groups.
 * Every moment is set at Tollenby Health, a fictional group with primary
 * care, physical therapy and urgent care around Raleigh, Durham and Cary.
 * The clinical software is generic, patients appear only by initials or a
 * first name, and nothing here is medical advice or a client's result.
 */

export const healthcareHub: IndustryHub = {
  industry: "healthcare",
  label: "Healthcare",
  title: ["Easy to find and book.", "Careful with every record."],
  lead: "Websites, local search, paid media, AI agents, automation and the apps behind the front desk, for practices and clinics, built around what patient data may and may not go.",
  className: `${tollenbyFace.variable} ${t.page}`,
  moments: [
    { id: "booking", label: "Website & booking", services: ["web-design", "frontend-development"], setting: "Choose a visit, a clinic and a time; the reason is asked later, in the clinic\u2019s own system.", duration: 7000, view: <Book /> },
    { id: "local", label: "Local search", services: ["local-seo", "seo"], setting: "Holiday hours set once and published to every location\u2019s profile.", duration: 6800, view: <Local /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "A search campaign within health ad policy, and what a booking may tell the platform.", duration: 6600, view: <Paid /> },
    { id: "content", label: "Brand & content", services: ["branding", "content-marketing"], setting: "One system from the door sign to the patient guide, published after clinical review.", duration: 6200, view: <Guide /> },
    { id: "social", label: "Social", services: ["social-media"], setting: "A community post, and a private reply for the comment that shares too much.", duration: 6400, view: <Social /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "A text agent that moves appointments and hands every care question to the care team.", duration: 7200, view: <Agent /> },
    { id: "automation", label: "Referrals & automation", services: ["workflow-automation", "ai-automation"], setting: "A scanned referral read into fields and checked for coverage; a coordinator approves.", duration: 6800, view: <Intake /> },
    { id: "lifecycle", label: "Reminders & recalls", services: ["email-marketing", "marketing-automation"], setting: "The yearly visit recall, written so no message names a reason.", duration: 6400, view: <Recall /> },
    { id: "cro", label: "Conversion", services: ["cro"], setting: "A booking-flow test planned from where new patients leave.", duration: 6400, view: <Cro /> },
    { id: "analytics", label: "Analytics", services: ["marketing-analytics"], setting: "New patients by clinic and source, from the schedule, always in aggregate.", duration: 6400, view: <Visits /> },
    { id: "apps", label: "Apps & platforms", services: ["web-app-development", "backend-development"], setting: "A canceled slot filled from the waitlist, synced to the clinical system.", duration: 6800, view: <Board /> },
  ],
  connect: {
    title: "What each system is allowed to see.",
    lead: "The site, the ads, the emails, the agent and the reports all work from the same patients. Each one is built to see only what its job needs.",
    artefact: <Boundary />,
  },
  offer: {
    title: "The whole offer, for healthcare.",
    lead: "Every service we sell, for a practice, clinic or outpatient group.",
    hint: "Every service here is at work in the tour above, around one practice\u2019s front desk.",
    groups: [
      { title: "Being found", line: "Maps, search and the ads beside them.", items: [{ service: "local-seo" }, { service: "seo" }, { service: "paid-media" }, { service: "social-media" }, { service: "content-marketing" }] },
      { title: "Being chosen", line: "The site, the brand and the booking.", items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "branding" }, { service: "cro" }] },
      { title: "The front desk", line: "Texts, reminders, referrals and the queue.", items: [{ service: "ai-agent-development" }, { service: "custom-ai-development" }, { service: "workflow-automation" }, { service: "ai-automation" }, { service: "email-marketing" }, { service: "marketing-automation" }] },
      { title: "Underneath", line: "Schedules, integrations and the numbers.", items: [{ service: "web-app-development" }, { service: "backend-development" }, { service: "marketing-analytics" }] },
    ],
  },
  close: {
    title: "Tell us about the practice.",
    body: "One clinic or many, a single service line or several. A senior person reads every brief and replies with where we would start.",
  },
};
