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
 * Press a figure and the number that makes it is in hand. On a phone the
 * same rate opens in a dock under the thumb, with the answer.
 *
 * All five are in the HTML. Once, when it is first seen, the chain works
 * itself out: a copy of each figure falls to the row below and closes, with
 * its rate, from a hundred to its place, by the same sum the reader is about
 * to run. Then one dot is moved and put back, the figures following it, and
 * the chain is the reader's. Any touch ends the performance.
 */

const ACTS: readonly Act[] = [
  { key: "chain", label: "The chain", beats: 5, delay: (b) => [360, 700, 700, 820, 760][b] ?? 0 },
  { key: "hand", label: "One rate, moved and put back", beats: 3, delay: (b) => [760, 300, 1040][b] ?? 0 },
];
const REST = ACTS[0].beats;
/* The rate the second act moves, and how far: two in five, the best of the report's worked close rates. */
const MOVED: Key = "won";
const REACH = 40;

/* Leaves slowly, lands softly. */
const inOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const span = (p: number, from: number, to: number) => inOut(Math.min(1, Math.max(0, (p - from) / (to - from))));

/** How far the beat in hand has run, 0 to 1. */
function useBeat(act: number, beat: number, on: boolean) {
  const [at, setAt] = useState({ act: 0, beat: REST, p: 1 });
  useEffect(() => {
    if (!on || beat >= ACTS[act].beats || (act === 0 && beat === 0)) return;
    const ms = ACTS[act].delay(beat);
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      setAt({ act, beat, p });
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [act, beat, on]);
  return at.act === act && at.beat === beat ? at.p : 0;
}

export function Opening({ children }: { children: ReactNode }) {
  const { v, raw, shown, chain, changed, reset } = useNumbers();
  const film = useFilm("chain", ACTS, { opening: "finished", between: 480 });
  const [mine, setMine] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const uid = useId();
  const from = useRef<HTMLElement | null>(null);
  const running = film.playing && !mine;
  const hand = running && film.act === 1;
  const step = running && !hand ? film.beat : REST;
  const p = useBeat(film.act, film.beat, running);
  const fall = span(p, 0, 0.62);
  const close = span(p, 0.42, 1);
  /* Out, held a moment, back. */
  const lent = hand ? [inOut(p), 1, 1 - inOut(p)][film.beat] ?? 0 : 0;
  const lentValues = { ...v, [MOVED]: v[MOVED] + (REACH - v[MOVED]) * lent };

  /* The reader's hand ends the performance on its last frame. */
  const take = () => {
    if (mine) return;
    setMine(true);
    film.seek(REST);
  };

  /* A rate as it stands: at a hundred until its turn, on its way during it. */
  const rate = (k: Key) => (hand ? lentValues[k] : step > madeBy(k) ? shown[k] : step === madeBy(k) ? 100 + (v[k] - 100) * close : 100);
  /* Whether it is on its way just now: its number is then drawn, not typed. */
  const moving = (k: Key) => running && (hand ? k === MOVED && film.beat < ACTS[1].beats : step === madeBy(k));
  /* The share of the figure above that carries on into this one. */
  const share = (keys: Key[], at = rate) => {
    const n = keys.reduce((x, k) => x * (at(k) / 100), 100);
    return fmt(running ? Math.round(n) : Math.round(n * 100) / 100);
  };
  const whole = work(v);
  const figure = (i: number): number => {
    const key = LINKS[i].key;
    if (!running) return chain[key];
    if (hand) return work(lentValues)[key];
    if (step !== i) return whole[key];
    return MAKES[i].reduce((n, k) => n * (rate(k) / 100), whole[LINKS[i - 1].key]);
  };
  const rest = LINKS.map((l, i) => (i === 0 ? `$${raw.deal}` : money(l.key, whole[l.key])));
  /*
   * The figures keep one size, set by the longest of them, and each its own
   * final width. While a line is held they may have to shrink; they grow
   * again only once it is let go, so nothing runs into the hand.
   */
  const [least, setLeast] = useState<readonly number[] | null>(null);
  const hold = (held: boolean) => setLeast(held ? rest.map(ems) : null);
  const widths = Object.fromEntries(rest.map((t, i) => [`--w${i + 1}`, Math.max(ems(t), least?.[i] ?? 0).toFixed(3)])) as CSSProperties;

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
          <div {...film.rootProps} tabIndex={-1} className={s.chain} data-plate="" data-phase={(running && step >= REST) || film.ended || film.still || mine ? "b" : "a"} aria-label="What a click is worth, worked out from one engagement">
            <p className={s.hint} data-off={running && !hand ? "" : undefined}>
              {changed ? (
                <button
                  type="button"
                  onClick={(e) => {
                    /* The button goes with the change it undoes; the keyboard stays where it was. */
                    e.currentTarget.closest<HTMLElement>("#chain")?.focus({ preventScroll: true });
                    reset();
                  }}
                >
                  Back to the example
                </button>
              ) : (
                "Change any figure"
              )}
            </p>
            <ol role="list" className={s.links}>
              {LINKS.map((l, i) => {
                const turn = running && !hand && i > 0 && step === i;
                const waiting = running && step < i;
                const makes = MAKES[i];
                const next = MAKES[i + 1];
                return (
                  <li key={l.key} className={s.link} data-on={open === i ? "" : undefined} style={{ "--w": `var(--w${i + 1})`, "--wn": `var(--w${Math.min(i + 2, LINKS.length)})` } as CSSProperties}>
                    <p className={s.name} data-off={waiting || (turn && close < 0.7) ? "" : undefined}>
                      {i === 0 ? <label htmlFor={`${uid}-deal`}>{l.name}</label> : l.name}
                    </p>
                    <button
                      type="button"
                      className={s.step}
                      /* On a phone the figure falls through this line: it is written once the figure has gone by. */
                      data-off={waiting || (turn && fall < 0.92) ? "" : undefined}
                      data-held={hand && makes?.includes(MOVED) ? "" : undefined}
                      aria-label={makes ? `${share(makes, (k) => v[k])} of every 100. Change what makes this figure` : `Change ${l.name.toLowerCase()}`}
                      onClick={(e) => show(i, e.currentTarget)}
                    >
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
                      {i === 0 ? (
                        <span className={s.lit}>
                          <span aria-hidden="true">$</span>
                          <Field k="deal" id={`${uid}-deal`} named take={take} className={s.big} />
                        </span>
                      ) : (
                        /* Pressing a figure puts the number that makes it in the reader's hand. */
                        <label
                          htmlFor={`${uid}-${makes[0]}`}
                          className={s.lit}
                          data-off={waiting ? "" : undefined}
                          style={turn ? ({ "--up": (1 - fall).toFixed(4) } as CSSProperties) : undefined}
                          onClick={(e) => (e.currentTarget.control as HTMLInputElement | null)?.select()}
                        >
                          {money(l.key, figure(i))}
                        </label>
                      )}
                    </p>
                    {i === 0 && (
                      <div className={s.whole}>
                        <Track k="deal" take={take} hold={hold} className={s.track} />
                      </div>
                    )}
                    {next && (
                      <div className={s.rates} data-off={running && step < i + 1 ? "" : undefined}>
                        {next.map((k) => (
                          <div key={k} className={s.rate} data-held={hand && k === MOVED ? "" : undefined}>
                            <Sentence k={k} id={`${uid}-${k}`} count={moving(k) ? Math.round(rate(k)) : undefined} take={take} className={s.field} numClass={s.num} />
                            <Track k={k} at={running ? rate(k) : undefined} take={take} hold={hold} className={s.track} />
                          </div>
                        ))}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>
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
