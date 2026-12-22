import { published } from "@/seo/registry";
import type { DemoId } from "@/components/demo/registry";
import { instrumentFor, instrumentForDemo } from "@/content/instruments";
import { workForService } from "@/content/work";
import { MANAGED, SYSTEMS, type Readiness } from "@/content/offerings";
import type { Db } from "../db";
import { listPolicies, listServices, POLICIES, type PolicyKey } from "../catalog";
import { CLASSIFICATIONS, PATHWAYS, PATHWAY_KEYS, RECURRING, SERVICES, servicesForPage } from "../commercial/register";
import { HARD_LIMITS, LEVELS, ACTION_LEVEL } from "../commercial/authority";
import { agentWorkforceConnected, listBands, listDeliverability, listGrants } from "../commercial/state";

/**
 * The machine-readable capability catalog: everything the company sells,
 * what qualifies a buyer, the evidence for each claim, how it is engaged,
 * and who may say what about price. Built for the commercial workforce
 * (people today; AGNTEI agents once it has a secured interface) so that an
 * agent sells a specific system for an identified problem, never a generic
 * pitch.
 *
 * Price amounts are included only where a founder or executive has approved
 * them, and only for staff callers. Every entry carries the authority rules
 * an agent must follow.
 */
export const AUTHORITY = {
  outbound: "No message, call or proposal leaves without a person's approval; agents draft only.",
  pricing: "Quote only inside an approved range and only if your role is a delegate for that method; otherwise say pricing follows a scoped review.",
  commitments: "No timelines, guarantees, discounts, contracts or results may be promised by an agent.",
  evidence: "Cite only demonstrations and published work listed on the entry; never name a client.",
  data: "Use only public information about a prospect; never purchased lists or scraped personal data.",
} as const;

type Pricing = {
  method: PolicyKey;
  methodLabel: string;
  status: "approved" | "unapproved";
  delegateRoles: string[];
  /** Only when approved. */
  rangeCents?: { min: number | null; max: number | null };
};

export async function capabilityCatalog(db: Db | null) {
  const rows = db ? await listServices(db).catch(() => []) : [];
  const policies = db ? await listPolicies(db).catch(() => []) : [];
  const policyOf = (key: PolicyKey): Pricing => {
    const p = policies.find((x) => x.key === key);
    const approved = p?.status === "approved";
    return {
      method: key,
      methodLabel: POLICIES[key].label,
      status: approved ? "approved" : "unapproved",
      delegateRoles: p?.config.delegateRoles ?? [],
      ...(approved ? { rangeCents: { min: p!.config.minCents, max: p!.config.maxCents } } : {}),
    };
  };
  // A service's own demonstration; the SEO page also shows answer engines.
  const demoRefs = (slug: string) => [instrumentFor(slug), slug === "seo" ? instrumentForDemo("aeo") : undefined].filter((d) => !!d);
  // Several kinds of demonstration can now live in one place: list each place once.
  const demosOf = (ids: DemoId[]) => [...new Map(ids.map((id) => instrumentForDemo(id)).filter((d) => !!d).map((d) => [d.href, d])).values()];

  const services = published.services.map((p) => {
    const row = rows.find((r) => r.key === p.slug);
    const method = (row?.pricing_method ?? "consulting") as PolicyKey;
    return {
      kind: "service" as const,
      id: p.slug,
      name: p.name,
      pillar: row?.pillar ?? null,
      problem: p.problem.heading,
      summary: p.hero.lead,
      deliverables: p.included.map((i) => i.title),
      engagement: p.engagement,
      qualify: p.fit.for,
      disqualify: p.fit.notFor,
      evidence: { demos: demoRefs(p.slug), work: workForService(p.slug).map((w) => ({ slug: w.slug, title: w.title, href: `/work/${w.slug}` })) },
      readiness: "available" as Readiness,
      pricing: policyOf(method),
      servicePricingApproved: row?.pricing_status === "approved",
      registerKeys: servicesForPage(p.slug).map((x) => x.key),
      href: `/services/${p.slug}`,
    };
  });

  const systems = SYSTEMS.map((x) => ({
    kind: "system" as const,
    id: x.slug,
    name: x.name,
    pillar: x.pillar,
    problem: x.problem,
    outcome: x.outcome,
    parts: x.parts,
    services: x.services,
    qualify: x.qualify,
    evidence: { demos: demosOf(x.demos) },
    readiness: x.readiness,
    dependsOn: x.dependsOn ?? null,
    pricing: policyOf(x.policy),
    followOn: x.followOn,
    href: `/solutions#${x.slug}`,
  }));

  const managed = MANAGED.map((m) => ({
    kind: "managed" as const,
    id: m.slug,
    name: m.name,
    pillar: m.pillar,
    summary: m.summary,
    includes: m.includes,
    cadence: m.cadence,
    watch: m.watch,
    services: m.services,
    readiness: m.readiness,
    dependsOn: m.dependsOn ?? null,
    pricing: policyOf(m.policy),
    href: `/managed-services#${m.slug}`,
  }));

  /* ---- The commercial register: the authoritative definitions ---- */
  const deliver = db ? await listDeliverability(db).catch(() => []) : [];
  const bands = db ? await listBands(db).catch(() => []) : [];
  const grants = db ? await listGrants(db).catch(() => []) : [];
  const d = (key: string, proposed: string) => {
    const x = deliver.find((y) => y.key === key);
    const current = x?.current ?? proposed;
    const verified = x?.verified ?? false;
    // An agent may offer a service only once a founder has confirmed it is deliverable.
    return { deliverability: current, verified, sellable: verified && (current === "ready" || current === "conditional") };
  };
  const register = {
    services: SERVICES.map((x) => ({ key: x.key, name: x.name, pillar: x.pillar, classes: x.classes, pathways: x.pathways, starter: x.starter, recurring: x.recurring, pages: x.pages, basis: x.basis, pricing: policyOf(x.method), ...d(x.key, x.deliverability) })),
    recurring: RECURRING.map((x) => ({ key: x.key, name: x.name, pillar: x.pillar, offering: x.offering, setup: x.setup, recurring: x.recurring, usage: x.usage, boundary: x.boundary, escalation: x.escalation, from: x.from, pricing: policyOf(x.method), ...d(x.key, x.deliverability) })),
    classifications: bands.length
      ? bands.map((b) => ({ key: b.key, label: b.label, cadence: b.cadence, scope: b.scope, status: b.status, ...(b.status === "approved" ? { bandCents: { min: b.minCents, max: b.maxCents } } : {}) }))
      : Object.entries(CLASSIFICATIONS).map(([key, c]) => ({ key, label: c.label, cadence: c.cadence, scope: c.scope, status: "unapproved" as const })),
    pathways: PATHWAY_KEYS.map((k) => ({ key: k, ...PATHWAYS[k] })),
  };
  const agentAuthority = {
    workforceConnected: agentWorkforceConnected(),
    levels: LEVELS,
    actions: ACTION_LEVEL,
    hardLimits: HARD_LIMITS,
    roles: grants.map((g) => ({ role: g.role, name: g.name, division: g.division, ceiling: g.ceiling, specified: g.level, status: g.status, effective: g.effective, blockers: g.blockers })),
  };

  return {
    version: 2,
    authority: AUTHORITY,
    counts: { services: services.length, systems: systems.length, managed: managed.length, register: register.services.length, recurring: register.recurring.length },
    services,
    systems,
    managed,
    register,
    agentAuthority,
  };
}
