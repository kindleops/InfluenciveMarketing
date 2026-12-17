import type { IndustryHub } from "../types";
import { Ambient } from "../shared-b/Ambient";
import t from "../shared-b/themes.module.css";
import { Week } from "./Week";
import { Agent } from "./moments/Agent";
import { Analytics } from "./moments/Analytics";
import { Apps } from "./moments/Apps";
import { Automation } from "./moments/Automation";
import { Brand } from "./moments/Brand";
import { Lifecycle } from "./moments/Lifecycle";
import { Local } from "./moments/Local";
import { Paid } from "./moments/Paid";
import { Website } from "./moments/Website";

/*
 * Dental and medical practices, as an industry hub: general, implant,
 * orthodontic and aesthetic practices whose growth is consults that show
 * up and plans that are accepted, and whose advertising must never promise
 * a clinical result.
 *
 * Every moment is set inside one fictional practice, Marenhill Dental in
 * Scottsdale, Arizona. No clinical advice or outcome appears anywhere;
 * patients are shown by first name and initial only, with no dates of
 * birth, record numbers or clinical detail. No figure here is a result.
 */

export const dentalHub: IndustryHub = {
  industry: "dental-medical-practices",
  label: "Dental & medical practices",
  title: ["Fill the chair with the right visit.", "Then help them say yes to the plan."],
  lead: "Websites, local search, paid media, AI agents, automation and recall email for dental and elective medical practices, measured on consults that show up and plans accepted.",
  className: t.dental,
  ambient: <Ambient kind="daylight" />,
  moments: [
    { id: "website", label: "Website & booking", services: ["web-design", "frontend-development"], setting: "An implant page that says what the visit includes, and books a Saturday.", duration: 6400, view: <Website /> },
    { id: "local", label: "Local search", services: ["local-seo", "seo"], setting: "Found for a Saturday dentist, with the question people ask answered.", duration: 6400, view: <Local /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "A headline that promised a result, caught and replaced before it ran.", duration: 6600, view: <Paid /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "A text at 9:48 pm: no clinical answer, a consult booked.", duration: 7000, view: <Agent /> },
    { id: "automation", label: "Plan follow-up", services: ["workflow-automation", "ai-automation"], setting: "Plans presented but not scheduled, followed up until the patient books.", duration: 6400, view: <Automation /> },
    { id: "lifecycle", label: "Recall email", services: ["email-marketing", "marketing-automation"], setting: "Cleaning recalls with the patient\u2019s own hygienist\u2019s open times.", duration: 6000, view: <Lifecycle /> },
    { id: "analytics", label: "Consult analytics", services: ["marketing-analytics", "cro"], setting: "Consults to accepted plans by procedure, and a shorter booking form.", duration: 6400, view: <Analytics /> },
    { id: "apps", label: "Schedule & systems", services: ["web-app-development", "backend-development"], setting: "A consult booked by text placed in the doctor\u2019s chair and written back.", duration: 6400, view: <Apps /> },
    { id: "brand", label: "Brand, content & social", services: ["branding", "content-marketing", "social-media"], setting: "A guide a dentist reviewed, and the week\u2019s posts cut from it.", duration: 6000, view: <Brand /> },
  ],
  connect: {
    title: "One schedule that every service answers to.",
    lead: "The site, search, the ads, the text agent and the follow-up all write to the practice\u2019s schedule, so each is counted in chairs filled and plans accepted, by procedure.",
    artefact: <Week />,
  },
  offer: {
    title: "The whole offer, for dental and medical practices.",
    lead: "Every service we sell, for a general practice, a specialist, a group of offices or an aesthetic clinic.",
    hint: "Every service here is at work in the map above.",
    groups: [
      {
        title: "Being found nearby",
        line: "Maps, search and ads that promise nothing clinical.",
        items: [{ service: "local-seo" }, { service: "seo" }, { service: "paid-media" }, { service: "content-marketing" }, { service: "social-media" }],
      },
      {
        title: "The first visit",
        line: "A site, a booking and an answer after hours.",
        items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "branding" }, { service: "ai-agent-development" }, { service: "custom-ai-development" }],
      },
      {
        title: "Plans and recalls",
        line: "Follow-up and reminders the front desk doesn\u2019t chase.",
        items: [{ service: "workflow-automation" }, { service: "ai-automation" }, { service: "email-marketing" }, { service: "marketing-automation" }],
      },
      {
        title: "The systems and the counting",
        line: "The schedule, and what each channel filled.",
        items: [{ service: "web-app-development" }, { service: "backend-development" }, { service: "marketing-analytics" }, { service: "cro" }],
      },
    ],
  },
  close: {
    title: "Tell us about the practice.",
    body: "The procedures you want more of, the offices and the chairs, and where patients come from now. A senior person reads every brief and replies with where we would start.",
  },
};
