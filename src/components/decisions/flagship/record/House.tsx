"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { FREIGHT } from "./freight";
import { PAYABLES } from "./payables";
import { freightScreens, payablesScreens } from "./Screens";
import type { World } from "./types";
import s from "./record.module.css";

/*
 * The house: screens, the record they stand on, the code beneath. One state
 * for the record and one for the rule; the screens only ever read the rule
 * that is live, so a change below ground reaches them when it ships and not
 * before. No motion runs by itself.
 */
export type Render<S, A extends string> = (p: { s: S; rule: number; act: (a: A) => void }) => ReactNode[];

export const FreightHouse = () => <House w={FREIGHT} screens={freightScreens} />;
export const PayablesHouse = () => <House w={PAYABLES} screens={payablesScreens} />;

function House<S, A extends string>({ w, screens }: { w: World<S, A>; screens: Render<S, A> }) {
  const [rec, setRec] = useState(w.start);
  const [who, setWho] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const r = w.rule;
  const [live, setLive] = useState({ n: r.first, excepted: false, release: 412 });
  const [draft, setDraft] = useState({ n: r.first, excepted: false });
  const [file, setFile] = useState<string | null>(null);
  const strip = useRef<HTMLUListElement>(null);

  const turn = w.turn(rec, live.n);
  const act = (a: A) => {
    setRec((s) => w.act(s, a));
    setTouched(true);
  };
  /* Where the screens stand in a strip, the one whose move it is comes to the middle, and is put back there when the window changes size. */
  const placed = useRef(false);
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const centre = (behavior: ScrollBehavior) => {
      const li = turn && el.querySelector<HTMLElement>(`[data-who="${turn}"]`);
      if (li && el.scrollWidth > el.clientWidth) el.scrollTo({ left: li.offsetLeft - (el.clientWidth - li.offsetWidth) / 2, behavior });
    };
    centre(!placed.current || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
    placed.current = true;
    const again = () => centre("auto");
    addEventListener("resize", again);
    return () => removeEventListener("resize", again);
  }, [turn]);

  const passes = r.passes(draft.n, draft.excepted);
  const failing = passes.filter((p) => !p).length;
  const changed = draft.n !== live.n || draft.excepted !== live.excepted;
  const at = r.values.indexOf(draft.n);
  const person = w.people.find((p) => p.id === who);
  const views = screens({ s: rec, rule: live.n, act });
  const body = draft.excepted ? r.body.after : r.body.before;
  const step = (d: number) => setDraft((x) => ({ ...x, n: r.values[r.values.indexOf(x.n) + d] }));

  return (
    <div className={s.house} data-touched={touched ? "" : undefined}>
      <ul ref={strip} className={s.screens} role="list" aria-label="The four screens" data-testid="screens">
        {w.people.map((p, i) => (
          <li key={p.id} data-who={p.id} data-turn={turn === p.id ? "" : undefined} data-kind={["phone", "tablet", "desk", "laptop"][i]} onPointerEnter={() => setWho(p.id)} onPointerLeave={() => setWho(null)} onFocus={() => setWho(p.id)} onBlur={() => setWho(null)}>
            <h3 className={s.person}>
              {p.name} <span>{p.at}</span>
            </h3>
            <div className={s.device}>
              <div className={s.glass}>{views[i]}</div>
            </div>
            <span className={s.stand} aria-hidden="true" />
          </li>
        ))}
      </ul>

      <div className={s.plinth} data-testid="record">
        <div className={s.slab}>
          <p className={s.rid}>
            {w.record.id}
            <span>{person ? person.never : "One record. Nobody keeps a copy."}</span>
          </p>
          <dl className={s.fields}>
            {w.record.fields(rec, live.n).map((f) => (
              <div key={f.key} data-off={who && !f.sees.includes(who) ? "" : undefined}>
                <dt>{f.name}</dt>
                <dd>
                  <span key={f.value}>{f.value}</span>
                </dd>
              </div>
            ))}
          </dl>
          <p className={s.last}>
            <span role="status">Last change: {w.record.last(rec)}</span>
            <button type="button" onClick={() => act("again" as A)} disabled={rec === w.start}>
              Start over
            </button>
          </p>
        </div>
      </div>

      <div className={s.ground} id="handover">
        <div className={s.deep}>
          <h3>
            Below ground, <em>it’s all yours.</em>
          </h3>
          <p>The code, its tests and the notes that explain it, in your own accounts from the first commit.</p>
        </div>

        <div className={s.rule} data-testid="rule">
          <div className={s.asked}>
            <p>{r.from}</p>
            <blockquote>{r.ask}</blockquote>
          </div>
          <div className={s.code}>
            <p className={s.path}>{r.path}</p>
            <div className={s.line} data-hot="">
              <span>
                <i>export const</i> {r.constant} ={" "}
              </span>
              <span className={s.step} role="group" aria-label={r.name}>
                <button type="button" onClick={() => step(-1)} disabled={at === 0} aria-label={`${r.name}: less`}>
                  <span aria-hidden="true">−</span>
                </button>
                <output>{r.show(draft.n)}</output>
                <button type="button" onClick={() => step(1)} disabled={at === r.values.length - 1} aria-label={`${r.name}: more`}>
                  <span aria-hidden="true">+</span>
                </button>
              </span>
            </div>
            <pre className={s.pre} tabIndex={0} aria-label={`The rest of ${r.path}`}>
              {body.map((l) => (
                <code key={l} data-new={draft.excepted && !r.body.before.includes(l) ? "" : undefined}>
                  {l}
                </code>
              ))}
            </pre>
          </div>
          <div className={s.tests}>
            <ul role="list" aria-label="Tests">
              {r.tests.map((t, i) => (
                <li key={t.name} data-ok={passes[i] ? "" : undefined}>
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d={passes[i] ? "M3 8.5l3.2 3.2L13 4.8" : "M4 4l8 8M12 4l-8 8"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className={s.sr}>{passes[i] ? "Passes: " : "Fails: "}</span>
                  {t.name}
                </li>
              ))}
            </ul>
            <div className={s.ship}>
              <p role="status" data-bad={failing ? "" : undefined}>
                {failing ? r.tests[passes.indexOf(false)].fails?.(draft.n) : changed ? "All tests pass." : live.release > 412 ? r.shipped(live.n) : "All tests pass. Release 412 is live."}
              </p>
              {failing ? (
                <button type="button" onClick={() => setDraft((x) => ({ ...x, excepted: true }))}>
                  {r.except}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!changed}
                  onClick={() => {
                    setLive((x) => ({ ...draft, release: x.release + 1 }));
                    setTouched(true);
                  }}
                >
                  {changed ? `Ship release ${live.release + 1}` : `Release ${live.release} is live`}
                </button>
              )}
            </div>
          </div>
        </div>

        <ul className={s.strata} role="list" aria-label="The rest of the repository" data-testid="files">
          {w.files.map((f, i) => (
            <li key={f.path} style={{ "--d": i } as CSSProperties} data-open={file === f.path ? "" : undefined}>
              <button type="button" aria-expanded={file === f.path} onClick={() => setFile(file === f.path ? null : f.path)}>
                <span>{f.why}</span>
                <code>{f.path}</code>
              </button>
              <pre className={s.pre} hidden={file !== f.path} tabIndex={0} aria-label={f.path}>
                {f.lines.map((l, k) => (
                  <code key={k}>{l || " "}</code>
                ))}
              </pre>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
