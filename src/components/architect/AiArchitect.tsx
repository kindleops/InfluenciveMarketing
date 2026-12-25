"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { BLUEPRINT_KEY, MIN_SUBMIT_MS } from "@/content/intake";
import { Button } from "@/components/ui/Button";
import { Field, Select } from "@/components/optic/controls";
import o from "@/components/optic/optic.module.css";
import { ArchitectureCanvas } from "./ArchitectureCanvas";
import { LABELS, LABEL_TEXT, NODE_KINDS, NODE_KIND_TEXT, capabilityLabel, handoffFields, sanitizeAiBlueprint, type AiBlueprint, type Item, type ItemLabel, type NodeKind } from "./blueprintModel";
import d from "./drawing.module.css";
import s from "./AiArchitect.module.css";

/**
 * Project Architect 2.0: describe the business in your own words; a model
 * drafts a preliminary architecture with every statement labelled. The
 * visitor can edit it, then send it with the inquiry. The whole room, heading
 * included, is there only when the site has an AI provider (or a draft was
 * kept from earlier); the test provider is labelled as such.
 */
type Mode = "ai" | "test";
type Fields = { description: string; objectives: string; industry: string; size: string; systems: string };
type Result = { blueprint: AiBlueprint; runId: string; mode: Mode };
const EMPTY: Fields = { description: "", objectives: "", industry: "", size: "", systems: "" };
const DRAFT_KEY = "ascndix:architect-ai";
const SIZES = [{ key: "", label: "Not saying" }, ...["1–10", "11–50", "51–200", "201–1,000", "1,000+"].map((x) => ({ key: x, label: x }))];
const LIMITS = { description: 3000, objectives: 1500, industry: 120, systems: 400 };

const ERRORS: Record<string, string> = {
  validation: "Tell us a little more about the business and what's not working (at least a couple of sentences).",
  rate_limited: "You've generated several blueprints in the last hour. Try again later, or use the rules-based planner above.",
  daily_limit: "The planner has reached today's limit. The rules-based planner above still works, or send your brief directly.",
  budget: "AI-assisted planning is paused for now. The rules-based planner above still works.",
  unavailable: "AI-assisted planning isn't available right now. The rules-based planner above still works.",
  invalid_output: "The draft didn't pass our checks, so it isn't shown. Try rephrasing, or use the rules-based planner.",
  refused: "The model declined to draft this one. Try describing it differently, or use the rules-based planner.",
  too_fast: "That was quicker than a person types. Please try again.",
};

export function AiArchitect({ head }: { /** The room's heading and what it says about the draft. */ head: ReactNode }) {
  const router = useRouter();
  const [avail, setAvail] = useState<{ available: boolean; mode: "ai" | "test" | "none" } | null>(null);
  const [f, setF] = useState<Fields>(EMPTY);
  const [hp, setHp] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [editing, setEditing] = useState(false);
  const [sendError, setSendError] = useState(false);
  const opened = useRef(Date.now());
  const resultRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    let live = true;
    fetch("/api/architect", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { available?: boolean; mode?: "ai" | "test" | "none" }) => live && setAvail({ available: Boolean(d.available), mode: d.mode ?? "none" }))
      .catch(() => live && setAvail({ available: false, mode: "none" }));
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (raw) {
        const kept = JSON.parse(raw) as { f?: Partial<Fields>; r?: { blueprint?: unknown; runId?: unknown; mode?: unknown } };
        if (kept.f) setF({ ...EMPTY, ...Object.fromEntries(Object.entries(kept.f).filter(([, v]) => typeof v === "string")) });
        const bp = kept.r ? sanitizeAiBlueprint(kept.r.blueprint) : null;
        if (bp && typeof kept.r?.runId === "string") setResult({ blueprint: bp, runId: kept.r.runId, mode: kept.r.mode === "test" ? "test" : "ai" });
      }
    } catch {}
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    if (f === EMPTY && !result) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ f, r: result }));
    } catch {}
  }, [f, result]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (f.description.trim().length < 40) {
      setError(ERRORS.validation);
      return;
    }
    setError(null);
    setPending(true);
    const elapsed = Date.now() - opened.current;
    if (elapsed < MIN_SUBMIT_MS) await new Promise((r) => setTimeout(r, MIN_SUBMIT_MS - elapsed));
    try {
      const res = await fetch("/api/architect", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, _hp: hp, elapsedMs: Date.now() - opened.current }) });
      const d = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; blueprint?: unknown; runId?: string; mode?: Mode };
      const bp = d.ok ? sanitizeAiBlueprint(d.blueprint) : null;
      if (!bp || !d.runId) {
        setError(ERRORS[d.error ?? ""] ?? "Something went wrong and no blueprint was produced. The rules-based planner above still works.");
        return;
      }
      setResult({ blueprint: bp, runId: d.runId, mode: d.mode === "test" ? "test" : "ai" });
      setEditing(false);
      requestAnimationFrame(() => resultRef.current?.focus());
    } catch {
      setError("We couldn't reach the planner. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  };

  const update = (patch: Partial<AiBlueprint>) => setResult((r) => (r ? { ...r, blueprint: { ...r.blueprint, ...patch } } : r));

  const send = () => {
    if (!result) return;
    const bp = tidy(result.blueprint);
    const h = handoffFields(bp);
    const handoff = { v: 1, objectives: h.objectives, objectiveNote: h.objectiveNote, teams: [], systems: h.systems, constraints: [], timing: "", pillars: h.pillars, components: h.components, guardrails: h.guardrails, questions: h.questions, flows: [], source: "ai", runId: result.runId, detail: bp };
    try {
      sessionStorage.setItem(BLUEPRINT_KEY, JSON.stringify(handoff));
    } catch {
      setSendError(true);
      return;
    }
    router.push("/start?from=architect");
  };

  const restart = () => {
    setResult(null);
    setEditing(false);
    opened.current = Date.now();
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {}
  };

  // Nothing is said about a draft that cannot be had.
  const open = Boolean(avail?.available || (avail && result));
  // A link to the room arrives before the room does.
  useEffect(() => {
    if (open && window.location.hash === "#describe") document.getElementById("describe")?.scrollIntoView();
  }, [open]);
  if (!avail || !open) return null;
  const room = (body: ReactNode) => (
    <section id="describe" className={o.room} data-ground="porcelain" aria-labelledby="describe-title">
      <div className={o.wrap}>
        {head}
        {body}
      </div>
    </section>
  );

  const test = (result?.mode ?? avail.mode) === "test";
  const origin = test ? "Test provider, not AI analysis" : "AI-assisted, preliminary";

  if (!result)
    return room(
      <form className={s.form} onSubmit={submit} noValidate aria-busy={pending}>
        <div className={s.main}>
          <Field label="Your business and what isn't working" large bad={Boolean(error)}>
            {(id) => <textarea id={id} rows={4} maxLength={LIMITS.description} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} placeholder="We run 40 delivery trucks. Dispatch happens over phone and a shared spreadsheet, and customers email all day asking where their load is." aria-describedby="ai-desc-hint" required />}
          </Field>
          <p id="ai-desc-hint" className={s.hint}>
            {f.description.length} of {LIMITS.description} characters. Don&apos;t include passwords, personal data about customers or anything confidential.
          </p>
        </div>
        <div className={s.more}>
          <Field label="What you want to change, optional">
            {(id) => <textarea id={id} rows={2} maxLength={LIMITS.objectives} value={f.objectives} onChange={(e) => setF({ ...f, objectives: e.target.value })} placeholder="Customers see status without emailing; dispatch takes minutes, not an hour." />}
          </Field>
          <Field label="Systems you use today, optional">
            {(id) => <input id={id} type="text" maxLength={LIMITS.systems} value={f.systems} onChange={(e) => setF({ ...f, systems: e.target.value })} placeholder="HubSpot, QuickBooks, Google Sheets" />}
          </Field>
          <Field label="Industry, optional">{(id) => <input id={id} type="text" maxLength={LIMITS.industry} value={f.industry} onChange={(e) => setF({ ...f, industry: e.target.value })} />}</Field>
          <Select label="Company size, optional" value={f.size} onChange={(size) => setF({ ...f, size })} options={SIZES} />
        </div>
        <div className={s.hp} aria-hidden="true">
          <label>
            Leave this empty
            <input type="text" tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} />
          </label>
        </div>
        <div className={s.send}>
          <p className={s.error} role="alert">
            {error}
          </p>
          <Button type="submit" size="lg" arrow disabled={pending}>
            {pending ? "Drafting…" : "Draft my architecture"}
          </Button>
          <p className={o.body}>
            {test
              ? "This deployment uses a test provider: the output is a fixed fixture for testing, not AI analysis."
              : "Sent to an AI model to draft the blueprint. It may be wrong: everything is labeled, nothing is a quote or a commitment, and a person reviews it before any call."}
          </p>
          <p className="sr-only" aria-live="polite">
            {pending ? "Drafting the blueprint. This can take up to a minute." : ""}
          </p>
        </div>
      </form>
    );

  const bp = result.blueprint;
  return room(
    <div className={`${d.paper} ${d.sheet}`}>
      <article aria-labelledby="ai-result-title">
        <header className={d.head}>
          <h3 id="ai-result-title" ref={resultRef} tabIndex={-1} className={`${o.headline} ${d.title}`}>
            {bp.title}
          </h3>
          <p className={o.lede}>{bp.summary}</p>
          <p className={o.body}>{origin}. Every statement says where it comes from: provided, assumption, recommendation or unknown. Nothing here has been verified yet.</p>
        </header>

        <div className={d.part}>
          <Section title="Components">
            <div className={s.canvas}>
              <ArchitectureCanvas nodes={bp.components} edges={bp.connections} caption="Proposed system architecture (preliminary)" />
            </div>
            {editing && (
              <ul className={s.editList}>
                {bp.components.map((x, i) => (
                  <li key={x.id} className={s.editRow}>
                    <input aria-label={`Component ${i + 1} name`} value={x.name} maxLength={80} onChange={(e) => update({ components: bp.components.map((y, j) => (j === i ? { ...y, name: e.target.value } : y)) })} />
                    <select aria-label={`Component ${i + 1} kind`} value={x.kind} onChange={(e) => update({ components: bp.components.map((y, j) => (j === i ? { ...y, kind: e.target.value as NodeKind } : y)) })}>
                      {NODE_KINDS.map((k) => (
                        <option key={k} value={k}>
                          {NODE_KIND_TEXT[k]}
                        </option>
                      ))}
                    </select>
                    <input aria-label={`Component ${i + 1} purpose`} value={x.purpose} maxLength={240} onChange={(e) => update({ components: bp.components.map((y, j) => (j === i ? { ...y, purpose: e.target.value } : y)) })} />
                    <button type="button" className={d.text} onClick={() => update({ components: bp.components.filter((_, j) => j !== i), connections: bp.connections.filter((e) => e.from !== x.id && e.to !== x.id) })}>
                      Remove<span className="sr-only"> {x.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>

        <div className={`${d.part} ${d.halves}`}>
          <Section title="Business objective">
            <Items items={[bp.businessObjective]} editing={editing} onChange={(xs) => xs[0] && update({ businessObjective: xs[0] })} fixed />
          </Section>
          <Section title="Current challenges">
            <Items items={bp.currentChallenges} editing={editing} onChange={(currentChallenges) => update({ currentChallenges })} />
          </Section>
          <Section title="Known requirements">
            <Items items={bp.knownRequirements} editing={editing} onChange={(knownRequirements) => update({ knownRequirements })} />
          </Section>
          <Section title="Missing information">
            <Items items={bp.missingInformation} editing={editing} onChange={(missingInformation) => update({ missingInformation })} />
          </Section>
        </div>

        <div className={`${d.part} ${d.halves}`}>
          <Section title="Recommended capabilities">
            <ul className={d.rows} role="list">
              {bp.recommendedCapabilities.map((x, i) => (
                <li key={i} className={d.statement}>
                  <span>
                    <Link href={x.service} className={o.link}>
                      {capabilityLabel(x.service)}
                    </Link>
                    <br />
                    {x.reason}
                  </span>
                  <Source l={x.label} />
                </li>
              ))}
            </ul>
          </Section>
          <Section title="Potential integrations" note="Unverified: none of these has been tested against your accounts.">
            <ul className={d.rows} role="list">
              {bp.integrations.map((x, i) => (
                <li key={i} className={d.statement}>
                  <span>
                    {x.name}: {x.purpose}
                    {editing && (
                      <button type="button" className={`${d.text} ${s.after}`} onClick={() => update({ integrations: bp.integrations.filter((_, j) => j !== i) })}>
                        Remove<span className="sr-only"> {x.name}</span>
                      </button>
                    )}
                  </span>
                  <Source l={x.label} />
                </li>
              ))}
              {!bp.integrations.length && <li>None proposed.</li>}
            </ul>
          </Section>
        </div>

        <div className={d.part}>
          <Section title="Workflow">
            <ol className={d.rows} role="list">
              {bp.workflow.map((w, i) => (
                <li key={i} className={d.statement}>
                  <span>
                    {w.step}
                    <small className={s.actor}>
                      {w.actor}
                      {w.approval && <b>. A person approves this step</b>}
                    </small>
                  </span>
                  <Source l={w.label} />
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <div className={`${d.part} ${d.halves}`}>
          <Section title="Data requirements">
            <Items items={bp.dataRequirements} editing={editing} onChange={(dataRequirements) => update({ dataRequirements })} />
          </Section>
          <Section title="Security considerations">
            <Items items={bp.security} editing={editing} onChange={(security) => update({ security })} />
          </Section>
          <Section title="Human approval boundaries">
            <Items items={bp.approvalBoundaries} editing={editing} onChange={(approvalBoundaries) => update({ approvalBoundaries })} />
          </Section>
          <Section title="Dependencies">
            <Items items={bp.dependencies} editing={editing} onChange={(dependencies) => update({ dependencies })} />
          </Section>
        </div>

        <div className={d.part}>
          <Section title="Implementation phases">
            <ol className={d.measure} role="list">
              {bp.phases.map((x, i) => (
                <li key={i}>
                  <b>{x.name}</b>
                  <p>{x.focus}</p>
                </li>
              ))}
            </ol>
          </Section>
        </div>

        <div className={`${d.part} ${d.halves}`}>
          <Section title="Preliminary complexity" note="Qualitative only: no price, no timeline.">
            <ul className={d.rows} role="list">
              <li className={d.statement}>
                <span>
                  {bp.complexity.level === "unclear" ? "Unclear" : bp.complexity.level[0].toUpperCase() + bp.complexity.level.slice(1)}. {bp.complexity.reasoning}
                </span>
                <Source l={bp.complexity.label} />
              </li>
            </ul>
          </Section>
          <Section title="Questions for discovery">
            {editing ? (
              <Lines lines={bp.discoveryQuestions} label="Question" onChange={(discoveryQuestions) => update({ discoveryQuestions })} max={220} />
            ) : (
              <ul className={d.rows} role="list">
                {bp.discoveryQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </article>

      <div className={d.toolbar}>
        <Button size="lg" onClick={send} arrow>
          Send this architecture with your inquiry
        </Button>
        <Button size="lg" variant="secondary" onClick={() => setEditing(!editing)} aria-pressed={editing}>
          {editing ? "Done editing" : "Edit before sending"}
        </Button>
        <button type="button" className={d.text} onClick={restart}>
          Describe it again
        </button>
      </div>
      <p className={o.body}>
        {test ? "Test provider output: a fixed fixture for automated testing, not AI analysis." : "Drafted by an AI model from your description. Preliminary and unverified: not a proposal, a quote or a schedule."} What you send is what we see, including your edits.
      </p>
      {sendError && (
        <p className={s.error} role="alert">
          Your browser blocked storage for this site, so the blueprint can&apos;t be attached automatically. Describe it in the brief instead.
        </p>
      )}
    </div>
  );
}

function tidy(bp: AiBlueprint): AiBlueprint {
  const items = (xs: Item[]) => xs.filter((x) => x.text.trim());
  const components = bp.components.filter((c) => c.name.trim());
  const ids = new Set(components.map((c) => c.id));
  return {
    ...bp,
    currentChallenges: items(bp.currentChallenges),
    knownRequirements: items(bp.knownRequirements),
    missingInformation: items(bp.missingInformation),
    dataRequirements: items(bp.dataRequirements),
    security: items(bp.security),
    approvalBoundaries: items(bp.approvalBoundaries),
    dependencies: items(bp.dependencies),
    components,
    connections: bp.connections.filter((e) => ids.has(e.from) && ids.has(e.to)),
    discoveryQuestions: bp.discoveryQuestions.filter((q) => q.trim()),
  };
}

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  const idv = `ai-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section className={d.half} aria-labelledby={idv}>
      <h4 id={idv}>{title}</h4>
      {note && <p className={`${d.quiet} ${s.sectionNote}`}>{note}</p>}
      {children}
    </section>
  );
}

function Source({ l }: { l: ItemLabel }) {
  return (
    <span className={d.source} data-label={l}>
      {LABEL_TEXT[l]}
    </span>
  );
}

function Items({ items, editing, onChange, fixed }: { items: Item[]; editing: boolean; onChange: (xs: Item[]) => void; fixed?: boolean }) {
  if (!editing) {
    if (!items.length) return <p className={o.body}>None listed.</p>;
    return (
      <ul className={d.rows} role="list">
        {items.map((x, i) => (
          <li key={i} className={d.statement}>
            <span>{x.text}</span>
            <Source l={x.label} />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={s.editList}>
      {items.map((x, i) => (
        <li key={i} className={s.editRow}>
          <input aria-label={`Statement ${i + 1}`} value={x.text} maxLength={400} onChange={(e) => onChange(items.map((y, j) => (j === i ? { text: e.target.value, label: y.label === "unknown" ? "provided" : y.label } : y)))} />
          <select aria-label={`Statement ${i + 1} label`} value={x.label} onChange={(e) => onChange(items.map((y, j) => (j === i ? { ...y, label: e.target.value as ItemLabel } : y)))}>
            {LABELS.filter((l) => l !== "verified").map((l) => (
              <option key={l} value={l}>
                {LABEL_TEXT[l]}
              </option>
            ))}
          </select>
          {!fixed && (
            <button type="button" className={d.text} onClick={() => onChange(items.filter((_, j) => j !== i))}>
              Remove<span className="sr-only"> statement {i + 1}</span>
            </button>
          )}
        </li>
      ))}
      {!fixed && items.length < 8 && (
        <li>
          <button type="button" className={d.text} onClick={() => onChange([...items, { text: "", label: "provided" }])}>
            Add a statement
          </button>
        </li>
      )}
    </ul>
  );
}

function Lines({ lines, label, onChange, max }: { lines: string[]; label: string; onChange: (xs: string[]) => void; max: number }) {
  return (
    <ul className={s.editList}>
      {lines.map((q, i) => (
        <li key={i} className={s.editRow}>
          <input aria-label={`${label} ${i + 1}`} value={q} maxLength={max} onChange={(e) => onChange(lines.map((y, j) => (j === i ? e.target.value : y)))} />
          <button type="button" className={d.text} onClick={() => onChange(lines.filter((_, j) => j !== i))}>
            Remove<span className="sr-only">
              {" "}
              {label.toLowerCase()} {i + 1}
            </span>
          </button>
        </li>
      ))}
      {lines.length < 10 && (
        <li>
          <button type="button" className={d.text} onClick={() => onChange([...lines, ""])}>
            Add a question
          </button>
        </li>
      )}
    </ul>
  );
}
