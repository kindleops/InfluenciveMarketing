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
import s from "./ProjectArchitect.module.css";

/**
 * The Project Architect: five short questions, then a blueprint produced by
 * the rules in content/architect.ts. No model and no network call — the
 * same answers always give the same blueprint, and the page says so.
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
      const d = JSON.parse(raw) as { a?: Partial<ArchitectAnswers>; done?: boolean };
      const keep = (v: unknown, allow: readonly string[]) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && allow.includes(x)) : []);
      const restored: ArchitectAnswers = {
        objectives: keep(d.a?.objectives, objectives.map((o) => o.id)).slice(0, MAX_OBJECTIVES),
        note: typeof d.a?.note === "string" ? d.a.note.slice(0, 300) : "",
        teams: keep(d.a?.teams, teams.map((t) => t.id)),
        systems: keep(d.a?.systems, stackOptions.map((o) => o.id)),
        constraints: keep(d.a?.constraints, constraints.map((c) => c.id)),
        timing: timing.some((t) => t.id === d.a?.timing) ? (d.a!.timing as string) : "",
      };
      setA(restored);
      if (d.done && restored.objectives.length) setDone(true);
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

  /* ---- Blueprint ------------------------------------------------------- */

  if (blueprint) {
    return (
      <div ref={rootRef} className={s.window}>
        <div className={s.chrome}>
          <p className={s.crumbs}>
            <b>Project Architect</b>
            <i aria-hidden="true">/</i>
            <span>Blueprint</span>
          </p>
          <p className={s.badge}>
            <i aria-hidden="true" />
            Rules-based · not an AI
          </p>
        </div>

        <article className={s.result} aria-labelledby="architect-result-title">
          <header className={s.resultHead}>
            <h3 id="architect-result-title" ref={resultRef} tabIndex={-1} className={s.resultTitle}>
              Your project blueprint
            </h3>
            <p className={s.resultLead}>
              Produced by fixed rules from your answers. It isn’t a quote, a schedule or a promise of results: it’s what we’d put on the table for a first call.
            </p>
          </header>

          <section className={s.block} aria-labelledby="bp-pillars">
            <h4 id="bp-pillars" className={s.blockLabel}>
              Recommended {blueprint.pillars.length > 1 ? "pillars" : "pillar"}
            </h4>
            <ul className={s.pillars} role="list">
              {blueprint.pillars.map((p) => (
                <li key={p.id} className={s.pillar} data-pillar={p.id}>
                  <p className={s.pillarName}>{p.name}</p>
                  <p className={s.pillarPromise}>{p.promise}</p>
                  <p className={s.pillarWhy}>{p.why}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className={s.block} aria-labelledby="bp-components">
            <h4 id="bp-components" className={s.blockLabel}>
              Proposed components
            </h4>
            <ol className={s.components} role="list">
              {blueprint.components.map((c, i) => (
                <li key={c.id}>
                  <span className={s.idx} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className={s.compName}>{c.name}</p>
                    <p className={s.compDetail}>{c.detail}</p>
                  </div>
                  <span className={s.tag} data-pillar={c.pillar}>
                    {c.pillar}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className={s.block} aria-labelledby="bp-phases">
            <h4 id="bp-phases" className={s.blockLabel}>
              Phases
            </h4>
            <ol className={s.phases} role="list">
              {blueprint.phases.map((p, i) => (
                <li key={p.name}>
                  <span className={s.phaseIdx} aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className={s.phaseName}>{p.name}</p>
                  <p className={s.phaseFocus}>{p.focus}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className={s.split}>
            <section className={s.block} aria-labelledby="bp-guardrails">
              <h4 id="bp-guardrails" className={s.blockLabel}>
                Guardrails
              </h4>
              <ul className={s.list} role="list">
                {blueprint.guardrails.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </section>
            <section className={s.block} aria-labelledby="bp-questions">
              <h4 id="bp-questions" className={s.blockLabel}>
                Questions we’d ask on a call
              </h4>
              <ul className={s.list} data-kind="questions" role="list">
                {blueprint.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </section>
          </div>

          {(blueprint.flows.length > 0 || blueprint.services.length > 0) && (
            <div className={s.split}>
              {blueprint.flows.length > 0 && (
                <section className={s.block} aria-labelledby="bp-flows">
                  <h4 id="bp-flows" className={s.blockLabel}>
                    Related automation examples
                  </h4>
                  <ul className={s.links} role="list">
                    {blueprint.flows.map((f) => (
                      <li key={f.id}>
                        <Link href={`/automations#flow-${f.id}`}>
                          <b>{f.title}</b>
                          <span>{f.why}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <p className={s.footnote}>Examples of the kind we build, not client records.</p>
                </section>
              )}
              {blueprint.services.length > 0 && (
                <section className={s.block} aria-labelledby="bp-services">
                  <h4 id="bp-services" className={s.blockLabel}>
                    Related services
                  </h4>
                  <ul className={s.links} role="list">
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

        <div className={s.toolbar}>
          <Button onClick={send} arrow className={s.sendBtn}>
            Send this blueprint with your inquiry
          </Button>
          <Button variant="secondary" onClick={copyText}>
            {copy === "copied" ? "Copied" : "Copy as text"}
          </Button>
          <button type="button" className={s.textBtn} onClick={edit}>
            Change answers
          </button>
          <button type="button" className={s.textBtn} onClick={restart}>
            Start over
          </button>
        </div>
        <p className={s.status} aria-live="polite">
          {copy === "copied" ? "Blueprint copied to the clipboard." : ""}
        </p>
        {sendError && (
          <p className={s.error} role="alert">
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
    <div ref={rootRef} className={s.window}>
      <div className={s.chrome}>
        <p className={s.crumbs}>
          <b>Project Architect</b>
          <i aria-hidden="true">/</i>
          <span>
            Step {step + 1} of {STEPS.length}
          </span>
        </p>
        <p className={s.badge}>
          <i aria-hidden="true" />
          Rules-based · not an AI
        </p>
      </div>

      <div className={s.body}>
        <nav className={s.side} aria-label="Planner steps">
          <ol role="list">
            {STEPS.map((x, i) => (
              <li key={x.id}>
                <button type="button" onClick={() => (i <= step || a.objectives.length ? go(i) : undefined)} disabled={i > step && !a.objectives.length} aria-current={i === step ? "step" : undefined} data-state={i === step ? "current" : i < step ? "done" : "todo"}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {x.label}
                </button>
              </li>
            ))}
          </ol>
          <p className={s.sideNote}>No AI, no account. Your answers stay in this browser until you choose to send them.</p>
        </nav>

        <form className={s.main} onSubmit={next} noValidate>
          <div className={s.progress} aria-hidden="true">
            <span style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }} />
          </div>
          <fieldset className={s.step} key={current.id} aria-describedby={describedBy}>
            <legend className="sr-only">{current.question}</legend>
            <p className={s.stepIdx} aria-hidden="true">
              {String(step + 1).padStart(2, "0")} — {current.label}
              {current.optional && " · optional"}
            </p>
            <h3 ref={headingRef} tabIndex={-1} className={s.question}>
              {current.question}
            </h3>
            <p id="architect-hint" className={s.hint}>
              {current.hint}
            </p>

            {current.id === "objective" && (
              <>
                <div className={s.cards}>
                  {objectives.map((o) => {
                    const on = a.objectives.includes(o.id);
                    const full = !on && a.objectives.length >= MAX_OBJECTIVES;
                    return (
                      <label key={o.id} className={s.card} data-on={on || undefined} data-disabled={full || undefined}>
                        <input type="checkbox" checked={on} disabled={full} onChange={() => update({ objectives: toggle(a.objectives, o.id) })} />
                        <span className={s.box} aria-hidden="true" />
                        <span>{o.label}</span>
                      </label>
                    );
                  })}
                </div>
                <label className={s.text}>
                  <span>
                    In your words <i>— optional</i>
                  </span>
                  <input type="text" maxLength={300} value={a.note} onChange={(e) => update({ note: e.target.value })} placeholder="e.g. New client onboarding takes two weeks of email." />
                </label>
              </>
            )}

            {current.id === "teams" && (
              <div className={s.chips}>
                {teams.map((t) => {
                  const on = a.teams.includes(t.id);
                  return (
                    <label key={t.id} className={s.chip} data-on={on || undefined}>
                      <input type="checkbox" checked={on} onChange={() => update({ teams: toggle(a.teams, t.id) })} />
                      {t.label}
                    </label>
                  );
                })}
              </div>
            )}

            {current.id === "systems" && (
              <div className={s.chips}>
                {stackOptions.map((o) => {
                  const on = a.systems.includes(o.id);
                  return (
                    <label key={o.id} className={s.chip} data-on={on || undefined}>
                      <input type="checkbox" checked={on} onChange={() => update({ systems: toggle(a.systems, o.id) })} />
                      {o.label}
                    </label>
                  );
                })}
              </div>
            )}

            {current.id === "constraints" && (
              <div className={s.cards}>
                {constraints.map((c) => {
                  const on = a.constraints.includes(c.id);
                  return (
                    <label key={c.id} className={s.card} data-on={on || undefined}>
                      <input type="checkbox" checked={on} onChange={() => update({ constraints: toggle(a.constraints, c.id) })} />
                      <span className={s.box} aria-hidden="true" />
                      <span>
                        {c.label}
                        <small>{c.hint}</small>
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {current.id === "timing" && (
              <div className={s.cards} role="radiogroup" aria-label={current.question}>
                {timing.map((t) => {
                  const on = a.timing === t.id;
                  return (
                    <label key={t.id} className={s.card} data-on={on || undefined}>
                      <input type="radio" name="architect-timing" checked={on} onChange={() => update({ timing: t.id })} />
                      <span className={s.box} data-round="" aria-hidden="true" />
                      <span>{t.label}</span>
                    </label>
                  );
                })}
              </div>
            )}

            <p id="architect-error" className={s.error} role="alert">
              {error}
            </p>
          </fieldset>

          <div className={s.actions}>
            {step > 0 ? (
              <button type="button" className={s.textBtn} onClick={() => go(step - 1)}>
                ← Back
              </button>
            ) : (
              <span />
            )}
            <Button type="submit" arrow>
              {step === STEPS.length - 1 ? "Build my blueprint" : current.optional && isEmpty(current.id, a) ? "Skip" : "Continue"}
            </Button>
          </div>
        </form>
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
