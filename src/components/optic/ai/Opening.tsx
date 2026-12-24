"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Transport, useFilm, type Act } from "../film";
import o from "../optic.module.css";
import { Desk, INK_BOX, SHEET_BOX, type Mark, type Shot } from "./desk";
import { PEN, PEN_BOX, penPicture, type Answer } from "./pen";
import s from "./opening.module.css";

/*
 * The opening of /services/ai-automation: an invoice on a desk at night,
 * and a piece of glass on it. The glass is live optics (./lens.ts) over the
 * same pictures the page shows, so it reads whatever it is laid on.
 *
 * On a wide screen the desk stays while two screens pass over it: first the
 * title, then the film, which reads the invoice, checks it against its order
 * and receiving slip, and stops where a person should decide. The glass is
 * the visitor's whenever they reach for it.
 */

/* ---- The film ------------------------------------------------------------ */
const ACTS: readonly Act[] = [
  { key: "inbox", label: "Inbox", beats: 5, delay: (b) => [1000, 1700, 1350, 1350, 2300][b] ?? 1500 },
  { key: "check", label: "Check", beats: 5, delay: (b) => [350, 2100, 1500, 1900, 2900][b] ?? 1500 },
  { key: "approve", label: "Approve", beats: 3, delay: (b) => [500, 4200, 2600][b] ?? 1500 },
];

const at = (on: Mark["on"], x: number, y: number): Mark => ({ on, x, y });
const TOTAL = at(0, 662, 642);
const SHOTS: readonly (readonly Shot[])[] = [
  [
    { fan: "closed", path: [{ to: at(0, 176, 98), ms: 1250 }] },
    { fan: "closed", path: [{ to: at(0, 344, 96), ms: 1500, ease: "read" }] },
    { fan: "closed", path: [{ to: at(0, 502, 184), ms: 950 }] },
    { fan: "closed", path: [{ to: at(0, 650, 182), ms: 800 }] },
    { fan: "closed", path: [{ to: at(0, 462, 384), ms: 850 }, { to: at(0, 462, 442), ms: 700, ease: "read" }, { to: at(0, 662, 590), ms: 800 }] },
    { fan: "closed", path: [{ to: TOTAL, ms: 600 }] },
  ],
  [
    { fan: "closed", path: [{ to: TOTAL, ms: 400 }] },
    { fan: "wide", path: [{ to: at(0, 456, 412), ms: 1350 }] },
    { fan: "wide", path: [{ to: at(1, 456, 538), ms: 1050 }] },
    { fan: "wide", path: [{ to: at(2, 456, 538), ms: 1050 }] },
    { fan: "near", path: [{ to: at(0, 668, 692), ms: 1350 }] },
    { fan: "near", path: [{ to: at(0, 668, 692), ms: 200 }] },
  ],
  [
    { fan: "closed", path: [{ to: "aside", ms: 1350 }], look: at(0, 700, 600) },
    { fan: "closed", path: [{ to: "aside", ms: 200 }], look: at(0, 700, 600) },
    { fan: "closed", path: [{ to: "aside", ms: 200 }], look: at(0, 700, 600) },
    { fan: "closed", path: [{ to: "aside", ms: 200 }], look: at(0, 700, 600) },
  ],
];

/** Once, when the page has just opened: along one line of the invoice and back. */
const GREET = (narrow: boolean): Shot => {
  const far = narrow ? at(0, 664, 186) : at(0, 706, 425);
  return { fan: "closed", path: [{ to: far, ms: 1900 }, { to: far, ms: 420 }, { to: "rest", ms: 2100 }] };
};

/* ---- The pictures -------------------------------------------------------- */
const DIR = "/optic/ai";
const NARROW = "(max-width: 999px)";
const PAPERS = [
  {
    key: "slip",
    alt: "The receiving slip for order PO-4471, stamped December 15: 40, 30 and 120 counted, all three lines complete.",
  },
  { key: "order", alt: "Purchase order PO-4471, for the same three lines: $4,472.50, with no freight on it." },
  {
    key: "invoice",
    alt: "An invoice from Varrow Fasteners to Corlane Supply: number 20417, for order PO-4471. Goods $4,472.50, freight $300.00, total due $4,772.50.",
  },
] as const;

function Paper({ name, alt, high, children }: { name: string; alt?: string; high?: boolean; children?: ReactNode }) {
  const priority = high ? "high" : "low";
  return (
    <div className={s.paper} data-paper={name}>
      <picture>
        <source type="image/avif" srcSet={`${DIR}/sheet-${name}.avif`} />
        {/* Plain images: the glass reads these same elements, so what it shows and what lies under it can never differ. */}
        <img className={s.sheet} src={`${DIR}/sheet-${name}.webp`} alt="" width={1746} height={1476} decoding="async" fetchPriority={priority} draggable={false} />
      </picture>
      <picture>
        <source media={NARROW} srcSet={`${DIR}/ink-${name}-s.webp`} />
        <img
          className={s.ink}
          data-foot={name === "invoice" ? undefined : ""}
          src={`${DIR}/ink-${name}.webp`}
          alt={alt ?? ""}
          width={3400}
          height={name === "invoice" ? 2800 : 864}
          decoding="async"
          fetchPriority={priority}
          draggable={false}
        />
      </picture>
      {children}
    </div>
  );
}

/* ---- The words ----------------------------------------------------------- */
const Said = ({ on, children }: { on: boolean; children: ReactNode }) => (
  <span className={s.said} data-on={on ? "" : undefined}>
    {children}
  </span>
);

export function Opening({ lead, start }: { lead: string; start: string }) {
  const film = useFilm("demo", ACTS, { opening: "finished", between: 1700 });
  const { act, beat, playing, take, seek } = film;
  const [live, setLive] = useState(false);
  const [led, setLed] = useState(false);
  const [chosen, setChosen] = useState<Answer | null>(null);
  if (chosen && act === 2 && beat < 2) setChosen(null);
  const answer: Answer | null = act === 2 && beat >= 2 ? (chosen ?? "yes") : null;

  const open = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const wood = useRef<HTMLImageElement>(null);
  const lamp = useRef<HTMLImageElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const twin = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const desk = useRef<Desk | null>(null);
  const shown = useRef(`0.${ACTS[0].beats}`);
  const hand = useRef(false);
  const drag = useRef(false);

  /* The desk, once: it measures the layout the page already has. */
  useEffect(() => {
    const el = stage.current!;
    const papers = ["invoice", "order", "slip"].map((k) => under.current!.querySelector<HTMLElement>(`[data-paper="${k}"]`)!);
    const d = new Desk(
      {
        stage: el,
        worlds: [under.current!, over.current!],
        wood: wood.current!,
        papers,
        glass: glass.current!,
        canvas: canvas.current!,
        twin: twin.current!,
        pictures: async () => {
          const glow = new Image();
          glow.src = `${DIR}/glow.webp`;
          const set = papers.map((p, i) => ({
            sheet: { image: p.querySelector<HTMLImageElement>(`.${s.sheet}`)!, box: SHEET_BOX },
            ink: { image: p.querySelector<HTMLImageElement>(`.${s.ink}`)!, box: INK_BOX[i] },
          }));
          await Promise.all([glow, wood.current!, lamp.current!, ...set.flatMap((p) => [p.sheet.image, p.ink.image])].map((i) => i.decode()));
          return { desk: wood.current!, lamp: lamp.current!, glow, papers: set };
        },
        onLive: () => setLive(true),
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    desk.current = d;
    d.light();

    // The camera draws back as the title leaves.
    const scroll = () => {
      const t = Math.min(1, Math.max(0, (el.getBoundingClientRect().top - open.current!.getBoundingClientRect().top) / (el.clientHeight * 0.86)));
      d.retreat(t * t * (3 - 2 * t));
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    const ro = new ResizeObserver(() => {
      d.measure();
      scroll();
    });
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => d.watch(e.isIntersecting));
    io.observe(el);
    return () => {
      window.removeEventListener("scroll", scroll);
      ro.disconnect();
      io.disconnect();
      d.dispose();
      desk.current = null;
    };
  }, []);

  /* Each beat is a picture; play after a hand has had the glass sends it back. */
  useEffect(() => {
    const key = `${act}.${beat}`;
    if (key === shown.current && !(playing && hand.current)) return;
    shown.current = key;
    hand.current = false;
    desk.current?.show(SHOTS[act][beat]);
  }, [act, beat, playing]);

  /* The glass is live: it moves once by itself, if nothing else has moved it. */
  const idle = !playing && act === 0 && beat === ACTS[0].beats;
  useEffect(() => {
    if (!live || !idle || window.scrollY > 40 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => {
      if (!hand.current && window.scrollY < 40) desk.current?.show(GREET(window.matchMedia(NARROW).matches));
    }, 900);
    return () => clearTimeout(id);
  }, [live, idle]);

  /* The pen. The page draws the strokes; the glass is given them as a picture. */
  useEffect(() => {
    if (!answer) return desk.current?.write(null);
    let on = true;
    const image = new Image();
    image.onload = () => on && desk.current?.write({ image, box: PEN_BOX });
    image.src = penPicture(answer);
    return () => {
      on = false;
    };
  }, [answer, live]);

  /* The hand. */
  const lead_ = useCallback((e: PointerEvent) => {
    const box = stage.current!.getBoundingClientRect();
    hand.current = true;
    desk.current?.lead(e.clientX - box.left, e.clientY - box.top);
  }, []);
  /** Whether the pointer is over the papers' side of the desk. */
  const beside = (e: PointerEvent) => {
    const paper = under.current?.querySelector<HTMLElement>('[data-paper="invoice"]');
    return !!paper && e.clientX - stage.current!.getBoundingClientRect().left > paper.offsetLeft - 24;
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || !beside(e)) return;
    const onGlass = (e.target as HTMLElement).closest(`.${s.glass}`);
    if (e.pointerType !== "mouse" && !onGlass) return;
    take();
    drag.current = true;
    stage.current!.setPointerCapture(e.pointerId);
    setLed(true);
    lead_(e);
  };
  const move = (e: PointerEvent) => {
    if (drag.current) return lead_(e);
    if (e.pointerType !== "mouse" || playing || !beside(e)) return;
    if (!led) setLed(true);
    lead_(e);
  };
  const up = (e: PointerEvent) => {
    // A tap on the paper brings the glass there.
    if (!drag.current && e.pointerType !== "mouse" && beside(e)) {
      take();
      lead_(e);
    }
    drag.current = false;
  };

  const point = (shot: Shot) => {
    take();
    hand.current = true;
    desk.current?.show(shot);
  };
  /** A value in the sentence. Pointing at it, or pressing it, lays the glass on the place it was read from. */
  const read = (label: string, to: Mark, after = "", fan: Shot["fan"] = "closed") => {
    const shot: Shot = { fan, path: [{ to, ms: 760 }] };
    return (
      <span className={s.whole}>
        <button type="button" className={s.value} onClick={() => point(shot)} onPointerEnter={(e) => e.pointerType === "mouse" && !playing && point(shot)}>
          {label}
        </button>
        {after}
      </span>
    );
  };

  const reply = (a: Answer) => {
    setChosen(a);
    seek(ACTS[2].beats, 2);
  };
  const n = (i: number) => film.beats[i];

  return (
    <section ref={open} className={s.open} aria-labelledby="page-title">
      <div className={s.copy}>
        <h1 id="page-title" className={o.display}>
          Automate <span>the busywork</span> and keep <span>the judgment</span>
        </h1>
        <p className={o.lede}>{lead}</p>
        <div className={o.actions}>
          <Button href={start} arrow>
            Start a project
          </Button>
          <a href="#worth-it" className={o.link}>
            Worth automating?
          </a>
        </div>
      </div>

      <div
        ref={stage}
        className={s.stage}
        data-live={live ? "" : undefined}
        data-led={led && !playing ? "" : undefined}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => (drag.current = false)}
      >
        <div ref={under} className={s.world}>
          <picture>
            <source media={NARROW} type="image/avif" srcSet={`${DIR}/desk-tall.avif`} />
            <source media={NARROW} type="image/webp" srcSet={`${DIR}/desk-tall.webp`} />
            <source type="image/avif" srcSet={`${DIR}/desk-wide.avif`} />
            <img ref={wood} className={s.wood} src={`${DIR}/desk-wide.webp`} alt="" width={2000} height={1250} decoding="async" draggable={false} />
          </picture>
          {PAPERS.map((p) => (
            <Paper key={p.key} name={p.key} alt={p.alt} high={p.key === "invoice"}>
              {p.key === "invoice" && (
                <svg className={s.pen} data-answer={answer ?? undefined} viewBox={`${PEN_BOX[0]} ${PEN_BOX[1]} ${PEN_BOX[2] - PEN_BOX[0]} ${PEN_BOX[3] - PEN_BOX[1]}`} aria-hidden="true">
                  {answer && PEN[answer].map((d) => <path key={d} d={d} pathLength={1} />)}
                </svg>
              )}
            </Paper>
          ))}
        </div>
        <picture>
          <img ref={lamp} className={s.lamp} src={`${DIR}/lamp.webp`} alt="" width={640} height={400} decoding="async" draggable={false} />
        </picture>
        <div ref={over} className={s.world}>
          <div ref={glass} className={s.glass}>
            <picture>
              <source type="image/avif" srcSet={`${DIR}/shade.avif`} />
              <img className={s.shade} src={`${DIR}/shade.webp`} alt="" width={640} height={640} decoding="async" draggable={false} />
            </picture>
            <div className={s.round} aria-hidden="true">
              <div ref={twin} className={s.twin}>
                {PAPERS.map((p) => (
                  <Paper key={p.key} name={p.key} />
                ))}
              </div>
            </div>
            <canvas ref={canvas} className={s.canvas} aria-hidden="true" />
          </div>
        </div>
      </div>

      <div {...film.rootProps} className={s.film} aria-label="One invoice, read, checked and stopped for a person">
        <div className={s.head}>
          <div {...film.listProps} className={s.tabs} aria-label="The three steps">
            {ACTS.map((a, i) => (
              <button key={a.key} {...film.tabProps(i)} className={s.tab}>
                {a.label}
              </button>
            ))}
          </div>
          <Transport film={film} className={s.play} />
        </div>
        <div className={s.panels}>
          <div {...film.panelProps(0)} className={s.panel}>
            <p className={o.headline}>
              <Said on={n(0) >= 1}>
                {read("Varrow Fasteners", at(0, 262, 96))}
              </Said>{" "}
              <Said on={n(0) >= 2}>
                sent invoice {read("20417", at(0, 502, 184))}
              </Said>{" "}
              <Said on={n(0) >= 3}>
                for order {read("PO-4471", at(0, 650, 182), ".")}
              </Said>{" "}
              <Said on={n(0) >= 4}>
                {read("Three lines", at(0, 462, 412))}{" "}
                <span className={s.tie}>and {read("freight", at(0, 662, 590), ",")}</span>
              </Said>{" "}
              <Said on={n(0) >= 5}>
                <span className={s.whole}>{read("$4,772.50", TOTAL)} in all.</span>
              </Said>
            </p>
            <p className={`${o.lede} ${s.quiet}`}>
              <Said on={n(0) >= 5}>Rules go first. A statement that came at 7:12 was filed by one, and no model read it.</Said>
            </p>
          </div>

          <div {...film.panelProps(1)} className={s.panel}>
            <p className={o.title}>
              <Said on={n(1) >= 1}>The goods match on the {read("invoice", at(0, 456, 412), ",", "wide")}</Said>{" "}
              <Said on={n(1) >= 2}>the {read("order", at(1, 456, 538), "", "wide")}</Said>{" "}
              <Said on={n(1) >= 3}>and the {read("receiving slip", at(2, 456, 538), ".", "wide")}</Said>{" "}
              <Said on={n(1) >= 4}>The {read("freight", at(0, 662, 604), "", "near")} is on the invoice alone.</Said>
            </p>
            <p className={`${s.sum} ${o.num}`}>
              <Said on={n(1) >= 4}>$300.00</Said>
            </p>
            <p className={`${o.lede} ${s.quiet}`}>
              <Said on={n(1) >= 5}>It would accept the freight, and it is 68 in 100 sure. It acts alone from 76, so it stops and asks.</Said>
            </p>
          </div>

          <div {...film.panelProps(2)} className={s.panel}>
            <p className={o.title}>
              <Said on={n(2) >= 1}>The accounts manager opened it at 9:32. Varrow charged $300.00 for freight, and order PO-4471 does not mention any.</Said>
            </p>
            <div className={s.answers} data-on={n(2) >= 1 ? "" : undefined}>
              <button type="button" className={s.answer} aria-pressed={answer === "yes"} onClick={() => reply("yes")}>
                Approve the freight
              </button>
              <button type="button" className={s.answer} aria-pressed={answer === "ask"} onClick={() => reply("ask")}>
                Ask Varrow
              </button>
            </div>
            <div className={s.ends} aria-live="polite">
              <p className={o.lede} data-on={answer === "yes" ? "" : undefined} aria-hidden={answer !== "yes"}>
                Approved at 9:41 and posted. It keeps what it learned: freight under $350 from Varrow was agreed on December 12.{" "}
                <Said on={n(2) >= 3}>Next time it will be 77 in 100 sure and still ask, because a mistake here costs more than it may risk alone.</Said>
              </p>
              <p className={o.lede} data-on={answer === "ask" ? "" : undefined} aria-hidden={answer !== "ask"}>
                The question to Varrow is written, and waits for a person to send it. Nothing is paid until they answer.
              </p>
            </div>
          </div>
        </div>
        <p className={`${o.fine} ${s.note}`}>An example invoice. The companies on it are invented.</p>
      </div>
    </section>
  );
}
