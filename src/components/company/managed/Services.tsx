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
  [/; a named owner is alerted\.$/, ", with alerts."],
];
function plain(text: string) {
  let t = text;
  for (const [a, b] of [...CADENCE, ...SPELLING]) t = t.replace(a, b);
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function Service({ m }: { m: ManagedService }) {
  return (
    <article className={s.service} id={m.slug} aria-labelledby={`${m.slug}-name`}>
      <div className={s.name}>
        <h4 id={`${m.slug}-name`}>{plain(m.name)}</h4>
        {m.readiness !== "available" && <p className={s.ready}>{READINESS_LABEL[m.readiness]}</p>}
      </div>
      <div className={s.what}>
        <p className={s.summary}>{plain(m.summary)}</p>
        <p className={s.watch}>
          <b>What we watch.</b> {plain(m.watch)}
        </p>
        {m.dependsOn && <p className={s.depends}>{m.dependsOn}</p>}
      </div>
      <details className={s.includes}>
        <summary>What it includes</summary>
        <ul role="list">
          {m.includes.map((x) => (
            <li key={x}>{plain(x)}</li>
          ))}
        </ul>
      </details>
    </article>
  );
}

/** The fourteen services as one index: each rack a block, each service a row that uses the width. */
export function ManagedServices() {
  return (
    <Band id="services" label="services-title">
      <Head id="services-title" title={["Fourteen services,", "in three racks."]} lead="Each says what it covers and what we watch. Open a row for everything it includes." side />
      <div className={s.racks}>
        {RACKS.map((r) => (
          <section key={r.id} id={r.id} className={s.rack} aria-labelledby={`${r.id}-title`}>
            <header className={s.rackHead}>
              <h3 id={`${r.id}-title`}>
                {r.title[0]} <span>{r.title[1]}</span>
              </h3>
              <p>{r.lead}</p>
            </header>
            <div className={s.rows}>
              {r.units.flatMap((id) => DISCIPLINES.find((x) => x.id === id)!.services).map((slug) => {
                const m = MANAGED.find((x) => x.slug === slug);
                return m ? <Service key={slug} m={m} /> : null;
              })}
            </div>
          </section>
        ))}
      </div>
    </Band>
  );
}
