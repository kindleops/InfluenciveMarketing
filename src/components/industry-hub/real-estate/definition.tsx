import type { IndustryHub } from "../types";
import { Ambient } from "../shared-b/Ambient";
import t from "../shared-b/themes.module.css";
import { Journey } from "./Journey";
import { Agent } from "./moments/Agent";
import { Analytics } from "./moments/Analytics";
import { Apps } from "./moments/Apps";
import { Automation } from "./moments/Automation";
import { Brand } from "./moments/Brand";
import { Lifecycle } from "./moments/Lifecycle";
import { Paid } from "./moments/Paid";
import { Search } from "./moments/Search";
import { Website } from "./moments/Website";

/*
 * Real estate, as an industry hub: brokerages, teams and developers, whose
 * clients take months to decide and whose ads carry fair housing law. The
 * work is built for that timeline: an owned search and list instead of
 * rented portal leads, follow-up that lasts, and reporting on closings.
 *
 * Every moment is set inside one fictional brokerage, Brackwater Realty in
 * Denver, and most follow the Forest St listing in Park Hill. Listings are
 * drawn in code and carry no street numbers. No figure here is a result.
 */

export const realEstateHub: IndustryHub = {
  industry: "real-estate",
  label: "Real estate",
  title: ["A home search runs for months.", "Be the brokerage still there at the end."],
  lead: "Websites, home search, neighborhood content, paid media, AI agents, CRM automation and listing email for brokerages and teams, measured on closings.",
  className: t.realEstate,
  ambient: <Ambient kind="dusk" />,
  moments: [
    { id: "website", label: "Website & home search", services: ["web-design", "frontend-development"], setting: "The brokerage\u2019s own search: a buyer narrows Park Hill and saves it.", duration: 6600, view: <Website /> },
    { id: "search", label: "Neighborhood search", services: ["seo", "local-seo", "content-marketing"], setting: "A neighborhood guide cited by AI answers, the office in the map results.", duration: 6400, view: <Search /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "A listing campaign built inside the housing ad rules.", duration: 7000, view: <Paid /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "A question at 10:42 pm answered within fair housing, and a tour booked.", duration: 7000, view: <Agent /> },
    { id: "automation", label: "CRM automation", services: ["workflow-automation", "ai-automation"], setting: "Every inquiry read, routed and texted, then followed for nine months.", duration: 6600, view: <Automation /> },
    { id: "lifecycle", label: "Listing email", services: ["email-marketing", "marketing-automation"], setting: "A new listing to every saved search it matches, the morning it lists.", duration: 6400, view: <Lifecycle /> },
    { id: "analytics", label: "Analytics & testing", services: ["marketing-analytics", "cro"], setting: "Closings traced to where each client began, and a listing-page test.", duration: 6800, view: <Analytics /> },
    { id: "apps", label: "Transaction app", services: ["web-app-development", "backend-development"], setting: "Contract deadlines kept, documents filed, the lender told.", duration: 6600, view: <Apps /> },
    { id: "brand", label: "Brand & social", services: ["branding", "social-media"], setting: "The yard sign, the palette, and the feed in one system.", duration: 6000, view: <Brand /> },
  ],
  connect: {
    title: "One client record from first search to closing.",
    lead: "The site, the guides, the ads, the agent, the emails and the transaction app all write to the same record, so a closing in June is credited to the search that started it in November.",
    artefact: <Journey />,
  },
  offer: {
    title: "The whole offer, for real estate.",
    lead: "Every service we sell, for a brokerage, a team, a developer or a property manager.",
    hint: "Every service here is at work in the map above.",
    groups: [
      {
        title: "Owning the search",
        line: "A site, a search and guides buyers return to.",
        items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "seo" }, { service: "local-seo" }, { service: "content-marketing" }],
      },
      {
        title: "Reaching buyers and sellers",
        line: "Ads and posts inside the housing rules.",
        items: [{ service: "paid-media" }, { service: "social-media" }, { service: "branding" }],
      },
      {
        title: "Staying in touch for months",
        line: "Answers, routing and follow-up that last.",
        items: [{ service: "ai-agent-development" }, { service: "custom-ai-development" }, { service: "workflow-automation" }, { service: "ai-automation" }, { service: "email-marketing" }, { service: "marketing-automation" }],
      },
      {
        title: "Closing and counting",
        line: "The transaction, and the credit for it.",
        items: [{ service: "web-app-development" }, { service: "backend-development" }, { service: "marketing-analytics" }, { service: "cro" }],
      },
    ],
  },
  close: {
    title: "Tell us about the brokerage.",
    body: "The markets, the agents and where closings come from now. A senior person reads every brief and replies with where we would start.",
  },
};
