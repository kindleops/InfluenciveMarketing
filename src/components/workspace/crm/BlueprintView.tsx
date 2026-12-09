import type { BlueprintHandoff } from "@/content/intake";
import { FLOWS } from "@/content/flows";
import { PILLARS } from "@/content/pillars";
import { KV, Notice, Pill } from "@/components/workspace/ui";
import { ArchitectureCanvas } from "@/components/architect/ArchitectureCanvas";
import { LABEL_TEXT, sanitizeAiBlueprint } from "@/components/architect/blueprintModel";
import { stamp } from "@/components/workspace/format";
import s from "./crm.module.css";

const list = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.trim() !== "") : []);

function isHandoff(v: unknown): v is BlueprintHandoff {
  return Boolean(v && typeof v === "object" && (v as { v?: unknown }).v === 1);
}

/**
 * Where a blueprint came from, in words. `architect-ai-test` is TEST provider
 * output and must never read as AI analysis; `architect-ai-unverified`
 * claimed an AI origin that the run ledger could not confirm, so it is
 * treated as visitor-provided.
 */
const SOURCE: Record<string, { label: string; tone: "quiet" | "test" | "attention" | "accent"; note?: string }> = {
  "architect-rules": { label: "Rules-based planner, not AI", tone: "quiet" },
  "architect-ai": { label: "AI-assisted, preliminary", tone: "accent", note: "Drafted with AI from the visitor's answers before any conversation. Every statement carries its label; nothing has been verified." },
  "architect-ai-test": { label: "TEST provider output — not AI analysis", tone: "test", note: "Produced by the test provider fixture. It is not an analysis of this prospect and must not inform scope or pricing." },
  "architect-ai-unverified": { label: "Unverified AI claim — treat as visitor-provided", tone: "attention", note: "The hand-off says it came from the AI planner, but no matching run exists in the ledger. Treat everything here as provided by the visitor." },
};

/** A Project Architect hand-off, readable: the visitor's answers, then the planner's recommendation. */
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
  const src = SOURCE[bp.source] ?? { label: bp.source, tone: "quiet" as const };
  const detail = d.detail ? sanitizeAiBlueprint(d.detail) : null;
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
        <Pill tone={src.tone}>{src.label}</Pill>
        <span className={s.sub}>{stamp(bp.created_at)}</span>
      </div>
      {src.note && (
        <Notice tone={src.tone === "test" ? "test" : src.tone === "attention" ? "warn" : "info"} title={src.label}>
          {src.note}
        </Notice>
      )}
      {detail && (
        <div>
          <h3 className={s.h3}>Architecture</h3>
          {detail.summary && <p className={s.p}>{detail.summary}</p>}
          <ArchitectureCanvas
            nodes={detail.components}
            edges={detail.connections}
            caption={`${detail.title} — ${src.label}. Labels show where each component comes from (${Object.values(LABEL_TEXT).join(", ").toLowerCase()}).`}
          />
        </div>
      )}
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
