import Link from "next/link";
import type { CSSProperties } from "react";
import { SERVICE_DEMO, DEMOS, type DemoId } from "@/components/demo/registry";
import { MANAGED, READINESS_LABEL, type BusinessSystem, type ManagedService } from "@/content/offerings";
import { published } from "@/seo/registry";
import { DISCIPLINES, PHASES, type DisciplineId } from "./ops-data";
import { PATHS, STAGES } from "./arch-data";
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

/* ---- /managed-services: the rack ----------------------------------------- */

const RACKS: { id: string; label: string; title: string; lead: string; units: DisciplineId[] }[] = [
  { id: "build", label: "Rack A · Platform", title: "Software that stays current and secure.", lead: "Hosting, releases, errors, dependencies and access: the work that keeps a delivered application safe to change.", units: ["infra", "errors", "security"] },
  { id: "automate", label: "Rack B · Automation and AI", title: "Automations and AI, watched every day.", lead: "Runs that recover, agents that stay inside their permissions, and spend that stays under the cap you set.", units: ["automation", "ai"] },
  { id: "grow", label: "Rack C · Growth", title: "Growth channels, worked every month.", lead: "Search, campaigns, tests, messages and the numbers behind them, each with a written monthly account.", units: ["search", "growth", "report"] },
];

/** A managed service as a module slotted into its rack unit. */
function ManagedModule({ m }: { m: ManagedService }) {
  return (
    <article className={s.module} id={m.slug} aria-labelledby={`${m.slug}-name`}>
      <header className={s.modHead}>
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

export function ManagedRack() {
  let u = 0;
  return (
    <>
      {RACKS.map((r) => (
        <section key={r.id} id={r.id} className={s.rack} aria-labelledby={`${r.id}-title`}>
          <div className="container">
            <header className={s.rackHead}>
              <p className={s.rackLabel}>{r.label}</p>
              <h2 id={`${r.id}-title`}>{r.title}</h2>
              <p>{r.lead}</p>
            </header>
            <div className={s.units}>
              {r.units.map((id) => {
                const d = DISCIPLINES.find((x) => x.id === id)!;
                const n = ++u;
                return (
                  <div key={id} className={s.unit} data-count={d.services.length}>
                    <div className={s.faceplate}>
                      <span className={s.uNum}>U{String(n).padStart(2, "0")}</span>
                      <span className={s.uCode}>{d.code}</span>
                      <p className={s.uName}>{d.name}</p>
                      <p className={s.pips}>
                        <span className="sr-only">In the cycle: {PHASES.filter((p) => d.phases.includes(p.id)).map((p) => p.label).join(", ")}</span>
                        {PHASES.map((p) => (
                          <i key={p.id} data-on={d.phases.includes(p.id) || undefined} aria-hidden="true">
                            {p.label}
                          </i>
                        ))}
                      </p>
                      <a className={s.back} href="#console">
                        In the console ↑
                      </a>
                    </div>
                    <div className={s.bay}>
                      {d.services.map((slug) => {
                        const m = MANAGED.find((x) => x.slug === slug);
                        return m ? <ManagedModule key={slug} m={m} /> : null;
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ))}
    </>
  );
}

/* ---- /solutions: the register of systems ----------------------------------- */

const ACCENT: Record<BusinessSystem["pillar"], string> = { build: "#9aa8ff", automate: "#7fe0ff", grow: "#f2c57a" };

/** The nine stages as a strip, lit where the system builds something. */
export function StageStrip({ slug }: { slug: string }) {
  const on = new Set(PATHS[slug]?.stages ?? []);
  return (
    <div className={s.stripWrap}>
      <ol className={s.strip} aria-label={`Stages it builds: ${on.size} of ${STAGES.length}`}>
        {STAGES.map((st) => (
          <li key={st.id} data-on={on.has(st.id) || undefined}>
            <span aria-hidden="true">{st.n}</span>
            <span className="sr-only">{on.has(st.id) ? st.name : `${st.name} (not built)`}</span>
          </li>
        ))}
      </ol>
      <p className={s.stripNames} aria-hidden="true">
        {STAGES.filter((st) => on.has(st.id))
          .map((st) => st.short)
          .join(" · ")}
      </p>
    </div>
  );
}

export function SystemEntry({ system, index }: { system: BusinessSystem; index: number }) {
  const services = system.services.map((slug) => ({ slug, name: serviceName(slug) })).filter((x): x is { slug: string; name: string } => !!x.name);
  const demos = system.demos.map((id) => ({ id, href: demoHref(id), title: `${DEMOS[id].title[0]} ${DEMOS[id].title[1]}` })).filter((d) => d.href);
  const follow = system.followOn.map((slug) => MANAGED.find((m) => m.slug === slug)).filter((m): m is ManagedService => !!m);
  return (
    <article className={s.entry} id={system.slug} style={{ "--accent": ACCENT[system.pillar] } as CSSProperties} aria-labelledby={`${system.slug}-name`}>
      <div className={s.entryIdx}>
        <span className={s.num} aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3 id={`${system.slug}-name`}>{system.name}</h3>
        <span className={s.ready} data-r={system.readiness}>
          {READINESS_LABEL[system.readiness]}
        </span>
        <StageStrip slug={system.slug} />
        <a className={s.back} href="#architecture">
          Trace it in the architecture ↑
        </a>
      </div>
      <div className={s.entryText}>
        <p className={s.problem}>
          <span>The problem</span>
          {system.problem}
        </p>
        <p className={s.outcome}>{system.outcome}</p>
        {system.dependsOn && <p className={s.depends}>{system.dependsOn}</p>}
        <dl className={s.qualify}>
          <dt>A good fit when</dt>
          {system.qualify.map((q) => (
            <dd key={q}>{q}</dd>
          ))}
        </dl>
      </div>
      <div className={s.entrySide}>
        <ol className={s.parts} aria-label={`How the ${system.name.toLowerCase()} is built`}>
          {system.parts.map((p) => (
            <li key={p.name}>
              <b>{p.name}</b>
              <span>{p.detail}</span>
            </li>
          ))}
        </ol>
        <div className={s.evidence}>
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
        </div>
      </div>
    </article>
  );
}
