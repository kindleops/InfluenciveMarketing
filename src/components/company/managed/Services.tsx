import { MANAGED, READINESS_LABEL, type ManagedService } from "@/content/offerings";
import { DISCIPLINES, type DisciplineId } from "@/components/offerings/ops-data";
import { Band, Head } from "../Kit";
import s from "./services.module.css";

/*
 * The fourteen managed services, grouped as the three racks the page has
 * always had (Platform, Automation and AI, Growth). Each is an article
 * named by its heading, with what it includes and what we watch.
 *
 * The shared content (content/offerings.ts) also carries a cadence for each
 * service and some cadence wording in its lines. This page is public and
 * makes no commitment on how often work happens (terms are set in each
 * agreement), so the cadence is not shown and cadence words are dropped
 * from the lines here; spelling is set to US English for the same reason
 * the rest of the site uses it. The content file itself is unchanged.
 */

const RACKS: { id: string; title: [string, string]; lead: string; units: DisciplineId[] }[] = [
  { id: "build", title: ["Platform.", "Software that stays current and secure."], lead: "Hosting, releases, errors, dependencies and access: the work that keeps a delivered application safe to change.", units: ["infra", "errors", "security"] },
  { id: "automate", title: ["Automation and AI.", "Watched, and kept inside limits."], lead: "Runs that recover, agents that stay inside their permissions, and spend that stays under the cap you set.", units: ["automation", "ai"] },
  { id: "grow", title: ["Growth.", "Channels that keep working."], lead: "Search, campaigns, tests, messages and the numbers behind them, each with a written account.", units: ["search", "growth", "report"] },
];

const SPELLING: [RegExp, string][] = [
  [/programme/g, "program"],
  [/optimisation/g, "optimization"],
  [/Behaviour/g, "Behavior"],
];
const CADENCE: [RegExp, string][] = [
  [/^Weekly notes, monthly review$/, "Written notes and reviews"],
  [/^(Monthly|Weekly|Quarterly|Daily) (\w)/, "$2"],
  [/ each month$/, ""],
  [/ monthly /, " "],
  [/, worked on every month\.$/, ", worked on continuously."],
  [/, done every month\.$/, ", done on a schedule."],
  [/^A steady cadence of properly sized experiments\.$/, "Properly sized experiments, run one after another."],
];
function plain(text: string) {
  let t = text;
  for (const [a, b] of [...CADENCE, ...SPELLING]) t = t.replace(a, b);
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function Service({ m }: { m: ManagedService }) {
  return (
    <article className={s.service} id={m.slug} aria-labelledby={`${m.slug}-name`}>
      <header className={s.head}>
        <h3 id={`${m.slug}-name`}>{plain(m.name)}</h3>
        <span className={s.ready} data-r={m.readiness}>
          {READINESS_LABEL[m.readiness]}
        </span>
      </header>
      <p className={s.summary}>{plain(m.summary)}</p>
      <ul role="list" className={s.includes}>
        {m.includes.map((x) => (
          <li key={x}>{plain(x)}</li>
        ))}
      </ul>
      <dl className={s.watch}>
        <dt>What we watch</dt>
        <dd>{m.watch}</dd>
      </dl>
      {m.dependsOn && <p className={s.depends}>{m.dependsOn}</p>}
    </article>
  );
}

export function ManagedServices() {
  return (
    <>
      {RACKS.map((r, i) => (
        <Band key={r.id} id={r.id} label={`${r.id}-title`} light={i === 1 ? "silver" : undefined} at="right">
          <Head id={`${r.id}-title`} title={r.title} lead={r.lead} side />
          <div className={s.units}>
            {r.units.map((id) => {
              const d = DISCIPLINES.find((x) => x.id === id)!;
              return (
                <section key={id} className={s.unit} aria-label={plain(d.name)}>
                  <p className={s.unitName}>{plain(d.name)}</p>
                  <div className={s.grid} tabIndex={d.services.length > 1 ? 0 : undefined} role="group" aria-label={`${plain(d.name)}: services`}>
                    {d.services.map((slug) => {
                      const m = MANAGED.find((x) => x.slug === slug);
                      return m ? <Service key={slug} m={m} /> : null;
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </Band>
      ))}
    </>
  );
}
