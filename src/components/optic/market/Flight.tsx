"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import o from "../optic.module.css";
import { useFilm, type Act } from "../film";
import type { Climb } from "./climb";
import { near, ORDER, SHADES, SPOTS, STAGES, type Box, type Mark } from "./places";
import s from "./flight.module.css";

/*
 * The market from the air. One photograph drawn from public survey data is
 * held behind two scenes: the opening, and the question the market comes
 * down to. Going up to the country is one climb; coming back down, the
 * towns light one after another along the interstate, and pointing at one
 * leaves only its lights on. A shade per town puts its lights out by plain
 * multiplication, so the picture that arrives first is the whole picture.
 */

type Side = { answer: string; says: string; note: { title: string; detail: string }; legend?: string };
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

const DIR = "/optic/austin";
const TALL = "(max-aspect-ratio: 1/1)";

function Shot({ name, shade, eager, className, style }: { name: string; shade?: boolean; eager?: boolean; className?: string; style?: CSSProperties }) {
  const at = (kind: string, ext: string) => `${DIR}/${shade ? `${kind}-${name}` : `${name}-${kind}`}.${ext}`;
  const [tall, wide] = shade ? [{}, {}] : [{ width: 1100, height: 1600 }, { width: 2400, height: 1350 }];
  return (
    <picture>
      <source media={TALL} type="image/avif" srcSet={at("tall", "avif")} {...tall} />
      <source media={TALL} type="image/webp" srcSet={at("tall", "webp")} {...tall} />
      <source type="image/avif" srcSet={at("wide", "avif")} />
      {/* A plain img: the shades lie on the picture point for point, and a resized one would not line up. */}
      <img src={at("wide", "webp")} alt="" className={className} style={style} decoding={eager ? "auto" : "async"} fetchPriority={eager ? "high" : "auto"} draggable={false} {...wide} />
    </picture>
  );
}

const pct = (v: number | string) => (typeof v === "number" ? `${v}%` : v);
/** One place in both compositions: the stylesheet takes the wide or the tall set. */
const box = (b: { wide: Box; tall: Box }) => Object.fromEntries((["wide", "tall"] as const).flatMap((k) => b[k].map((v, i) => [`--${k[0]}${i}`, pct(v)]))) as CSSProperties;
const mark = (k: "w" | "t", m: Mark) => ({ [`--${k}x`]: pct(m.x), [`--${k}y`]: pct(m.y), [`--${k}at`]: pct(m.at) }) as CSSProperties;
const on = (v: boolean | undefined) => (v ? "" : undefined);

/* The first layout pass happens on the server too, where there is nothing to lay out. */
const useBefore = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function Flight({ children, question, country, metro, towns, place }: Props) {
  /* The climb, once it is ready to fly; until then, and wherever it cannot, the photographs cross over instead. */
  const [flies, setFlies] = useState(false);
  const flight = useRef<Climb | null>(null);
  const came = useRef(false);
  const acts = useMemo<Act[]>(
    () => [
      { key: "country", label: country.answer, beats: 1, delay: () => (came.current ? 0 : 420) },
      { key: "metro", label: metro.answer, beats: ORDER.length + 2, delay: (b) => (b === 0 ? (flight.current ? 2300 : 1300) : 230) },
    ],
    [country.answer, metro.answer],
  );
  const film = useFilm("game", acts);
  const { act, beat, playing, take } = film;
  /* The first climb is the page's to make; after it the choice is the visitor's. */
  useEffect(() => {
    if (beat) came.current = true;
    if (playing && act === 0 && beat === acts[0].beats) take();
  }, [act, acts, beat, playing, take]);

  /* Which scene is on: the opening keeps the metro whatever was chosen below it. */
  const [chosen, setChosen] = useState(false);
  /* Set on a tall screen while the picture is held and the words change under it. */
  const [locked, setLocked] = useState(false);
  /* The rest of the pictures wait for the first one. */
  const [more, setMore] = useState(false);
  const scene = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!scene.current || !air.current) return;
    const tall = window.matchMedia(TALL);
    const io = new IntersectionObserver(([e]) => setChosen(e.boundingClientRect.top < window.innerHeight * (tall.matches ? 0.8 : 0.6)), { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    io.observe(scene.current);
    /* Held, the picture's foot stays at seven tenths of the screen. */
    const foot = new IntersectionObserver(([e]) => setLocked(!e.isIntersecting), { rootMargin: "-71% 0px 0px 0px" });
    foot.observe(air.current);
    const load = () => setMore(true);
    const t = document.readyState === "complete" ? window.setTimeout(load, 60) : 0;
    if (!t) window.addEventListener("load", load, { once: true });
    return () => {
      io.disconnect();
      foot.disconnect();
      window.clearTimeout(t);
      window.removeEventListener("load", load);
    };
  }, []);

  const up = chosen && act === 0 && beat >= 1;
  const over = chosen && act === 1;
  const ground = useRef<HTMLDivElement>(null);
  const sky = useRef<HTMLDivElement>(null);
  const now = useRef({ up, over });
  useEffect(() => {
    if (!more || prefersReducedMotion()) return;
    let gone = false;
    const tall = window.matchMedia(TALL);
    const drop = () => {
      flight.current?.end();
      flight.current = null;
      setFlies(false);
    };
    const ready = async () => {
      const { climb } = await import("./climb");
      if (gone || !air.current || !sky.current) return;
      const made = await climb(air.current, sky.current, STAGES[tall.matches ? "tall" : "wide"], `${DIR}/lights.bin`, drop);
      if (gone) return made?.end();
      made?.rest(now.current.up ? 1 : 0);
      flight.current = made;
      setFlies(!!made);
    };
    const t = window.setTimeout(() => ready().catch(() => {}), 300);
    /* The pictures change with the shape of the screen, and the flight was made for these two. */
    tall.addEventListener("change", drop);
    return () => {
      gone = true;
      window.clearTimeout(t);
      tall.removeEventListener("change", drop);
      drop();
    };
  }, [more]);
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
              <div key={side.answer} {...film.panelProps(i)} {...(more ? null : { inert: false, "aria-hidden": undefined })} className={s.side}>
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
                </div>
                {side.legend && <p className={`${o.fine} ${s.legend}`}>{side.legend}</p>}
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
            {more && ORDER.map((l) => <Shot key={l} name={l} shade className={s.shade} style={{ ...box(SHADES[l]), opacity: out(l) ? 1 : 0 }} />)}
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
                  <li key={t} style={{ ...mark("w", wide), ...mark("t", tall) }} data-w={wide.as ?? "up"} data-t={tall.as ?? "up"} data-quiet={[wide.quiet && "wide", tall.quiet && "tall"].filter(Boolean).join(" ") || undefined} data-close={on(tall.y > 70)} data-lit={on(lit(t))} data-only={on(only === t)}>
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
