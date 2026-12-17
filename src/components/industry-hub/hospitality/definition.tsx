import type { IndustryHub } from "../types";
import { houseSerif } from "./fonts";
import { GuestFile } from "./GuestFile";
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
 * The businesses in the moments are fictional: Wrenmoor House (a boutique
 * hotel in Charleston), Calloway Hotels (a group of four properties),
 * Larkspur & Wick (three restaurants in Nashville) and The Calder Club (a
 * private club in Chicago). Their figures belong to the demonstrations;
 * nothing here is a client or a result.
 */

export const hospitalityHub: IndustryHub = {
  industry: "hospitality-luxury",
  label: "Hospitality & luxury",
  title: ["Everything guests touch,", "built as one system."],
  lead: "Websites, search, paid media, AI agents, automation and lifecycle marketing for hotel groups, boutique hotels, restaurant groups, private clubs and luxury brands.",
  className: houseSerif.variable,
  moments: [
    { id: "website", label: "Website & booking", services: ["web-design", "frontend-development"], setting: "Wrenmoor House, a boutique hotel in Charleston", duration: 7400, view: <Website /> },
    { id: "search", label: "Search & AI answers", services: ["seo", "local-seo"], setting: "A traveler\u2019s search, answered from the hotel\u2019s own pages", duration: 6800, view: <Search /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "Calloway Hotels, a group of four properties", duration: 7000, view: <Paid /> },
    { id: "social", label: "Social media", services: ["social-media"], setting: "Larkspur & Wick, three restaurants in Nashville", duration: 6600, view: <Social /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "Guest messages at Wrenmoor House, approved at the front desk", duration: 7600, view: <Agent /> },
    { id: "automation", label: "Automation", services: ["workflow-automation", "ai-automation", "marketing-automation"], setting: "The Calloway, Savannah: a wedding block from inquiry to contract", duration: 7600, view: <Automation /> },
    { id: "lifecycle", label: "Email & lifecycle", services: ["email-marketing"], setting: "A returning guest at Wrenmoor House", duration: 6600, view: <Lifecycle /> },
    { id: "cro", label: "Conversion", services: ["cro"], setting: "A test on the Wrenmoor House booking panel", duration: 7000, view: <Cro /> },
    { id: "analytics", label: "Analytics", services: ["marketing-analytics"], setting: "Calloway Hotels: revenue by channel, net of costs", duration: 6800, view: <Analytics /> },
    { id: "apps", label: "Apps & platforms", services: ["web-app-development", "backend-development"], setting: "The Calder Club, a private club in Chicago", duration: 6600, view: <Apps /> },
    { id: "brand", label: "Brand & content", services: ["branding", "content-marketing"], setting: "Wrenmoor House: the brand, and the journal set in it", duration: 6800, view: <Brand /> },
  ],
  connect: {
    title: "One guest record under every service.",
    lead: "Search, ads, the website, the agents and every email read from one record and write back to it, so each service makes the next one better.",
    artefact: <GuestFile />,
  },
  offer: {
    title: "The whole offer, for hospitality.",
    lead: "Every service we sell works for a hotel, a restaurant group, a private club or a luxury brand.",
    groups: [
      {
        title: "Build the place online",
        items: [
          { service: "web-design", line: "A site that sells the stay and books it direct." },
          { service: "frontend-development", line: "Room, menu and event pages that load fast on any phone." },
          { service: "web-app-development", line: "Guest, member and staff apps your team runs on." },
          { service: "backend-development", line: "Booking engine, property system, POS and CRM, connected." },
          { service: "branding", line: "A name, a voice and a look worthy of the place." },
        ],
      },
      {
        title: "Bring guests in",
        items: [
          { service: "seo", line: "Found for the searches guests make, and cited in AI answers." },
          { service: "local-seo", line: "On the map in every city you operate." },
          { service: "paid-media", line: "Search, metasearch and social, judged on revenue after commission." },
          { service: "social-media", line: "Image-led posts and creators that fill rooms and tables." },
          { service: "content-marketing", line: "City guides and pages for weddings, events and private hire." },
        ],
      },
      {
        title: "Run the operation",
        items: [
          { service: "ai-agent-development", line: "Agents that answer guests, with staff approving what matters." },
          { service: "custom-ai-development", line: "AI built on your menus, rooms and house rules." },
          { service: "ai-automation", line: "Requests, reviews and reports handled before the shift starts." },
          { service: "workflow-automation", line: "Group and event inquiries, from first email to signed contract." },
        ],
      },
      {
        title: "Bring them back",
        items: [
          { service: "email-marketing", line: "Pre-arrival, thank-you and anniversary messages from one record." },
          { service: "marketing-automation", line: "Guest data connected, segmented and acted on." },
          { service: "cro", line: "More visits end in a booking or a reservation." },
          { service: "marketing-analytics", line: "Net revenue by channel, property and season, in one view." },
        ],
      },
    ],
  },
  close: {
    title: "Tell us what you run.",
    body: "A hotel, a group of them, a restaurant, a club or a brand. A senior person reads every brief and replies with where we would start.",
  },
};
