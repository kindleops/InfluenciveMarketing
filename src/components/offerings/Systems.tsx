import Link from "next/link";
import type { CSSProperties } from "react";
import { SERVICE_DEMO, DEMOS, type DemoId } from "@/components/demo/registry";
import { MANAGED, READINESS_LABEL, type BusinessSystem, type ManagedService } from "@/content/offerings";
import { published } from "@/seo/registry";
import s from "./offerings.module.css";

/** Where a demonstration lives: the first service page that shows it. */
function demoHref(id: DemoId): string | null {
  for (const [slug, ids] of Object.entries(SERVICE_DEMO)) {
    const n = ids?.indexOf(id) ?? -1;
    if (n >= 0) return `/services/${slug}#${n === 0 ? "demo" : `demo-${id}`}`;
  }
  return null;
}
const serviceName = (slug: string) => published.services.find((p) => p.slug === slug)?.name ?? null;

const ACCENT: Record<BusinessSystem["pillar"], string> = { build: "#8f9bff", automate: "#7fe0ff", grow: "#f2c57a" };

/**
 * One business system as a route: the problem it starts from, the stations
 * it is built through, the outcome it ends at, and the evidence (services
 * and demonstrations) behind every claim.
 */
export function SystemRoute({ system, index }: { system: BusinessSystem; index: number }) {
  const services = system.services.map((slug) => ({ slug, name: serviceName(slug) })).filter((x): x is { slug: string; name: string } => !!x.name);
  const demos = system.demos.map((id) => ({ id, href: demoHref(id), title: `${DEMOS[id].title[0]} ${DEMOS[id].title[1]}` })).filter((d) => d.href);
  const follow = system.followOn.map((slug) => MANAGED.find((m) => m.slug === slug)).filter((m): m is ManagedService => !!m);
  return (
    <article className={s.system} id={system.slug} style={{ "--accent": ACCENT[system.pillar] } as CSSProperties} aria-labelledby={`${system.slug}-name`}>
      <header className={s.sysHead}>
        <span className={s.num} aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3 id={`${system.slug}-name`}>{system.name}</h3>
        <span className={s.ready} data-r={system.readiness}>
          {READINESS_LABEL[system.readiness]}
        </span>
      </header>
      <div className={s.sysBody}>
        <div className={s.story}>
          <p className={s.problem}>{system.problem}</p>
          <p className={s.outcome}>{system.outcome}</p>
          {system.dependsOn && <p className={s.depends}>{system.dependsOn}</p>}
          <dl className={s.qualify}>
            <dt>A good fit when</dt>
            {system.qualify.map((q) => (
              <dd key={q}>{q}</dd>
            ))}
          </dl>
        </div>
        <ol className={s.route} aria-label={`How the ${system.name.toLowerCase()} is built`}>
          {system.parts.map((p, i) => (
            <li key={p.name}>
              <span className={s.station} aria-hidden="true">
                {i + 1}
              </span>
              <b>{p.name}</b>
              <span>{p.detail}</span>
            </li>
          ))}
        </ol>
      </div>
      <footer className={s.evidence}>
        <div>
          <span className={s.label}>Built from</span>
          <ul>
            {services.map((x) => (
              <li key={x.slug}>
                <Link href={`/services/${x.slug}`}>{x.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        {demos.length > 0 && (
          <div>
            <span className={s.label}>See the work</span>
            <ul>
              {demos.map((d) => (
                <li key={d.id}>
                  <Link href={d.href!}>{d.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        {follow.length > 0 && (
          <div>
            <span className={s.label}>Kept running by</span>
            <ul>
              {follow.map((m) => (
                <li key={m.slug}>
                  <Link href={`/managed-services#${m.slug}`}>{m.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </footer>
    </article>
  );
}

/** A managed service as a compact operating card. */
export function ManagedCard({ m }: { m: ManagedService }) {
  return (
    <article className={s.managed} id={m.slug} style={{ "--accent": ACCENT[m.pillar] } as CSSProperties} aria-labelledby={`${m.slug}-name`}>
      <header>
        <h3 id={`${m.slug}-name`}>{m.name}</h3>
        <span className={s.ready} data-r={m.readiness}>
          {READINESS_LABEL[m.readiness]}
        </span>
      </header>
      <p className={s.summary}>{m.summary}</p>
      <ul className={s.includes}>
        {m.includes.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
      <dl className={s.meta}>
        <div>
          <dt>Cadence</dt>
          <dd>{m.cadence}</dd>
        </div>
        <div>
          <dt>What we watch</dt>
          <dd>{m.watch}</dd>
        </div>
      </dl>
      {m.dependsOn && <p className={s.depends}>{m.dependsOn}</p>}
    </article>
  );
}

/** The hero instrument: every system placed under its pillar. */
export function PillarMap({ systems }: { systems: BusinessSystem[] }) {
  const cols: { id: BusinessSystem["pillar"]; label: string }[] = [
    { id: "build", label: "Build" },
    { id: "automate", label: "Automate" },
    { id: "grow", label: "Grow" },
  ];
  return (
    <div className={s.map} role="img" aria-label="Business systems grouped under build, automate and grow">
      {cols.map((c) => (
        <div key={c.id} className={s.col} style={{ "--accent": ACCENT[c.id] } as CSSProperties}>
          <span className={s.colHead}>{c.label}</span>
          {systems
            .filter((x) => x.pillar === c.id)
            .map((x) => (
              <span key={x.slug} className={s.node}>
                {x.name}
              </span>
            ))}
        </div>
      ))}
    </div>
  );
}

/**
 * The managed-services hero: a monthly run-sheet. Each row is a service, the
 * signal it watches and how often the work happens. No figures are shown,
 * because none are measured yet.
 */
export function ManagedBoard({ services }: { services: ManagedService[] }) {
  const pick = ["edge-operations", "application-care", "automation-operations", "ai-operations", "seo-program", "conversion-program"]
    .map((slug) => services.find((m) => m.slug === slug))
    .filter((m): m is ManagedService => Boolean(m));
  return (
    <div className={s.board} role="img" aria-label="A monthly run-sheet: each managed service, what it watches and how often the work happens">
      <div className={s.boardHead}>
        <span>Run sheet</span>
        <span>Every month</span>
      </div>
      <ol className={s.boardRows}>
        {pick.map((m) => (
          <li key={m.slug} style={{ "--accent": ACCENT[m.pillar] } as CSSProperties}>
            <i aria-hidden="true" />
            <span className={s.boardName}>{m.name}</span>
            <span className={s.boardWatch}>{m.watch.split(";")[0].replace(/\.$/, "")}</span>
          </li>
        ))}
      </ol>
      <div className={s.cycle} aria-hidden="true">
        {["Watch", "Fix", "Report", "Review"].map((x, n) => (
          <span key={x}>
            <b>{String(n + 1).padStart(2, "0")}</b>
            {x}
          </span>
        ))}
      </div>
    </div>
  );
}
