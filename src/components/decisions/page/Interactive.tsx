"use client";

import { useEffect, useId, useState, type CSSProperties, type KeyboardEvent } from "react";
import s from "./lower.module.css";

/*
 * The lower sections' interactive pieces, each a small working tool rather
 * than a document: a sheet with views, a checklist that keeps its ticks,
 * a plan to step through, a comparison to read option by option, and a set
 * of routes to choose between. All are server-rendered in full (every word
 * in the HTML); script only adds the choosing.
 */

type Item = { title: string; detail: string };

/** A paper sheet with two or three views (e.g. priorities and pitfalls), switched by a segmented control. */
export function Sheet({ views, label }: { views: { key: string; label: string; items: Item[] }[]; label: string }) {
  const [on, setOn] = useState(0);
  const [turn, setTurn] = useState(0);
  const id = useId().replace(/:/g, "");
  const pick = (i: number) => {
    setOn(i);
    setTurn((t) => t + 1);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = views.length;
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (on + d + n) % n;
    pick(next);
    document.getElementById(`${id}-t-${next}`)?.focus();
  };
  return (
    <div className={s.sheet} data-spot="">
      <div className={s.seg} role="tablist" aria-label={label} onKeyDown={onKey}>
        {views.map((v, i) => (
          <button
            key={v.key}
            id={`${id}-t-${i}`}
            type="button"
            role="tab"
            aria-selected={on === i}
            aria-controls={`${id}-p-${i}`}
            tabIndex={on === i ? 0 : -1}
            className={s.segBtn}
            onClick={() => pick(i)}
          >
            {v.label}
            <span className={s.segCount}>{v.items.length}</span>
          </button>
        ))}
        <span className={s.segThumb} style={{ "--n": views.length, "--i": on } as CSSProperties} aria-hidden="true" />
      </div>
      {views.map((v, i) => (
        <div key={v.key} id={`${id}-p-${i}`} role="tabpanel" aria-labelledby={`${id}-t-${i}`} hidden={on !== i} className={s.sheetPanel}>
          <ul role="list" className={s.sheetRows} key={`${v.key}-${on === i ? turn : 0}`}>
            {v.items.map((it, j) => (
              <li key={it.title} className={s.sheetRow} style={{ "--i": j } as CSSProperties}>
                <h3 className={s.sheetTitle}>{it.title}</h3>
                <p className={s.sheetDetail}>{it.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** A checklist that keeps the visitor's ticks on this device, with its progress. */
export function Checklist({ items, storageKey, label, done = "done" }: { items: string[]; storageKey: string; label: string; done?: string }) {
  const [ticked, setTicked] = useState<boolean[]>(() => items.map(() => false));
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(`decisions:${storageKey}`) ?? "null");
      if (Array.isArray(saved) && saved.length === items.length) {
        const raf = requestAnimationFrame(() => setTicked(saved.map(Boolean)));
        return () => cancelAnimationFrame(raf);
      }
    } catch {}
  }, [storageKey, items.length]);
  const flip = (i: number) =>
    setTicked((t) => {
      const next = t.map((v, j) => (j === i ? !v : v));
      try {
        localStorage.setItem(`decisions:${storageKey}`, JSON.stringify(next));
      } catch {}
      return next;
    });
  const count = ticked.filter(Boolean).length;
  return (
    <div className={s.check}>
      <div className={s.checkHead}>
        <span>{label}</span>
        <span className={s.checkCount} aria-live="polite">
          {count} of {items.length} {done}
        </span>
        <span className={s.checkBar} aria-hidden="true">
          <span style={{ transform: `scaleX(${count / items.length})` }} />
        </span>
      </div>
      <ul role="list" className={s.checkList}>
        {items.map((it, i) => (
          <li key={it} style={{ "--i": i } as CSSProperties}>
            <label className={s.checkRow} data-on={ticked[i] ? "" : undefined}>
              <input type="checkbox" checked={ticked[i]} onChange={() => flip(i)} />
              <span className={s.box} aria-hidden="true">
                <svg width="12" height="12" viewBox="0 0 12 12">
                  <path d="M2.5 6.3 5 8.6l4.6-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span className={s.checkText}>{it}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A plan to step through: the stages along a line, the chosen one's detail beside it. */
export function Plan({ steps, label }: { steps: Item[]; label: string }) {
  const [on, setOn] = useState(0);
  const id = useId().replace(/:/g, "");
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = steps.length;
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (on + d + n) % n;
    setOn(next);
    document.getElementById(`${id}-s-${next}`)?.focus();
  };
  return (
    <div className={s.plan} style={{ "--n": steps.length, "--on": on } as CSSProperties}>
      <div className={s.planList} role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={onKey}>
        <span className={s.planRail} aria-hidden="true">
          <span />
        </span>
        {steps.map((st, i) => (
          <button
            key={st.title}
            id={`${id}-s-${i}`}
            type="button"
            role="tab"
            aria-selected={on === i}
            aria-controls={`${id}-d-${i}`}
            tabIndex={on === i ? 0 : -1}
            className={s.planStep}
            data-past={i < on ? "" : undefined}
            onClick={() => setOn(i)}
          >
            <span className={s.planDot} aria-hidden="true" />
            {st.title}
          </button>
        ))}
      </div>
      <div className={s.planDetail}>
        {steps.map((st, i) => (
          <div key={st.title} id={`${id}-d-${i}`} role="tabpanel" aria-labelledby={`${id}-s-${i}`} className={s.planPanel} data-on={on === i ? "" : undefined}>
            <h3>{st.title}</h3>
            <p>{st.detail}</p>
            {i < steps.length - 1 && (
              <button type="button" className={s.planNext} onClick={() => setOn(i + 1)} tabIndex={on === i ? 0 : -1}>
                Next: {steps[i + 1].title}
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M1 6h9.2M6.4 1.8 10.6 6l-4.2 4.2" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Two options criterion by criterion. Wide: side by side. Narrow: one option at a time, switched. */
export function Versus({ a, b, rows }: { a: string; b: string; rows: { criterion: string; a: string; b: string }[] }) {
  const [side, setSide] = useState<"a" | "b">("a");
  return (
    <div className={s.versus} data-side={side}>
      <div className={s.vsSwitch} role="group" aria-label="Show option">
        <button type="button" aria-pressed={side === "a"} onClick={() => setSide("a")}>
          {a}
        </button>
        <button type="button" aria-pressed={side === "b"} onClick={() => setSide("b")}>
          {b}
        </button>
      </div>
      <table className={s.vsTable}>
        <thead>
          <tr>
            <th scope="col">
              <span className={s.srOnly}>Criterion</span>
            </th>
            <th scope="col" data-col="a">
              {a}
            </th>
            <th scope="col" data-col="b">
              {b}
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.criterion} style={{ "--i": i } as CSSProperties}>
              <th scope="row">{r.criterion}</th>
              <td data-col="a">{r.a}</td>
              <td data-col="b">{r.b}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Routes to choose between: the list, and the chosen route's fit and trade-offs. */
export function Routes({ routes, label }: { routes: { name: string; bestFor: string; tradeoffs: string }[]; label: string }) {
  const [on, setOn] = useState(0);
  const id = useId().replace(/:/g, "");
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const n = routes.length;
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = (on + d + n) % n;
    setOn(next);
    document.getElementById(`${id}-r-${next}`)?.focus();
  };
  return (
    <div className={s.routes}>
      <div className={s.routeList} role="tablist" aria-label={label} aria-orientation="vertical" onKeyDown={onKey}>
        {routes.map((r, i) => (
          <button
            key={r.name}
            id={`${id}-r-${i}`}
            type="button"
            role="tab"
            aria-selected={on === i}
            aria-controls={`${id}-rd-${i}`}
            tabIndex={on === i ? 0 : -1}
            className={s.route}
            onClick={() => setOn(i)}
          >
            {r.name}
          </button>
        ))}
      </div>
      <div className={s.routeDetail}>
        {routes.map((r, i) => (
          <div key={r.name} id={`${id}-rd-${i}`} role="tabpanel" aria-labelledby={`${id}-r-${i}`} className={s.routePanel} data-on={on === i ? "" : undefined}>
            <h3>{r.name}</h3>
            <dl>
              <div>
                <dt>Best for</dt>
                <dd>{r.bestFor}</dd>
              </div>
              <div>
                <dt>Trade-offs</dt>
                <dd>{r.tradeoffs}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
