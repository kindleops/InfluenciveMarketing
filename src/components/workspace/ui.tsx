import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Icon, Panel, PanelHead, type IconName } from "@/components/portal/ui";
import s from "./ui.module.css";

/**
 * Workspace kit (server-safe parts). Client parts live in ./forms.tsx.
 * Use these instead of one-off markup so every screen reads the same.
 *
 * Status tones (semantic, always with a label — colour is never the only signal):
 *   positive   done and good · attention  needs someone · critical  stops work
 *   progress   moving        · quiet      not started / inactive · test  test data
 */
export type StatusTone = "positive" | "attention" | "critical" | "progress" | "quiet" | "test";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function Card({
  title,
  count,
  countTone,
  meta,
  action,
  children,
  id,
  glass,
  flush,
  className,
}: {
  title?: ReactNode;
  count?: number;
  countTone?: "attention";
  meta?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  id?: string;
  glass?: boolean;
  flush?: boolean;
  className?: string;
}) {
  return (
    <Panel glass={glass} aria-labelledby={id} className={cx(s.card, className)}>
      {title !== undefined && <PanelHead title={title} id={id} count={count} countTone={countTone} meta={meta} action={action} />}
      <div className={flush ? s.flush : s.body}>{children}</div>
    </Panel>
  );
}

/** An honest limitation or state, stated plainly. */
export function Notice({ tone = "info", title, children }: { tone?: "info" | "warn" | "ok" | "test" | "critical"; title?: string; children: ReactNode }) {
  return (
    <div className={s.notice} data-tone={tone} role={tone === "warn" || tone === "critical" ? "note" : undefined}>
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
    // Focusable so a keyboard can scroll a table that is wider than a phone screen.
    <div className={s.tableWrap} tabIndex={0}>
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

export function Pill({ children, tone }: { children: ReactNode; tone?: "test" | "quiet" | "accent" | "positive" | "attention" | "critical" | "progress" }) {
  return (
    <span className={s.pill} data-tone={tone}>
      {children}
    </span>
  );
}

/** A semantic status chip: a glyph and a label, tinted by tone. */
export function Badge({ tone = "quiet", children, title }: { tone?: StatusTone; children: ReactNode; title?: string }) {
  const glyph: Record<StatusTone, IconName | null> = { positive: "check", attention: "clock", critical: "flag", progress: null, quiet: null, test: null };
  const g = glyph[tone];
  return (
    <span className={s.badge} data-tone={tone} title={title}>
      {g ? <Icon name={g} size={12} /> : <span className={s.badgeDot} aria-hidden="true" />}
      {children}
    </span>
  );
}

/** "Test" label for test records, everywhere the same. */
export function TestMark() {
  return <Badge tone="test">Test</Badge>;
}

/* ---- Page structure ------------------------------------------------------- */

export type Crumb = { label: string; href?: string };

/** Page header: breadcrumbs, title, meta line, lead and actions. One h1 per page. */
export function PageHeader({ crumbs, title, meta, lead, actions, eyebrow, id = "page-title" }: { crumbs?: Crumb[]; title: ReactNode; meta?: ReactNode; lead?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode; id?: string }) {
  return (
    <header className={s.pageHeader}>
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className={s.crumbs}>
          <ol role="list">
            {crumbs.map((c, i) => (
              <li key={i}>
                {c.href && i < crumbs.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current={i === crumbs.length - 1 ? "page" : undefined}>{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className={s.pageHeaderRow}>
        <div className={s.pageHeaderText}>
          {eyebrow && <div className={s.eyebrow}>{eyebrow}</div>}
          <h1 id={id} className={s.pageTitle}>
            {title}
          </h1>
          {meta && <div className={s.pageMeta}>{meta}</div>}
          {lead && <p className={s.pageLead}>{lead}</p>}
        </div>
        {actions && <div className={s.pageActions}>{actions}</div>}
      </div>
    </header>
  );
}

/** Link-based section navigation (server-friendly: the caller says which is current). */
export function Tabs({ label, items, current }: { label: string; items: { key: string; href: string; label: ReactNode; count?: number }[]; current: string }) {
  return (
    <nav aria-label={label} className={s.tabs}>
      <ul role="list">
        {items.map((t) => (
          <li key={t.key}>
            <Link href={t.href} aria-current={t.key === current ? "page" : undefined} className={s.tab} scroll={false}>
              {t.label}
              {t.count !== undefined && <span className={s.tabCount}>{t.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Empty state: what is (not) here, what to do next, and the one action that does it. */
export function Empty({
  title,
  guidance,
  action,
  icon = "check",
  compact,
  children,
}: {
  title: string;
  guidance?: ReactNode;
  action?: { href: string; label: string } | ReactNode;
  icon?: IconName;
  compact?: boolean;
  children?: ReactNode;
}) {
  const isLink = action && typeof action === "object" && "href" in (action as object) && "label" in (action as object);
  return (
    <div className={s.empty} data-compact={compact ? "" : undefined}>
      <span className={s.emptyGlyph} aria-hidden="true">
        <Icon name={icon} size={16} />
      </span>
      <div className={s.emptyText}>
        <p className={s.emptyTitle}>{title}</p>
        {guidance && <p className={s.emptyBody}>{guidance}</p>}
        {children}
        {isLink ? (
          <Link href={(action as { href: string }).href} className={s.emptyAction}>
            {(action as { label: string }).label}
            <Icon name="arrowRight" size={14} />
          </Link>
        ) : (
          (action as ReactNode)
        )}
      </div>
    </div>
  );
}

/* ---- Figures -------------------------------------------------------------- */

/**
 * A metric tile. Every figure is a door: give it the href of the records it
 * counts. Values are tabular; the hint says what is counted.
 */
export function Stat({ label, value, hint, href, tone, emphasis }: { label: string; value: ReactNode; hint?: ReactNode; href?: string; tone?: StatusTone; emphasis?: boolean }) {
  const body = (
    <>
      <span className={s.statLabel}>
        {tone && tone !== "quiet" && <span className={s.statDot} data-tone={tone} aria-hidden="true" />}
        {label}
      </span>
      <span className={s.statValue}>{value}</span>
      {hint && <span className={s.statHint}>{hint}</span>}
      {href && <Icon name="arrowUpRight" size={14} className={s.statGo} />}
    </>
  );
  return href ? (
    <Link href={href} className={s.stat} data-tone={tone} data-emphasis={emphasis ? "" : undefined}>
      {body}
    </Link>
  ) : (
    <div className={s.stat} data-tone={tone} data-emphasis={emphasis ? "" : undefined}>
      {body}
    </div>
  );
}

export function StatGrid({ children, cols = 4, label }: { children: ReactNode; cols?: 2 | 3 | 4 | 5 | 6; label?: string }) {
  return (
    <div className={s.statGrid} style={{ "--cols": cols } as CSSProperties} role={label ? "group" : undefined} aria-label={label}>
      {children}
    </div>
  );
}

/** One inline magnitude bar with its label and value in text (single hue; no legend needed). */
export function BarRow({ label, value, max, display, href }: { label: ReactNode; value: number; max: number; display?: ReactNode; href?: string }) {
  const pct = max > 0 ? Math.max(value > 0 ? 2 : 0, Math.min(100, (value / max) * 100)) : 0;
  const inner = (
    <>
      <span className={s.barLabel}>{label}</span>
      <span className={s.barTrack} aria-hidden="true">
        <i style={{ inlineSize: `${pct}%` }} />
      </span>
      <span className={s.barValue}>{display ?? value}</span>
    </>
  );
  return href ? (
    <Link href={href} className={s.barRow}>
      {inner}
    </Link>
  ) : (
    <div className={s.barRow}>{inner}</div>
  );
}

/** Rows of linked records: title, detail, trailing meta. */
export function RecordList({ items, label }: { items: { href: string; title: ReactNode; detail?: ReactNode; meta?: ReactNode; tone?: StatusTone; test?: boolean }[]; label?: string }) {
  return (
    <ul className={s.records} role="list" aria-label={label}>
      {items.map((i, n) => (
        <li key={n}>
          <Link href={i.href}>
            {i.tone && <span className={s.statDot} data-tone={i.tone} aria-hidden="true" />}
            <span className={s.recordText}>
              <b>
                {i.title}
                {i.test && (
                  <>
                    {" "}
                    <TestMark />
                  </>
                )}
              </b>
              {i.detail && <small>{i.detail}</small>}
            </span>
            {i.meta && <span className={s.recordMeta}>{i.meta}</span>}
            <Icon name="chevronRight" size={15} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/* ---- Loading -------------------------------------------------------------- */

export function Skeleton({ h = 14, w = "100%", r }: { h?: number | string; w?: number | string; r?: number }) {
  return <span className={s.skeleton} style={{ height: h, width: w, borderRadius: r }} aria-hidden="true" />;
}

export function SkeletonCard({ rows = 4, title = true }: { rows?: number; title?: boolean }) {
  return (
    <div className={s.skeletonCard} aria-hidden="true">
      {title && <Skeleton h={16} w="38%" />}
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} h={12} w={`${92 - ((i * 17) % 40)}%`} />
      ))}
    </div>
  );
}
