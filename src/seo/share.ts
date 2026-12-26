import { SERIES } from "@/components/optic/series";

/*
 * The picture a shared link shows: the object its page opens on, cut to
 * 1200 x 630 with the logo in its quiet corner (public/optic/share). A page
 * without one shows the picture of the whole site, /opengraph-image.
 */

const SERVICE: Record<string, string> = {
  "ai-agent-development": "agent-badge",
  "ai-automation": "ai-invoice",
  "backend-development": "backend-glass",
  branding: "branding-funnel",
  "content-marketing": "content-manuscript",
  cro: "cro-crowd",
  "custom-ai-development": "custom-ai-binders",
  "email-marketing": "email-letters",
  "frontend-development": "frontend-button",
  "local-seo": "local-town",
  "marketing-analytics": "analytics-prism",
  "marketing-automation": "automation-pigeonholes",
  "paid-media": "paid-lightbox",
  seo: "seo-drawer",
  "social-media": "social-contacts",
  "web-app-development": "web-app-dock",
  "web-design": "web-design-caret",
  "workflow-automation": "workflow-tube",
};

const INDUSTRY: Record<string, string> = {
  "b2b-saas": "saas-key",
  "dental-medical-practices": "dental-mirror",
  ecommerce: "ecommerce-vase",
  fintech: "fintech-dial",
  healthcare: "healthcare-clipboard",
  "home-services": "home-services-copper",
  "hospitality-luxury": "hospitality-key",
  "law-firms": "law-nameplate",
  "multi-location": "multi-location-street",
  "professional-services": "professional-pen",
  "real-estate": "real-estate-house",
};

const PAGE: Record<string, string> = {
  "/about": "about-ampersand",
  "/alternatives": "alternatives-traditional-marketing-agency",
  "/approach": "approach-chest",
  "/architect": "architect-cyanotype",
  "/automate": "automate-cards",
  "/automations": "automate-cards",
  "/build": "build-joint",
  "/capabilities": "capabilities-gauges",
  "/compare": "compare-agency-vs-in-house",
  "/grow": "grow-lens",
  "/industries": "home-services-copper",
  "/locations": "locations-relief",
  "/managed-services": "managed-watchclock",
  "/services": "build-joint",
  "/solutions": "solutions-movement",
  "/use-cases": "case-product-launch",
  "/work": "work-signpro",
};

const READING = new Set(["answers", "guides", "insights", "playbooks", "research"]);

/** The pictures that are cut. */
const CUT = new Set([
  "about-ampersand",
  "agent-badge",
  "ai-invoice",
  "alternatives-diy-website-builders",
  "alternatives-freelance-marketplaces",
  "alternatives-in-house-marketing-team",
  "alternatives-traditional-marketing-agency",
  "analytics-prism",
  "approach-chest",
  "architect-cyanotype",
  "automate-cards",
  "automation-pigeonholes",
  "backend-glass",
  "branding-funnel",
  "build-joint",
  "capabilities-gauges",
  "case-in-house-team-support",
  "case-organic-traffic-drop",
  "case-post-funding-growth",
  "case-product-launch",
  "case-scaling-paid-media",
  "case-website-migration",
  "city-atlanta",
  "city-austin",
  "city-boston",
  "city-charlotte",
  "city-chicago",
  "city-dallas",
  "city-denver",
  "city-houston",
  "city-los-angeles",
  "city-miami",
  "city-minneapolis",
  "city-new-york",
  "city-philadelphia",
  "city-phoenix",
  "city-san-diego",
  "city-san-francisco",
  "city-seattle",
  "city-washington-dc",
  "compare-agency-vs-freelancers",
  "compare-agency-vs-in-house",
  "compare-fractional-cmo-vs-agency",
  "compare-full-service-vs-specialist-agency",
  "compare-retainer-vs-project",
  "compare-seo-vs-ppc",
  "content-manuscript",
  "cro-crowd",
  "custom-ai-binders",
  "dental-mirror",
  "ecommerce-vase",
  "email-letters",
  "fintech-dial",
  "frontend-button",
  "grow-lens",
  "healthcare-clipboard",
  "home-services-copper",
  "hospitality-key",
  "law-nameplate",
  "local-town",
  "locations-relief",
  "managed-watchclock",
  "multi-location-street",
  "paid-lightbox",
  "professional-pen",
  "reading-booklets",
  "real-estate-house",
  "saas-key",
  "seo-drawer",
  "social-contacts",
  "solution-go-to-market-strategy",
  "solution-lead-generation",
  "solution-lower-acquisition-cost",
  "solution-marketing-attribution",
  "solution-rebrand",
  "solution-website-redesign",
  "solutions-movement",
  "web-app-dock",
  "web-design-caret",
  "work-agntei",
  "work-biluxr",
  "work-reivesti",
  "work-signpro",
  "work-this-website",
  "workflow-tube",
]);

/** What the cards say that are not cut from an object of the series. */
const ALT: Record<string, string> = {
  "city-austin": "Austin and its neighboring cities at dusk",
  "work-agntei": "The workforce floor in AGNTEI: each agent with its name, its position and a timeline of its work",
  "work-biluxr": "The home page of Biluxr",
  "work-reivesti": "The home page of Reivesti",
  "work-signpro": "SignPro on a phone that lies on a printed agreement",
  "work-this-website": "The home page of this site",
};

function picture(path: string) {
  const [, family, slug = "", industry] = path.split("/");
  if (PAGE[path]) return PAGE[path];
  if (READING.has(family)) return "reading-booklets";
  if (!slug) return undefined;
  if (family === "services") return industry ? INDUSTRY[industry] : SERVICE[slug];
  if (family === "industries") return INDUSTRY[slug];
  if (family === "locations") return `city-${slug}`;
  if (family === "solutions") return `solution-${slug}`;
  if (family === "use-cases") return `case-${slug}`;
  if (family === "compare" || family === "alternatives" || family === "work") return `${family}-${slug}`;
}

export function sharePicture(path: string, title: string) {
  const id = picture(path);
  return id && CUT.has(id) ? { url: `/optic/share/${id}.jpg`, width: 1200, height: 630, alt: SERIES[id]?.alt || ALT[id] || title } : undefined;
}
