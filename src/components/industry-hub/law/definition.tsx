import type { IndustryHub } from "../types";
import { Ambient } from "../shared-b/Ambient";
import t from "../shared-b/themes.module.css";
import { Ledger } from "./Ledger";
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
 * Law firms, as an industry hub: plaintiff, criminal defense, estate and
 * family practices with one to a handful of offices, judged on signed
 * cases rather than calls, and on how fast a person gets a real answer.
 *
 * Every moment is set inside one fictional firm, Pellmont Law Group, with
 * offices in Columbus, Dayton and Cincinnati, Ohio. Nothing here predicts
 * or promises a result for anyone: the pages explain, the agent takes
 * facts and hands them to an attorney, and every piece of advertising
 * passes the firm's own review. No figure here is a result.
 */

export const lawHub: IndustryHub = {
  industry: "law-firms",
  label: "Law firms",
  title: ["People choose a lawyer in minutes.", "Be the firm that answers."],
  lead: "Websites, local search, paid media, intake agents, automation and follow-up for law firms, measured on signed cases and written for an attorney\u2019s review.",
  className: t.law,
  ambient: <Ambient kind="blinds" />,
  moments: [
    { id: "website", label: "Website & intake", services: ["web-design", "frontend-development"], setting: "A practice page that explains costs and next steps, and books a call tonight.", duration: 7000, view: <Website /> },
    { id: "local", label: "Local & search", services: ["local-seo", "seo"], setting: "Three offices on the map, and a review answered without confirming a client.", duration: 6800, view: <Local /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "Budget moved between practice areas by cost per signed case.", duration: 6800, view: <Paid /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "A call at 1 am: facts taken, conflicts checked, the on-call attorney paged.", duration: 7400, view: <Agent /> },
    { id: "automation", label: "Automation", services: ["workflow-automation", "ai-automation"], setting: "A signed case opens its own matter, and the next inquiry moves up.", duration: 7200, view: <Automation /> },
    { id: "lifecycle", label: "Email & follow-up", services: ["email-marketing", "marketing-automation"], setting: "Tomorrow\u2019s consultations reminded, each told what to bring.", duration: 6600, view: <Lifecycle /> },
    { id: "analytics", label: "Intake analytics", services: ["marketing-analytics", "cro"], setting: "Signed cases by source, and the evening hours that go unanswered.", duration: 6800, view: <Analytics /> },
    { id: "apps", label: "Client portal", services: ["web-app-development", "backend-development"], setting: "A client uploads bills and sees where the work stands.", duration: 6600, view: <Apps /> },
    { id: "brand", label: "Brand & content", services: ["branding", "content-marketing", "social-media"], setting: "A month of guides by practice area, each approved by an attorney.", duration: 6600, view: <Brand /> },
  ],
  connect: {
    title: "One intake record under every service.",
    lead: "The site, search, the ads, the after-hours agent and the follow-up emails all write to the same record, so every source is judged on the cases it signs, not the calls it makes.",
    artefact: <Ledger />,
  },
  offer: {
    title: "The whole offer, for law firms.",
    lead: "Every service we sell, for a single office or a firm with several, in any practice area.",
    hint: "Every service here is at work in the map above.",
    groups: [
      {
        title: "Being found",
        line: "The map, search and ads, office by office.",
        items: [{ service: "local-seo" }, { service: "seo" }, { service: "paid-media" }, { service: "content-marketing" }, { service: "social-media" }],
      },
      {
        title: "The first conversation",
        line: "The site, the intake and the answer at 1 am.",
        items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "ai-agent-development" }, { service: "custom-ai-development" }],
      },
      {
        title: "From inquiry to matter",
        line: "Intake, follow-up and the client\u2019s own view.",
        items: [{ service: "workflow-automation" }, { service: "ai-automation" }, { service: "email-marketing" }, { service: "marketing-automation" }, { service: "web-app-development" }, { service: "backend-development" }],
      },
      {
        title: "Knowing what works",
        line: "Sources judged on signed cases.",
        items: [{ service: "marketing-analytics" }, { service: "cro" }, { service: "branding" }],
      },
    ],
  },
  close: {
    title: "Tell us about the firm.",
    body: "The practice areas, the offices and where cases come from now. A senior person reads every brief and replies with where we would start.",
  },
};
