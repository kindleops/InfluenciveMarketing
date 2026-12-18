import type { ReactNode } from "react";
import { Icon, Mark } from "../windows/ui";

/*
 * Where each measure on a service-by-industry page is read, and which way
 * is better. The tool comes from the measure's own words (calls and
 * directions are read in the Business Profile, pipeline in the CRM, clicks
 * in Search Console), falling back to the service's usual tool. The trend
 * drawn for it is the page's fictional account, worked out from the words
 * so each page differs; it carries no figures.
 */

export type MeasureItem = {
  text: string;
  tool: { name: string; mark: ReactNode };
  better: "up" | "down" | "read";
  series: number[];
};

const TOOLS = {
  console: { name: "Search Console", mark: <Icon name="search" size={15} stroke={2} /> },
  analytics: { name: "Analytics", mark: <Icon name="chart" size={15} stroke={2} /> },
  profile: { name: "Business Profile", mark: <Icon name="pin" size={15} stroke={2} /> },
  crm: { name: "CRM", mark: <Mark slug="hubspot" size={15} /> },
  ads: { name: "Ads Manager", mark: <Icon name="bolt" size={15} stroke={2} /> },
  email: { name: "Email platform", mark: <Icon name="mail" size={15} stroke={2} /> },
  tests: { name: "Experiments", mark: <Icon name="split" size={15} stroke={2} /> },
  runs: { name: "n8n", mark: <Mark slug="n8n" size={15} /> },
  calls: { name: "Phone agent", mark: <Icon name="phone" size={15} stroke={2} /> },
  schedule: { name: "Scheduling", mark: <Icon name="calendar" size={15} stroke={2} /> },
  vitals: { name: "PageSpeed Insights", mark: <Icon name="bolt" size={15} stroke={2} /> },
  merchant: { name: "Merchant Center", mark: <Icon name="tag" size={15} stroke={2} /> },
  field: { name: "Field service", mark: <Icon name="list" size={15} stroke={2} /> },
  cms: { name: "CMS", mark: <Icon name="doc" size={15} stroke={2} /> },
  desk: { name: "Support desk", mark: <Mark slug="zendesk" size={15} /> },
  store: { name: "Shopify", mark: <Mark slug="shopify" size={15} /> },
  review: { name: "Compliance review", mark: <Icon name="shield" size={15} stroke={2} /> },
  social: { name: "Meta Business Suite", mark: <Icon name="chat" size={15} stroke={2} /> },
  monitoring: { name: "Monitoring", mark: <Icon name="bell" size={15} stroke={2} /> },
} as const;
type Tool = keyof typeof TOOLS;

const FALLBACK: Record<string, Tool> = {
  seo: "console",
  "local-seo": "profile",
  "paid-media": "ads",
  "web-design": "analytics",
  cro: "tests",
  "email-marketing": "email",
  "ai-automation": "runs",
  "ai-agent-development": "calls",
  "social-media": "social",
  "marketing-automation": "crm",
  "web-app-development": "monitoring",
};

/** First match wins; the order matters (revenue before clicks, calls before booking). */
const RULES: [RegExp, Tool][] = [
  [/core web vitals/i, "vitals"],
  [/time to publish|clinician review/i, "cms"],
  [/compliance approval/i, "review"],
  [/merchant center/i, "merchant"],
  [/products with complete/i, "store"],
  [/resolved without|ticket type|satisfaction|refunds|per resolved ticket/i, "desk"],
  [/profile actions|business profile|direction requests|map visibility|local visibility|grid visibility|review volume|reviews? (earned|that)|rating|review velocity|listings|profiles\b/i, "profile"],
  [/on linkedin|disapproval|local services ads leads/i, "ads"],
  [/pipeline|opportunit|win rate|deal size|engagements|self-reported|qualified inquiries|signed matters|intake|contacts in the database|signed buyer/i, "crm"],
  [/spam|unsubscribe|per recipient|list growth|holdout|subscribed/i, "email"],
  [/tests completed|conclusive/i, "tests"],
  [/field service|booked job|booked-job|per paid-sourced job|maintenance plan|changed by dispatch/i, "field"],
  [/answer rate|calls answered|time to answer|transfers from|emergency|handled by the agent|reach a person|booking errors|correct queue/i, "calls"],
  [/chair time|recall|appointment/i, "schedule"],
  [/cohorts/i, "analytics"],
  [/ad spend|acquisition cost|cost per funded|non-brand return|marketing efficiency/i, "ads"],
  [/calls and forms/i, "analytics"],
  [/clicks|entrances|indexed|impressions|queries/i, "console"],
  [/revenue|conversion rate|add-to-cart|checkout|order value|trial|sign-up|activation|progression/i, "analytics"],
];

/** Which way is better: a few measures name a gain in words that would otherwise read as a cost. */
const UP = /calls answered|escalated|reactivated|refilled|converted|resolved without/i;
const DOWN = /core web vitals|cost|disapprov|complaint|disputed|time from|time to|response time|abandon|denied|delayed|outstanding|non-billable|spent|returns|missed|got them wrong|errors|edit rate|edits needed|duplicate or unverified|policy-issue/i;
const READ = /by reason|named in|disputed and credited|exceptions reviewed/i;

export function measureItems(service: string, measures: string[]): MeasureItem[] {
  return measures.map((text) => {
    const rule = RULES.find(([re]) => re.test(text));
    const tool: Tool = rule ? rule[1] : (FALLBACK[service] ?? "analytics");
    const better = READ.test(text) ? "read" : UP.test(text) ? "up" : DOWN.test(text) ? "down" : "up";
    return { text, tool: TOOLS[tool], better, series: trend(text, better) };
  });
}

/** Twelve points, from a hash of the words: a steady start, a turn, then the better direction. */
function trend(text: string, better: MeasureItem["better"]): number[] {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  const rnd = () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0;
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  const turn = 3 + Math.floor(rnd() * 3);
  const lift = 0.28 + rnd() * 0.22;
  const dir = better === "down" ? -1 : better === "up" ? 1 : 0;
  const base = better === "down" ? 0.7 : 0.35;
  return Array.from({ length: 12 }, (_, i) => {
    const k = i < turn ? 0 : Math.min(1, (i - turn) / (11 - turn)) ** 0.8;
    const noise = (rnd() - 0.5) * 0.06;
    const drift = dir === 0 ? Math.sin(i * 1.3 + rnd()) * 0.05 : 0;
    return Math.max(0.04, Math.min(0.96, base + dir * lift * k + noise + drift));
  });
}
