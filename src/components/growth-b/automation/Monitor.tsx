"use client";

import { useEffect, useRef, useState } from "react";
import { reduced } from "@/components/bench/seo/motion";
import s from "./monitor.module.css";

/*
 * "Every automation mapped, owned and watched." The installer's automation
 * register: each workflow with its owner, what it did today and its health.
 * One has stopped; the alert says why. Switching to after the fix shows the
 * repair and the requests it released. When the register first comes into
 * view the fix is shown by itself; then the switch is the visitor's.
 */

type Row = { name: string; owner: string; today: string; ok: boolean };
const BEFORE: Row[] = [
  { name: "Route site-assessment requests", owner: "Marco D.", today: "0 enrolled since 9:14 AM", ok: false },
  { name: "Score commercial leads", owner: "Jen T.", today: "41 scored", ok: true },
  { name: "Commercial assessment sequence", owner: "Marco D.", today: "12 emails, 3 replies", ok: true },
  { name: "Draft first replies (AI)", owner: "Marco D.", today: "9 drafted, 8 approved", ok: true },
  { name: "Merge duplicate companies", owner: "Jen T.", today: "6 merged", ok: true },
];
const AFTER: Row[] = BEFORE.map((r, i) => (i === 0 ? { ...r, today: "7 routed after the fix", ok: true } : r));

export function Monitor() {
  const [fixed, setFixed] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  useEffect(() => {
    const el = root.current;
    if (!el || reduced()) return;
    let t = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        t = window.setTimeout(() => !touched.current && setFixed(true), 2200);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);
  const pick = (v: boolean) => {
    touched.current = true;
    setFixed(v);
  };
  const rows = fixed ? AFTER : BEFORE;
  const opts = [false, true];

  return (
    <div ref={root} className={s.set} data-fixed={fixed ? "" : undefined}>
      <div className={s.register}>
        <div className={s.top}>
          <p className={s.title}>Automation register</p>
          <div className={s.switch} role="radiogroup" aria-label="Register state">
            {opts.map((v, i) => (
              <button
                key={String(v)}
                type="button"
                role="radio"
                aria-checked={fixed === v}
                tabIndex={fixed === v ? 0 : -1}
                className={s.opt}
                onClick={() => pick(v)}
                onKeyDown={(e) => {
                  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) return;
                  e.preventDefault();
                  const n = 1 - i;
                  pick(opts[n]);
                  (e.currentTarget.parentElement?.children[n] as HTMLButtonElement | undefined)?.focus();
                }}
              >
                {v ? "After the fix" : "The alert"}
              </button>
            ))}
          </div>
        </div>
        <table className={s.table}>
          <thead>
            <tr>
              <th scope="col">Workflow</th>
              <th scope="col">Owner</th>
              <th scope="col">Today</th>
              <th scope="col">Health</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} data-alert={r.ok ? undefined : ""}>
                <th scope="row">{r.name}</th>
                <td>{r.owner}</td>
                <td>{r.today}</td>
                <td>
                  <span className={s.health} data-ok={r.ok ? "" : undefined}>
                    {r.ok ? "Healthy" : "Stopped"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={s.note} key={String(fixed)} aria-live="polite">
        {fixed ? (
          <>
            <p className={s.noteHead} data-ok="">
              Fixed 10:52 AM · Jen T.
            </p>
            <p className={s.noteText}>The branch now reads &ldquo;Roof area (sq ft)&rdquo;. The seven requests that waited were routed to their owners, oldest first.</p>
            <p className={s.noteFoot}>Field renames now check the register for workflows that read the field.</p>
          </>
        ) : (
          <>
            <p className={s.noteHead}>Alert · Route site-assessment requests</p>
            <p className={s.noteText}>No enrollments since 9:14 AM, when 6 to 10 is usual by now. The form field &ldquo;Roof size&rdquo; was renamed to &ldquo;Roof area (sq ft)&rdquo;, and the branch still reads the old one.</p>
            <p className={s.noteFoot}>Sent to Marco D. and Jen T.</p>
          </>
        )}
      </div>
    </div>
  );
}
