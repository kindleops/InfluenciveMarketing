import type { IndustryHub } from "../types";
import { hartwoldFace } from "./fonts";
import { Agent } from "./moments/Agent";
import { Brand } from "./moments/Brand";
import { Cro } from "./moments/Cro";
import { Flow } from "./moments/Flow";
import { Margin } from "./moments/Margin";
import { Paid } from "./moments/Paid";
import { Returns } from "./moments/Returns";
import { Search } from "./moments/Search";
import { Social } from "./moments/Social";
import { Store } from "./moments/Store";
import { Wholesale } from "./moments/Wholesale";
import { Receipt } from "./Receipt";
import t from "./theme.module.css";

/*
 * Ecommerce, as an industry hub: direct-to-consumer brands, Shopify and
 * headless stores, retailers selling online and in a few stores of their
 * own. Every moment is set at Hartwold, a fictional cookware brand selling
 * online, through stockists and from one studio in Brooklyn; its name stays
 * inside the screens. No figure here is a client's result.
 */

export const ecommerceHub: IndustryHub = {
  industry: "ecommerce",
  label: "Ecommerce",
  title: ["Every order, from search", "to the second one."],
  lead: "Storefronts, search, paid media, email and SMS, AI agents and the operations behind them, for brands that sell online.",
  className: `${hartwoldFace.variable} ${t.page}`,
  moments: [
    { id: "store", label: "Storefront & checkout", services: ["web-design", "frontend-development"], setting: "A product page and cart built to sell the pot and what goes with it.", duration: 7200, view: <Store /> },
    { id: "search", label: "Search & shopping", services: ["seo", "local-seo"], setting: "Search, AI answers and local stock, all leading to the brand\u2019s own store.", duration: 6800, view: <Search /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "A shopping campaign set to bid on what each order leaves, not on revenue.", duration: 6600, view: <Paid /> },
    { id: "social", label: "Social & video", services: ["social-media"], setting: "Last week\u2019s clips read side by side; the best opening gets next week\u2019s slot.", duration: 6600, view: <Social /> },
    { id: "brand", label: "Brand & content", services: ["branding", "content-marketing"], setting: "A packaging system and the journal that carries it into content.", duration: 6200, view: <Brand /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "An assistant that answers from the store\u2019s own product data and stock.", duration: 6800, view: <Agent /> },
    { id: "automation", label: "Returns & automation", services: ["workflow-automation", "ai-automation"], setting: "A warranty request handled from first message to label; a person approves.", duration: 7400, view: <Returns /> },
    { id: "lifecycle", label: "Email & SMS", services: ["email-marketing", "marketing-automation"], setting: "The messages after delivery, split by what the customer already owns.", duration: 6400, view: <Flow /> },
    { id: "cro", label: "Conversion", services: ["cro"], setting: "A phone product-page test, designed from where shoppers leave.", duration: 6800, view: <Cro /> },
    { id: "analytics", label: "Analytics", services: ["marketing-analytics"], setting: "What an order leaves after every cost, first orders against repeat.", duration: 6600, view: <Margin /> },
    { id: "apps", label: "Apps & platforms", services: ["web-app-development", "backend-development"], setting: "A wholesale portal for stockists, and the service that keeps stock true.", duration: 6800, view: <Wholesale /> },
  ],
  connect: {
    title: "One order, read to the dollar.",
    lead: "Search, ads, the store, the agent and every email write to the same order, so it is clear what each one cost and what the customer was worth.",
    artefact: <Receipt />,
  },
  offer: {
    title: "The whole offer, for ecommerce.",
    lead: "Every service we sell, for a brand that sells online.",
    hint: "Every service here is at work in the tour above, on one store\u2019s orders.",
    groups: [
      { title: "The store", line: "Where customers find the product, and buy it.", items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "cro" }, { service: "branding" }] },
      { title: "New customers", line: "Searches, ads and posts that end at checkout.", items: [{ service: "seo" }, { service: "local-seo" }, { service: "paid-media" }, { service: "social-media" }, { service: "content-marketing" }] },
      { title: "Every order after", line: "Service, returns and the second order.", items: [{ service: "email-marketing" }, { service: "marketing-automation" }, { service: "ai-agent-development" }, { service: "custom-ai-development" }, { service: "ai-automation" }] },
      { title: "The operation", line: "Stock, wholesale and the numbers behind them.", items: [{ service: "workflow-automation" }, { service: "web-app-development" }, { service: "backend-development" }, { service: "marketing-analytics" }] },
    ],
  },
  close: {
    title: "Tell us what you sell.",
    body: "One store or several, a brand or a retailer. A senior person reads every brief and replies with where we would start.",
  },
};
