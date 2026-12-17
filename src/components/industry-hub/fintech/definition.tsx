import type { IndustryHub } from "../types";
import { Ambient } from "../shared-b/Ambient";
import t from "../shared-b/themes.module.css";
import { Claims } from "./Claims";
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
 * Fintech, as an industry hub: consumer and business fintech, payments,
 * lending and banking-as-a-service companies, judged on activated users,
 * not sign-ups, and writing every claim to clear their own compliance
 * review.
 *
 * Every moment is set inside one fictional company, Tolvane (business
 * checking, cards and bill pay for small businesses), and follows one
 * applicant, Tallgrass & Ink Studio LLC, from search to first payment. No
 * real bank or processor is drawn, and no compliance claim is made: review
 * and sign-off belong to the company's own team. No figure here is a
 * result.
 */

export const fintechHub: IndustryHub = {
  industry: "fintech",
  label: "Fintech",
  title: ["Trust is the conversion rate.", "Build every part to earn it."],
  lead: "Websites, onboarding, paid media, AI agents, automation and lifecycle marketing for fintech companies, written to clear review and carry users to their first deposit.",
  className: t.fintech,
  ambient: <Ambient kind="glass" />,
  moments: [
    { id: "website", label: "Website & sign-up", services: ["web-design", "frontend-development"], setting: "A business account opened on the company\u2019s own site, every fee written out.", duration: 7000, view: <Website /> },
    { id: "search", label: "Search & content", services: ["seo", "content-marketing", "local-seo"], setting: "A reviewed guide that search and AI answers cite by name.", duration: 6800, view: <Search /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "A campaign bid on funded accounts, its ads built from approved claims.", duration: 7000, view: <Paid /> },
    { id: "lifecycle", label: "Onboarding emails", services: ["email-marketing", "marketing-automation"], setting: "Onboarding messages sent by what each new customer has done so far.", duration: 6800, view: <Lifecycle /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "A support agent explains a held payment; people decide on the payment.", duration: 7400, view: <Agent /> },
    { id: "automation", label: "Automation", services: ["workflow-automation", "ai-automation"], setting: "Business verification: documents read and checked, the decision left to a person.", duration: 7400, view: <Automation /> },
    { id: "analytics", label: "Conversion & analytics", services: ["marketing-analytics", "cro"], setting: "Acquisition judged on first deposits, and the step that loses most under test.", duration: 6800, view: <Analytics /> },
    { id: "apps", label: "Apps & platforms", services: ["web-app-development", "backend-development"], setting: "The customer\u2019s web app: a payment approved twice, recorded once.", duration: 6800, view: <Apps /> },
    { id: "brand", label: "Brand & social", services: ["branding", "social-media"], setting: "A brand system, and the week\u2019s posts set in it.", duration: 6600, view: <Brand /> },
  ],
  connect: {
    title: "One library of approved claims under every service.",
    lead: "The ads, the site, the emails, the app listing and the agents all write from the same reviewed lines, so a claim is checked once and changed in one place.",
    artefact: <Claims />,
  },
  offer: {
    title: "The whole offer, for fintech.",
    lead: "Every service we sell, for a consumer app, a business bank, a payments company or a lender.",
    hint: "Every service here is at work in the map above.",
    groups: [
      {
        title: "The product, in public",
        line: "The site, the sign-up and the brand people check first.",
        items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "branding" }, { service: "web-app-development" }, { service: "backend-development" }],
      },
      {
        title: "People finding you",
        line: "Search, ads and posts that clear review.",
        items: [{ service: "seo" }, { service: "local-seo" }, { service: "paid-media" }, { service: "social-media" }, { service: "content-marketing" }],
      },
      {
        title: "Getting to a deposit",
        line: "Onboarding, support and checks, handled.",
        items: [{ service: "ai-agent-development" }, { service: "custom-ai-development" }, { service: "ai-automation" }, { service: "workflow-automation" }],
      },
      {
        title: "Staying active",
        line: "Messages and measures built on what users do.",
        items: [{ service: "email-marketing" }, { service: "marketing-automation" }, { service: "cro" }, { service: "marketing-analytics" }],
      },
    ],
  },
  close: {
    title: "Tell us what you\u2019re building.",
    body: "A consumer app, a business account, a card, a lending product or the rails under someone else\u2019s. A senior person reads every brief and replies with where we would start.",
  },
};
