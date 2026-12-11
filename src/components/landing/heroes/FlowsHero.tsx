import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import type { Flow } from "@/content/flows";
import { HeroCrumbs } from "../Landing";
import type { HeroLinks } from "./types";
import s from "./flows.module.css";

/*
 * Automations: product-led. A compact title, then the library as it would
 * look running: a run log on a light console, every flow in it passing
 * through real tools, one line each, newest at the top. It leads straight
 * into the theater below, where any one of them plays end to end.
 * Every row is example data.
 */

const at = (i: number) => {
  const m = 9 * 60 + 2 + i * 7;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

export function FlowsHero({ crumbs, title, lead, primary, secondary, flows, tools }: HeroLinks & { title: [string, string]; lead: string; flows: Flow[]; tools: number }) {
  const rows = flows.map((f, i) => ({
    id: f.id,
    time: at(i),
    team: f.department,
    title: f.title,
    path: [...new Set(f.steps.map((x) => x.sys.name))],
    held: f.steps.some((x) => x.kind === "human"),
    ms: f.steps.reduce((t, x) => t + x.ms, 0),
  }));
  const row = (r: (typeof rows)[number]) => (
    <li key={r.id}>
      <span className={s.time}>{r.time}</span>
      <span className={s.team}>{r.team}</span>
      <span className={s.name}>{r.title}</span>
      <span className={s.path}>
        {r.path.map((p, i) => (
          <span key={p} data-ai={p === "Agent" || undefined}>
            {i > 0 && <i aria-hidden="true">→</i>}
            {p}
          </span>
        ))}
      </span>
      <span className={s.state} data-held={r.held || undefined}>
        {r.held ? "Person signs off" : `Done · ${(r.ms / 1000).toFixed(2)} s`}
      </span>
    </li>
  );
  return (
    <section className={s.hero} aria-labelledby="page-title">
      <div className={`container ${s.frame}`}>
        <HeroCrumbs crumbs={crumbs} className={s.crumbs} />
        <div className={s.head}>
          <h1 id="page-title" className={s.title}>
            <span>{title[0]}</span> <span>{title[1]}</span>
          </h1>
          <div className={s.side}>
            <p className={s.lead}>{lead}</p>
            <div className={s.ctas}>
              <Button href={primary.href} arrow>
                {primary.label}
              </Button>
              {secondary && (
                <Button href={secondary.href} variant="secondary">
                  {secondary.label}
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className={s.console}>
          <div className={s.bar}>
            <span className={s.live}>
              <i aria-hidden="true" /> Run log
            </span>
            <span className={s.meta}>
              {flows.length} flows · {tools} tools · Example data
            </span>
            <a href="#theater" className={s.jump}>
              Watch one run <span aria-hidden="true">↓</span>
            </a>
          </div>
          <div className={s.cols} aria-hidden="true">
            <span>Time</span>
            <span>Team</span>
            <span>Flow</span>
            <span>Through</span>
            <span>Result</span>
          </div>
          <div className={s.window}>
            <div className={s.reel} style={{ "--n": rows.length } as CSSProperties}>
              <ol className={s.rows} aria-label="Example run log">
                {rows.map(row)}
              </ol>
              <ol className={s.rows} aria-hidden="true">
                {rows.map(row)}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
