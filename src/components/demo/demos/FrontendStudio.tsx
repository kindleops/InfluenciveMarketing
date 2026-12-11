"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CodeView, Terminal, type TermLine } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Segmented, StepRail, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./frontend.module.css";

/*
 * Front-end engineering: a CRM "Pipeline" screen assembled from tokens,
 * primitives and typed components. The preview is a real (small) React UI:
 * search, stage and owner filters and column sorting work on the example
 * deals, and every total is computed from the rows that are visible. The
 * visitor's property changes flow into one set of values that the preview,
 * the source shown in the editor, the component tree and the design system
 * all read, so they can never disagree.
 */

type View = "code" | "tree" | "design" | "terminal";
type Kind = "desktop" | "tablet" | "phone";
type FileId = "tokens" | "primitives" | "table" | "state" | "chart" | "page" | "css";
type Density = "compact" | "comfortable";
type Variant = "subtle" | "solid" | "outline";
type Accent = "indigo" | "teal" | "plum" | "copper";
type Stage = "lead" | "qualified" | "proposal" | "negotiation" | "won";
type NodeId = "theme" | "shell" | "nav" | "page" | "header" | "button" | "filters" | "chart" | "table" | "badge";
type SortKey = "account" | "name" | "stage" | "owner" | "amount" | "close";
type Sort = { key: SortKey; dir: "asc" | "desc" };
type Props = { density: Density; variant: Variant; accent: Accent; amount: boolean };
type Change = { what: keyof Props; at: number };

const STEPS: (Step & { detail: string; view: View; file?: FileId; sel?: NodeId })[] = [
  { id: "tokens", label: "Define tokens", detail: "tokens.ts", ms: 4200, view: "code", file: "tokens", sel: "theme" },
  { id: "primitives", label: "Primitives", detail: "Button · Badge · Input", ms: 3600, view: "design", sel: "button" },
  { id: "table", label: "Data table", detail: "DataTable<Deal>, sorting", ms: 4600, view: "code", file: "table", sel: "table" },
  { id: "state", label: "Filter state", detail: "search, stage, owner", ms: 4200, view: "code", file: "state", sel: "filters" },
  { id: "chart", label: "Stage chart", detail: "totals from visible rows", ms: 4200, view: "code", file: "chart", sel: "chart" },
  { id: "shell", label: "Navigation shell", detail: "AppShell · PipelinePage", ms: 3800, view: "tree", sel: "nav" },
  { id: "responsive", label: "Responsive pass", detail: "@container rules", ms: 5000, view: "code", file: "css", sel: "page" },
  { id: "verify", label: "Check and test", detail: "tsc · vitest · axe", ms: 3800, view: "terminal" },
  { id: "review", label: "Ready for review", detail: "preview deployed", ms: 2800, view: "code", file: "page", sel: "table" },
];
const LAST = STEPS.length - 1;

/* ---- The example system: tokens and data -------------------------------- */

const ACCENTS: Record<Accent, { label: string; value: string }> = {
  indigo: { label: "Indigo", value: "oklch(52% 0.18 268)" },
  teal: { label: "Teal", value: "oklch(52% 0.1 195)" },
  plum: { label: "Plum", value: "oklch(50% 0.16 330)" },
  copper: { label: "Copper", value: "oklch(56% 0.15 48)" },
};
const BASE = { canvas: "#f6f7f9", surface: "#ffffff", ink: "#14161b", muted: "#5b6170", border: "#e3e6ec" };
const STAGE: Record<Stage, string> = { lead: "#6b7385", qualified: "#2a6fb8", proposal: "#6f4fc0", negotiation: "#a85f0a", won: "#1f7a50" };
const RADIUS = { sm: 6, md: 10 };
const ROW = { compact: 32, comfortable: 44 };
const STAGES = Object.keys(STAGE) as Stage[];
const WEIGHT: Record<Stage, number> = { lead: 0.1, qualified: 0.25, proposal: 0.5, negotiation: 0.75, won: 1 };

const groups = (a: Accent) => ({ color: { accent: ACCENTS[a].value, ...BASE }, stage: STAGE, radius: RADIUS, row: ROW });
/** The same flattening tokens.ts performs: one custom property per token. */
function cssVars(a: Accent) {
  const out: Record<string, string> = {};
  for (const [g, values] of Object.entries(groups(a))) for (const [k, v] of Object.entries(values)) out[`--${g}-${k}`] = typeof v === "number" ? `${v}px` : v;
  return out;
}
const VAR_COUNT = Object.keys(cssVars("indigo")).length;
/** Components whose styles read --color-accent (they re-render on a token change). */
const ACCENT_USERS = ["Button", "SidebarNav", "Input", "StageFilter", "DataTable"];
const ACCENT_NODES: NodeId[] = ["button", "nav", "filters", "table"];

type Deal = { id: string; account: string; name: string; stage: Stage; owner: string; amount: number; close: string };
const DEALS: Deal[] = [
  { id: "d1", account: "Harbor Test Logistics", name: "Fleet telematics rollout", stage: "proposal", owner: "Ana Ruiz", amount: 48000, close: "2027-01-14" },
  { id: "d2", account: "Orchard Row Clinics", name: "Patient intake portal", stage: "negotiation", owner: "Ben Okafor", amount: 72500, close: "2026-12-19" },
  { id: "d3", account: "Blue Fen Utilities", name: "Meter data integration", stage: "qualified", owner: "Chen Wei", amount: 36000, close: "2027-02-03" },
  { id: "d4", account: "Kestrel Yard Storage", name: "Access control upgrade", stage: "lead", owner: "Dana Holt", amount: 12400, close: "2027-03-10" },
  { id: "d5", account: "Saltmarsh Foods", name: "Cold-chain monitoring", stage: "won", owner: "Ana Ruiz", amount: 58200, close: "2026-12-02" },
  { id: "d6", account: "Pinecrest Schools Trust", name: "Facilities help desk", stage: "proposal", owner: "Chen Wei", amount: 24800, close: "2027-01-22" },
  { id: "d7", account: "Redwater Marine", name: "Dock scheduling app", stage: "qualified", owner: "Ben Okafor", amount: 31600, close: "2027-02-17" },
  { id: "d8", account: "Granite Bay Hotels", name: "Guest Wi-Fi refresh", stage: "negotiation", owner: "Dana Holt", amount: 44900, close: "2026-12-23" },
  { id: "d9", account: "Copperleaf Dental", name: "Multi-site reporting", stage: "lead", owner: "Ana Ruiz", amount: 9750, close: "2027-03-28" },
  { id: "d10", account: "Westvale Transit", name: "Depot energy audit", stage: "won", owner: "Chen Wei", amount: 27300, close: "2026-11-26" },
];
const OWNERS = ["Ana Ruiz", "Ben Okafor", "Chen Wei", "Dana Holt"];
const COLS: { key: SortKey; header: string }[] = [
  { key: "account", header: "Account" },
  { key: "name", header: "Deal" },
  { key: "stage", header: "Stage" },
  { key: "owner", header: "Owner" },
  { key: "amount", header: "Amount" },
  { key: "close", header: "Close" },
];
const NAV = ["Home", "Accounts", "Pipeline", "Activities", "Reports"];
const NAV_ICON = ["M3 9l7-6 7 6v8H3z", "M4 17V5h7v12M11 9h5v8M7 8h1M7 11h1M7 14h1", "M3 4h14l-5 6v6l-4 1v-7z", "M4 5h12v12H4zM4 8h12M8 3v3M12 3v3", "M4 16V9M9 16V4M14 16v-5"];

const usd = (n: number) => "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const usdK = (n: number) => (n >= 1000 ? `$${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : usd(n));
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = (iso: string) => `${MONTHS[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}, ${iso.slice(0, 4)}`;
const cap = (x: string) => x[0].toUpperCase() + x.slice(1);

/** usePipeline, exactly as the source in the editor describes it. */
function filterDeals(q: string, stage: Stage | "all", owner: string) {
  const query = q.trim().toLowerCase();
  return DEALS.filter((x) => (stage === "all" || x.stage === stage) && (owner === "all" || x.owner === owner) && (!query || `${x.account} ${x.name}`.toLowerCase().includes(query)));
}
function sortRows(rows: Deal[], sort: Sort) {
  return [...rows].sort((a, b) => {
    const o = a[sort.key] < b[sort.key] ? -1 : a[sort.key] > b[sort.key] ? 1 : 0;
    return sort.dir === "asc" ? o : -o;
  });
}

/* ---- Source shown in the editor (derived from the same values) ----------- */

const lit = (o: Record<string, string | number>, pad: string, note?: Record<string, string>) =>
  Object.entries(o)
    .map(([k, v]) => `${pad}${k}: ${typeof v === "number" ? v : `"${v}"`},${note?.[k] ? ` // ${note[k]}` : ""}`)
    .join("\n");

const tokensSrc = (a: Accent) => `// src/design/tokens.ts
export const tokens = {
  color: {
${lit({ accent: ACCENTS[a].value, ...BASE }, "    ", { accent: ACCENTS[a].label })}
  },
  stage: {
${lit(STAGE, "    ")}
  },
  radius: { sm: ${RADIUS.sm}, md: ${RADIUS.md} },
  row: { compact: ${ROW.compact}, comfortable: ${ROW.comfortable} },
} as const;

export type Stage = keyof typeof tokens.stage;

/** Flattened once at the root: components read var(--…), never a hex. */
export function cssVars(t = tokens) {
  const out: Record<string, string> = {};
  for (const [group, values] of Object.entries(t))
    for (const [k, v] of Object.entries(values))
      out[\`--\${group}-\${k}\`] = typeof v === "number" ? \`\${v}px\` : v;
  return out; // ${VAR_COUNT} custom properties
}
`;

const PRIMITIVES = `// src/ui/primitives.tsx
import type { ButtonHTMLAttributes, CSSProperties, InputHTMLAttributes, ReactNode } from "react";
import type { Stage } from "@/design/tokens";
import s from "./primitives.module.css";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" };
export function Button({ variant = "secondary", ...rest }: ButtonProps) {
  return <button {...rest} className={s.button} data-variant={variant} />;
}

export type BadgeVariant = "subtle" | "solid" | "outline";
export function Badge({ stage, variant = "subtle", children }: { stage: Stage; variant?: BadgeVariant; children: ReactNode }) {
  const tone = { "--tone": \`var(--stage-\${stage})\` } as CSSProperties;
  return <span className={s.badge} data-variant={variant} style={tone}>{children}</span>;
}

export function Input({ label, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return <input type="search" {...rest} aria-label={label} className={s.input} />;
}
`;

const TABLE = `// src/ui/DataTable.tsx
import { useState, type ReactNode } from "react";
import s from "./DataTable.module.css";

export type Column<T> = { key: keyof T & string; header: string; align?: "end"; render?: (row: T) => ReactNode };
type Sort<T> = { key: keyof T & string; dir: "asc" | "desc" };

export function DataTable<T extends { id: string }>({ rows, columns, density = "comfortable", initialSort }: {
  rows: T[];
  columns: Column<T>[];
  density?: "compact" | "comfortable"; // row height: var(--row-compact | --row-comfortable)
  initialSort: Sort<T>;
}) {
  const [sort, setSort] = useState(initialSort);
  const sorted = [...rows].sort((a, b) => {
    const o = a[sort.key] < b[sort.key] ? -1 : a[sort.key] > b[sort.key] ? 1 : 0;
    return sort.dir === "asc" ? o : -o;
  });
  const toggle = (key: Sort<T>["key"]) =>
    setSort((prev) => ({ key, dir: prev.key === key && prev.dir === "desc" ? "asc" : "desc" }));

  return (
    <table className={s.table} data-density={density}>
      <thead>
        <tr>
          {columns.map((c) => (
            <th key={c.key} data-align={c.align} aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
              <button type="button" onClick={() => toggle(c.key)}>{c.header}</button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sorted.map((row) => (
          <tr key={row.id}>
            {columns.map((c) => <td key={c.key} data-label={c.header} data-align={c.align}>{c.render ? c.render(row) : String(row[c.key])}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
`;

const STATE = `// src/features/pipeline/usePipeline.ts
import { useMemo, useState } from "react";
import type { Stage } from "@/design/tokens";
import type { Deal } from "./model";

export function usePipeline(deals: Deal[]) {
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<Stage | "all">("all");
  const [owner, setOwner] = useState("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter((d) =>
      (stage === "all" || d.stage === stage) &&
      (owner === "all" || d.owner === owner) &&
      (!q || \`\${d.account} \${d.name}\`.toLowerCase().includes(q)),
    );
  }, [deals, query, stage, owner]);

  const total = visible.reduce((sum, d) => sum + d.amount, 0);
  return { visible, total, query, setQuery, stage, setStage, owner, setOwner };
}
`;

const CHART = `// src/features/pipeline/StageChart.tsx
import type { CSSProperties } from "react";
import { STAGES, formatUsd, type Deal } from "./model";
import s from "./StageChart.module.css";

const WEIGHT = { lead: 0.1, qualified: 0.25, proposal: 0.5, negotiation: 0.75, won: 1 } as const;

export function StageChart({ deals }: { deals: Deal[] }) {
  const byStage = STAGES.map((stage) => ({
    stage,
    amount: deals.filter((d) => d.stage === stage).reduce((n, d) => n + d.amount, 0),
  }));
  const total = byStage.reduce((n, b) => n + b.amount, 0); // = sum of visible rows
  const weighted = deals.reduce((n, d) => n + d.amount * WEIGHT[d.stage], 0);
  const max = Math.max(1, ...byStage.map((b) => b.amount));

  return (
    <figure className={s.chart}>
      <Kpi label="Total" value={formatUsd(total)} note={\`\${deals.length} deals\`} />
      <Kpi label="Weighted" value={formatUsd(weighted)} note="by stage probability" />
      <Kpi label="Won" value={formatUsd(byStage[4].amount)} note="closed this period" />
      <div className={s.bars} role="img" aria-label={\`Pipeline by stage, \${formatUsd(total)} total\`}>
        {byStage.map((b) => (
          <i key={b.stage} style={{ "--h": b.amount / max, "--c": \`var(--stage-\${b.stage})\` } as CSSProperties} />
        ))}
      </div>
    </figure>
  );
}
`;

const pageSrc = (pr: Props) => `// src/features/pipeline/PipelinePage.tsx
import { AppShell } from "@/app/AppShell";
import { Badge, Button, Input } from "@/ui/primitives";
import { DataTable, type Column } from "@/ui/DataTable";
import { OwnerSelect, StageFilter } from "./filters";
import { StageChart } from "./StageChart";
import { usePipeline } from "./usePipeline";
import { formatDay, formatUsd, type Deal } from "./model";
import s from "./Pipeline.module.css";

const columns: Column<Deal>[] = [
  { key: "account", header: "Account" },
  { key: "name", header: "Deal" },
  { key: "stage", header: "Stage", render: (d) => <Badge stage={d.stage} variant="${pr.variant}">{d.stage}</Badge> },
  { key: "owner", header: "Owner" },
  { key: "amount", header: "Amount", align: "end", render: (d) => formatUsd(d.amount) },
  { key: "close", header: "Close", render: (d) => formatDay(d.close) },
];

export function PipelinePage({ deals }: { deals: Deal[] }) {
  const p = usePipeline(deals);
  return (
    <AppShell current="/pipeline">
      <header className={s.header}>
        <h1>Pipeline</h1>
        <Button>Export</Button>
        <Button variant="primary">New deal</Button>
      </header>
      <div className={s.filters}>
        <Input label="Search deals" value={p.query} onChange={(e) => p.setQuery(e.target.value)} />
        <StageFilter value={p.stage} onChange={p.setStage} />
        <OwnerSelect value={p.owner} onChange={p.setOwner} />
      </div>
      <StageChart deals={p.visible} />
      <p className={s.count}>{p.visible.length} of {deals.length} deals · {formatUsd(p.total)}</p>
      <DataTable
        rows={p.visible}
        columns={${pr.amount ? "columns" : `columns.filter((c) => c.key !== "amount")`}}
        density="${pr.density}"
        initialSort={{ key: "amount", dir: "desc" }}
      />
    </AppShell>
  );
}
`;

const CSS_SRC = `/* src/features/pipeline/Pipeline.module.css */
.root { container: page / inline-size; }

/* Tablet: icon rail, owner and close columns dropped, chart below the KPIs. */
@container page (max-width: 720px) {
  .nav { width: 56px; }
  .nav span { display: none; }
  .table :is([data-col="owner"], [data-col="close"]) { display: none; }
  .bars { grid-column: 1 / -1; }
}

/* Phone: top bar, stage chips scroll sideways, rows become cards. */
@container page (max-width: 480px) {
  .layout { grid-template-columns: 1fr; }
  .nav { flex-direction: row; width: auto; }
  .stages { overflow-x: auto; flex-wrap: nowrap; }
  .table thead { display: none; }
  .table tr { display: grid; grid-template-columns: 1fr auto; }
}
`;

const FILES: { id: FileId; name: string; at: number; lang: "ts" | "css" }[] = [
  { id: "tokens", name: "tokens.ts", at: 0, lang: "ts" },
  { id: "primitives", name: "primitives.tsx", at: 1, lang: "ts" },
  { id: "table", name: "DataTable.tsx", at: 2, lang: "ts" },
  { id: "state", name: "usePipeline.ts", at: 3, lang: "ts" },
  { id: "chart", name: "StageChart.tsx", at: 4, lang: "ts" },
  { id: "page", name: "PipelinePage.tsx", at: 5, lang: "ts" },
  { id: "css", name: "Pipeline.module.css", at: 6, lang: "css" },
];

const TEST: TermLine[] = [
  { text: "npm run typecheck", tone: "cmd" },
  { text: "tsc --noEmit · 0 errors in 38 files", tone: "ok" },
  { text: "npm test -- pipeline", tone: "cmd" },
  { text: " ✓ DataTable sorts by any column, desc first  (6 ms)", tone: "ok" },
  { text: " ✓ usePipeline combines stage, owner and search  (4 ms)", tone: "ok" },
  { text: " ✓ StageChart total equals the sum of visible rows  (3 ms)", tone: "ok" },
  { text: " ✓ Badge renders every stage in every variant  (5 ms)", tone: "ok" },
  { text: " ✓ PipelinePage works by keyboard: search, filter, sort  (21 ms)", tone: "ok" },
  { text: "Tests  5 passed (5)", tone: "ok" },
  { text: "npm run test:a11y -- /pipeline", tone: "cmd" },
  { text: "axe · desktop, tablet, phone · 0 violations", tone: "ok" },
];
const SHIP: TermLine[] = [
  { text: "npx wrangler deploy --env preview", tone: "cmd" },
  { text: "Built crm-web · 186 KiB JS (gzip 61 KiB)", tone: "dim" },
  { text: "Uploaded crm-web (preview) · version 4b9e21c", tone: "ok" },
];

/* ---- The component tree of the preview ---------------------------------- */

type TNode = { id: NodeId; name: string; depth: number; at: number; props?: string; n?: number };
const PL = "features/pipeline/";
const FILE_OF: Record<NodeId, string> = { theme: "design/tokens.ts", shell: "app/AppShell.tsx", nav: "app/AppShell.tsx", page: PL + "PipelinePage.tsx", header: PL + "PipelinePage.tsx", button: "ui/primitives.tsx", filters: PL + "filters.tsx", chart: PL + "StageChart.tsx", table: "ui/DataTable.tsx", badge: "ui/primitives.tsx" };

/* ---- Preview pieces ------------------------------------------------------ */

const Ph = ({ name, at, tall }: { name: string; at: number; tall?: boolean }) => (
  <div className={s.ph} data-tall={tall ? "" : undefined}>
    <code>{`<${name} />`}</code>
    <small>step {at + 1}</small>
  </div>
);
const sel = (on: boolean, name?: string) => (on ? { "data-sel": "", "data-name": name } : {});

const Badge = ({ stage, variant }: { stage: Stage; variant: Variant }) => (
  <span className={s.badge} data-variant={variant} style={{ "--tone": `var(--stage-${stage})` } as CSSProperties}>{stage}</span>
);

function useBox(init: { w: number; h: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState(init);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      setBox((b) => (Math.abs(b.w - w) < 1 && Math.abs(b.h - h) < 1 ? b : { w, h }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, box] as const;
}

/** The shared device outline, rendered at the device's own width and scaled to fit. */
function DeviceFit({ kind, box, children }: { kind: Kind; box: { w: number; h: number }; children: ReactNode }) {
  const pad = kind === "desktop" ? 8 : kind === "tablet" ? 12 : 10;
  const aw = Math.max(200, box.w - 24);
  const ah = Math.max(200, box.h - 20);
  const sw = kind === "desktop" ? Math.max(860, aw - 2 * pad) : kind === "tablet" ? 620 : 340;
  const dw = sw + 2 * pad;
  const k = Math.min(1, aw / dw);
  const dh = Math.min(ah / k, kind === "phone" ? dw * 2.05 : kind === "tablet" ? dw * 1.35 : Infinity);
  return (
    <div className={s.fit} style={{ width: dw * k, height: dh * k }}>
      <div className={d.device} data-kind={kind} style={{ width: dw, height: dh, transform: `scale(${k})` }}>
        <div className={d.screen} style={{ height: dh - 2 * pad }}>
          {children}
        </div>
      </div>
    </div>
  );
}

/* ---- Component ----------------------------------------------------------- */

export default function FrontendStudio() {
  const sim = useSimulation(STEPS);
  const [pr, setPr] = useState<Props>({ density: "comfortable", variant: "subtle", accent: "indigo", amount: true });
  const [query, setQuery] = useState("");
  const [stage, setStage] = useState<Stage | "all">("all");
  const [owner, setOwner] = useState("all");
  const [sort, setSort] = useState<Sort>({ key: "amount", dir: "desc" });
  const [viewPick, setViewPick] = useState<{ v: View; at: number } | null>(null);
  const [filePick, setFilePick] = useState<{ f: FileId; at: number } | null>(null);
  const [kindPick, setKindPick] = useState<{ k: Kind; at: number } | null>(null);
  const [selPick, setSelPick] = useState<{ id: NodeId; at: number } | null>(null);
  const [change, setChange] = useState<Change | null>(null);
  const [stageRef, box] = useBox({ w: 880, h: 480 });
  const codeRef = useRef<HTMLDivElement>(null);

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const at = (n: number) => i >= n;
  const view: View = viewPick?.at === i ? viewPick.v : step.view;
  const file: FileId = filePick?.at === i ? filePick.f : (step.file ?? "page");
  const kind: Kind = kindPick?.at === i ? kindPick.k : i === 6 ? (p < 0.5 ? "tablet" : "phone") : box.w < 520 && i > 6 ? "phone" : "desktop";
  const selected: NodeId | null = selPick?.at === i ? selPick.id : (step.sel ?? null);
  const fresh = change?.at === i ? change.what : null;

  const vars = useMemo(() => cssVars(pr.accent) as CSSProperties, [pr.accent]);
  const filtered = at(3) ? filterDeals(query, stage, owner) : DEALS;
  const rows = sortRows(filtered, sort);
  const total = rows.reduce((n, x) => n + x.amount, 0);
  const byStage = STAGES.map((st) => ({ st, amount: rows.filter((x) => x.stage === st).reduce((n, x) => n + x.amount, 0) }));
  const weighted = rows.reduce((n, x) => n + x.amount * WEIGHT[x.stage], 0);
  const max = Math.max(1, ...byStage.map((b) => b.amount));
  const cols = COLS.filter((c) => pr.amount || c.key !== "amount");
  const stageCount = (st: Stage | "all") => filterDeals(query, st, owner).length;

  const pick = (what: keyof Props, value: Props[keyof Props]) => {
    const to = what !== "accent" && i < 2 ? LAST : i; // table and badges exist from step 3
    if (to !== i) sim.go(to);
    else sim.pause();
    setPr((x) => ({ ...x, [what]: value }));
    setChange({ what, at: to });
    setSelPick({ id: what === "accent" ? "theme" : what === "variant" ? "badge" : "table", at: to });
    setFilePick({ f: what === "accent" ? "tokens" : "page", at: to });
    if (view === "terminal") setViewPick({ v: "code", at: to });
  };

  // Source for the open file, with the lines the current change touched marked.
  const src = file === "tokens" ? tokensSrc(pr.accent) : file === "page" ? pageSrc(pr) : file === "primitives" ? PRIMITIVES : file === "table" ? TABLE : file === "state" ? STATE : file === "chart" ? CHART : CSS_SRC;
  const fileMeta = FILES.find((f) => f.id === file)!;
  const reveal = i > fileMeta.at ? 1 : i === fileMeta.at ? p : 0;
  const lines = src.split("\n");
  const lineOf = (needle: string) => lines.findIndex((l) => l.includes(needle)) + 1;
  const marks: Record<keyof Props, [FileId, string]> = { accent: ["tokens", "accent:"], density: ["page", "density="], variant: ["page", "variant="], amount: ["page", "columns={"] };
  const mark = (fresh ? [fresh] : i === LAST ? (["density", "variant", "amount"] as (keyof Props)[]) : []).filter((w) => marks[w][0] === file).map((w) => lineOf(marks[w][1]));

  // Bring the line a property change touched into view (inside the pane only).
  const markKey = `${file}:${mark.join(",")}:${fresh ?? ""}`;
  useEffect(() => {
    const box = codeRef.current;
    const line = box?.querySelector<HTMLElement>("[data-mark]");
    if (!box || !line || !fresh) return;
    box.scrollTop = Math.max(0, line.offsetTop - box.clientHeight / 2);
  }, [markKey, fresh]);

  const tree: TNode[] = [
    { id: "theme", name: "ThemeProvider", depth: 0, at: 0, props: `accent="${ACCENTS[pr.accent].label}"` },
    { id: "shell", name: "AppShell", depth: 1, at: 5, props: `current="/pipeline"` },
    { id: "nav", name: "SidebarNav", depth: 2, at: 5, props: `items={${NAV.length}}` },
    { id: "page", name: "PipelinePage", depth: 2, at: 1, props: `deals={${DEALS.length}}` },
    { id: "header", name: "PageHeader", depth: 3, at: 1, props: `title="Pipeline"` },
    { id: "button", name: "Button", depth: 4, at: 1, n: 2, props: `variant="secondary" | "primary"` },
    { id: "filters", name: "FilterBar", depth: 3, at: 3, props: `query="${query}" stage="${stage}" owner="${owner}"` },
    { id: "chart", name: "StageChart", depth: 3, at: 4, props: `deals={${rows.length}} total={${total}}` },
    { id: "table", name: "DataTable", depth: 3, at: 2, props: `rows={${rows.length}} density="${pr.density}" columns={${cols.length}}` },
    { id: "badge", name: "Badge", depth: 4, at: 2, n: rows.length, props: `variant="${pr.variant}"` },
  ];
  const selNode = tree.find((t) => t.id === selected) ?? tree[8];
  const isSel = (id: NodeId) => selected === id;

  const stepEvent = [
    `tokens.ts · ${VAR_COUNT} custom properties emitted`,
    "primitives.tsx · Button, Badge, Input ready",
    `DataTable.tsx · ${rows.length} rows · sorted by ${sort.key} ${sort.dir}`,
    `usePipeline.ts · ${rows.length} of ${DEALS.length} deals match`,
    `StageChart.tsx · ${usd(total)} across ${rows.length} deals`,
    `AppShell.tsx · ${NAV.length} nav items · /pipeline active`,
    "Pipeline.module.css · 2 container breakpoints",
    "tsc 0 errors · 5 of 5 tests passed",
    "Preview deployed · version 4b9e21c",
  ][i];
  const changeEvent =
    fresh === "accent"
      ? `tokens.ts · --color-accent → ${ACCENTS[pr.accent].value} · ${ACCENT_USERS.length} components re-rendered`
      : fresh === "density"
        ? `PipelinePage.tsx · <DataTable density="${pr.density}"> · rows ${ROW[pr.density]}px`
        : fresh === "variant"
          ? `PipelinePage.tsx · <Badge variant="${pr.variant}"> · ${rows.length} instances re-rendered`
          : fresh === "amount"
            ? `PipelinePage.tsx · columns ${pr.amount ? "5 → 6" : "6 → 5"} · totals unchanged (${usd(total)})`
            : null;

  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? "Ready for review" : `Paused · step ${i + 1}`;
  const tone: Tone = sim.playing ? "run" : sim.done ? "ok" : "idle";
  const termShown = (i > 7 ? TEST.length : i === 7 ? portion(TEST.length, p) : 0) + (i === 8 ? portion(SHIP.length, Math.min(1, p * 1.5)) : 0);

  const app = (
    <div className={s.app} style={vars} data-rsp={at(6) ? "" : undefined} {...sel(isSel("theme"), "ThemeProvider")}>
      <div className={s.layout}>
        {at(5) ? (
          <nav className={s.nav} aria-label="Preview: primary" {...sel(isSel("nav") || isSel("shell"), "SidebarNav")}>
            <div className={s.logo}>
              <i aria-hidden="true" />
              <span>Northgate</span>
            </div>
            {NAV.map((n, k) => (
              <a key={n} href="#pipeline" aria-current={n === "Pipeline" ? "page" : undefined} onClick={(e) => e.preventDefault()}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d={NAV_ICON[k]} />
                </svg>
                <span>{n}</span>
              </a>
            ))}
          </nav>
        ) : (
          <div className={s.navPh}>
            <Ph name="SidebarNav" at={5} tall />
          </div>
        )}
        <main className={s.main} {...sel(isSel("page"), "PipelinePage")}>
          {at(1) ? (
            <header className={s.header} {...sel(isSel("header"), "PageHeader")}>
              <div>
                <h3>Pipeline</h3>
                <p>Northgate Facilities · FY27 Q1</p>
              </div>
              <button type="button" className={s.btn} {...sel(isSel("button"), "Button")}>Export</button>
              <button type="button" className={s.btn} data-variant="primary" {...sel(isSel("button"), "Button")}>New deal</button>
            </header>
          ) : (
            <Ph name="PageHeader" at={1} />
          )}
          {at(3) ? (
            <div className={s.filters} {...sel(isSel("filters"), "FilterBar")}>
              <input type="search" className={s.input} placeholder="Search accounts or deals" aria-label="Search deals" value={query} onChange={(e) => setQuery(e.target.value)} />
              <select className={s.input} aria-label="Owner" value={owner} onChange={(e) => setOwner(e.target.value)}>
                <option value="all">All owners</option>
                {OWNERS.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </select>
              <div className={s.stages} role="group" aria-label="Stage">
                {(["all", ...STAGES] as const).map((st) => (
                  <button key={st} type="button" aria-pressed={stage === st} onClick={() => setStage(st)}>
                    {st === "all" ? "All" : cap(st)} <span>{stageCount(st)}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <Ph name="FilterBar" at={3} />
          )}
          {at(4) ? (
            <figure className={s.chart} {...sel(isSel("chart"), "StageChart")}>
              {[["Total", usd(total), `${rows.length} deals`], ["Weighted", usd(weighted), "by stage probability"], ["Won", usd(byStage[4].amount), "closed this period"]].map(([l, v, n]) => (
                <div key={l} className={s.kpi}>
                  <span>{l}</span>
                  <b>{v}</b>
                  <small>{n}</small>
                </div>
              ))}
              <div className={s.bars} role="img" aria-label={`Pipeline by stage, ${usd(total)} total: ${byStage.map((b) => `${b.st} ${usd(b.amount)}`).join(", ")}`}>
                {byStage.map((b) => (
                  <div key={b.st} style={{ "--h": b.amount / max, "--c": `var(--stage-${b.st})` } as CSSProperties}>
                    <em>{usdK(b.amount)}</em>
                    <i />
                    <small>{b.st}</small>
                  </div>
                ))}
              </div>
            </figure>
          ) : (
            <Ph name="StageChart" at={4} />
          )}
          {at(2) ? (
            <div className={s.tableWrap} {...sel(isSel("table"), "DataTable")}>
              <p className={s.count}>{rows.length} of {DEALS.length} deals · {usd(total)}</p>
              <table className={s.table} data-density={pr.density}>
                <thead>
                  <tr>
                    {cols.map((c) => (
                      <th key={c.key} data-col={c.key} aria-sort={sort.key === c.key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
                        <button type="button" onClick={() => setSort((x) => ({ key: c.key, dir: x.key === c.key && x.dir === "desc" ? "asc" : "desc" }))}>
                          {c.header}
                          <i aria-hidden="true">{sort.key === c.key ? (sort.dir === "asc" ? "↑" : "↓") : ""}</i>
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      {cols.map((c) => (
                        <td key={c.key} data-col={c.key} data-label={c.header}>
                          {c.key === "stage" ? <span {...sel(isSel("badge"))}><Badge stage={r.stage} variant={pr.variant} /></span> : c.key === "amount" ? usd(r.amount) : c.key === "close" ? day(r.close) : r[c.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={cols.length} className={s.empty}>No deals match. Clear the search or pick another stage.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          ) : (
            <Ph name="DataTable" at={2} tall />
          )}
        </main>
      </div>
    </div>
  );

  const views: { id: View; label: string; badge?: string }[] = [
    { id: "code", label: "Code" },
    { id: "tree", label: "Components" },
    { id: "design", label: "Design system" },
    { id: "terminal", label: "Terminal", badge: i >= 7 ? "5/5" : undefined },
  ];

  return (
    <DemoFrame
      label="Front-end engineering demonstration: a CRM pipeline screen assembled from typed components and design tokens"
      title="crm-web"
      path={["feature/pipeline-screen", i >= 8 ? "preview" : "dev"]}
      status={status}
      tone={tone}
      sim={sim}
      toolbar={
        <div className={s.props} role="group" aria-label="Component properties">
          <div className={s.prop}>
            <code>{"<DataTable density>"}</code>
            <Segmented label="DataTable density" value={pr.density} onChange={(v) => pick("density", v)} options={[{ id: "compact", label: "Compact" }, { id: "comfortable", label: "Comfortable" }]} />
          </div>
          <div className={s.prop}>
            <code>{"<Badge variant>"}</code>
            <Segmented label="Badge variant" value={pr.variant} onChange={(v) => pick("variant", v)} options={[{ id: "subtle", label: "Subtle" }, { id: "solid", label: "Solid" }, { id: "outline", label: "Outline" }]} />
          </div>
          <div className={s.prop} data-swatches="">
            <code>--color-accent</code>
            <Segmented label="Accent token" value={pr.accent} onChange={(v) => pick("accent", v)} options={(Object.keys(ACCENTS) as Accent[]).map((a) => ({ id: a, label: ACCENTS[a].label }))} />
          </div>
          <div className={s.prop}>
            <code>amount column</code>
            <Segmented label="Amount column" value={pr.amount ? "on" : "off"} onChange={(v) => pick("amount", v === "on")} options={[{ id: "on", label: "Shown" }, { id: "off", label: "Hidden" }]} />
          </div>
        </div>
      }
    >
      <div className={s.timeline}>
        <StepRail sim={sim} steps={STEPS} label="Build sequence" />
      </div>
      <div className={s.work}>
        <section className={s.editor} aria-label="Editor">
          <Tabs label="Editor views" tabs={views} value={view} onChange={(v) => setViewPick({ v, at: i })} />
          <div className={s.pane} role="tabpanel" aria-label={views.find((v) => v.id === view)?.label}>
            {view === "code" && (
              <div className={s.source}>
                <Tabs size="sm" label="Files" tabs={FILES.map((f) => ({ id: f.id, label: f.name }))} value={file} onChange={(f) => setFilePick({ f, at: i })} />
                <div className={s.scroll} ref={codeRef}>
                  <CodeView code={src} lang={fileMeta.lang} reveal={reveal} mark={mark} label={fileMeta.name} />
                </div>
              </div>
            )}
            {view === "tree" && (
              <div className={s.treeView}>
                <ul className={s.tree} aria-label="Component tree of the preview">
                  {tree.map((t, k) => (
                    <li key={k} style={{ "--d": t.depth } as CSSProperties} data-pending={at(t.at) ? undefined : ""}>
                      <button type="button" aria-current={t.id === selNode.id ? "true" : undefined} onClick={() => setSelPick({ id: t.id, at: i })}>
                        <b>{`<${t.name}>`}</b>
                        {t.n != null && <em>×{t.n}</em>}
                        {ACCENT_NODES.includes(t.id) && <i className={s.dot} style={vars} aria-label="reads --color-accent" role="img" />}
                        <span>{at(t.at) ? t.props : `step ${t.at + 1}`}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <dl className={s.detail} aria-label="Selected component">
                  {[["Component", selNode.name], ["Source", `src/${FILE_OF[selNode.id]}`], ["Props", selNode.props], ["Instances", `${at(selNode.at) ? (selNode.n ?? 1) : 0} in the preview`]].map(([k, v]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            {view === "design" && (
              <div className={s.scroll}>
                <div className={s.canvas} style={vars}>
                  <h4>Color · {VAR_COUNT} tokens in total</h4>
                  <div className={s.swatches}>
                    {[...Object.entries({ accent: ACCENTS[pr.accent].value, ...BASE }).map(([k, v]) => [`--color-${k}`, v]), ...STAGES.map((st) => [`--stage-${st}`, STAGE[st]])].map(([n, v]) => (
                      <div key={n} data-fresh={n === "--color-accent" && fresh === "accent" ? "" : undefined}>
                        <i style={{ background: `var(${n})` }} />
                        <code>{n}</code>
                        <small>{v}</small>
                      </div>
                    ))}
                  </div>
                  <h4>Button · Input</h4>
                  <div className={s.specimen} data-hidden={at(1) ? undefined : ""}>
                    <button type="button" className={s.btn} data-variant="primary" tabIndex={-1}>New deal</button>
                    <button type="button" className={s.btn} tabIndex={-1}>Export</button>
                    <input className={s.input} readOnly tabIndex={-1} aria-label="Input specimen" value="Search accounts or deals" />
                  </div>
                  <h4>Badge · variant=&quot;{pr.variant}&quot;</h4>
                  <div className={s.specimen} data-hidden={at(1) ? undefined : ""}>
                    {STAGES.map((st) => (
                      <Badge key={st} stage={st} variant={pr.variant} />
                    ))}
                  </div>
                  <h4>Row height · density</h4>
                  <div className={s.rowsSpec} data-hidden={at(1) ? undefined : ""}>
                    {(["compact", "comfortable"] as const).map((dn) => (
                      <div key={dn} style={{ height: `var(--row-${dn})` }} data-on={pr.density === dn ? "" : undefined}>
                        <code>--row-{dn}</code>
                        <span>{ROW[dn]}px</span>
                        {pr.density === dn && <em>in use</em>}
                      </div>
                    ))}
                  </div>
                  <h4>Radius</h4>
                  <div className={s.specimen}>
                    {(Object.keys(RADIUS) as (keyof typeof RADIUS)[]).map((r) => (
                      <span key={r} className={s.radius} style={{ borderRadius: `var(--radius-${r})` }}>
                        --radius-{r} · {RADIUS[r]}px
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}
            {view === "terminal" && (
              <div className={s.scroll}>
                <Terminal label="Checks and preview deploy" lines={[...TEST, ...SHIP]} shown={termShown} />
              </div>
            )}
          </div>
        </section>
        <section className={s.preview} aria-label="Live preview">
          <div className={s.pvBar}>
            <span className={s.url}>
              <i aria-hidden="true" />
              {i >= 8 ? "crm-web preview" : "localhost:5173"}/pipeline
            </span>
            <Segmented label="Device" value={kind} onChange={(k) => setKindPick({ k, at: i })} options={[{ id: "desktop", label: "Desktop" }, { id: "tablet", label: "Tablet" }, { id: "phone", label: "Phone" }]} />
          </div>
          <div className={s.stage} ref={stageRef}>
            <DeviceFit kind={kind} box={box}>
              {app}
            </DeviceFit>
            {kind !== "desktop" && !at(6) && <p className={s.warn}>No responsive rules yet: step 7 adds the container queries.</p>}
          </div>
          <p className={s.hmr} data-tone={changeEvent ? "info" : i >= 7 ? "ok" : "run"}>
            <i aria-hidden="true" />
            <span>{changeEvent ?? stepEvent}</span>
          </p>
        </section>
      </div>
      <p className={d.sr}>The preview is a working example: search, the stage and owner filters and the column headers change the rows, and every total is the sum of the visible rows.</p>
    </DemoFrame>
  );
}
