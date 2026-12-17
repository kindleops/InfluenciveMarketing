import type { IndustryHub } from "../types";
import { Ambient } from "../shared-b/Ambient";
import t from "../shared-b/themes.module.css";
import { LocationRecord } from "./Record";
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
 * Multi-location and franchise, as an industry hub: brands with many sites
 * where headquarters governs the core and each location competes on its
 * own street, and where owners pay into funds and are owed reporting.
 *
 * Every moment is set inside one fictional franchise system, Halcyra Swim
 * School, with 62 pools in nine states, and most follow the South Lamar
 * pool in Austin. No figure here is a result.
 */

export const multiHub: IndustryHub = {
  industry: "multi-location",
  label: "Multi-location & franchise",
  title: ["One brand, sixty front doors.", "Each one wins its own street."],
  lead: "Location pages, Business Profiles, local paid media, AI agents, launch automation and owner reporting for multi-location brands and franchise systems, governed centrally and reported per location.",
  className: t.multi,
  ambient: <Ambient kind="pool" />,
  moments: [
    { id: "website", label: "Locator & location pages", services: ["web-design", "frontend-development"], setting: "A parent finds the nearest pool and its open classes this week.", duration: 6400, view: <Website /> },
    { id: "local", label: "Local search", services: ["local-seo", "seo"], setting: "Sixty-two profiles in one manager, and the map rank around one pool.", duration: 6600, view: <Local /> },
    { id: "paid", label: "Local paid media", services: ["paid-media"], setting: "Budgets that follow open seats, inside the brand fund.", duration: 6400, view: <Paid /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "The front desk line answered while every coach is in the water.", duration: 6600, view: <Agent /> },
    { id: "automation", label: "Launch automation", services: ["workflow-automation", "ai-automation"], setting: "A new pool\u2019s launch runs itself from the opening date.", duration: 6600, view: <Automation /> },
    { id: "lifecycle", label: "Local email", services: ["email-marketing", "marketing-automation"], setting: "One template, each pool\u2019s own news, the family\u2019s own coach.", duration: 6000, view: <Lifecycle /> },
    { id: "analytics", label: "Owner reporting", services: ["marketing-analytics", "cro"], setting: "Each owner\u2019s month in their terms, and a test on every location page.", duration: 6400, view: <Analytics /> },
    { id: "apps", label: "Schedule & platform", services: ["web-app-development", "backend-development"], setting: "A class fills, and everything that sells it knows.", duration: 6000, view: <Apps /> },
    { id: "brand", label: "Brand, content & social", services: ["branding", "content-marketing", "social-media"], setting: "A guide on every page, and one post template in three cities.", duration: 6000, view: <Brand /> },
  ],
  connect: {
    title: "One master record for every location.",
    lead: "The pages, the profiles, the ads, the agent and the emails all read from the same record, so a change is made once and is true everywhere a customer looks.",
    artefact: <LocationRecord />,
  },
  offer: {
    title: "The whole offer, for multi-location brands.",
    lead: "Every service we sell, for a franchise system, a regional chain or a brand opening its fiftieth site.",
    hint: "Every service here is at work in the map above.",
    groups: [
      {
        title: "Every location found",
        line: "Pages, profiles and local search, site by site.",
        items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "local-seo" }, { service: "seo" }, { service: "content-marketing" }],
      },
      {
        title: "Every location busy",
        line: "Local media and posts under one brand.",
        items: [{ service: "paid-media" }, { service: "social-media" }, { service: "branding" }, { service: "email-marketing" }, { service: "marketing-automation" }],
      },
      {
        title: "Run from the center",
        line: "Agents, launches and the systems under them.",
        items: [{ service: "ai-agent-development" }, { service: "custom-ai-development" }, { service: "workflow-automation" }, { service: "ai-automation" }, { service: "web-app-development" }, { service: "backend-development" }],
      },
      {
        title: "Reported per location",
        line: "What each owner\u2019s money bought.",
        items: [{ service: "marketing-analytics" }, { service: "cro" }],
      },
    ],
  },
  close: {
    title: "Tell us about the system.",
    body: "How many locations, who owns them, and what the center governs now. A senior person reads every brief and replies with where we would start.",
  },
};
