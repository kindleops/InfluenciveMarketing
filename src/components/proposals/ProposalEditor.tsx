"use client";

import { useActionState, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import type { PriceLine, ProposalContent } from "@/server/proposals";
import type { ActionResult } from "@/components/workspace/forms";
import { PButton } from "@/components/portal/ui";
import k from "@/components/workspace/ui.module.css";
import { CADENCE_LABEL, MOVABLE_PARTS, amount, orderedParts } from "./model";
import s from "./editor.module.css";

/**
 * Structured editor for every section of a proposal version. Saving always
 * creates a new version (with a required change note) and clears approval.
 * Remount with key={version} so a saved version becomes the new baseline.
 */

const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "NZD", "CHF", "SGD"];
const PLACEHOLDER = /To be completed|To be agreed/;

let seq = 0;
const key = () => ++seq;
const dollars = (cents: number | null) => (cents == null ? "" : cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2));
const toCents = (v: string) => {
  const t = v.replace(/[\s,$€£]/g, "");
  return /^\d+(\.\d{1,2})?$/.test(t) ? Math.round(Number(t) * 100) : null;
};

export type CatalogOption = { key: string; name: string; approved: boolean; range: string | null };

export function ProposalEditor({
  id,
  version,
  content: c,
  action,
  services = [],
}: {
  id: string;
  version: number;
  content: ProposalContent;
  action: (prev: ActionResult, form: FormData) => Promise<ActionResult>;
  /** Active catalog services a price line can be linked to. */
  services?: CatalogOption[];
}) {
  const [state, run, pending] = useActionState(action, undefined);
  const [, start] = useTransition();
  const msg = useRef<HTMLParagraphElement>(null);
  const [phases, setPhases] = useState(() => c.phases.map((p) => ({ k: key(), ...p })));
  const [lines, setLines] = useState(() => c.investment.lines.map((l) => ({ k: key(), label: l.label, amount: dollars(l.amountCents), cadence: l.cadence, service: l.serviceKey ?? "" })));
  const [order, setOrder] = useState(() =>
    orderedParts(c.sectionOrder)
      .filter((p) => (MOVABLE_PARTS as readonly string[]).includes(p.id))
      .map((p) => ({ part: p.label, partId: p.id, sections: p.sections.map((x) => ({ id: x.id as string, label: x.label })) })),
  );
  const [currency, setCurrency] = useState(c.investment.currency || "USD");
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (state) msg.current?.focus();
  }, [state]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    // Submit in a transition so edits survive a refusal (no automatic form reset).
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(() => run(fd));
  };

  const oneTime = lines.filter((l) => l.cadence !== "monthly").reduce((t, l) => t + (toCents(l.amount) ?? 0), 0);
  const monthly = lines.filter((l) => l.cadence === "monthly").reduce((t, l) => t + (toCents(l.amount) ?? 0), 0);
  const unpriced = lines.filter((l) => l.label.trim() && toCents(l.amount) == null).length;
  const currencies = CURRENCIES.includes(currency) ? CURRENCIES : [currency, ...CURRENCIES];

  const move = <T,>(arr: T[], i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= arr.length) return arr;
    const next = arr.slice();
    [next[i], next[j]] = [next[j], next[i]];
    return next;
  };

  return (
    <form action={run} onSubmit={onSubmit} onChange={() => setDirty(true)} className={s.editor} aria-describedby="editor-help">
      <input type="hidden" name="id" value={id} />
      <p id="editor-help" className={s.help}>
        Lists are one item per line. Leave a blank line between paragraphs. Saving creates version {version + 1}, which starts unapproved: a client link keeps showing the last approved version until a newer one is approved.
      </p>

      <Group title="Cover" id="ed-cover">
        <div className={s.grid3}>
          <Text label="Client name" name="clientName" value={c.clientName} required hint="Shown on the cover and in the acceptance statement." />
          <Text label="Prepared for (contact)" name="contactName" value={c.contactName} />
          <Text label="Valid for (days)" name="validDays" value={String(c.validDays)} type="number" min={1} max={90} required hint="Default expiry when sharing." />
        </div>
      </Group>

      <Group title="Context" id="ed-context">
        <Para label="Executive summary" name="executiveSummary" value={c.executiveSummary} rows={5} />
        <Para label="Our understanding" name="understanding" value={c.understanding} rows={5} />
        <ListArea label="Challenges" name="challenges" items={c.challenges} />
      </Group>

      <Group title="The proposal" id="ed-proposal">
        <Para label="Solution" name="solution" value={c.solution} rows={4} />
        <ListArea label="Objectives" name="objectives" items={c.objectives} />
        <div className={s.grid2}>
          <ListArea label="Scope" name="scope" items={c.scope} />
          <ListArea label="Deliverables" name="deliverables" items={c.deliverables} />
        </div>
        <Para label="Approach" name="approach" value={c.approach} rows={4} />

        <fieldset className={s.rows}>
          <legend>Phases</legend>
          <p className={s.rowsHelp}>Name each phase and what happens in it. Do not add dates or durations unless they are agreed.</p>
          {phases.length === 0 && <p className={s.empty}>No phases yet.</p>}
          <ol className={s.rowList} role="list">
            {phases.map((p, i) => (
              <li key={p.k} className={s.phaseRow}>
                <span className={s.rowNum} aria-hidden="true">
                  {i + 1}
                </span>
                <label className={k.field}>
                  <span>Phase {i + 1} name</span>
                  <input name="phase_name" value={p.name} maxLength={160} onChange={(e) => setPhases((all) => all.map((x) => (x.k === p.k ? { ...x, name: e.target.value } : x)))} />
                </label>
                <label className={`${k.field} ${s.wide}`}>
                  <span>What happens</span>
                  <textarea name="phase_detail" rows={2} value={p.detail} maxLength={1200} onChange={(e) => setPhases((all) => all.map((x) => (x.k === p.k ? { ...x, detail: e.target.value } : x)))} />
                </label>
                <RowTools
                  label={`phase ${i + 1}`}
                  onUp={i > 0 ? () => setPhases((all) => move(all, i, -1)) : undefined}
                  onDown={i < phases.length - 1 ? () => setPhases((all) => move(all, i, 1)) : undefined}
                  onRemove={() => {
                    setPhases((all) => all.filter((x) => x.k !== p.k));
                    setDirty(true);
                  }}
                />
              </li>
            ))}
          </ol>
          <PButton
            size="sm"
            variant="ghost"
            icon="plus"
            onClick={() => {
              setPhases((all) => [...all, { k: key(), name: "", detail: "" }]);
              setDirty(true);
            }}
          >
            Add phase
          </PButton>
        </fieldset>
      </Group>

      <Group title="Working together" id="ed-together">
        <div className={s.grid2}>
          <ListArea label="Studio responsibilities" name="studio" items={c.responsibilities.studio} />
          <ListArea label="Client responsibilities" name="client" items={c.responsibilities.client} />
        </div>
        <div className={s.grid2}>
          <ListArea label="Dependencies" name="dependencies" items={c.dependencies} />
          <ListArea label="Exclusions" name="exclusions" items={c.exclusions} />
        </div>
      </Group>

      <Group title="Investment" id="ed-investment" lead="Prices are entered here by the studio. A proposal cannot be submitted, approved or shared until every line has an amount, and only someone with approval authority can approve it.">
        <div className={s.grid3}>
          <label className={k.field}>
            <span>Currency</span>
            <select name="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
              {currencies.map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset className={s.rows}>
          <legend>Price lines</legend>
          {lines.length === 0 && <p className={s.empty}>No price lines yet. Add at least one before submitting.</p>}
          <ol className={s.rowList} role="list">
            {lines.map((l, i) => {
              const bad = l.amount.trim() !== "" && toCents(l.amount) == null;
              return (
                <li key={l.k} className={s.lineRow}>
                  <label className={`${k.field} ${s.lineLabel}`}>
                    <span>Item</span>
                    <input name="line_label" value={l.label} maxLength={200} onChange={(e) => setLines((all) => all.map((x) => (x.k === l.k ? { ...x, label: e.target.value } : x)))} />
                  </label>
                  <label className={k.field}>
                    <span>Amount ({currency})</span>
                    <input
                      name="line_amount"
                      inputMode="decimal"
                      placeholder="Not priced"
                      value={l.amount}
                      aria-invalid={bad || undefined}
                      onChange={(e) => setLines((all) => all.map((x) => (x.k === l.k ? { ...x, amount: e.target.value } : x)))}
                    />
                    {bad && <small className={s.warn}>Use a plain number, e.g. 12500</small>}
                  </label>
                  <label className={k.field}>
                    <span>Cadence</span>
                    <select name="line_cadence" value={l.cadence} onChange={(e) => setLines((all) => all.map((x) => (x.k === l.k ? { ...x, cadence: e.target.value as PriceLine["cadence"] } : x)))}>
                      {(Object.keys(CADENCE_LABEL) as PriceLine["cadence"][]).map((cd) => (
                        <option key={cd} value={cd}>
                          {CADENCE_LABEL[cd]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <RowTools
                    label={`price line ${i + 1}`}
                    onUp={i > 0 ? () => setLines((all) => move(all, i, -1)) : undefined}
                    onDown={i < lines.length - 1 ? () => setLines((all) => move(all, i, 1)) : undefined}
                    onRemove={() => {
                      setLines((all) => all.filter((x) => x.k !== l.k));
                      setDirty(true);
                    }}
                  />
                  <label className={`${k.field} ${s.lineService}`}>
                    <span>Catalog service</span>
                    <select name="line_service" value={l.service} onChange={(e) => setLines((all) => all.map((x) => (x.k === l.k ? { ...x, service: e.target.value } : x)))}>
                      <option value="">Not linked</option>
                      {l.service && !services.some((o) => o.key === l.service) && <option value={l.service}>{l.service} (not in the active catalog)</option>}
                      {services.map((o) => (
                        <option key={o.key} value={o.key}>
                          {o.name}
                          {o.approved ? ` — approved ${o.range ?? ""}` : " — pricing unapproved"}
                        </option>
                      ))}
                    </select>
                    {(() => {
                      const o = services.find((x) => x.key === l.service);
                      return o && !o.approved ? <small className={s.warn}>Pricing for this service is not approved: approval will need a recorded exception.</small> : null;
                    })()}
                  </label>
                </li>
              );
            })}
          </ol>
          <PButton
            size="sm"
            variant="ghost"
            icon="plus"
            onClick={() => {
              setLines((all) => [...all, { k: key(), label: "", amount: "", cadence: "one_time", service: "" }]);
              setDirty(true);
            }}
          >
            Add price line
          </PButton>
          <dl className={s.totals} aria-live="polite">
            <div>
              <dt>One-time (incl. milestones)</dt>
              <dd>{amount(oneTime, currency)}</dd>
            </div>
            <div>
              <dt>Monthly</dt>
              <dd>{amount(monthly, currency)}</dd>
            </div>
            {unpriced > 0 && (
              <div data-warn="">
                <dt>Not yet priced</dt>
                <dd>
                  {unpriced} line{unpriced === 1 ? "" : "s"}
                </dd>
              </div>
            )}
          </dl>
        </fieldset>

        <Para label="Investment note" name="investmentNote" value={c.investment.note} rows={3} />
        <ListArea label="Payment schedule" name="paymentSchedule" items={c.paymentSchedule} />
      </Group>

      <Group title="Acceptance" id="ed-acceptance">
        <div className={s.grid2}>
          <ListArea label="Acceptance criteria" name="acceptance" items={c.acceptance} />
          <ListArea label="Next steps" name="nextSteps" items={c.nextSteps} />
        </div>
      </Group>

      <Group title="Reading order" id="ed-order" lead="Reorder sections within Context, The proposal and Working together. Investment and Acceptance keep a fixed order for every module. Empty sections are not shown to the client.">
        {order.map((part, pi) => (
          <fieldset key={part.partId} className={s.rows}>
            <legend>{part.part}</legend>
            <ol className={s.rowList} role="list">
              {part.sections.map((sec, i) => (
                <li key={sec.id} className={s.orderRow}>
                  <input type="hidden" name="section_order" value={sec.id} />
                  <span className={s.rowNum} aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>{sec.label}</span>
                  <div className={s.tools}>
                    <PButton
                      size="sm"
                      variant="ghost"
                      icon="up"
                      iconOnly
                      disabled={i === 0}
                      onClick={() => {
                        setOrder((all) => all.map((p, j) => (j === pi ? { ...p, sections: move(p.sections, i, -1) } : p)));
                        setDirty(true);
                      }}
                    >
                      {`Move ${sec.label} earlier`}
                    </PButton>
                    <PButton
                      size="sm"
                      variant="ghost"
                      icon="down"
                      iconOnly
                      disabled={i === part.sections.length - 1}
                      onClick={() => {
                        setOrder((all) => all.map((p, j) => (j === pi ? { ...p, sections: move(p.sections, i, 1) } : p)));
                        setDirty(true);
                      }}
                    >
                      {`Move ${sec.label} later`}
                    </PButton>
                  </div>
                </li>
              ))}
            </ol>
          </fieldset>
        ))}
      </Group>

      <div className={s.save}>
        <label className={k.field}>
          <span>Change note (required)</span>
          <input name="note" required minLength={3} maxLength={300} placeholder="e.g. Priced discovery and build; tightened scope" />
        </label>
        <div className={k.formFoot}>
          <PButton type="submit" variant="primary" size="sm" pending={pending} disabled={pending}>
            {pending ? "Saving…" : "Save as new version"}
          </PButton>
          <p ref={msg} tabIndex={-1} className={k.formMsg} role={state?.error ? "alert" : "status"} data-error={state?.error ? "" : undefined}>
            {state?.error ?? state?.message ?? (dirty ? "Unsaved changes." : "")}
          </p>
        </div>
      </div>
    </form>
  );
}

function Group({ title, lead, children, id }: { title: string; lead?: string; children: ReactNode; id?: string }) {
  return (
    <fieldset className={s.group} id={id}>
      <legend className={s.groupTitle}>{title}</legend>
      {lead && <p className={s.groupLead}>{lead}</p>}
      {children}
    </fieldset>
  );
}

function Text({ label, name, value, required, hint, type = "text", min, max }: { label: string; name: string; value: string; required?: boolean; hint?: string; type?: string; min?: number; max?: number }) {
  return (
    <label className={k.field}>
      <span>{label}</span>
      <input name={name} type={type} defaultValue={value} required={required} min={min} max={max} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

function Para({ label, name, value, rows }: { label: string; name: string; value: string; rows: number }) {
  return (
    <label className={k.field}>
      <span>{label}</span>
      <textarea name={name} defaultValue={value} rows={Math.max(rows, Math.min(14, value.split("\n").length + 1))} />
      {PLACEHOLDER.test(value) && <small className={s.warn}>Contains a placeholder. Replace it before a client sees this.</small>}
    </label>
  );
}

function ListArea({ label, name, items }: { label: string; name: string; items: string[] }) {
  const value = items.join("\n");
  return (
    <label className={k.field}>
      <span>
        {label} <em className={s.count}>{items.length} item{items.length === 1 ? "" : "s"}</em>
      </span>
      <textarea name={name} defaultValue={value} rows={Math.max(3, Math.min(12, items.length + 1))} />
      <small>One per line.</small>
      {PLACEHOLDER.test(value) && <small className={s.warn}>Contains a placeholder. Replace it before a client sees this.</small>}
    </label>
  );
}

function RowTools({ label, onUp, onDown, onRemove }: { label: string; onUp?: () => void; onDown?: () => void; onRemove: () => void }) {
  return (
    <div className={s.tools}>
      <PButton size="sm" variant="ghost" icon="up" iconOnly disabled={!onUp} onClick={onUp}>
        {`Move ${label} up`}
      </PButton>
      <PButton size="sm" variant="ghost" icon="down" iconOnly disabled={!onDown} onClick={onDown}>
        {`Move ${label} down`}
      </PButton>
      <PButton size="sm" variant="ghost" icon="x" iconOnly onClick={onRemove}>
        {`Remove ${label}`}
      </PButton>
    </div>
  );
}
