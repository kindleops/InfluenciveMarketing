import { published } from "@/seo/registry";
import { SERVICE_DEMO, DEMOS } from "@/components/demo/registry";
import { workForService } from "@/content/work";
import { MANAGED, SYSTEMS, type Readiness } from "@/content/offerings";
import type { Db } from "../db";
import { listPolicies, listServices, POLICIES, type PolicyKey } from "../catalog";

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
  const demoRefs = (slug: string) => (SERVICE_DEMO[slug] ?? []).map((id, n) => ({ id, title: `${DEMOS[id].title[0]} ${DEMOS[id].title[1]}`, href: `/services/${slug}#${n === 0 ? "demo" : `demo-${id}`}` }));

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
    evidence: { demos: x.demos.map((id) => ({ id, title: `${DEMOS[id].title[0]} ${DEMOS[id].title[1]}` })) },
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

  return { version: 1, authority: AUTHORITY, counts: { services: services.length, systems: systems.length, managed: managed.length }, services, systems, managed };
}
