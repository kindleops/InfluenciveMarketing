"use client";

import { useId, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import type { Sim } from "./sim";
import s from "./demo.module.css";

/*
 * The shared parts every service demonstration is built from. Each demo
 * composes its own story from these; none of them carries content.
 */

export type Tone = "ok" | "run" | "warn" | "err" | "idle" | "info";

/** The product window: chrome, an optional toolbar, the body, and an honest footer. */
export function DemoFrame({
  title,
  path,
  status,
  tone = "run",
  toolbar,
  children,
  sim,
  note = "Simulation · example data · nothing here is live",
  label,
  className,
  style,
}: {
  title: string;
  path?: string[];
  status: string;
  tone?: Tone;
  toolbar?: ReactNode;
  children: ReactNode;
  sim?: Sim;
  note?: string;
  label: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <section ref={sim?.ref} className={`${s.frame} ${className ?? ""}`} style={style} aria-label={label} data-demo="">
      <header className={s.chrome}>
        <div className={s.lights} aria-hidden="true">
          <i />
          <i />
          <i />
        </div>
        <div className={s.crumbs}>
          <b>{title}</b>
          {path?.map((p) => (
            <span key={p}>
              <i aria-hidden="true">/</i>
              {p}
            </span>
          ))}
        </div>
        <Status tone={tone}>{status}</Status>
      </header>
      {toolbar && <div className={s.toolbar}>{toolbar}</div>}
      <div className={s.body}>{children}</div>
      <footer className={s.foot}>
        <span>{note}</span>
        {sim && <Controls sim={sim} />}
      </footer>
    </section>
  );
}

export function Status({ tone = "run", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className={s.status} data-tone={tone}>
      <i aria-hidden="true" />
      <span className={s.statusText}>{children}</span>
    </span>
  );
}

/** Play / pause, step back / forward, replay — and a live region for screen readers. */
export function Controls({ sim }: { sim: Sim }) {
  return (
    <div className={s.controls}>
      <span className={s.sr} aria-live="polite" data-demo-step="">
        {sim.playing ? "" : `Step ${sim.index + 1}: ${sim.step.label}`}
      </span>
      <button type="button" className={s.ctl} onClick={sim.prev} disabled={sim.index === 0} aria-label="Previous step">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M10 3 5 8l5 5" />
        </svg>
      </button>
      {!sim.reduced && (
        <button type="button" className={s.ctl} data-primary="" onClick={sim.toggle} aria-label={sim.playing ? "Pause" : sim.done ? "Play again" : "Play"}>
          {sim.playing ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3v10M11 3v10" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M5 3l8 5-8 5z" />
            </svg>
          )}
        </button>
      )}
      <button type="button" className={s.ctl} onClick={sim.next} disabled={sim.index >= sim.count - 1} aria-label="Next step">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m6 3 5 5-5 5" />
        </svg>
      </button>
      <button type="button" className={s.ctl} onClick={sim.replay} aria-label="Replay from the start">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3 8a5 5 0 1 0 1.5-3.6M3 3v3h3" />
        </svg>
      </button>
    </div>
  );
}

/** The numbered sequence a demo plays through; every step is a button. */
export function StepRail({ sim, steps, label = "Steps" }: { sim: Sim; steps: { id: string; label: string; detail?: string }[]; label?: string }) {
  return (
    <ol className={s.rail} aria-label={label}>
      {steps.map((st, i) => {
        const state = i < sim.index ? "done" : i === sim.index ? (sim.progress >= 1 && !sim.playing ? "done" : "now") : "next";
        return (
          <li key={st.id} data-state={state}>
            <button type="button" onClick={() => sim.go(i)} aria-current={i === sim.index ? "step" : undefined}>
              <span className={s.railN}>{String(i + 1).padStart(2, "0")}</span>
              <span className={s.railT}>
                {st.label}
                {st.detail && <small>{st.detail}</small>}
              </span>
              {i === sim.index && sim.playing && <i className={s.railBar} style={{ "--p": sim.progress } as CSSProperties} aria-hidden="true" />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

/** Accessible tabs (arrow keys move, Home/End jump). Controlled. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  size = "md",
}: {
  tabs: { id: T; label: string; badge?: ReactNode }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  size?: "sm" | "md";
}) {
  const base = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = tabs.length;
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (to < 0) return;
    e.preventDefault();
    onChange(tabs[to].id);
    refs.current[to]?.focus();
  };
  return (
    <div className={s.tabs} role="tablist" aria-label={label} data-size={size}>
      {tabs.map((t, i) => (
        <button
          key={t.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          id={`${base}-${t.id}`}
          type="button"
          role="tab"
          aria-selected={t.id === value}
          tabIndex={t.id === value ? 0 : -1}
          onClick={() => onChange(t.id)}
          onKeyDown={(e) => onKey(e, i)}
        >
          {t.label}
          {t.badge != null && <span className={s.badge}>{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}

/** A segmented choice (scenarios, variants). Radio semantics. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { id: T; label: string }[]; value: T; onChange: (id: T) => void; label: string }) {
  return (
    <div className={s.seg} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** HTTP request/response or event payload: a head line, headers and a body. */
export function Inspector({
  head,
  headers = [],
  body,
  tone,
  label,
  status,
}: {
  head: string;
  headers?: [string, string][];
  body?: string;
  tone?: Tone;
  label: string;
  status?: string;
}) {
  return (
    <div className={s.inspector} aria-label={label} role="group">
      <div className={s.inspHead} data-tone={tone}>
        <code>{head}</code>
        {status && <Status tone={tone}>{status}</Status>}
      </div>
      {headers.length > 0 && (
        <dl className={s.headers}>
          {headers.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {body != null && <JsonBody text={body} />}
    </div>
  );
}

function JsonBody({ text }: { text: string }) {
  // Imported lazily to keep ui.tsx free of the highlighter when unused.
  return (
    <pre className={s.json} tabIndex={0}>
      <code>{text}</code>
    </pre>
  );
}

export type LogItem = { t: string; text: ReactNode; tone?: Tone; meta?: string };

/** A time-ordered event log. Items past `shown` keep their space but stay hidden. */
export function EventLog({ items, shown = items.length, label }: { items: LogItem[]; shown?: number; label: string }) {
  return (
    <ol className={s.log} aria-label={label}>
      {items.map((it, i) => (
        <li key={i} data-tone={it.tone} data-hidden={i >= shown ? "" : undefined} aria-hidden={i >= shown ? true : undefined}>
          <time>{it.t}</time>
          <span className={s.logDot} aria-hidden="true" />
          <span className={s.logText}>{it.text}</span>
          {it.meta && <span className={s.logMeta}>{it.meta}</span>}
        </li>
      ))}
    </ol>
  );
}

/** A device outline for responsive previews. */
/**
 * A device frame. `role="img"` (the default) suits a static picture; pass
 * `interactive` when the screen holds working controls so assistive
 * technology can reach them.
 */
export function Device({ kind, children, label, interactive = false }: { kind: "desktop" | "tablet" | "phone"; children: ReactNode; label: string; interactive?: boolean }) {
  return (
    <div className={s.device} data-kind={kind} role={interactive ? "group" : "img"} aria-label={label}>
      <div className={s.screen}>{children}</div>
    </div>
  );
}

/** Small metric tile. */
export function Metric({ label, value, delta, tone }: { label: string; value: ReactNode; delta?: string; tone?: Tone }) {
  return (
    <div className={s.metric} data-tone={tone}>
      <span>{label}</span>
      <b>{value}</b>
      {delta && <small>{delta}</small>}
    </div>
  );
}
