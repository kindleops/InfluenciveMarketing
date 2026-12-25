"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  EMPTY_ANSWERS,
  blueprintText,
  buildBlueprint,
  constraints,
  objectives,
  teams,
  timing,
  toHandoff,
  type ArchitectAnswers,
} from "@/content/architect";
import { BLUEPRINT_KEY, stackOptions } from "@/content/intake";
import { getLenis } from "@/components/system/SmoothScroll";
import { Button } from "@/components/ui/Button";
import { Choice, Field } from "@/components/optic/controls";
import { BlueprintPlan } from "./BlueprintPlan";
import c from "@/components/optic/controls.module.css";
import o from "@/components/optic/optic.module.css";
import d from "./drawing.module.css";
import s from "./ProjectArchitect.module.css";

/**
 * The Project Architect: five short questions, then a blueprint produced by
 * the rules in content/architect.ts. No model and no network call: the
 * same answers always give the same blueprint, and the page says so. It is
 * drawn beside the questions as they are answered (BlueprintPlan).
 */

type StepId = "objective" | "teams" | "systems" | "constraints" | "timing";

const STEPS: { id: StepId; label: string; question: string; hint: string; optional?: boolean }[] = [
  { id: "objective", label: "Objective", question: "What are you trying to change?", hint: "Choose up to three." },
  { id: "teams", label: "Teams", question: "Which teams does it touch?", hint: "Choose any that apply, or skip.", optional: true },
  { id: "systems", label: "Systems", question: "Which systems do you use?", hint: "The tools this work runs through today. Skip if unsure.", optional: true },
  { id: "constraints", label: "Constraints", question: "What should we plan around?", hint: "Choose any that apply.", optional: true },
  { id: "timing", label: "Timing", question: "How soon would you like to start?", hint: "A rough answer is fine.", optional: true },
];

const DRAFT_KEY = "ascndix:architect";
const MAX_OBJECTIVES = 3;

export function ProjectArchitect() {
  const router = useRouter();
  const [a, setA] = useState<ArchitectAnswers>(EMPTY_ANSWERS);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copy, setCopy] = useState<"idle" | "copied" | "manual">("idle");
  const [sendError, setSendError] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const moved = useRef(false);

  // Restore answers from this tab, so coming back from /start keeps them.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const kept = JSON.parse(raw) as { a?: Partial<ArchitectAnswers>; done?: boolean };
      const keep = (v: unknown, allow: readonly string[]) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && allow.includes(x)) : []);
      const restored: ArchitectAnswers = {
        objectives: keep(kept.a?.objectives, objectives.map((o) => o.id)).slice(0, MAX_OBJECTIVES),
        note: typeof kept.a?.note === "string" ? kept.a.note.slice(0, 300) : "",
        teams: keep(kept.a?.teams, teams.map((t) => t.id)),
        systems: keep(kept.a?.systems, stackOptions.map((o) => o.id)),
        constraints: keep(kept.a?.constraints, constraints.map((c) => c.id)),
        timing: timing.some((t) => t.id === kept.a?.timing) ? (kept.a!.timing as string) : "",
      };
      setA(restored);
      if (kept.done && restored.objectives.length) setDone(true);
    } catch {}
  }, []);

  useEffect(() => {
    // Untouched initial state is never written, so it can't clobber a draft
    // that hasn't been restored yet.
    if (a === EMPTY_ANSWERS && !done) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ a, done }));
    } catch {}
  }, [a, done]);

  // Focus follows the visitor: the new question, or the blueprint heading.
  useEffect(() => {
    if (!moved.current) return;
    (done ? resultRef.current : headingRef.current)?.focus({ preventScroll: true });
    const top = rootRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 80 || top > window.innerHeight * 0.6) {
      const y = window.scrollY + top - 110;
      const lenis = getLenis();
      if (lenis) lenis.scrollTo(y, { duration: 0.8 });
      else window.scrollTo({ top: y, behavior: "smooth" });
    }
  }, [step, done]);

  const blueprint = useMemo(() => (done ? buildBlueprint(a) : null), [a, done]);
  const sketch = useMemo(() => (a.objectives.length ? buildBlueprint(a) : null), [a]);
  const current = STEPS[step];
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const update = (patch: Partial<ArchitectAnswers>) => {
    setA((prev) => ({ ...prev, ...patch }));
    setError(null);
  };

  const go = (to: number) => {
    moved.current = true;
    setError(null);
    setStep(to);
  };

  const next = (e?: FormEvent) => {
    e?.preventDefault();
    if (current.id === "objective" && !a.objectives.length) {
      setError("Choose at least one, so the planner has something to work from.");
      return;
    }
    if (step < STEPS.length - 1) go(step + 1);
    else {
      moved.current = true;
      setDone(true);
    }
  };

  const restart = () => {
    moved.current = true;
    setA(EMPTY_ANSWERS);
    setDone(false);
    setStep(0);
    setCopy("idle");
    setSendError(false);
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {}
  };

  const edit = () => {
    moved.current = true;
    setDone(false);
    setStep(0);
  };

  const text = blueprint ? blueprintText(a, blueprint) : "";

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopy("copied");
    } catch {
      setCopy("manual");
      requestAnimationFrame(() => textRef.current?.select());
    }
  };

  const send = () => {
    if (!blueprint) return;
    try {
      sessionStorage.setItem(BLUEPRINT_KEY, JSON.stringify({ ...toHandoff(a, blueprint), source: "rules" }));
    } catch {
      setSendError(true);
      return;
    }
    router.push("/start?from=architect");
  };

  const systems = stackOptions.filter((x) => a.systems.includes(x.id)).map((x) => x.label);
  const names = teams.filter((x) => a.teams.includes(x.id)).map((x) => x.label);

  /* ---- Blueprint ------------------------------------------------------- */

  if (blueprint) {
    return (
      <div ref={rootRef} className={`${d.paper} ${d.sheet}`}>
        <article aria-labelledby="architect-result-title">
          <div className={s.top}>
          <header className={d.head}>
            <h3 id="architect-result-title" ref={resultRef} tabIndex={-1} className={`${o.headline} ${d.title}`}>
              Your project blueprint
            </h3>
            <p className={o.lede}>
              Produced by fixed rules from your answers. It isn’t a quote, a schedule or a promise of results: it’s what we’d put on the table for a first call.
            </p>
          </header>

          <section className={s.pillars} aria-labelledby="bp-pillars">
            <h4 id="bp-pillars" className="sr-only">
              Recommended {blueprint.pillars.length > 1 ? "pillars" : "pillar"}
            </h4>
            <ul role="list">
              {blueprint.pillars.map((p) => (
                <li key={p.id}>
                  <p className={o.title}>{p.name}</p>
                  <p className={o.body}>
                    {p.promise} {p.why}
                  </p>
                </li>
              ))}
            </ul>
          </section>
          </div>

          <section className={s.drawing} aria-labelledby="bp-components">
            <h4 id="bp-components" className="sr-only">
              Proposed components
            </h4>
            <BlueprintPlan blueprint={blueprint} systems={systems} teams={names} />
          </section>

          <section className={d.part} aria-labelledby="bp-phases">
            <h4 id="bp-phases">Phases</h4>
            <ol className={d.measure} role="list">
              {blueprint.phases.map((p) => (
                <li key={p.name}>
                  <b>{p.name}</b>
                  <p>{p.focus}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className={`${d.part} ${d.halves}`}>
            <section className={d.half} aria-labelledby="bp-guardrails">
              <h4 id="bp-guardrails">Guardrails</h4>
              <ul className={d.rows} role="list">
                {blueprint.guardrails.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </section>
            <section className={d.half} aria-labelledby="bp-questions">
              <h4 id="bp-questions">Questions we’d ask on a call</h4>
              <ul className={d.rows} role="list">
                {blueprint.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </section>
          </div>

          {(blueprint.flows.length > 0 || blueprint.services.length > 0) && (
            <div className={`${d.part} ${d.halves}`}>
              {blueprint.flows.length > 0 && (
                <section className={d.half} aria-labelledby="bp-flows">
                  <h4 id="bp-flows">Related automation examples</h4>
                  <ul className={d.rows} role="list">
                    {blueprint.flows.map((f) => (
                      <li key={f.id}>
                        <Link href={`/automations#flow-${f.id}`}>
                          <b>{f.title}</b>
                          <span>{f.why}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className={d.quiet}>Examples of the kind we build, not client records.</p>
                </section>
              )}
              {blueprint.services.length > 0 && (
                <section className={d.half} aria-labelledby="bp-services">
                  <h4 id="bp-services">Related services</h4>
                  <ul className={d.rows} role="list">
                    {blueprint.services.map((x) => (
                      <li key={x.href}>
                        <Link href={x.href}>
                          <b>{x.label}</b>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          )}
        </article>

        <div className={d.toolbar}>
          <Button size="lg" onClick={send} arrow className={s.sendBtn}>
            Send this blueprint with your inquiry
          </Button>
          <Button size="lg" variant="secondary" onClick={copyText}>
            {copy === "copied" ? "Copied" : "Copy as text"}
          </Button>
          <button type="button" className={d.text} onClick={edit}>
            Change answers
          </button>
          <button type="button" className={d.text} onClick={restart}>
            Start over
          </button>
        </div>
        <p className="sr-only" aria-live="polite">
          {copy === "copied" ? "Blueprint copied to the clipboard." : ""}
        </p>
        {sendError && (
          <p className={s.warn} role="alert">
            Your browser blocked storage for this site, so the blueprint can’t be attached automatically. Copy it as text and paste it into the intake’s notes.
          </p>
        )}
        {copy === "manual" && (
          <div className={s.manual}>
            <label htmlFor="architect-text">Copying was blocked. Select the text below and copy it.</label>
            <textarea id="architect-text" ref={textRef} readOnly rows={10} value={text} />
          </div>
        )}
      </div>
    );
  }

  /* ---- Questions ------------------------------------------------------- */

  const describedBy = ["architect-hint", error ? "architect-error" : null].filter(Boolean).join(" ");

  return (
    <div ref={rootRef} className={s.tool}>
      <form className={s.ask} onSubmit={next} noValidate>
        <fieldset className={s.step} key={current.id} aria-describedby={describedBy}>
          <legend className="sr-only">{current.question}</legend>
          <h3 ref={headingRef} tabIndex={-1} className={`${o.headline} ${s.question}`}>
            {current.question}
          </h3>
          <p id="architect-hint" className={`${o.lede} ${s.hint}`}>
            {current.hint}
          </p>

          {current.id === "objective" && (
            <>
              <div className={c.choices}>
                {objectives.map((x) => {
                  const on = a.objectives.includes(x.id);
                  return (
                    <Choice key={x.id} type="checkbox" checked={on} disabled={!on && a.objectives.length >= MAX_OBJECTIVES} onChange={() => update({ objectives: toggle(a.objectives, x.id) })}>
                      {x.label}
                    </Choice>
                  );
                })}
              </div>
              <div className={s.words}>
                <Field label="In your words, optional">
                  {(id) => <input id={id} type="text" maxLength={300} value={a.note} onChange={(e) => update({ note: e.target.value })} placeholder="New client onboarding takes two weeks of email." />}
                </Field>
              </div>
            </>
          )}

          {current.id === "teams" && (
            <div className={`${c.choices} ${s.two}`}>
              {teams.map((t) => (
                <Choice key={t.id} type="checkbox" checked={a.teams.includes(t.id)} onChange={() => update({ teams: toggle(a.teams, t.id) })}>
                  {t.label}
                </Choice>
              ))}
            </div>
          )}

          {current.id === "systems" && (
            <div className={`${c.choices} ${s.many}`}>
              {stackOptions.map((x) => (
                <Choice key={x.id} type="checkbox" checked={a.systems.includes(x.id)} onChange={() => update({ systems: toggle(a.systems, x.id) })}>
                  {x.label}
                </Choice>
              ))}
            </div>
          )}

          {current.id === "constraints" && (
            <div className={c.choices}>
              {constraints.map((x) => (
                <Choice key={x.id} type="checkbox" checked={a.constraints.includes(x.id)} onChange={() => update({ constraints: toggle(a.constraints, x.id) })} note={x.hint}>
                  {x.label}
                </Choice>
              ))}
            </div>
          )}

          {current.id === "timing" && (
            <div className={c.choices} role="radiogroup" aria-label={current.question}>
              {timing.map((t) => (
                <Choice key={t.id} name="architect-timing" checked={a.timing === t.id} onChange={() => update({ timing: t.id })}>
                  {t.label}
                </Choice>
              ))}
            </div>
          )}

          <p id="architect-error" className={s.error} role="alert">
            {error}
          </p>
        </fieldset>

        <div className={s.actions}>
          <Button type="submit" size="lg" arrow>
            {step === STEPS.length - 1 ? "Build my blueprint" : current.optional && isEmpty(current.id, a) ? "Skip" : "Continue"}
          </Button>
          {step > 0 && (
            <button type="button" className={d.text} onClick={() => go(step - 1)}>
              Back
            </button>
          )}
          <p className={s.count}>
            <span className="sr-only">Question </span>
            {step + 1} of {STEPS.length}
          </p>
        </div>
        <p className={s.promise}>
          A rules-based planner — not an AI. Your answers stay in this browser until you choose to send them. Rather write it in your own words?{" "}
          <Link href="/intelligence" className={o.link}>
            Ask Intelligence
          </Link>
        </p>
      </form>

      {/* The plan grows while the questions are answered. */}
      <div className={`${d.paper} ${s.sketch}`} aria-hidden="true">
        <BlueprintPlan sketch blueprint={sketch} systems={systems} teams={names} />
      </div>
    </div>
  );
}

function isEmpty(id: StepId, a: ArchitectAnswers) {
  if (id === "teams") return !a.teams.length;
  if (id === "systems") return !a.systems.length;
  if (id === "constraints") return !a.constraints.length;
  if (id === "timing") return !a.timing;
  return false;
}
