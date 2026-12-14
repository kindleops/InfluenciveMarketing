"use client";

import { useMemo, useRef, type CSSProperties } from "react";
import { CARTON, cartonBack, cartonFront, cartonSide, cartonSide2, cartonTop, ctx as makeCtx, productModel, shelfCard, type Ctx } from "@/labs/kits/halvarre/art";
import { FICTIONAL_LINE, PRODUCTS } from "@/labs/kits/halvarre/brand";
import { mix } from "@/labs/kits/halvarre/color";
import { FRAME, motes, room, roomColours } from "@/labs/kits/halvarre/scenes";
import { useFilm } from "../film";
import f from "./film.module.css";

/* The Halvarre campaign film: four shots of one winter morning, played by
   scrolling (see ../film.ts). Polar night, first light, the carton turned
   over, and the range on the table at midday. Every frame is drawn from the
   kit's own builders and palette, so the customiser re-lights the film.
   Under reduced motion the four shots are laid out as stills. */

type Shot = { time: string; title: string; text: string; tone: "night" | "dawn" | "day"; still: number; label: string };

const html = (s: string) => ({ __html: s });

/** Where the pack's edges are, in model units, for rim light. */
const EDGES: Record<number, [number, number, number]> = { 1: [22, 98, 64], 2: [13, 107, 104], 3: [29, 91, 25] };

export function Film({ c, shelfDrawing }: { c: Ctx; shelfDrawing: string }) {
  const ref = useRef<HTMLElement>(null);
  const { active, portrait, jump } = useFilm(ref, 4);
  const { pal, prod } = c;
  // Phones: a taller frame set lower, so the pack stands in the upper half and the caption sits on the table below it.
  const vb = portrait ? "540 230 520 1040" : `0 0 ${FRAME.w} ${FRAME.h}`;
  const noun = prod.id === 2 ? "jar" : prod.id === 3 ? "tube" : "bottle";
  const liquid = prod.id === 2 ? "the balm" : "the oil";

  const shots: Shot[] = [
    { time: "06:40", title: "Polar night", text: `Frosted glass holds what little light there is. Nothing on the table competes with the ${noun}.`, tone: "night", still: 0.85, label: `Before dawn: the ${prod.name} ${noun} on a birch table by a north window, snow and spruce outside, the room still dark` },
    { time: "08:50", title: "First light", text: prod.id === 3 ? "Low sun through the north window. The shadow of the tube shortens as the light climbs." : `Low sun through the north window. The shadow shortens as the light climbs, and ${liquid} throws a warm patch into it.`, tone: "dawn", still: 0.55, label: `First light: a low sun patch moves across the table and the ${noun}'s long shadow shortens` },
    { time: "10:40", title: "The carton", text: "Turned over: the front gives the name and the count, the back names every ingredient in order of quantity.", tone: "day", still: 0.78, label: `The ${prod.name} carton in uncoated birch board, turning from its front to its back, where every ingredient is listed` },
    { time: "13:10", title: "The range", text: "The oil in a bottle, the balm in a jar, the cream in a tube. One label grid on three shapes.", tone: "day", still: 0.5, label: "The range on the table at midday: facial oil in a frosted bottle, night balm in a frosted jar, hand cream in a tube, and the shelf card" },
  ];

  const art = useMemo(() => {
    const S = portrait ? 2.6 : 3;
    const base = 790;
    const px = (cx: number, s: number) => `translate(${cx - 60 * s} ${base - 190 * s}) scale(${s})`;
    const range = PRODUCTS.map((p) => makeCtx({ ...c.cfg, prod: p.id }, c.pal, c.f));
    const k1 = roomColours(c, "night");
    const [e0, e1, top] = EDGES[prod.id] ?? EDGES[1];
    return {
      night: room(c, "hf-n", "night"),
      dawn: room(c, "hf-d", "dawn"),
      day: room(c, "hf-y", "day"),
      dayNoWindow: room(c, "hf-c", "day"),
      hero1: `<g transform="${px(800, S)}">${productModel(c, "hf-p1", -0.85)}</g>`,
      hero2: `<g transform="${px(800, S)}">${productModel(c, "hf-p2", -0.75)}</g>`,
      rim: { x: 800 + (e0 - 60) * S, x1: 800 + (e1 - 60) * S, y: base - (190 - top) * S, h: (190 - top) * S },
      dawnSky: k1.sky1,
      range: range.map((rc, i) => {
        const s = portrait ? 1.85 : 2.6;
        const cx = portrait ? [640, 800, 960][i] : [720, 975, 1200][i];
        return `<g transform="${px(cx, s)}">${productModel(rc, `hf-r${i}`, -0.5)}</g>`;
      }),
      card: `<g transform="translate(1310 650) scale(1.6)"><rect x="1.5" y="3" width="148" height="105" fill="${pal.ink}" opacity="0.14" filter="url(#hf-cardsh)"/>${shelfCard(c, shelfDrawing)}</g>`,
      faces: {
        front: cartonFront(c),
        back: cartonBack(c),
        right: cartonSide(c),
        left: cartonSide2(c),
        top: cartonTop(c),
      },
    };
  }, [c, pal, prod.id, portrait, shelfDrawing]);

  const dust = useMemo(() => motes(5, 26, [260, 160, 640, 560]), []);
  const face = (name: keyof typeof art.faces, w: number, h: number) =>
    `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><rect width="${w}" height="${h}" fill="${pal.board}"/><filter id="hf-f-${name}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1 0.6" numOctaves="3" seed="${name.length * 7}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0.3 0 0 0 0 0.24 0 0 0 0 0.16 0 0 0.9 0 -0.36"/><feComposite in2="SourceGraphic" operator="in"/></filter><rect width="${w}" height="${h}" fill="#fff" filter="url(#hf-f-${name})" opacity="0.6"/>${art.faces[name]}</svg>`;

  const k = roomColours(c, "day");
  const style = {
    "--hf-night": pal.night,
    "--hf-on-night": pal.onNight,
    "--hf-accent-night": pal.accentOnNight,
    "--hf-paper": pal.paper,
    "--hf-ink": pal.ink,
    "--hf-wall": k.wall,
    "--hf-board": pal.board,
    "--hf-shadow": mix(pal.ink, "#000000", 0.4),
  } as CSSProperties;

  return (
    <section ref={ref} className={f.film} style={style} aria-labelledby="hf-title">
      <header className={f.head}>
        <p className={f.kicker}>
          <span>Campaign film</span>
          <span>Four shots</span>
          <span className={f.play}>Scroll to play</span>
        </p>
        <h2 id="hf-title" className={f.title}>
          One winter morning, on the table
        </h2>
        <p className={f.lede}>
          The launch film, drawn rather than shot. The same {prod.name.toLowerCase()} from first dark to midday: frosted glass, birch and uncoated board under one north window. Scroll and the light moves; stop and it holds. {prod.name} {prod.no} and its batch are example data.
        </p>
      </header>

      <div className={f.reel}>
        <div className={f.stage} data-stage>
          <span className={f.bar} aria-hidden="true" />

          {/* 1 · Polar night */}
          <figure className={f.shot} data-shot data-tone="night" style={{ "--still": shots[0].still } as CSSProperties}>
            <div className={f.frame}>
              <svg viewBox={vb} preserveAspectRatio="xMidYMid slice" role="img" aria-label={shots[0].label}>
                <defs>
                  <radialGradient id="hf-dark" cx="0.22" cy="0.34" r="0.95">
                    <stop offset="0" stopColor={pal.night} stopOpacity="0.2" />
                    <stop offset="0.3" stopColor={pal.night} stopOpacity="0.66" />
                    <stop offset="1" stopColor={mix(pal.night, "#000000", 0.4)} stopOpacity="0.92" />
                  </radialGradient>
                  <linearGradient id="hf-moon" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#bcd3e6" stopOpacity="0.16" />
                    <stop offset="1" stopColor="#bcd3e6" stopOpacity="0" />
                  </linearGradient>
                  <filter id="hf-soft1" x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation="18" />
                  </filter>
                  <filter id="hf-rim" x="-200%" y="-10%" width="500%" height="120%">
                    <feGaussianBlur stdDeviation="5" />
                  </filter>
                </defs>
                <g className={f.cam1}>
                  <g dangerouslySetInnerHTML={html(art.night)} />
                  <rect x={FRAME.window.x0} y={FRAME.window.y0} width={FRAME.window.x1 - FRAME.window.x0} height={FRAME.window.y1 - FRAME.window.y0} fill={art.dawnSky} className={f.dawnSky} />
                  <polygon points="140,110 560,110 1180,1000 300,1000" fill="url(#hf-moon)" filter="url(#hf-soft1)" />
                  <g dangerouslySetInnerHTML={html(art.hero1)} />
                  <rect width={FRAME.w} height={FRAME.h + 400} fill="url(#hf-dark)" className={f.dark} />
                  <rect x={art.rim.x + 2} y={art.rim.y + 6} width="10" height={art.rim.h - 14} fill="#d8e6f2" className={f.rim} filter="url(#hf-rim)" />
                  <rect x={art.rim.x1 - 9} y={art.rim.y + 30} width="4" height={art.rim.h - 60} fill="#d8e6f2" className={f.rimFar} filter="url(#hf-rim)" />
                </g>
              </svg>
            </div>
            <figcaption className={f.cap}>
              <span className={f.time}>{shots[0].time}</span>
              <b className={f.capTitle}>{shots[0].title}</b>
              <span className={f.capText}>{shots[0].text}</span>
            </figcaption>
          </figure>

          {/* 2 · First light */}
          <figure className={f.shot} data-shot data-tone="dawn" style={{ "--still": shots[1].still } as CSSProperties}>
            <div className={f.frame}>
              <svg viewBox={vb} preserveAspectRatio="xMidYMid slice" role="img" aria-label={shots[1].label}>
                <defs>
                  <linearGradient id="hf-beam" x1="0" y1="0" x2="0.6" y2="1">
                    <stop offset="0" stopColor="#ffe9c4" stopOpacity="0.55" />
                    <stop offset="1" stopColor="#ffe9c4" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="hf-patch" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#fff1d6" stopOpacity="0" />
                    <stop offset="0.22" stopColor="#ffe7bd" stopOpacity="0.95" />
                    <stop offset="1" stopColor="#ffe7bd" stopOpacity="0.5" />
                  </linearGradient>
                  <linearGradient id="hf-long" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor={pal.ink} stopOpacity="0.62" />
                    <stop offset="1" stopColor={pal.ink} stopOpacity="0" />
                  </linearGradient>
                  <filter id="hf-blur" x="-20%" y="-200%" width="140%" height="500%">
                    <feGaussianBlur stdDeviation="5" />
                  </filter>
                </defs>
                <g dangerouslySetInnerHTML={html(art.dawn)} />
                <rect x={FRAME.window.x0} y={FRAME.window.y0} width={FRAME.window.x1 - FRAME.window.x0} height={FRAME.window.y1 - FRAME.window.y0} fill="#fff3df" className={f.sunUp} />
                <g className={f.patch}>
                  <polygon points="260,724 700,724 1080,1000 380,1000" fill="url(#hf-patch)" />
                  <path d="M478 724L726 1000M260 810H860" stroke={mix(pal.board, pal.ink, 0.3)} strokeOpacity="0.16" strokeWidth="14" filter="url(#hf-blur)" />
                </g>
                <polygon points="140,110 560,110 1080,1000 380,1000" fill="url(#hf-beam)" className={f.haze} />
                <g className={f.long}>
                  <polygon points={`${art.rim.x + 20},790 ${art.rim.x1 - 20},790 ${art.rim.x1 + 720},850 ${art.rim.x1 + 520},866`} fill="url(#hf-long)" filter="url(#hf-blur)" />
                  {prod.id !== 3 ? <ellipse cx={art.rim.x1 + 120} cy={812} rx="70" ry="10" fill="#f6cf7c" fillOpacity="0.8" filter="url(#hf-blur)" /> : null}
                </g>
                <g dangerouslySetInnerHTML={html(art.hero2)} />
                <g className={f.motes} aria-hidden="true">
                  {dust.map((m, i) => (
                    <circle key={i} cx={m.x} cy={m.y} r={m.r} fill="#ffffff" opacity={0.25 + (i % 5) * 0.1} />
                  ))}
                </g>
              </svg>
            </div>
            <figcaption className={f.cap}>
              <span className={f.time}>{shots[1].time}</span>
              <b className={f.capTitle}>{shots[1].title}</b>
              <span className={f.capText}>{shots[1].text}</span>
            </figcaption>
          </figure>

          {/* 3 · The carton, turned over */}
          <figure className={f.shot} data-shot data-tone="day" style={{ "--still": shots[2].still } as CSSProperties}>
            <div className={f.frame}>
              <svg viewBox={vb} preserveAspectRatio="xMidYMid slice" role="img" aria-label={shots[2].label}>
                <g dangerouslySetInnerHTML={html(art.dayNoWindow)} />
                <polygon points="140,110 560,110 1080,1000 380,1000" fill="#ffffff" opacity="0.16" />
              </svg>
              <div className={f.cartonWrap} aria-hidden="true">
                <span className={f.cartonShadow} />
                <div className={f.carton}>
                  <div className={f.face} data-face="front" dangerouslySetInnerHTML={html(face("front", CARTON.w, CARTON.h) + `<i></i>`)} />
                  <div className={f.face} data-face="right" dangerouslySetInnerHTML={html(face("right", CARTON.d, CARTON.h) + `<i></i>`)} />
                  <div className={f.face} data-face="back" dangerouslySetInnerHTML={html(face("back", CARTON.w, CARTON.h) + `<i></i>`)} />
                  <div className={f.face} data-face="left" dangerouslySetInnerHTML={html(face("left", CARTON.d, CARTON.h) + `<i></i>`)} />
                  <div className={f.face} data-face="top" dangerouslySetInnerHTML={html(face("top", CARTON.w, CARTON.d) + `<i></i>`)} />
                </div>
              </div>
            </div>
            <figcaption className={f.cap}>
              <span className={f.time}>{shots[2].time}</span>
              <b className={f.capTitle}>{shots[2].title}</b>
              <span className={f.capText}>{shots[2].text}</span>
            </figcaption>
          </figure>

          {/* 4 · The range */}
          <figure className={f.shot} data-shot data-tone="day" style={{ "--still": shots[3].still } as CSSProperties}>
            <div className={f.frame}>
              <svg viewBox={vb} preserveAspectRatio="xMidYMid slice" role="img" aria-label={shots[3].label}>
                <defs>
                  <filter id="hf-cardsh" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="3" />
                  </filter>
                  <filter id="hf-bars" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="6" />
                  </filter>
                </defs>
                <g className={f.back4}>
                  <g dangerouslySetInnerHTML={html(art.day)} />
                </g>
                <g className={f.bars4}>
                  <polygon points="200,728 760,728 1060,1000 300,1000" fill="#ffffff" opacity="0.28" />
                  <path d="M480 728L680 1000M230 846H900" stroke={mix(pal.board, pal.ink, 0.35)} strokeOpacity="0.14" strokeWidth="16" filter="url(#hf-bars)" />
                </g>
                <g className={f.front4}>
                  {art.range.map((g, i) => (
                    <g key={i} dangerouslySetInnerHTML={html(g)} />
                  ))}
                  {portrait ? null : <g dangerouslySetInnerHTML={html(art.card)} />}
                </g>
              </svg>
            </div>
            <figcaption className={f.cap}>
              <span className={f.time}>{shots[3].time}</span>
              <b className={f.capTitle}>{shots[3].title}</b>
              <span className={f.capText}>{shots[3].text}</span>
            </figcaption>
          </figure>

          <nav className={f.nav} aria-label="Shots of the campaign film">
            {shots.map((s, i) => (
              <button key={s.time} type="button" aria-current={i === active ? "step" : undefined} onClick={() => jump(i)}>
                <span>{s.time}</span> {s.title}
              </button>
            ))}
          </nav>
          <p className={f.mark}>
            <span className={f.markLong}>Example data · {FICTIONAL_LINE}</span>
            <span className={f.markShort}>Fictional brand · example data</span>
          </p>
        </div>
      </div>
    </section>
  );
}
