"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { prefersReducedMotion } from "@/lib/motion";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { byHand, Transport, useFilm, type Act } from "../film";
import o from "../optic.module.css";
import { Desk, INK_BOX, SHEET_BOX, type Mark, type Shot } from "./desk";
import type { Paper as Glazed } from "./lens";
import { PEN, PEN_BOX, penPicture, type Answer } from "./pen";
import s from "./opening.module.css";

/*
 * The opening of /services/ai-automation: an invoice on a desk at night,
 * and a piece of glass on it. The glass is live optics (./lens.ts) over the
 * same pictures the page shows, so it reads whatever it is laid on.
 *
 * On a wide screen the desk stays while two screens pass over it: first the
 * title, then the film, which reads the invoice, checks it against its order
 * and receiving slip, and stops where a person should decide. On a narrow one
 * the words stand over the foot of the desk and take only the room they have
 * used, so the desk always has the rest. The glass is the visitor's whenever
 * they reach for it.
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
    { fan: "low", path: [{ to: at(0, 462, 384), ms: 850 }, { to: at(0, 462, 442), ms: 700, ease: "read" }, { to: at(0, 662, 590), ms: 800 }] },
    { fan: "low", path: [{ to: TOTAL, ms: 600 }] },
  ],
  [
    { fan: "low", path: [{ to: TOTAL, ms: 400 }] },
    { fan: "wide", path: [{ to: at(0, 456, 426), ms: 1350 }] },
    { fan: "wide", path: [{ to: at(1, 456, 538), ms: 1050 }] },
    { fan: "wide", path: [{ to: at(2, 456, 538), ms: 1050 }] },
    { fan: "near", path: [{ to: at(0, 668, 692), ms: 1350 }] },
    { fan: "near", path: [{ to: at(0, 668, 692), ms: 200 }] },
  ],
  [
    { fan: "low", path: [{ to: "aside", ms: 1350 }], look: at(0, 700, 600) },
    { fan: "low", path: [{ to: "aside", ms: 200 }], look: at(0, 700, 600) },
    { fan: "low", path: [{ to: "aside", ms: 200 }], look: at(0, 700, 600) },
    { fan: "low", path: [{ to: "aside", ms: 200 }], look: at(0, 700, 600) },
  ],
];

/** Once, when the page has just opened: to the start of a line of the invoice, and along it to the price. */
const PRICE = at(0, 556, 412);
const GREET: Shot = { fan: "closed", title: true, path: [{ to: at(0, 246, 412), ms: 1500 }, { to: PRICE, ms: 2800, ease: "read" }] };
/** The title again, after the film has had the glass. */
const TITLE: Shot = { fan: "closed", title: true, path: [{ to: PRICE, ms: 1300 }] };

/* ---- The pictures -------------------------------------------------------- */
const DIR = "/optic/ai";
const NARROW = "(max-width: 62.4375em)";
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

/** `wait`: the two papers under the invoice hold back their pictures until the page has been painted. */
function Paper({ name, alt, wait, children }: { name: (typeof PAPERS)[number]["key"]; alt?: string; wait: boolean; children?: ReactNode }) {
  const first = name === "invoice";
  const load = { loading: first ? undefined : "lazy", decoding: "async", fetchPriority: first ? "high" : "low", draggable: false } as const;
  return (
    <div className={s.paper} data-paper={name} data-wait={wait && !first ? "" : undefined}>
      <picture>
        <source type="image/avif" srcSet={`${DIR}/sheet-${name}.avif`} />
        {/* Plain images: the glass reads these same elements, so what it shows and what lies under it can never differ. */}
        <img className={s.sheet} {...load} src={`${DIR}/sheet-${name}.webp`} alt="" width={1746} height={1476} />
      </picture>
      <picture>
        {name === "slip" && <source media={NARROW} type="image/avif" srcSet={`${DIR}/ink-${name}-s.avif`} />}
        <source media={NARROW} srcSet={`${DIR}/ink-${name}-s.webp`} />
        {name === "slip" && <source type="image/avif" srcSet={`${DIR}/ink-${name}.avif`} />}
        {/* The glass doubles the print: a fine screen, or a very wide one, needs the largest. */}
        {first && <source media="(max-width: 1799px) and (max-resolution: 1.3dppx)" srcSet={`${DIR}/ink-${name}-m.webp`} />}
        <img className={s.ink} data-foot={first ? undefined : ""} {...load} src={`${DIR}/ink-${name}.webp`} alt={alt ?? ""} width={3400} height={first ? 2800 : 864} />
      </picture>
      {children}
    </div>
  );
}

/* ---- The words ----------------------------------------------------------- */
const Said = ({ on, children }: { on: boolean; children: ReactNode }) => (
  <span className={s.said} data-said="" data-on={on ? "" : undefined}>
    {children}
  </span>
);

/** One paper as the glass is given it: the elements the page itself shows. */
const lens = (paper: HTMLElement, i: number): Glazed => ({
  sheet: { image: paper.querySelector<HTMLImageElement>(`.${s.sheet}`)!, box: SHEET_BOX },
  ink: { image: paper.querySelector<HTMLImageElement>(`.${s.ink}`)!, box: INK_BOX[i] },
});
const decoded = (...images: HTMLImageElement[]) => Promise.all(images.map((i) => i.decode()));

export function Opening({ lead, start, children }: { lead: string; start: string; children?: ReactNode }) {
  // On a narrow screen the words stand at the film's foot, so it waits until more of it is in view.
  const narrow = useMediaQuery(NARROW);
  const film = useFilm("demo", ACTS, { opening: "finished", between: 1700, starts: narrow ? 0.8 : 0.55 });
  const { act, beat, playing, take, seek } = film;
  const [live, setLive] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [led, setLed] = useState(false);
  const [chosen, setChosen] = useState<Answer | null>(null);
  /** A finger took the glass out of the film: the words stay as they are, or they would rise under it. */
  const [touched, setTouched] = useState(false);
  if (touched && playing) setTouched(false);
  if (chosen && act === 2 && beat < 2) setChosen(null);
  const answer: Answer | null = act === 2 && beat >= 2 ? (chosen ?? "yes") : null;
  /** The papers under the invoice are sent for once the page has been painted, or when the film sets off. */
  const pile = loaded || playing || act > 0;

  const open = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const over = useRef<HTMLDivElement>(null);
  const wood = useRef<HTMLImageElement>(null);
  const lamp = useRef<HTMLImageElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const twin = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const desk = useRef<Desk | null>(null);
  const shown = useRef(`0.${ACTS[0].beats}`);
  /** The film's picture, once it has shown one; and whether the title is in view, which has its own. */
  const filmed = useRef<Shot | null>(null);
  const titled = useRef(false);
  const greeted = useRef(false);
  const hand = useRef(false);
  const drag = useRef(false);
  /** The value under the mouse. */
  const aimed = useRef<string | null>(null);
  /** Where a finger came down, before it is known what it wants, and how far the glass was from it. */
  const press = useRef<{ x: number; y: number; dx: number; dy: number } | null>(null);

  /**
   * On a narrow screen the words stand over the foot of the desk, and what has not been said is sunk below them:
   * the desk has all the height they do not use, and nothing after the film ever moves.
   */
  const settle = useCallback(() => {
    const box = words.current;
    // A late frame, after the visitor has gone to another page.
    if (!box || !stage.current) return;
    const overlaid = getComputedStyle(box).getPropertyValue("--pan").trim() === "1";
    let used = 0;
    for (const panel of box.querySelectorAll<HTMLElement>("[role=tabpanel]")) {
      const top = panel.getBoundingClientRect().top;
      const said = panel.dataset.on === undefined ? [] : [...panel.querySelectorAll("[data-said][data-on]")];
      // The last line, and the rule under a value in it.
      const tall = said.length ? Math.ceil(Math.max(...said.map((e) => e.getBoundingClientRect().bottom - top))) + 4 : 0;
      used = Math.max(used, tall);
      panel.style.setProperty("--sunk", overlaid ? `${Math.max(0, panel.offsetHeight - tall)}px` : "0px");
    }
    desk.current?.under(overlaid ? stage.current.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + used + 20 : 0);
  }, []);

  /* The desk, once: it measures the layout the page already has. */
  useEffect(() => {
    const el = stage.current!;
    const papers = PAPERS.map((p) => under.current!.querySelector<HTMLElement>(`[data-paper="${p.key}"]`)!).reverse();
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
          const invoice = lens(papers[0], 0);
          await decoded(glow, wood.current!, lamp.current!, invoice.sheet.image, invoice.ink.image);
          return { desk: wood.current!, lamp: lamp.current!, glow, papers: [invoice] };
        },
        onLive: setLive,
      },
      prefersReducedMotion(),
    );
    desk.current = d;
    settle();
    d.light();

    // The camera draws back as the title leaves; when it comes back, so does its picture.
    const wide = window.matchMedia(NARROW);
    titled.current = !wide.matches;
    const scroll = () => {
      if (!open.current) return;
      const t = Math.min(1, Math.max(0, (el.getBoundingClientRect().top - open.current.getBoundingClientRect().top) / (el.clientHeight * 0.86)));
      d.retreat(t * t * (3 - 2 * t));
      const title = !wide.matches && t < (titled.current ? 0.18 : 0.1);
      if (title === titled.current) return;
      titled.current = title;
      if (filmed.current) d.show(title ? TITLE : filmed.current);
    };
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    const ro = new ResizeObserver(() => {
      d.measure();
      settle();
      scroll();
    });
    ro.observe(el);
    ro.observe(words.current!);
    const io = new IntersectionObserver(([e]) => d.watch(e.isIntersecting));
    io.observe(el);
    return () => {
      window.removeEventListener("scroll", scroll);
      ro.disconnect();
      io.disconnect();
      d.dispose();
      desk.current = null;
    };
  }, [settle]);

  /* The order and the slip: nothing on the first screen shows them, so they never hold it up. */
  useEffect(() => {
    let id = 0;
    const soon = () => {
      id = window.setTimeout(() => setLoaded(true), 250);
    };
    if (document.readyState === "complete") soon();
    else window.addEventListener("load", soon, { once: true });
    return () => {
      window.removeEventListener("load", soon);
      window.clearTimeout(id);
    };
  }, []);
  useEffect(() => {
    if (!pile) return;
    const papers = [1, 2].map((i) => lens(under.current!.querySelector<HTMLElement>(`[data-paper="${PAPERS[2 - i].key}"]`)!, i));
    desk.current?.pile(decoded(...papers.flatMap((p) => [p.sheet.image, p.ink.image])).then(() => papers));
  }, [pile]);

  /* Each beat is a picture; play after a hand has had the glass sends it back. */
  useLayoutEffect(settle, [settle, act, beat, answer, playing, touched]);
  useEffect(() => {
    const key = `${act}.${beat}`;
    if (key === shown.current && !(playing && hand.current)) return;
    shown.current = key;
    hand.current = false;
    filmed.current = SHOTS[act][beat];
    if (!titled.current) desk.current?.show(filmed.current);
  }, [act, beat, playing]);

  /* The glass is live: it moves once by itself, if nothing else has moved it. */
  const idle = !playing && act === 0 && beat === ACTS[0].beats;
  useEffect(() => {
    if (!live || !idle || greeted.current || window.scrollY > 40 || prefersReducedMotion()) return;
    const id = window.setTimeout(() => {
      if (hand.current || window.scrollY > 40) return;
      greeted.current = true;
      desk.current?.show(GREET);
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
  }, [answer]);

  /*
   * The hand. A mouse has the glass for as long as it is over the papers. A
   * finger has it once it has gone sideways, and then the glass keeps its
   * place beside the finger; a finger that goes up or down scrolls the page.
   */
  const place = (e: PointerEvent) => {
    const box = stage.current!.getBoundingClientRect();
    return { x: e.clientX - box.left, y: e.clientY - box.top };
  };
  const bring = (x: number, y: number) => {
    hand.current = true;
    desk.current?.lead(x, y);
  };
  const hold = (e: PointerEvent) => {
    take();
    setTouched(e.pointerType !== "mouse");
    drag.current = true;
    stage.current!.setPointerCapture(e.pointerId);
  };
  /** Whether the pointer is over the papers' side of the desk. */
  const beside = (e: PointerEvent) => {
    const paper = under.current?.querySelector<HTMLElement>('[data-paper="invoice"]');
    return !!paper && place(e).x > paper.offsetLeft - 24;
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || !beside(e)) return;
    const { x, y } = place(e);
    if (e.pointerType === "mouse") {
      hold(e);
      setLed(true);
      return bring(x, y);
    }
    const g = desk.current?.at ?? { x, y };
    press.current = { x, y, dx: g.x - x, dy: g.y - y };
  };
  const move = (e: PointerEvent) => {
    const { x, y } = place(e);
    const from = press.current;
    if (from && !drag.current) {
      const across = Math.abs(x - from.x);
      if (across < 8 || across < Math.abs(y - from.y)) return;
      hold(e);
    }
    if (drag.current) return bring(x + (from?.dx ?? 0), y + (from?.dy ?? 0));
    if (!byHand(e) || playing || !beside(e)) return;
    if (!led) setLed(true);
    bring(x, y);
  };
  const up = (e: PointerEvent) => {
    const { x, y } = place(e);
    const from = press.current;
    // A tap on the paper brings the glass there.
    if (from && !drag.current && Math.hypot(x - from.x, y - from.y) < 10) {
      take();
      setTouched(true);
      bring(x, y);
    }
    leave();
  };
  const leave = () => {
    press.current = null;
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
        <button
          type="button"
          className={s.value}
          onClick={() => point(shot)}
          onPointerMove={(e) => {
            if (playing || aimed.current === label || !byHand(e)) return;
            aimed.current = label;
            point(shot);
          }}
          onPointerLeave={() => {
            aimed.current = null;
          }}
        >
          {label}
        </button>
        {after}
      </span>
    );
  };

  /** The keyboard has come into the words: the step is finished at once, so every value in it can be reached. */
  const arrive = (e: FocusEvent<HTMLElement>) => {
    if (beat < ACTS[act].beats && e.target.matches(":focus-visible")) seek(ACTS[act].beats);
    else take();
  };
  const reply = (a: Answer) => {
    setChosen(a);
    seek(ACTS[2].beats, 2);
  };
  /** How much of a step has been said. Stopped half way it still says all of it; only the answer waits for a person. */
  const n = (i: number) => (i === act && i < 2 && !playing && !touched ? ACTS[i].beats : film.beats[i]);

  return (
    <section ref={open} className={s.open} aria-labelledby="page-title">
      <div className={s.copy}>
        {children}
        <h1 id="page-title" className={o.display}>
          Automate <span>the busywork</span> and keep <span>the judgment</span>
        </h1>
        <p className={o.lede}>{lead}</p>
        <div className={o.actions}>
          <Button href={start} size="lg" arrow>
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
        onPointerCancel={leave}
      >
        <div ref={under} className={s.world}>
          <picture>
            <source media={NARROW} type="image/avif" srcSet={`${DIR}/desk-tall.avif`} />
            <source media={NARROW} type="image/webp" srcSet={`${DIR}/desk-tall.webp`} />
            <source type="image/avif" srcSet={`${DIR}/desk-wide.avif`} />
            <img ref={wood} className={s.wood} fetchPriority="high" src={`${DIR}/desk-wide.webp`} alt="" width={2000} height={1250} decoding="async" draggable={false} />
          </picture>
          {PAPERS.map((p) => (
            <Paper key={p.key} name={p.key} alt={p.alt} wait={!pile}>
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
                  <Paper key={p.key} name={p.key} wait={!pile} />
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
        <div ref={words} className={s.panels}>
          <div {...film.panelProps(0)} className={s.panel} onFocusCapture={arrive}>
            <p className={o.headline}>
              <Said on={n(0) >= 1}>{read("Varrow Fasteners", at(0, 262, 96))}</Said>{" "}
              <Said on={n(0) >= 2}>sent invoice {read("20417", at(0, 502, 184))}</Said>{" "}
              <Said on={n(0) >= 3}>for order {read("PO-4471", at(0, 650, 182), ".")}</Said>{" "}
              <Said on={n(0) >= 4}>
                {read("Three lines", at(0, 462, 412))}{" "}
                <span className={s.tie}>and {read("freight", at(0, 662, 590), ",")}</span>
              </Said>{" "}
              <Said on={n(0) >= 5}>
                <span className={s.whole}>{read("$4,772.50", TOTAL)} in all.</span>
              </Said>
            </p>
            <p className={`${o.lede} ${s.quiet}`}>
              <Said on={n(0) >= 5}>Rules go first. A vendor&rsquo;s statement that came at 7:12 was filed by a rule, and no model read it.</Said>
            </p>
          </div>

          <div {...film.panelProps(1)} className={s.panel} onFocusCapture={arrive}>
            <p className={o.title}>
              <Said on={n(1) >= 1}>The goods match on the {read("invoice", at(0, 456, 426), ",", "wide")}</Said>{" "}
              <Said on={n(1) >= 2}>the {read("order", at(1, 456, 538), "", "wide")}</Said>{" "}
              <Said on={n(1) >= 3}>and the {read("receiving slip", at(2, 456, 538), ".", "wide")}</Said>{" "}
              <Said on={n(1) >= 4}>The&nbsp;{read("freight", at(0, 662, 604), "", "near")} is on the invoice alone.</Said>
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
            <div className={s.answers} data-said="" data-on={n(2) >= 1 ? "" : undefined}>
              <button type="button" className={s.answer} aria-pressed={answer === "yes"} onClick={() => reply("yes")}>
                Approve the freight
              </button>
              <button type="button" className={s.answer} aria-pressed={answer === "ask"} onClick={() => reply("ask")}>
                Ask Varrow
              </button>
            </div>
            <div className={s.ends} aria-live="polite">
              <p className={o.lede} data-on={answer === "yes" ? "" : undefined} aria-hidden={answer !== "yes"}>
                <Said on={answer === "yes"}>Approved at 9:41 and posted. It keeps what it learned: freight under $350 from Varrow was agreed on December 11.</Said>{" "}
                <Said on={answer === "yes" && n(2) >= 3}>Next time it will be 77 in 100 sure and still ask, because a mistake here costs more than it may risk alone.</Said>
              </p>
              <p className={o.lede} data-on={answer === "ask" ? "" : undefined} aria-hidden={answer !== "ask"}>
                <Said on={answer === "ask"}>The question to Varrow is written, and waits for a person to send it. Nothing is paid until they answer.</Said>
              </p>
            </div>
          </div>
        </div>
        <p className={`${o.fine} ${s.note}`}>An example invoice. The companies on it are invented.</p>
      </div>
    </section>
  );
}
