"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import o from "../optic.module.css";
import { useFilm, type Act } from "../film";
import type { Climb } from "./climb";
import { near, ORDER, SHADES, SPOTS, STAGES, type Box, type Mark } from "./places";
import { DIR, Shot, TALL } from "./Shot";
import s from "./flight.module.css";

/*
 * The market from the air. One photograph drawn from public survey data is
 * held behind two scenes: the opening, and the question the market comes
 * down to. Going up to the country is one climb; coming back down, the
 * towns light one after another along the interstate, and pointing at one
 * leaves only its lights on. A shade per town puts its lights out by plain
 * multiplication, so the picture that arrives first is the whole picture.
 * Everything the second scene needs waits for the first move towards it.
 */

type Side = { answer: string; says: string; note: { title: string; detail: string }; legend: string };
type Props = {
  /** The opening's words. */
  children: ReactNode;
  question: string;
  country: Side;
  metro: Side;
  /** The towns, as the market names them. */
  towns: string[];
  /** The one place named on the picture of the country. */
  place: string;
};

/* Which of the two compositions this screen takes. The server cannot know, and nothing it draws depends on it. */
const turned = (then: () => void) => {
  const q = window.matchMedia(TALL);
  q.addEventListener("change", then);
  return () => q.removeEventListener("change", then);
};
const useKind = () =>
  useSyncExternalStore<"wide" | "tall" | null>(
    turned,
    () => (window.matchMedia(TALL).matches ? "tall" : "wide"),
    () => null,
  );
/** Somebody who has asked their browser to spare the line gets the pictures and no flight. */
const thrifty = () => !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

const pct = (v: number | string) => (typeof v === "number" ? `${v}%` : v);
/** One place in both compositions: the stylesheet takes the wide or the tall set. */
const box = (b: { wide: Box; tall: Box }) => Object.fromEntries((["wide", "tall"] as const).flatMap((k) => b[k].map((v, i) => [`--${k[0]}${i}`, pct(v)]))) as CSSProperties;
const mark = (k: "w" | "t", m: Mark) => ({ [`--${k}x`]: pct(m.x), [`--${k}y`]: pct(m.y), [`--${k}at`]: pct(m.at) }) as CSSProperties;
const on = (v: boolean | undefined) => (v ? "" : undefined);

/* The first layout pass happens on the server too, where there is nothing to lay out. */
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Flight({ children, question, country, metro, towns, place }: Props) {
  const kind = useKind();
  /* The visitor has moved: the rest of the pictures may come. */
  const [more, setMore] = useState(false);
  /* The country can be shown. */
  const [shown, setShown] = useState(false);
  /* The climb, once it is ready to fly; until then, and wherever it cannot, the photographs cross over instead. */
  const [flies, setFlies] = useState(false);
  /* It is known whether it flies. */
  const [known, setKnown] = useState(false);
  const flight = useRef<Climb | null>(null);
  const came = useRef(false);
  const acts = useMemo<Act[]>(
    () => [
      /* The first climb waits a moment for the flight, not for ever. */
      { key: "country", label: country.answer, beats: 1, delay: () => (came.current ? 0 : known ? 420 : 1500) },
      { key: "metro", label: metro.answer, beats: ORDER.length + 2, delay: (b) => (b === 0 ? (flight.current ? 2300 : 1300) : 230) },
    ],
    [country.answer, known, metro.answer],
  );
  /* The first climb is the page's to make; after it the choice is the visitor's, and no second act follows by itself. */
  const film = useFilm("game", acts, { between: 2 ** 31 - 1 });
  const { act, beat, playing, take } = film;
  useEffect(() => {
    if (beat) came.current = true;
    if (playing && act === 0 && beat === acts[0].beats) take();
  }, [act, acts, beat, playing, take]);

  /* Which scene is on: the opening keeps the metro whatever was chosen below it. */
  const [chosen, setChosen] = useState(false);
  /* Set on a tall screen while the picture is held and the words change under it. */
  const [locked, setLocked] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!scene.current || !kind) return;
    /* On from the moment the scene's head passes a line on the screen, and off below it, also after a jump from the foot of the page to the top. */
    const io = new IntersectionObserver(([e]) => setChosen(e.isIntersecting), { rootMargin: `100000px 0px ${kind === "tall" ? "-20%" : "-40%"} 0px` });
    io.observe(scene.current);
    return () => io.disconnect();
  }, [kind]);
  useEffect(() => {
    if (!scene.current || !line.current) return;
    /* The line stands where the picture is caught, and leaves the screen as it is. */
    const held = new IntersectionObserver(([e]) => setLocked(!e.isIntersecting && e.boundingClientRect.top < 0));
    held.observe(line.current);
    /* The first move, or a page opened on the scene itself; where data is spared, the scene itself. */
    const move = () => setMore(true);
    const landed = new IntersectionObserver(([e]) => e.isIntersecting && move(), { rootMargin: "0px 0px -2px 0px" });
    landed.observe(scene.current);
    if (!thrifty()) window.addEventListener("scroll", move, { once: true, passive: true });
    return () => {
      held.disconnect();
      landed.disconnect();
      window.removeEventListener("scroll", move);
    };
  }, []);

  const up = chosen && shown && act === 0 && beat >= 1;
  const over = chosen && act === 1;
  const ground = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const now = useRef({ up, over });
  /* Made for one shape of screen, and made again when a tablet is turned: the browser takes other pictures then. */
  useEffect(() => {
    if (!more || !kind) return;
    let gone = false;
    const drop = () => {
      flight.current?.end();
      flight.current = null;
      setFlies(false);
    };
    const ready = async () => {
      const shots = [...air.current!.querySelectorAll("img")];
      for (let i = 0; i < 60 && !shots.every((x) => x.currentSrc.includes(kind)); i++) await new Promise((r) => window.setTimeout(r, 50));
      if (gone) return;
      /* A browser may refuse to decode ahead of time. That is no reason to hide a picture that has come. */
      const nation = shots.find((x) => x.currentSrc.includes("nation"))!;
      await nation.decode().catch((e) => {
        if (!nation.naturalWidth) throw e;
      });
      if (gone) return;
      setShown(true);
      if (thrifty() || prefersReducedMotion()) return;
      const { climb } = await import("./climb");
      if (gone || !air.current || !sky.current) return;
      const made = await climb(air.current, sky.current, STAGES[kind], `${DIR}/lights.bin`, drop);
      /* Too late for the first change: let the photographs finish crossing over before it takes their place. */
      if (now.current.up) await new Promise((r) => window.setTimeout(r, 1500));
      if (gone) return made?.end();
      made?.rest(now.current.up ? 1 : 0);
      flight.current = made;
      setFlies(!!made);
    };
    ready()
      .catch(() => {})
      .finally(() => !gone && setKnown(true));
    return () => {
      gone = true;
      drop();
    };
  }, [kind, more]);
  useBefore(() => {
    now.current = { up, over };
    flight.current?.go(up ? 1 : 0, over);
  }, [over, up]);

  /* One town alone: the one pointed at, or the one held by a press. */
  const [held, setHeld] = useState<string | null>(null);
  const [at, setAt] = useState<string | null>(null);
  const only = over ? (at ?? held) : null;
  const lit = (town: string) => {
    if (!over) return true;
    if (only) return SPOTS[only].layer === SPOTS[town].layer;
    return beat > ORDER.indexOf(SPOTS[town].layer) + 1;
  };
  const out = (layer: string) => !lit(towns.find((t) => SPOTS[t].layer === layer)!);
  const hold = (t: string | null) => {
    take();
    setHeld((h) => (h === t ? null : t));
    setAt(null);
  };
  /* Pointing at the picture itself finds the nearest town on it. */
  const find = (e: PointerEvent<HTMLDivElement>) => {
    const r = ground.current!.getBoundingClientRect();
    return near(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100, r.width > r.height ? "wide" : "tall");
  };

  return (
    <section className={s.flight} data-up={on(up)} data-over={on(over)} data-flies={on(flies)} data-locked={on(locked)} data-scene={chosen ? "choice" : "opening"}>
      <i ref={line} className={s.line} aria-hidden="true" />
      <div className={`${o.wrap} ${s.open}`}>{children}</div>
      <div ref={scene} className={s.second}>
        <div {...film.rootProps} aria-labelledby="game-title" className={`${o.wrap} ${s.choose}`}>
          <h2 id="game-title" className={`${o.title} ${s.question}`}>
            {question}
          </h2>
          <div {...film.listProps} aria-labelledby="game-title" className={s.answers}>
            {[country, metro].map((side, i) => (
              <button key={side.answer} {...film.tabProps(i)} className={o.display}>
                {side.answer}
              </button>
            ))}
          </div>
          <div className={s.sides}>
            {[country, metro].map((side, i) => (
              /* Until script arrives both answers are open to every reader. */
              <div key={side.answer} {...film.panelProps(i)} {...(kind ? null : { inert: false, "aria-hidden": undefined })} className={s.side}>
                <noscript>
                  <p className={o.title}>{side.answer}</p>
                  {side === country && <Shot name="nation" />}
                </noscript>
                <p className={o.lede}>{side.says}</p>
                {side === metro && (
                  <ul className={s.towns} role="list" aria-label="Towns along the corridor" onPointerLeave={() => setAt(null)} onKeyDown={(e) => e.key === "Escape" && (setHeld(null), setAt(null))}>
                    {ORDER.flatMap((l) => towns.filter((t) => SPOTS[t].layer === l)).map((t) => (
                      <li key={t}>
                        <button type="button" aria-pressed={held === t} data-lit={on(lit(t))} onPointerEnter={(e) => e.pointerType === "mouse" && setAt(t)} onFocus={(e) => e.currentTarget.matches(":focus-visible") && setAt(t)} onBlur={() => setAt(null)} onClick={() => hold(t)}>
                          {t}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className={s.note}>
                  <h3 className={o.sub}>{side.note.title}</h3>
                  <p className={o.small}>{side.note.detail}</p>
                  <p className={`${o.fine} ${s.legend}`}>{side.legend}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={s.hold}>
        <div
          ref={air}
          className={s.air}
          aria-hidden="true"
          data-near={on(over && !!at)}
          onPointerMove={(e) => over && beat >= acts[1].beats && e.pointerType === "mouse" && setAt(find(e))}
          onPointerLeave={() => setAt(null)}
          onPointerUp={(e) => {
            const t = over ? find(e) : null;
            if (t) hold(t);
          }}
        >
          <div ref={ground} className={s.frame} data-shot="metro">
            <Shot name="metro" eager />
            {more && (act === 1 || !thrifty()) && ORDER.map((l) => <Shot key={l} name={l} shade className={s.shade} style={{ ...box(SHADES[l]), opacity: out(l) ? 1 : 0 }} />)}
          </div>
          {more && (
            <div className={s.frame} data-shot="nation">
              <Shot name="nation" />
            </div>
          )}
          <div ref={sky} className={s.sky} />
          <div className={s.frame} data-shot="names">
            <ul className={s.names}>
              {towns.map((t) => {
                const { wide, tall } = SPOTS[t];
                return (
                  <li key={t} style={{ ...mark("w", wide), ...mark("t", tall) }} data-w={wide.as ?? "up"} data-t={tall.as ?? "up"} data-quiet={[wide.quiet && "wide", tall.quiet && "tall"].filter(Boolean).join(" ") || undefined} data-close={on(tall.y > 70)} data-heart={on(t === place)} data-lit={on(lit(t))} data-only={on(only === t)}>
                    <span>{t}</span>
                  </li>
                );
              })}
            </ul>
            <p className={s.here}>{place}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
