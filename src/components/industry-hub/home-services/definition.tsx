import type { IndustryHub } from "../types";
import { DayBoard } from "./DayBoard";
import { kilnmoorFace } from "./fonts";
import { Agent } from "./moments/Agent";
import { Book } from "./moments/Book";
import { Club } from "./moments/Club";
import { Cro } from "./moments/Cro";
import { Job } from "./moments/Job";
import { Jobs } from "./moments/Jobs";
import { Local } from "./moments/Local";
import { Paid } from "./moments/Paid";
import { Social } from "./moments/Social";
import { Tech } from "./moments/Tech";
import { Truck } from "./moments/Truck";
import t from "./theme.module.css";

/*
 * Home services, as an industry hub: heating and cooling, plumbing,
 * electrical, roofing and the other trades that come to the house. Every
 * moment is set at Kilnmoor, a fictional heating, cooling and plumbing
 * company in Columbus, Ohio; its name stays inside the screens. No figure
 * here is a client's result.
 */

export const homeServicesHub: IndustryHub = {
  industry: "home-services",
  label: "Home Services",
  title: ["From the first call", "to the truck in the driveway."],
  lead: "Websites, local search, paid media, AI call agents, automation and field apps, for heating, cooling, plumbing, electrical and the other trades.",
  className: `${kilnmoorFace.variable} ${t.page}`,
  moments: [
    { id: "booking", label: "Website & booking", services: ["web-design", "frontend-development"], setting: "Real arrival windows from the dispatch board, booked from a phone.", duration: 6800, view: <Book /> },
    { id: "local", label: "Local search", services: ["local-seo", "seo"], setting: "The map listing, a page for each suburb served, and a reply to every review.", duration: 6600, view: <Local /> },
    { id: "paid", label: "Paid media", services: ["paid-media"], setting: "Local ads read to the booked job, and a budget that follows the overnight low.", duration: 6600, view: <Paid /> },
    { id: "brand", label: "Brand & content", services: ["branding", "content-marketing"], setting: "One look from the truck to the yard sign to the guide a homeowner reads first.", duration: 6000, view: <Truck /> },
    { id: "social", label: "Social", services: ["social-media"], setting: "The week\u2019s best job, from the technician\u2019s photos, with the homeowner\u2019s yes.", duration: 6000, view: <Social /> },
    { id: "agents", label: "AI call agent", services: ["ai-agent-development", "custom-ai-development"], setting: "The after-hours line answered, checked, booked and paged to the on-call technician.", duration: 7200, view: <Agent /> },
    { id: "automation", label: "Job automation", services: ["workflow-automation", "ai-automation"], setting: "From Complete to invoice, payment and review request, with nobody retyping.", duration: 6600, view: <Job /> },
    { id: "lifecycle", label: "Memberships & email", services: ["email-marketing", "marketing-automation"], setting: "Tune-up reminders by the age of the equipment, with real openings in the email.", duration: 6400, view: <Club /> },
    { id: "cro", label: "Conversion", services: ["cro"], setting: "Call first or book first, read on booked jobs rather than taps.", duration: 6400, view: <Cro /> },
    { id: "analytics", label: "Analytics", services: ["marketing-analytics"], setting: "Every channel read to the job, and why one channel\u2019s calls didn\u2019t book.", duration: 6400, view: <Jobs /> },
    { id: "apps", label: "Field apps", services: ["web-app-development", "backend-development"], setting: "Options on the technician\u2019s tablet, signed in the kitchen, synced to the office.", duration: 6800, view: <Tech /> },
  ],
  connect: {
    title: "The day\u2019s board, by where each job came from.",
    lead: "The map listing, the ads, the call agent and the memberships all put jobs on the same board, and each job keeps its source all the way to the invoice.",
    artefact: <DayBoard />,
  },
  offer: {
    title: "The whole offer, for home services.",
    lead: "Every service we sell, for a company that comes to the house.",
    hint: "Every service here is at work in the tour above, from the call to the driveway.",
    groups: [
      { title: "The phone ringing", line: "Maps, search, ads and the trucks themselves.", items: [{ service: "local-seo" }, { service: "seo" }, { service: "paid-media" }, { service: "branding" }, { service: "social-media" }, { service: "content-marketing" }] },
      { title: "The job booked", line: "Online, on the phone or at 2 am.", items: [{ service: "web-design" }, { service: "frontend-development" }, { service: "cro" }, { service: "ai-agent-development" }, { service: "custom-ai-development" }] },
      { title: "The job done", line: "From the kitchen table to the books.", items: [{ service: "web-app-development" }, { service: "backend-development" }, { service: "workflow-automation" }, { service: "ai-automation" }] },
      { title: "The next one", line: "Members, reminders and the numbers.", items: [{ service: "email-marketing" }, { service: "marketing-automation" }, { service: "marketing-analytics" }] },
    ],
  },
  close: {
    title: "Tell us about the trade.",
    body: "One truck or fifty, one trade or several. A senior person reads every brief and replies with where we would start.",
  },
};
