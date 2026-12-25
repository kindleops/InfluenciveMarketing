"use client";

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import { Transport, useFilm, type Act } from "../film";
import { Plus } from "../Plus";
import o from "../optic.module.css";
import { cost, FATES, inShort, LONGEST, place, SAYS, SIZES, STEPS, TOPICS, Word, type Fate, type Placed, type Rule } from "./counts";
import s from "./counts.module.css";

/*
 * Decide who counts.
 *
 * Twelve questions in a column, and three things sales and marketing have to
 * agree on. Every change re-sorts the column in front of the visitor, and one
 * sentence, always beside the choice, says what the choice costs. The five
 * people who would have bought are lit warm wherever they land, so a rule
 * that turns one away shows it.
 *
 * It is served at rest on a sensible rule. Once it is seen, it shows how that
 * rule was reached, one agreement at a time, and then it is the visitor's.
 *
 * Whatever is chosen, it keeps its size. Every question takes the same room
 * wherever it lands, the three places are there when they are empty, and the
 * sentence stands in the room of the longest one there is.
 */

const ACTS: Act[] = [{ key: "rule", label: "The rule", beats: STEPS.length - 1, delay: (b) => [2800, 2400, 2400][b] }];
const GROUP: Record<Fate, string> = { called: "called today", useful: "sent something useful", declined: "politely declined" };
const found = (q: Placed) => (q.buyer ? (q.fate === "called" ? "Buyer" : "Missed buyer") : q.fate === "called" ? "No sale" : null);

type Spot = { top: number; size: number; color: string };

export function Counts({ children }: { children: ReactNode }) {
  const film = useFilm("counts", ACTS, { opening: "finished" });
  /* The visitor's own rule, from the first thing they choose. */
  const [mine, setMine] = useState<Rule | null>(null);
  const rule = mine ?? STEPS[film.beat];
  const all = place(rule);
  const { said } = cost(rule);

  const { take, run } = film;
  const set = useCallback(
    (part: Partial<Rule>) => {
      take();
      setMine({ ...rule, ...part });
    },
    [rule, take],
  );
  /* On a phone the three choices fold away under the sentence: a tap brings them up, and scrolling on puts them back. */
  const [open, setOpen] = useState(false);
  const fold = useRef<HTMLButtonElement>(null);
  const rows = useRef<HTMLDivElement>(null);
  const close = useCallback(() => {
    if (rows.current?.contains(document.activeElement)) fold.current?.focus({ preventScroll: true });
    setOpen(false);
  }, []);
  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const onScroll = () => Math.abs(window.scrollY - from) > 24 && close();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [close, open]);
  const replay = useCallback(() => {
    setMine(null);
    run(0, 0, STEPS.length - 1);
  }, [run]);

  /* Every row travels from where it was to where it is, and takes its new light on the way. */
  const list = useRef<HTMLUListElement>(null);
  const spots = useRef(new Map<string, Spot>());
  const order = all.map((q) => q.id + q.fate).join();
  useLayoutEffect(() => {
    const still = prefersReducedMotion();
    const before = spots.current;
    const now = new Map<string, Spot>();
    const rows = [...(list.current?.children ?? [])] as HTMLElement[];
    rows.forEach((row, i) => {
      const words = row.firstElementChild as HTMLElement;
      const lift = new DOMMatrixReadOnly(getComputedStyle(row).transform).m42;
      [...row.getAnimations(), ...words.getAnimations()].forEach((a) => a.cancel());
      const css = getComputedStyle(words);
      const spot = { top: row.offsetTop, size: parseFloat(css.fontSize), color: css.color };
      now.set(row.dataset.id!, spot);
      if (still) return;
      const was = before.get(row.dataset.id!);
      const timing = { duration: 820, delay: i * 14, fill: "backwards" as const, easing: "cubic-bezier(0.65, 0, 0.12, 1)" };
      if (!was) {
        if (before.size) row.animate([{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }], { ...timing, easing: "linear" });
        return;
      }
      const from = was.top + lift - spot.top;
      if (Math.abs(from) < 1 && was.size === spot.size) return;
      /* A row is an opaque strip: one on its way up passes over the others, one on its way down passes under. */
      const zIndex = 2 + Math.sign(Math.round(from));
      row.animate([{ transform: `translateY(${from}px)`, zIndex }, { transform: "none", zIndex }], timing);
      words.animate(
        [
          { transform: `scale(${was.size / spot.size})`, color: was.color },
          { transform: "none", color: spot.color },
        ],
        timing,
      );
    });
    spots.current = now;
  }, [order]);

  return (
    <div {...film.rootProps} aria-label="Twelve inquiries and the rule that sorts them" className={`${o.wrap} ${s.instrument}`}>
      <div className={s.intro}>{children}</div>

      <div className={s.decide} data-open={open ? "" : undefined} onKeyDown={(e) => open && e.key === "Escape" && close()}>
        <button
          ref={fold}
          type="button"
          className={s.fold}
          aria-expanded={open}
          aria-controls="counts-rule"
          onClick={() => {
            take();
            setOpen(!open);
          }}
        >
          <span className={s.change}>Change who counts</span>
          <span className={s.now}>
            {inShort(rule).map((x, i) => (
              <Fragment key={x.text}>
                {i > 0 && ", "}
                <span className={s.part}>
                  {x.text}
                  {x.more && <span className={s.or}>{x.more}</span>}
                </span>
              </Fragment>
            ))}
          </span>
          <Plus />
        </button>
        <div ref={rows} id="counts-rule" className={s.rule}>
          <Choice name="size" legend="Company size" options={SIZES} value={rule.size} onChoose={(size) => set({ size })} />
          <Choice name="say" legend="The person" options={SAYS} value={rule.say} onChoose={(say) => set({ say })} />
          <Choice name="topic" legend="Asked about" options={TOPICS} value={rule.ours} onChoose={(ours) => set({ ours })} />
        </div>
        <p className={s.cost} data-room={LONGEST} aria-live={mine ? "polite" : "off"} aria-atomic="true">
          <span className={s.said}>
            {/* Who is reached, and what it costs, each on a line of its own: from rule to rule only the words that change are changed. */}
            {said.map((t, n) => (
              <span key={n}>
                {t.split(" ").map((w, i) => (
                  <Fragment key={`${i} ${w}`}>
                    <span>{w}</span>{" "}
                  </Fragment>
                ))}
              </span>
            ))}
          </span>
        </p>
      </div>

      <div className={s.twelve}>
        <Transport film={mine ? { ...film, playing: false, ended: true, toggle: replay } : film} className={s.transport} />
        <ul ref={list} role="list">
          {FATES.flatMap((f) => {
            const rows = all.filter((q) => q.fate === f);
            return [
              <li key={f} data-id={f} className={s.group}>
                <span>
                  {`${rows.length ? Word(rows.length) : "None"} ${GROUP[f]}`}
                </span>
              </li>,
              ...rows.map((q) => (
                <li key={q.id} data-id={q.id} data-fate={f} data-buyer={q.buyer ? "" : undefined} className={s.row}>
                  <p className={s.asked}>{q.asked}</p>
                  <p className={s.from}>
                    {q.from}
                    {q.people > 0 && `, ${q.people.toLocaleString("en-US")} people`}
                  </p>
                  {q.at && <span className={`${s.at} ${o.num}`}>{q.at}</span>}
                  {found(q) && <span className={s.found}>{found(q)}</span>}
                </li>
              )),
            ];
          })}
        </ul>
        <p className={`${o.small} ${s.how}`}>
          Whoever meets all three is called, in the order they wrote. Whoever misses one is sent something useful. Calls start at 9:30, two at a time, and each takes 30 minutes with 10 to write it up.
        </p>
      </div>
    </div>
  );
}

function Choice<T extends string | number | boolean>({
  name,
  legend,
  options,
  value,
  onChoose,
}: {
  name: string;
  legend: string;
  options: { value: T; label: string; more?: string }[];
  value: T;
  onChoose: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-labelledby={`counts-${name}`} className={s.choice}>
      <span id={`counts-${name}`} className={s.legend}>
        {legend}
      </span>
      <div className={s.options}>
        {options.map((x) => (
          <label key={String(x.value)}>
            <input type="radio" name={`counts-${name}`} checked={x.value === value} onChange={() => onChoose(x.value)} />
            <span data-word={x.label} data-more={x.more && ` ${x.more}`}>
              {x.label}
              {x.more && <span className={s.more}>{` ${x.more}`}</span>}
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
