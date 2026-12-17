import type { IndustryHub } from "../types";
import { Folder } from "./Folder";
import { wexcombeFace } from "./fonts";
import { Chase } from "./moments/Chase";
import { Cro } from "./moments/Cro";
import { Engage } from "./moments/Engage";
import { Fees } from "./moments/Fees";
import { Insight } from "./moments/Insight";
import { Letters } from "./moments/Letters";
import { Paid } from "./moments/Paid";
import { People } from "./moments/People";
import { Portal } from "./moments/Portal";
import { Search } from "./moments/Search";
import { Update } from "./moments/Update";
import t from "./theme.module.css";

/*
 * Professional services, as an industry hub: accounting, law, consulting
 * and advisory firms. Every moment is set at Wexcombe, a fictional CPA and
 * advisory firm with offices in Minneapolis, St. Paul and Madison; its
 * name stays inside the screens. Nothing here is tax advice or a client's
 * result.
 */

export const professionalHub: IndustryHub = {
  industry: "professional-services",
  label: "Professional Services",
  title: ["Clients choose people.", "Make yours easy to find."],
  lead: "Websites, search, content, paid media, AI agents, automation and client portals, for accounting, law, consulting and advisory firms.",
  className: `${wexcombeFace.variable} ${t.page}`,
  moments: [
    { id: "website", label: "Website & people", services: ["web-design", "frontend-development"], setting: "A people finder that ends with twenty minutes in the right partner\u2019s calendar.", duration: 6800, view: <People /> },
    { id: "search", label: "Search & AI answers", services: ["seo", "local-seo"], setting: "A partner\u2019s guide cited in the answer, ranking below it, with the offices on the map.", duration: 6600, view: <Search /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "Last week\u2019s search terms read line by line; the wrong ones become negatives.", duration: 6400, view: <Paid /> },
    { id: "brand", label: "Brand", services: ["branding"], setting: "Proposals, letters and memos in one document system.", duration: 6000, view: <Letters /> },
    { id: "content", label: "Content & social", services: ["content-marketing", "social-media"], setting: "A partner interview turned into the article and her post, approved by her.", duration: 6800, view: <Insight /> },
    { id: "agents", label: "AI agents", services: ["ai-agent-development", "custom-ai-development"], setting: "Tax season\u2019s document chase, with the reminder approved by the partner.", duration: 7000, view: <Chase /> },
    { id: "automation", label: "Engagement automation", services: ["workflow-automation", "ai-automation"], setting: "A signed letter sets up the portal, the invoice and the kickoff.", duration: 6600, view: <Engage /> },
    { id: "lifecycle", label: "Client email", services: ["email-marketing", "marketing-automation"], setting: "One year-end update, written for each kind of client.", duration: 6200, view: <Update /> },
    { id: "cro", label: "Conversion", services: ["cro"], setting: "A consultation form read on meetings held, not forms sent.", duration: 6400, view: <Cro /> },
    { id: "analytics", label: "Analytics", services: ["marketing-analytics"], setting: "New clients by source, read by count and by first-year fees.", duration: 6400, view: <Fees /> },
    { id: "apps", label: "Client portal", services: ["web-app-development", "backend-development"], setting: "A request answered in the portal and filed to the workpapers on its own.", duration: 6600, view: <Portal /> },
  ],
  connect: {
    title: "One engagement, one file.",
    lead: "The article, the proposal, the letter, the requests and the fees go into the same file, so the firm can see which work brought in which client.",
    artefact: <Folder />,
  },
  offer: {
    title: "The whole offer, for professional services.",
    lead: "Every service we sell, for an accounting, law, consulting or advisory firm.",
    hint: "Every service here is at work in the tour above, for one firm and its partners.",
    groups: [
      { title: "Reputation", line: "What clients read before they call.", items: [{ service: "content-marketing" }, { service: "seo" }, { service: "local-seo" }, { service: "social-media" }, { service: "branding" }] },
      { title: "The first call", line: "Where they find the right person and book.", items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "paid-media" }, { service: "cro" }] },
      { title: "The engagement", line: "From signed letter to the last document.", items: [{ service: "workflow-automation" }, { service: "ai-automation" }, { service: "ai-agent-development" }, { service: "custom-ai-development" }, { service: "web-app-development" }, { service: "backend-development" }] },
      { title: "The relationship", line: "What keeps clients for the next year.", items: [{ service: "email-marketing" }, { service: "marketing-automation" }, { service: "marketing-analytics" }] },
    ],
  },
  close: {
    title: "Tell us about the firm.",
    body: "One office or several, one practice or many. A senior person reads every brief and replies with where we would start.",
  },
};
