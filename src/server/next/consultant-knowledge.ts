import { published } from "@/seo/registry";
import { DEMOS, SERVICE_DEMO } from "@/components/demo/registry";
import { work } from "@/content/work";
import { process as delivery } from "@/content/process";
import { brand } from "@/config/brand";
import type { Db } from "../db";
import { json } from "../db";

/*
 * The consultant's knowledge: PUBLIC material only. Everything here is
 * already on the website (services, demonstrations, published work, the
 * delivery process) or is commercial policy a founder or executive has
 * approved. Internal records, client data, unapproved prices, staff notes
 * and confidential product details never enter this layer.
 */

import type { ApprovedRange, Offer } from "../consultant/engine";
export type { ApprovedRange, Offer } from "../consultant/engine";

/** Plain words buyers use, per service. Matching is whole-word, case-insensitive. */
export const TERMS: Record<string, string[]> = {
  "backend-development": ["api", "apis", "backend", "back end", "back-end", "database", "postgres", "server", "authentication", "auth", "webhook", "webhooks", "queue", "jobs", "microservice", "data model", "integration layer"],
  "frontend-development": ["front end", "front-end", "frontend", "react", "next.js", "nextjs", "interface", "design system", "components", "ui performance", "dashboard ui"],
  "web-app-development": ["saas", "portal", "internal tool", "internal tools", "mvp", "web app", "web application", "platform", "customer portal", "crm", "booking system", "marketplace"],
  "ai-agent-development": ["agent", "agents", "autonomous", "assistant", "copilot", "triage", "support bot", "ai employee", "workforce"],
  "custom-ai-development": ["llm", "rag", "chatbot", "knowledge base", "gpt", "retrieval", "documents", "ai feature", "summarise", "summarize", "classification", "extraction"],
  "ai-automation": ["ai automation", "integrate", "integrations", "integration", "connect", "sync", "zapier", "make.com", "systems talk"],
  "workflow-automation": ["workflow", "workflows", "process", "manual", "spreadsheet", "spreadsheets", "data entry", "re-key", "rekey", "re-keying", "rekeying", "re-enter", "re-entering", "copy and paste", "double entry", "re-type", "re-typed", "retype", "retyped", "re-typing", "retyping", "typed into", "requests come in", "status updates", "back office", "n8n", "automate", "automation", "approvals", "invoices", "onboarding"],
  seo: ["seo", "organic", "lost traffic", "traffic dropped", "traffic drop", "site migration", "migration", "ranking", "rankings", "google", "search traffic", "indexing", "technical seo", "aeo", "geo", "ai search", "chatgpt", "perplexity", "answer engine", "visibility"],
  "local-seo": ["local", "google business profile", "maps", "near me", "locations", "reviews"],
  "paid-media": ["ads", "google ads", "ppc", "paid", "meta ads", "linkedin ads", "cost per click", "roas", "campaign", "campaigns", "cpa"],
  "web-design": ["website", "redesign", "web design", "landing page", "ux", "ui", "user experience", "prototype"],
  branding: ["brand", "logo", "identity", "rebrand", "naming", "visual identity", "brand system"],
  cro: ["conversion", "conversions", "a/b", "ab test", "funnel", "sign-ups", "signups", "checkout"],
  "marketing-analytics": ["analytics", "attribution", "reporting", "ga4", "kpi", "kpis", "bi", "data warehouse", "dashboards", "metrics"],
  "marketing-automation": ["nurture", "hubspot", "lifecycle", "lead scoring", "marketing automation", "drip", "follow up", "follows up", "follow-up", "followup", "speed to lead", "missed call", "missed calls", "leads go cold", "text back"],
  // "email" alone is too common (people email about everything); require marketing intent.
  "email-marketing": ["email marketing", "email campaigns", "email list", "email sequence", "newsletter", "newsletters", "klaviyo", "mailchimp", "deliverability", "open rates"],
  "content-marketing": ["content", "blog", "articles", "thought leadership", "editorial"],
  "social-media": ["social", "instagram", "tiktok", "linkedin content", "social media"],
};

let offersCache: Offer[] | null = null;

export function offers(): Offer[] {
  if (offersCache) return offersCache;
  offersCache = published.services.map((p) => {
    const demoId = SERVICE_DEMO[p.slug]?.[0];
    const d = demoId ? DEMOS[demoId] : undefined;
    return {
      slug: p.slug,
      name: p.name,
      summary: p.hero.lead,
      includes: p.included.map((x) => x.title),
      engagement: { model: p.engagement.model, duration: p.engagement.duration },
      fitFor: p.fit.for,
      notFor: p.fit.notFor,
      href: `/services/${p.slug}`,
      demo: d ? { anchor: `/services/${p.slug}#demo`, title: `${d.title[0]} ${d.title[1]}`, lead: d.lead } : undefined,
      terms: [...(TERMS[p.slug] ?? []), p.name.toLowerCase(), p.primaryQuery.toLowerCase()],
    };
  });
  return offersCache;
}

export const offerBySlug = (slug: string) => offers().find((o) => o.slug === slug);

/** Published work only (internal builds and labelled concepts; never draft entries). */
export function publicWork() {
  return work.map((w) => ({ slug: w.slug, title: w.title, kind: w.kind, summary: w.summary, disciplines: w.disciplines, href: `/work/${w.slug}` }));
}

export const deliveryProcess = () => delivery.map((s) => ({ name: s.name, line: s.line }));

export const company = () => ({
  name: brand.name,
  positioning: brand.positioning,
  description: brand.description,
});

/**
 * Pricing the consultant may mention: approved commercial policies only.
 * With none approved (today), it says pricing follows a scoped review.
 */
export async function approvedRanges(db: Db | null): Promise<ApprovedRange[]> {
  if (!db) return [];
  const rows = await db.all<{ key: string; config: string }>("SELECT key, config FROM commercial_policies WHERE status = 'approved'").catch(() => []);
  return rows.map((r) => {
    const c = json<{ minCents?: number | null; maxCents?: number | null }>(r.config, {});
    return { key: r.key, minCents: c.minCents ?? null, maxCents: c.maxCents ?? null };
  });
}
