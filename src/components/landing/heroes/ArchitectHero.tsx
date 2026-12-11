import type { CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { buildBlueprint, constraints, objectives, teams, type ArchitectAnswers } from "@/content/architect";
import { stackOptions, timelines } from "@/content/intake";
import { HeroCrumbs } from "../Landing";
import type { HeroLinks } from "./types";
import s from "./architect.module.css";

/*
 * Project Architect: product-led. A compact title, then the planner's own
 * mechanism, shown with one set of example answers: the intake sheet on
 * paper, the written rules between, and the blueprint those rules actually
 * produce (computed here with the same function the planner uses). The real
 * planner starts directly below.
 */

const EXAMPLE: ArchitectAnswers = {
  objectives: ["less-manual", "connect-systems"],
  note: "",
  teams: ["operations", "finance"],
  systems: ["quickbooks", "hubspot", "slack"],
  constraints: ["approvals"],
  timing: "1-3",
};

const label = <T extends { id: string; label: string }>(list: readonly T[], ids: string[]) => ids.map((id) => list.find((x) => x.id === id)?.label ?? id);

export function ArchitectHero({ crumbs, title, lead, primary, secondary }: HeroLinks & { title: [string, string]; lead: string }) {
  const bp = buildBlueprint(EXAMPLE);
  const rows = [
    { step: "Objective", q: "What are you trying to change?", a: label(objectives, EXAMPLE.objectives) },
    { step: "Teams", q: "Which teams does it touch?", a: label(teams, EXAMPLE.teams) },
    { step: "Systems", q: "Which systems do you use?", a: label(stackOptions, EXAMPLE.systems) },
    { step: "Constraints", q: "What should we plan around?", a: label(constraints, EXAMPLE.constraints) },
    { step: "Timing", q: "How soon would you like to start?", a: label(timelines, [EXAMPLE.timing]) },
  ];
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

        <div className={s.machine}>
          <div className={s.sheet}>
            <p className={s.cardHead}>
              <span>Intake · five questions</span>
              <span>Example answers</span>
            </p>
            <ol className={s.rows} role="list">
              {rows.map((r, i) => (
                <li key={r.step} style={{ "--i": i } as CSSProperties}>
                  <span className={s.no}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={s.q}>
                    <b>{r.step}</b> {r.q}
                  </span>
                  <span className={s.answers}>
                    {r.a.map((a) => (
                      <span key={a} className={s.chip}>
                        <i aria-hidden="true" />
                        {a}
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div className={s.rules} aria-hidden="true">
            <span>Written rules</span>
            <i />
            <span>Not an AI</span>
          </div>

          <div className={s.print}>
            <p className={s.cardHead}>
              <span>Blueprint</span>
              <span>From the rules</span>
            </p>
            <div className={s.block} style={{ "--i": 0 } as CSSProperties}>
              <span className={s.k}>Pillar</span>
              <p className={s.pillar}>
                {bp.pillars.map((p) => p.name).join(" + ")}
                <small>{bp.pillars[0]?.promise}</small>
              </p>
            </div>
            <div className={s.block} style={{ "--i": 1 } as CSSProperties}>
              <span className={s.k}>Components</span>
              <ul role="list" className={s.comps}>
                {bp.components.slice(0, 3).map((c) => (
                  <li key={c.id}>{c.name}</li>
                ))}
                {bp.components.length > 3 && <li className={s.more}>+ {bp.components.length - 3} more</li>}
              </ul>
            </div>
            <div className={s.block} style={{ "--i": 2 } as CSSProperties}>
              <span className={s.k}>Phases</span>
              <ol role="list" className={s.phases}>
                {bp.phases.map((p) => (
                  <li key={p.name}>{p.name}</li>
                ))}
              </ol>
            </div>
            <div className={s.block} style={{ "--i": 3 } as CSSProperties}>
              <span className={s.k}>Guardrail</span>
              <p className={s.guard}>{bp.guardrails[1] ?? bp.guardrails[0]}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
