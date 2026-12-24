"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useFilm, type Act } from "../film";
import o from "../optic.module.css";
import { Dock } from "./Dock";
import { LINKS, MAKES, ems, fmt, madeBy, money, work, type Chain, type Key } from "./model";
import { useNumbers } from "./Numbers";
import { Field, Sentence, Track } from "./Rate";
import s from "./opening.module.css";

/*
 * The opening: five figures, each made from the one above it. The rate that
 * makes the next figure sits between the two and is the control: drag its
 * track, type over it, or use the arrow keys, and everything below follows.
 * On a phone the same rate opens in a dock under the thumb, with the answer.
 *
 * All five are in the HTML. Once, when it is first seen, the chain works
 * itself out: a copy of each figure falls to the row below and closes, with
 * its rate, from a hundred to its place, by the same sum the reader is about
 * to run. Any touch ends the performance.
 */

const ACTS: readonly Act[] = [{ key: "chain", label: "The chain", beats: 5, delay: (b) => [360, 700, 700, 820, 760][b] ?? 0 }];
const REST = ACTS[0].beats;

/* Leaves slowly, lands softly. */
const inOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const span = (p: number, from: number, to: number) => inOut(Math.min(1, Math.max(0, (p - from) / (to - from))));

/** How far the beat in hand has run, 0 to 1. */
function useBeat(beat: number, on: boolean) {
  const [at, setAt] = useState({ beat: REST, p: 1 });
  useEffect(() => {
    if (!on || beat < 1 || beat >= REST) return;
    const ms = ACTS[0].delay(beat);
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      setAt({ beat, p });
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [beat, on]);
  return at.beat === beat ? at.p : 0;
}

export function Opening({ children }: { children: ReactNode }) {
  const { v, raw, shown, chain, changed, reset } = useNumbers();
  const film = useFilm("chain", ACTS, { opening: "finished" });
  const [mine, setMine] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const deal = useId();
  const from = useRef<HTMLElement | null>(null);
  const running = film.playing && !mine;
  const step = running ? film.beat : REST;
  const p = useBeat(film.beat, running);
  const fall = span(p, 0, 0.62);
  const close = span(p, 0.42, 1);

  /* The reader's hand ends the performance on its last frame. */
  const take = () => {
    if (mine) return;
    setMine(true);
    film.seek(REST);
  };

  /* A rate as it stands: at a hundred until its turn, on its way during it. */
  const rate = (k: Key) => (step > madeBy(k) ? shown[k] : step === madeBy(k) ? 100 + (v[k] - 100) * close : 100);
  /* The share of the figure above that carries on into this one. */
  const share = (keys: Key[]) => {
    const n = keys.reduce((x, k) => x * (rate(k) / 100), 100);
    return fmt(running ? Math.round(n) : Math.round(n * 100) / 100);
  };
  const whole = work(v);
  const figure = (i: number): number => {
    const key = LINKS[i].key;
    if (!running) return chain[key];
    if (step !== i) return whole[key];
    return MAKES[i].reduce((n, k) => n * (rate(k) / 100), whole[LINKS[i - 1].key]);
  };
  const rest = LINKS.map((l, i) => (i === 0 ? `$${raw.deal}` : money(l.key, whole[l.key])));
  /* The figures keep one size, set by the longest of them. */
  const widths = Object.fromEntries(rest.map((t, i) => [`--w${i + 1}`, ems(t).toFixed(3)])) as CSSProperties;

  const show = (i: number, el: HTMLElement) => {
    take();
    from.current = el;
    setOpen(i);
  };

  return (
    <>
      <div className={`${o.wrap} ${s.open}`}>
        <div className={s.stage} style={widths}>
          {children}
          <div {...film.rootProps} tabIndex={-1} className={s.chain} data-plate="" data-phase={film.ended || film.still || mine ? "b" : "a"} aria-label="What a click is worth, worked out from one engagement">
            <ol role="list" className={s.links}>
              {LINKS.map((l, i) => {
                const turn = running && i > 0 && step === i;
                const waiting = running && step < i;
                const makes = MAKES[i];
                const next = MAKES[i + 1];
                return (
                  <li key={l.key} className={s.link} data-on={open === i ? "" : undefined} style={{ "--w": `var(--w${i + 1})` } as CSSProperties}>
                    <p className={s.name} data-off={waiting || (turn && close < 0.7) ? "" : undefined}>
                      {i === 0 ? <label htmlFor={deal}>{l.name}</label> : l.name}
                    </p>
                    <button type="button" className={s.step} data-off={waiting ? "" : undefined} aria-label={makes ? `${share(makes)} of every 100. Change what makes this figure` : `Change ${l.name.toLowerCase()}`} onClick={(e) => show(i, e.currentTarget)}>
                      {makes ? (
                        <>
                          <b>{share(makes)}</b> of <span>every </span>100
                        </>
                      ) : (
                        "Change"
                      )}
                    </button>
                    <p className={s.figure} data-last={i === LINKS.length - 1 ? "" : undefined}>
                      {waiting && <span className={s.unlit} data-figure={rest[i]} aria-hidden="true" />}
                      <span className={s.lit} data-off={waiting ? "" : undefined} style={turn ? ({ "--up": (1 - fall).toFixed(4) } as CSSProperties) : undefined}>
                        {i === 0 ? (
                          <>
                            <span aria-hidden="true">$</span>
                            <Field k="deal" id={deal} take={take} className={s.big} />
                          </>
                        ) : (
                          money(l.key, figure(i))
                        )}
                      </span>
                    </p>
                    {i === 0 && (
                      <div className={s.whole}>
                        <Track k="deal" take={take} className={s.track} />
                      </div>
                    )}
                    {next && (
                      <div className={s.rates} data-off={running && step < i + 1 ? "" : undefined}>
                        {next.map((k) => (
                          <div key={k} className={s.rate}>
                            <Sentence k={k} text={running ? String(Math.round(rate(k))) : undefined} take={take} className={s.field} />
                            <Track k={k} at={running ? rate(k) : undefined} take={take} className={s.track} />
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
            {changed && (
              <button
                type="button"
                className={s.back}
                onClick={(e) => {
                  /* The button goes with the change it undoes; the keyboard stays where it was. */
                  e.currentTarget.parentElement?.focus({ preventScroll: true });
                  reset();
                }}
              >
                Back to the example
              </button>
            )}
            <Spoken chain={whole} on={mine} />
          </div>
        </div>
      </div>
      {/* Outside the size container, which would otherwise hold a fixed box to itself. */}
      <Dock
        open={open}
        onClose={() => {
          setOpen(null);
          from.current?.focus({ preventScroll: true });
        }}
      />
    </>
  );
}

/* ---- What a screen reader hears, once the numbers settle ------------------ */
function Spoken({ chain, on }: { chain: Chain; on: boolean }) {
  const [text, setText] = useState("");
  const line = LINKS.slice(1)
    .map((l) => `${l.name}: ${money(l.key, chain[l.key])}.`)
    .join(" ");
  useEffect(() => {
    if (!on) return;
    const t = window.setTimeout(() => setText(line), 600);
    return () => window.clearTimeout(t);
  }, [line, on]);
  return (
    <p className="sr-only" aria-live="polite">
      {text}
    </p>
  );
}
