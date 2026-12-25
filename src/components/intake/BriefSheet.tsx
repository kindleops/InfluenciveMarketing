"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { BrandMark } from "@/components/brand/BrandMark";
import { companySizes, labelOf, needs, scopes, stackOptions, timelines, type BlueprintHandoff } from "@/content/intake";
import { PILLARS, type PillarId } from "@/content/pillars";
import type { Answers, StepId } from "./IntakeFlow";
import s from "./sheet.module.css";

/*
 * The brief, written on paper as the questions are answered. Every line is
 * the way back to its question. At a desk it lies beside the form; on a
 * phone its upper edge looks out from the bottom of the screen and it is
 * pulled up with a tap. A blueprint that was brought along lies under it.
 */

const pillarName = (id: PillarId) => PILLARS.find((p) => p.id === id)?.name ?? id;

type Props = {
  answers: Answers;
  /** The question being answered: its line is lit. */
  now: StepId | null;
  furthest: number;
  steps: { id: StepId; label: string }[];
  startedFrom: string[];
  blueprint: BlueprintHandoff | null;
  /** Sent, or not awake yet: to read only. */
  locked?: boolean;
  onGo?: (step: number) => void;
  onRemoveBlueprint?: () => void;
};

export function BriefSheet({ answers: a, now, furthest, steps, startedFrom, blueprint, locked, onGo, onRemoveBlueprint }: Props) {
  const [up, setUp] = useState(false);
  const root = useRef<HTMLElement>(null);
  const tab = useRef<HTMLButtonElement>(null);

  // Pulled up on a phone it is the only thing on the screen.
  useEffect(() => {
    if (!up) return;
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    const wide = window.matchMedia("(min-width: 62em)");
    const down = () => wide.matches && setUp(false);
    wide.addEventListener("change", down);
    return () => {
      html.style.overflow = before;
      wide.removeEventListener("change", down);
    };
  }, [up]);

  const onKey = (e: KeyboardEvent) => {
    if (!up) return;
    if (e.key === "Escape") {
      setUp(false);
      tab.current?.focus();
    }
    if (e.key !== "Tab") return;
    const stops = [...(root.current?.querySelectorAll<HTMLElement>("button:not([disabled])") ?? [])].filter((x) => x.offsetParent);
    const edge = e.shiftKey ? stops[0] : stops[stops.length - 1];
    if (document.activeElement === edge) {
      e.preventDefault();
      (e.shiftKey ? stops[stops.length - 1] : stops[0])?.focus();
    }
  };

  const line = (id: StepId, children: ReactNode, className = "") => {
    const i = steps.findIndex((x) => x.id === id);
    const open = !locked && now !== id && i <= furthest;
    return (
      <div className={`${s.line} ${className}`} data-now={now === id ? "" : undefined}>
        {children}
        {open && (
          <button
            type="button"
            className={s.edit}
            aria-label={`Edit ${steps[i].label.toLowerCase()}`}
            onClick={() => {
              setUp(false);
              onGo?.(i);
            }}
          >
            <span aria-hidden="true">Edit</span>
          </button>
        )}
      </div>
    );
  };

  const row = (id: StepId, name: string, value: string) =>
    line(
      id,
      <>
        <dt>{name}</dt>
        <dd>
          {value ? (
            <span key={value} className={s.ink}>
              {value}
            </span>
          ) : (
            <span className="sr-only">Not answered yet</span>
          )}
        </dd>
      </>,
      s.row,
    );

  const d = a.details;
  const stack = [...d.stack.map((x) => labelOf(stackOptions, x)), ...(d.stackOther ? [d.stackOther] : [])].join(", ");
  const extra = ([["Current stack", stack], ["Challenges", d.challenges], ["Desired outcomes", d.outcomes], ["Anything else", d.notes]] as const).filter(([, v]) => v.trim());
  const place = [a.role, a.company].filter((x) => x.trim()).join(", ");
  const address = [a.email, a.website].filter((x) => x.trim());

  return (
    <section ref={root} className={s.aside} data-up={up ? "" : undefined} aria-label="Your brief" {...(up ? { role: "dialog", "aria-modal": true } : {})} onKeyDown={onKey}>
      {up && <div className={s.scrim} onClick={() => setUp(false)} />}
      <div className={s.tray} id="brief-sheet" data-lenis-prevent={up ? "" : undefined}>
        <button ref={tab} type="button" className={s.tab} aria-expanded={up} aria-controls="brief-sheet" onClick={() => setUp(!up)}>
          <span className={s.tabName}>Project brief</span>
          <span className={s.tabDo}>{up ? "Close" : "Read"}</span>
          <span className={s.tabLine} aria-hidden="true">
            {a.building.trim() || "Your answers are written here"}
          </span>
        </button>
        <article className={s.paper}>
          <header className={s.letterhead}>
            <h2>Project brief</h2>
            <BrandMark size={26} className={s.mark} />
          </header>
          {line(
            "building",
            a.building.trim() ? (
              <p className={s.words} data-long={a.building.length > 130 ? "" : undefined}>
                {a.building}
              </p>
            ) : (
              <p className={s.blank}>
                <span className="sr-only">Not answered yet</span>
              </p>
            ),
            s.objective,
          )}
          <dl>
            {row(
              "needs",
              "Needs",
              needs
                .filter((n) => a.needs.includes(n.id))
                .map((n) => n.label)
                .join(", "),
            )}
            {row("size", "Company size", a.size ? labelOf(companySizes, a.size) : "")}
            {row("scope", "Scope", a.scope ? labelOf(scopes, a.scope) : "")}
            {row("timeline", "Start", a.timeline ? labelOf(timelines, a.timeline) : "")}
            {extra.length > 0 && (
              <div className={s.group}>
                {line(
                  "detail",
                  extra.map(([n, x]) => (
                    <div key={n} className={s.row}>
                      <dt>{n}</dt>
                      <dd>{x}</dd>
                    </div>
                  )),
                )}
              </div>
            )}
            {startedFrom.length > 0 && (
              <div className={`${s.line} ${s.row}`}>
                <dt>Started from</dt>
                <dd>{startedFrom.join(", ").replaceAll(" — ", ": ")}</dd>
              </div>
            )}
          </dl>
          {line(
            "contact",
            a.name.trim() || place || address.length ? (
              <p className={s.name}>
                {a.name.trim() && <b>{a.name}</b>}
                {place && <span>{place}</span>}
                {address.map((x) => (
                  <span key={x}>{x}</span>
                ))}
              </p>
            ) : (
              <p className={s.name}>
                <span className="sr-only">Your name, not answered yet</span>
              </p>
            ),
            s.signature,
          )}
        </article>
        {blueprint && (
          <section className={s.blueprint} aria-labelledby="intake-bp-title">
            <div>
              <h2 id="intake-bp-title">{blueprint.origin === "consultant" ? "Summary from the solutions consultant" : "Project Architect blueprint"}</h2>
              {!locked && (
                <button type="button" onClick={onRemoveBlueprint}>
                  Remove
                </button>
              )}
            </div>
            <p className={s.bpLead}>
              {blueprint.pillars.map(pillarName).join(" and ")}
              {blueprint.teams.length > 0 && <span> for {blueprint.teams.join(", ")}</span>}
            </p>
            <ul role="list">
              {blueprint.components.slice(0, 4).map((x) => (
                <li key={x}>{x}</li>
              ))}
              {blueprint.components.length > 4 && <li>and {blueprint.components.length - 4} more</li>}
            </ul>
            <p className={s.bpFoot}>
              {blueprint.origin === "consultant"
                ? "Sent with your inquiry. A summary of what you told the consultant: a starting point for the first call, not a quote or a commitment."
                : blueprint.source === "ai"
                  ? "Sent with your inquiry. Drafted by the AI-assisted planner from your description and edited by you: preliminary, unverified, a starting point for the first call."
                  : "Sent with your inquiry. Rules-based, from your answers: a starting point for the first call."}
            </p>
          </section>
        )}
      </div>
    </section>
  );
}
