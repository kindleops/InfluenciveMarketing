import type { IndustryHub } from "../types";
import { houseSerif } from "./fonts";
import { GuestFile } from "./GuestFile";
import { hospitalityHeadline } from "./headline";
import { Agent } from "./moments/Agent";
import { Analytics } from "./moments/Analytics";
import { Apps } from "./moments/Apps";
import { Automation } from "./moments/Automation";
import { Brand } from "./moments/Brand";
import { Cro } from "./moments/Cro";
import { Lifecycle } from "./moments/Lifecycle";
import { Paid } from "./moments/Paid";
import { Search } from "./moments/Search";
import { Social } from "./moments/Social";
import { Website } from "./moments/Website";

/*
 * Hospitality & luxury, as an industry hub: US hotel and resort groups,
 * boutique hotels, restaurant groups, private clubs and luxury brands.
 *
 * The moments are set at group scale. The businesses in them are fictional:
 * Vellamy Hotels & Resorts (eighteen properties, Wrenmoor House among them),
 * Quillon & Ash (nine restaurants), The Tessaly Club (houses in Chicago, New
 * York and Miami) and Corvane (a fragrance house). Their names stay inside the
 * screens; the line under each frame says only what the service does. No
 * figure here is a client's result.
 */

export const hospitalityHub: IndustryHub = {
  industry: "hospitality-luxury",
  label: "Hospitality & luxury",
  who: "hotel groups",
  title: hospitalityHeadline,
  lead: "Websites, search, paid media, AI agents, automation and lifecycle marketing for hotel groups, boutique hotels, restaurant groups, private clubs and luxury brands.",
  className: houseSerif.variable,
  moments: [
    { id: "website", label: "Website & booking", services: ["web-design", "frontend-development"], setting: "A hotel group\u2019s site: one search across every property, booked direct.", duration: 7400, view: <Website /> },
    { id: "search", label: "Search & AI answers", services: ["seo", "local-seo"], setting: "Search and AI answers that cite the hotel\u2019s own pages.", duration: 6800, view: <Search /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "A portfolio campaign set up to bid on revenue after commission.", duration: 7000, view: <Paid /> },
    { id: "social", label: "Social media", services: ["social-media"], setting: "A restaurant group\u2019s week of posts, planned across every venue.", duration: 6600, view: <Social /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "An agent answers guests across the portfolio; staff approve what matters.", duration: 7600, view: <Agent /> },
    { id: "automation", label: "Automation", services: ["workflow-automation", "ai-automation", "marketing-automation"], setting: "A wedding block taken from inquiry to signed contract.", duration: 7600, view: <Automation /> },
    { id: "lifecycle", label: "Email & lifecycle", services: ["email-marketing"], setting: "A recognition program that remembers a guest at every property.", duration: 6600, view: <Lifecycle /> },
    { id: "cro", label: "Conversion", services: ["cro"], setting: "A booking-panel test, designed and scoped before it runs.", duration: 7000, view: <Cro /> },
    { id: "analytics", label: "Analytics", services: ["marketing-analytics"], setting: "The board a group reads each morning: channel mix, net of costs.", duration: 6800, view: <Analytics /> },
    { id: "apps", label: "Apps & platforms", services: ["web-app-development", "backend-development"], setting: "A private club\u2019s member app, one account at every house.", duration: 6600, view: <Apps /> },
    { id: "brand", label: "Brand & content", services: ["branding", "content-marketing"], setting: "A luxury house\u2019s brand system, and the campaign set in it.", duration: 6800, view: <Brand /> },
  ],
  note: "The businesses, guests and figures on this page are invented.",
  connect: {
    title: "One guest record under every service.",
    lead: "Search, ads, the website, the agents and every email read from it and write back to it.",
    artefact: <GuestFile />,
  },
  offer: {
    title: "The whole offer, for hospitality.",
    lead: "Every service we sell, for hotels, restaurants, private clubs and luxury brands.",
    picture: {
      avif: "/stage3/hospitality/room-304-1200.avif 1200w, /stage3/hospitality/room-304-2400.avif 2400w",
      src: "/stage3/hospitality/room-304.jpg",
      alt: "A hotel room in evening light: a made bed with a green headboard, an armchair at a tall window and a fire laid in the hearth.",
      w: 1600,
      h: 900,
    },
    groups: [
      {
        title: "The place, online",
        line: "Where guests find you, and what they see.",
        items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "branding" }, { service: "web-app-development" }, { service: "backend-development" }],
      },
      {
        title: "Guests coming in",
        line: "Searches, ads and posts that end in a booking.",
        items: [{ service: "seo" }, { service: "local-seo" }, { service: "paid-media" }, { service: "social-media" }, { service: "content-marketing" }],
      },
      {
        title: "The stay itself",
        line: "Guest requests, weddings and buyouts, handled.",
        items: [{ service: "ai-agent-development" }, { service: "custom-ai-development" }, { service: "ai-automation" }, { service: "workflow-automation" }],
      },
      {
        title: "Guests coming back",
        line: "One record, read before every message.",
        items: [{ service: "email-marketing" }, { service: "marketing-automation" }, { service: "cro" }, { service: "marketing-analytics" }],
      },
    ],
  },
  close: {
    title: "Tell us what you run",
    body: "A hotel, a group of them, a restaurant, a club or a brand. A person reads every brief and replies with where we would start.",
  },
};
