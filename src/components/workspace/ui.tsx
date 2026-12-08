import type { ReactNode } from "react";
import { Panel, PanelHead } from "@/components/portal/ui";
import s from "./ui.module.css";

/**
 * Workspace kit (server-safe parts). Client parts live in ./forms.tsx.
 * Use these instead of one-off markup so every screen reads the same.
 */
export function Card({ title, count, countTone, meta, action, children, id, glass, flush }: { title?: ReactNode; count?: number; countTone?: "attention"; meta?: ReactNode; action?: ReactNode; children: ReactNode; id?: string; glass?: boolean; flush?: boolean }) {
  return (
    <Panel glass={glass} aria-labelledby={id}>
      {title !== undefined && <PanelHead title={title} id={id} count={count} countTone={countTone} meta={meta} action={action} />}
      <div className={flush ? s.flush : s.body}>{children}</div>
    </Panel>
  );
}

/** An honest limitation or state, stated plainly. */
export function Notice({ tone = "info", title, children }: { tone?: "info" | "warn" | "ok" | "test"; title?: string; children: ReactNode }) {
  return (
    <div className={s.notice} data-tone={tone} role={tone === "warn" ? "note" : undefined}>
      {title && <b>{title}</b>}
      <span>{children}</span>
    </div>
  );
}

/** Where a statement came from: provided, verified, inferred or unknown. */
export function Prov({ p }: { p: string }) {
  const label = p === "provided" ? "Provided" : p === "verified" ? "Verified" : p === "inferred" ? "Inference" : "Unknown";
  return (
    <span className={s.prov} data-p={p} title={label}>
      {label}
    </span>
  );
}

export function KV({ rows }: { rows: [ReactNode, ReactNode][] }) {
  return (
    <dl className={s.kv}>
      {rows.map(([k, v], i) => (
        <div key={i}>
          <dt>{k}</dt>
          <dd>{v ?? "—"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Table({ head, rows, empty }: { head: ReactNode[]; rows: ReactNode[][]; empty?: ReactNode }) {
  if (!rows.length) return <>{empty}</>;
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone?: "test" | "quiet" | "accent" }) {
  return (
    <span className={s.pill} data-tone={tone}>
      {children}
    </span>
  );
}
