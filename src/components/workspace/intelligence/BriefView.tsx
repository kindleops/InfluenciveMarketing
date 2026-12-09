import type { ReactNode } from "react";
import type { BriefData } from "@/server/intelligence";
import type { Point } from "@/server/ai/prompts/opportunity-brief";
import { capabilityLabel, LABEL_TEXT, type ItemLabel } from "@/components/architect/blueprintModel";
import { Badge } from "@/components/workspace/ui";
import type { StatusTone } from "@/components/workspace/ui";
import s from "./intelligence.module.css";

/** Where a brief statement comes from, as a chip. */
const TONE: Record<ItemLabel, StatusTone> = { provided: "positive", verified: "positive", assumption: "attention", recommendation: "progress", unknown: "quiet" };
export function LabelChip({ l }: { l: ItemLabel }) {
  return <Badge tone={TONE[l]}>{LABEL_TEXT[l]}</Badge>;
}

const anchor = (c: string) => `input-${c.replace(/[^a-zA-Z0-9_-]/g, "-")}`;

/** Citations: each links to the input it came from (on the brief page) or to the page. */
export function Cites({ cites, base }: { cites: string[]; base: string }) {
  if (!cites.length) return null;
  return (
    <span className={s.cites} aria-label={`Sources: ${cites.join(", ")}`}>
      {cites.map((c) => (
        <a key={c} href={`${base}#${anchor(c)}`} className={s.cite}>
          {c}
        </a>
      ))}
    </span>
  );
}

function Points({ items, base }: { items: (Point & { by?: string })[]; base: string }) {
  if (!items.length) return <p className={s.muted}>None listed.</p>;
  return (
    <ul className={s.points}>
      {items.map((p, i) => (
        <li key={i}>
          <span>{p.by === "staff" ? <Badge tone="quiet">Staff</Badge> : <LabelChip l={p.label} />}</span>
          <span>
            {p.text}
            <Cites cites={p.cites} base={base} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={s.section}>
      <h3 className={s.h3}>{title}</h3>
      {children}
    </section>
  );
}

/** A full brief, every point with its label and citations. `base` is the URL the citation anchors live on. */
export function BriefView({ data, base, rules }: { data: BriefData; base: string; rules?: { fit: string; readiness: string; complexity: string; version: number; method: string } | null }) {
  const b = data.content;
  return (
    <div>
      <Section title="Summary">
        <p className={s.p}>
          {b.summary.text}
          <Cites cites={b.summary.cites} base={base} />
        </p>
      </Section>
      <Section title="Qualification — alongside the rules, not instead of them">
        <div className={s.compare}>
          <div className={s.compareCol}>
            <p className={s.muted}>Rules-based qualification{rules ? ` v${rules.version} (${rules.method})` : ""}</p>
            {rules ? (
              <dl>
                <dt>Fit</dt>
                <dd>{rules.fit}</dd>
                <dt>Readiness</dt>
                <dd>{rules.readiness}</dd>
                <dt>Complexity</dt>
                <dd>{rules.complexity}</dd>
              </dl>
            ) : (
              <p className={s.p}>Not run yet.</p>
            )}
          </div>
          <div className={s.compareCol}>
            <p className={s.muted}>{data.test ? "Test provider view (fixture)" : data.provider === "rules" ? "No generated view" : "AI view"}</p>
            <dl>
              <dt>Fit</dt>
              <dd>{b.qualification.fit}</dd>
              <dt>Readiness</dt>
              <dd>{b.qualification.readiness}</dd>
              <dt>Agrees</dt>
              <dd>{b.qualification.agreesWithRules ? "Yes" : "No"}</dd>
            </dl>
          </div>
        </div>
        <p className={s.p} style={{ marginTop: "0.6rem" }}>
          {b.qualification.reasoning}
          <Cites cites={b.qualification.cites} base={base} />
        </p>
        {b.qualification.differences && <p className={s.p}>Where it differs: {b.qualification.differences}</p>}
      </Section>
      <Section title="Business requirements">
        <Points items={b.requirements} base={base} />
      </Section>
      <Section title="Identified challenges">
        <Points items={b.challenges} base={base} />
      </Section>
      <Section title="Missing information">
        {b.missingInformation.length ? (
          <ul className={s.points}>
            {b.missingInformation.map((m, i) => (
              <li key={i}>
                <span>
                  <LabelChip l="unknown" />
                </span>
                <span>
                  <b>{m.item}</b>
                  <Cites cites={m.cites} base={base} />
                  {m.why && <span className={s.why}>{m.why}</span>}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.muted}>None listed.</p>
        )}
      </Section>
      <Section title="Recommended discovery questions">
        {b.discoveryQuestions.length ? (
          <ol className={s.points}>
            {b.discoveryQuestions.map((q, i) => (
              <li key={i}>
                <span className={s.num}>Q{i + 1}</span>
                <span>
                  {q.question}
                  <Cites cites={q.cites} base={base} />
                  {q.why && <span className={s.why}>{q.why}</span>}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className={s.muted}>None listed.</p>
        )}
      </Section>
      <Section title="Preliminary service recommendations">
        {b.serviceRecommendations.length ? (
          <ul className={s.points}>
            {b.serviceRecommendations.map((r, i) => (
              <li key={i}>
                <span>
                  <LabelChip l="recommendation" />
                </span>
                <span>
                  <b>{capabilityLabel(r.service)}</b> — {r.reason}
                  <Cites cites={r.cites} base={base} />
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.muted}>None listed.</p>
        )}
      </Section>
      <Section title="Engineering considerations">
        <Points items={b.engineering} base={base} />
      </Section>
      <Section title="Suggested next action">
        <p className={s.p}>
          <b style={{ color: "var(--text-primary)" }}>{b.nextAction.action}</b>
          <Cites cites={b.nextAction.cites} base={base} />
        </p>
        {b.nextAction.reason && <p className={s.muted}>{b.nextAction.reason}</p>}
        <p className={s.muted}>A suggestion only: nothing changes until someone acts on it.</p>
      </Section>
    </div>
  );
}

export function BriefInputs({ data }: { data: BriefData }) {
  if (!data.inputs.length) return <p className={s.muted}>No inputs were recorded.</p>;
  return (
    <ul className={s.inputs}>
      {data.inputs.map((x) => (
        <li key={x.id} id={anchor(x.id)}>
          <code>{x.id}</code> · {x.label}
          <div>{x.excerpt}</div>
        </li>
      ))}
    </ul>
  );
}

export function briefProvenance(d: BriefData, source: string): { label: string; tone: StatusTone } {
  if (d.test) return { label: "Test provider fixture — not AI analysis", tone: "test" };
  if (source === "edited") return { label: "Edited by staff", tone: "progress" };
  if (source === "rules") return { label: "Rules only (no generated brief)", tone: "quiet" };
  return { label: d.prepared === "automatic" ? "AI draft, prepared automatically" : "AI-generated draft", tone: "attention" };
}
