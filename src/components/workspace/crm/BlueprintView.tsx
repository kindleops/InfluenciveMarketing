import type { BlueprintHandoff } from "@/content/intake";
import { FLOWS } from "@/content/flows";
import { PILLARS } from "@/content/pillars";
import { KV, Pill } from "@/components/workspace/ui";
import { stamp } from "@/components/workspace/format";
import s from "./crm.module.css";

const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : []);

function isHandoff(v: unknown): v is BlueprintHandoff {
  return Boolean(v && typeof v === "object" && (v as { v?: unknown }).v === 1);
}

/** A Project Architect hand-off, readable: the visitor's answers, then the rules' recommendation. */
export function BlueprintView({ bp }: { bp: { id: string; source: string; title: string; data: unknown; created_at: string } }) {
  const d = bp.data;
  if (!isHandoff(d)) {
    return (
      <div className={s.stack}>
        <p className={s.sub}>
          {bp.title} · {stamp(bp.created_at)}
        </p>
        <p className={s.p}>This blueprint isn&apos;t in a known format; showing it as recorded.</p>
        <pre className={s.pre}>{JSON.stringify(d, null, 2)}</pre>
      </div>
    );
  }
  const pillars = list(d.pillars).map((id) => PILLARS.find((p) => p.id === id)?.name ?? id);
  const flows = list(d.flows).map((id) => FLOWS.find((f) => f.id === id)?.title ?? id);
  const section = (title: string, items: string[], ordered = false) =>
    items.length ? (
      <div>
        <h3 className={s.h3}>{title}</h3>
        {ordered ? (
          <ol className={s.ul}>
            {items.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ol>
        ) : (
          <ul className={s.ul}>
            {items.map((x, i) => (
              <li key={i}>{x}</li>
            ))}
          </ul>
        )}
      </div>
    ) : null;

  return (
    <div className={s.stack}>
      <div className={s.row}>
        <b>{bp.title}</b>
        <Pill tone="quiet">{bp.source === "architect-rules" ? "Rules-based planner, not AI" : bp.source}</Pill>
        <span className={s.sub}>{stamp(bp.created_at)}</span>
      </div>
      <div>
        <h3 className={s.h3}>The visitor&apos;s answers</h3>
        <KV
          rows={[
            ["Objectives", list(d.objectives).join("; ") || null],
            ["In their words", d.objectiveNote || null],
            ["Teams", list(d.teams).join(", ") || null],
            ["Systems", list(d.systems).join(", ") || null],
            ["Constraints", list(d.constraints).join("; ") || null],
            ["How soon", d.timing || null],
          ]}
        />
      </div>
      {pillars.length > 0 && (
        <div>
          <h3 className={s.h3}>Recommended pillars</h3>
          <div className={s.chips}>
            {pillars.map((p) => (
              <Pill key={p} tone="accent">
                {p}
              </Pill>
            ))}
          </div>
        </div>
      )}
      {section("Proposed components", list(d.components))}
      {section("Guardrails", list(d.guardrails))}
      {section("Questions to ask", list(d.questions), true)}
      {section("Related automation flows", flows)}
    </div>
  );
}
