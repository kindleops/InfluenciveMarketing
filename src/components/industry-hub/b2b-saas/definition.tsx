import type { IndustryHub } from "../types";
import { Account } from "./Account";
import { trellicorFace } from "./fonts";
import { Cro } from "./moments/Cro";
import { Demo } from "./moments/Demo";
import { Import } from "./moments/Import";
import { Onboard } from "./moments/Onboard";
import { Paid } from "./moments/Paid";
import { Pipeline } from "./moments/Pipeline";
import { Release } from "./moments/Release";
import { Report } from "./moments/Report";
import { Route } from "./moments/Route";
import { Search } from "./moments/Search";
import { Social } from "./moments/Social";
import t from "./theme.module.css";

/*
 * B2B SaaS, as an industry hub: software companies selling to businesses,
 * from the first search to the renewal. Every moment is set at Trellicor, a
 * fictional maintenance and inspection platform for multi-site grocers,
 * and one prospect, Pemberline Foods, also fictional; their names stay
 * inside the screens. No figure here is a client's result.
 */

export const saasHub: IndustryHub = {
  industry: "b2b-saas",
  label: "B2B SaaS",
  title: ["From the first search", "to the renewal."],
  lead: "Websites, search, paid media, content, AI agents, automation and the product itself, for software companies that sell to businesses.",
  className: `${trellicorFace.variable} ${t.page}`,
  moments: [
    { id: "website", label: "Website & demo", services: ["web-design", "frontend-development"], setting: "A demo form that looks the company up instead of asking, and books the right rep.", duration: 7000, view: <Demo /> },
    { id: "search", label: "Search & AI answers", services: ["seo", "local-seo"], setting: "The question a buyer asks before there is a shortlist, answered from the right pages.", duration: 6800, view: <Search /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "Account-based ads set to the pipeline they create, not the clicks.", duration: 6600, view: <Paid /> },
    { id: "content", label: "Brand & content", services: ["branding", "content-marketing"], setting: "A yearly field report in the brand\u2019s system, and the pieces cut from it.", duration: 6600, view: <Report /> },
    { id: "social", label: "Social", services: ["social-media"], setting: "The week\u2019s posts from the people buyers listen to, each approved before it goes.", duration: 6000, view: <Social /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "An assistant in the product that maps a new customer\u2019s spreadsheet; a person imports.", duration: 7200, view: <Import /> },
    { id: "automation", label: "Routing & automation", services: ["workflow-automation", "ai-automation"], setting: "A demo request enriched, read, routed and claimed before anyone types.", duration: 6800, view: <Route /> },
    { id: "lifecycle", label: "Trial & lifecycle", services: ["email-marketing", "marketing-automation"], setting: "The next email decided by what the trial account has, and hasn\u2019t, done.", duration: 6400, view: <Onboard /> },
    { id: "cro", label: "Conversion", services: ["cro"], setting: "A demo form test read on qualified demos, with the show rate as a guardrail.", duration: 6400, view: <Cro /> },
    { id: "analytics", label: "Analytics", services: ["marketing-analytics"], setting: "New pipeline by source, read on the last touch and on every touch.", duration: 6400, view: <Pipeline /> },
    { id: "apps", label: "Product & platform", services: ["web-app-development", "backend-development"], setting: "An offline inspection app and the release behind a flag, widened store by store.", duration: 6800, view: <Release /> },
  ],
  connect: {
    title: "One account, from first visit to renewal.",
    lead: "The search, the demo form, the routing, the trial emails and the product all write to the same record, so it is clear which ones moved the account and when.",
    artefact: <Account />,
  },
  offer: {
    title: "The whole offer, for B2B SaaS.",
    lead: "Every service we sell, for a software company that sells to businesses.",
    hint: "Every service here is at work in the tour above, on one account\u2019s year.",
    groups: [
      { title: "Demand", line: "Where buyers find the product before they talk to anyone.", items: [{ service: "seo" }, { service: "local-seo" }, { service: "paid-media" }, { service: "content-marketing" }, { service: "social-media" }] },
      { title: "The site & the brand", line: "Where they decide to book the demo.", items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "branding" }, { service: "cro" }] },
      { title: "Pipeline & trial", line: "From request to a team using it every day.", items: [{ service: "workflow-automation" }, { service: "ai-automation" }, { service: "email-marketing" }, { service: "marketing-automation" }, { service: "marketing-analytics" }] },
      { title: "The product", line: "What they log into, and what runs under it.", items: [{ service: "web-app-development" }, { service: "backend-development" }, { service: "ai-agent-development" }, { service: "custom-ai-development" }] },
    ],
  },
  close: {
    title: "Tell us what you sell, and to whom.",
    body: "One product or a suite, a first website or a rebuild. A senior person reads every brief and replies with where we would start.",
  },
};
