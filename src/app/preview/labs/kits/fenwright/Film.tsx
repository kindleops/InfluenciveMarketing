"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { ComplimentSlip, Hoarding, MarkG, TitleBlockSheet, WordG, wordWidth } from "@/labs/kits/fenwright/applications";
import { NOTICE } from "@/labs/kits/fenwright/kit";
import { mix, type Tokens } from "@/labs/sites/fenwright/tokens";
import { useFilm } from "../film";
import f from "./film.module.css";

/* The Fenwright campaign film: the identity issued the way a practice
   issues a drawing, in four places. The sheet on the drawing table, the
   hoarding on site at dusk, the studio door, and the set rolled and sent.
   Played by scrolling (see ../film.ts). Every frame is SVG drawn here or by
   the kit's own application builders, in the customiser's tokens. Under
   reduced motion the four shots are laid out as stills.

   Each shot is a 1600 × 1000 "set" scaled to cover the stage; HTML layers
   (the real application artwork) are placed on it in the same units. */

type Shot = { n: string; title: string; text: string; still: number; label: string; tone: "dark" | "light" };

/** Place an HTML layer on the 1600 × 1000 set. */
const at = (x: number, y: number, w: number, extra: CSSProperties = {}): CSSProperties => ({ left: `${x / 16}%`, top: `${y / 10}%`, width: `${w / 16}%`, ...extra });

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Letterpress: the ink sits in a shallow impression, lit from the upper left. */
function Pressed({ children }: { children: (ink: string, dx: number, dy: number) => ReactNode }) {
  return (
    <>
      <g opacity="0.75">{children("#ffffff", 0.7, 0.7)}</g>
      <g opacity="0.28">{children("#000000", -0.45, -0.45)}</g>
      {children("var(--fw-ink)", 0, 0)}
    </>
  );
}

export function Film({ tokens: t, wdth, pen }: { tokens: Tokens; wdth: number; pen: number }) {
  const ref = useRef<HTMLElement>(null);
  const { active, jump } = useFilm(ref, 4, "wipe");

  const shots: Shot[] = [
    { n: "01", title: "Issued", text: "The A3 sheet on the drawing table: section, title block, revision A. The identity is a drawing before it is anything else.", still: 0.7, label: "The Fenwright drawing sheet for The Weighhouse lying on a drawing table under a lamp, with a scale rule and a red pencil", tone: "dark" },
    { n: "02", title: "On site", text: "Dusk on the street outside Long Room. The hoarding says what is being built, in plain words, at the size of a building.", still: 0.6, label: "A street at dusk: the Fenwright site hoarding for Long Room runs along the pavement, the new roof and scaffold behind it, a street lamp coming on", tone: "dark" },
    { n: "03", title: "At the door", text: "The studio entrance: the mark in frosted film on the glass, the name engraved and filled in a brass plate.", still: 0.75, label: "The studio entrance in a brick wall: a glazed door with the Fenwright mark in frosted film and a brass plate with the name engraved", tone: "dark" },
    { n: "04", title: "Rolled and sent", text: "Drawings travel rolled. The tube, a letterpress card and the compliments slip, on the plan chest before they go.", still: 0.5, label: "A drawing tube with the Fenwright wrap label, a letterpress business card and a compliments slip on a plan chest", tone: "light" },
  ];

  const ink = t.ink;
  const paper = t.paper;
  const red = t.accent;
  const desk = mix(t.ink, t.concrete, 0.28);
  const brick = mix(t.concrete, "#9c7556", 0.42);
  const brass0 = "#7a5a22";
  const brass1 = "#d9b86a";
  const brass2 = "#f3dfa2";
  const ww = wordWidth(20, wdth, pen);

  // pavement joints converging on the street's vanishing point
  const joints: string[] = [];
  for (let i = -14; i <= 14; i++) joints.push(`M${800 + i * 120} 1000L${800 + i * 22} 668`);
  for (const y of [690, 722, 768, 830]) joints.push(`M-200 ${y}H1800`);
  const r = rng(9);
  const stars = Array.from({ length: 40 }, () => ({ x: r() * 1600, y: r() * 260, o: 0.2 + r() * 0.5 }));

  const style = {
    "--ff-paper": paper,
    "--ff-ink": ink,
    "--ff-red": red,
    "--ff-desk": desk,
  } as CSSProperties;

  return (
    <section ref={ref} className={f.film} style={style} aria-labelledby="ff-title">
      <header className={f.head}>
        <p className={f.kicker}>
          <span>Campaign film</span>
          <span>Four places</span>
          <span className={f.play}>Scroll to play</span>
        </p>
        <h2 id="ff-title" className={f.title}>
          Issued for use
        </h2>
        <p className={f.lede}>The identity leaves the studio the way a drawing does: on paper first, then on site, on the door, rolled in a tube. Each place is drawn, not photographed, from the same tokens as the guidelines, so the customiser redraws the film too. The projects and the street are example data.</p>
      </header>

      <div className={f.reel}>
        <div className={f.stage} data-stage>
          <span className={f.bar} aria-hidden="true" />

          {/* 01 · Issued: the sheet on the drawing table */}
          <figure className={f.shot} data-shot data-tone="dark" style={{ "--still": shots[0].still } as CSSProperties}>
            <div className={f.frame}>
              <div className={f.set} role="img" aria-label={shots[0].label}>
                <div className={f.cam1}>
                  <svg className={f.bg} viewBox="0 0 1600 1000" aria-hidden="true">
                    <defs>
                      <radialGradient id="ff-lamp" cx="0.56" cy="0.42" r="0.7">
                        <stop offset="0" stopColor="#fff3dc" stopOpacity="0.3" />
                        <stop offset="0.55" stopColor="#000000" stopOpacity="0.1" />
                        <stop offset="1" stopColor="#000000" stopOpacity="0.6" />
                      </radialGradient>
                      <filter id="ff-lino" x="0" y="0" width="100%" height="100%">
                        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.06" numOctaves="3" seed="3" result="n" />
                        <feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0.5 0 -0.18" />
                        <feComposite in2="SourceGraphic" operator="in" />
                      </filter>
                    </defs>
                    <rect width="1600" height="1000" fill={desk} />
                    <rect width="1600" height="1000" fill="#ffffff" filter="url(#ff-lino)" opacity="0.5" />
                    <path d="M0 960H1600" stroke="#000000" strokeOpacity="0.4" strokeWidth="6" />
                  </svg>
                  <div className={f.sheet} style={at(250, 140, 1000)} aria-hidden="true">
                    <TitleBlockSheet wdth={wdth} pen={pen} id="ff-sheet" />
                    <span className={f.grain} />
                  </div>
                  <svg className={f.fg} viewBox="0 0 1600 1000" aria-hidden="true">
                    <defs>
                      <linearGradient id="ff-rule" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#f4f4f2" />
                        <stop offset="0.48" stopColor="#d2d3d0" />
                        <stop offset="0.52" stopColor="#a9aba7" />
                        <stop offset="1" stopColor="#c9cac6" />
                      </linearGradient>
                      <linearGradient id="ff-pencil" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor={mix(red, "#ffffff", 0.3)} />
                        <stop offset="0.5" stopColor={red} />
                        <stop offset="1" stopColor={mix(red, "#000000", 0.35)} />
                      </linearGradient>
                      <filter id="ff-drop" x="-10%" y="-60%" width="120%" height="220%">
                        <feGaussianBlur in="SourceAlpha" stdDeviation="6" />
                        <feOffset dx="10" dy="14" result="s" />
                        <feComponentTransfer>
                          <feFuncA type="linear" slope="0.45" />
                        </feComponentTransfer>
                        <feMerge>
                          <feMergeNode />
                          <feMergeNode in="SourceGraphic" />
                        </feMerge>
                      </filter>
                    </defs>
                    {/* triangular scale rule, 1:50 and 1:100 */}
                    <g transform="translate(120 760) rotate(-9)" filter="url(#ff-drop)">
                      <rect width="760" height="52" fill="url(#ff-rule)" />
                      <path d={Array.from({ length: 77 }, (_, i) => `M${10 + i * 9.6} 0v${i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 7}`).join("")} stroke={ink} strokeWidth="1" />
                      {Array.from({ length: 8 }, (_, i) => (
                        <text key={i} x={10 + i * 96} y="30" fontSize="11" textAnchor="middle" fill={ink} style={{ fontFamily: "var(--fw-sans)" }}>
                          {i}
                        </text>
                      ))}
                      <text x="740" y="44" fontSize="11" textAnchor="end" fill={red} style={{ fontFamily: "var(--fw-sans)" }}>
                        1:50
                      </text>
                    </g>
                    {/* red pencil */}
                    <g transform="translate(1110 820) rotate(-28)" filter="url(#ff-drop)">
                      <rect x="0" y="0" width="420" height="22" fill="url(#ff-pencil)" />
                      <rect x="420" y="0" width="26" height="22" fill="#c8c4b8" />
                      <path d="M446 0L500 11L446 22Z" fill="#e3c9a2" />
                      <path d="M484 7.6L500 11L484 14.4Z" fill={red} />
                    </g>
                  </svg>
                  <svg className={f.light} viewBox="0 0 1600 1000" aria-hidden="true">
                    <rect width="1600" height="1000" fill="url(#ff-lamp)" />
                  </svg>
                </div>
              </div>
            </div>
            <figcaption className={f.cap}>
              <span className={f.num}>{shots[0].n}</span>
              <b className={f.capTitle}>{shots[0].title}</b>
              <span className={f.capText}>{shots[0].text}</span>
            </figcaption>
          </figure>

          {/* 02 · On site: the hoarding at dusk */}
          <figure className={f.shot} data-shot data-tone="dark" style={{ "--still": shots[1].still } as CSSProperties}>
            <div className={f.frame}>
              <div className={f.set} role="img" aria-label={shots[1].label}>
                <svg className={`${f.bg} ${f.par0}`} viewBox="0 0 1600 1000" aria-hidden="true">
                  <defs>
                    <linearGradient id="ff-dusk" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor={mix(ink, "#1b2a44", 0.6)} />
                      <stop offset="0.5" stopColor={mix("#5f6f8c", ink, 0.25)} />
                      <stop offset="0.66" stopColor={mix("#d9a07a", paper, 0.2)} />
                    </linearGradient>
                  </defs>
                  <rect x="-200" width="2000" height="700" fill="url(#ff-dusk)" />
                  {stars.map((s, i) => (
                    <circle key={i} cx={s.x} cy={s.y} r="1.1" fill="#ffffff" opacity={s.o * 0.6} />
                  ))}
                  {/* the neighbours: a terrace roofline, unlit */}
                  <path d="M-200 470L-60 400L80 470V360L200 300L320 360V470H460V420H560V470L-200 470Z" fill={mix(ink, "#2a3346", 0.4)} />
                  <path d="M1120 470V330L1260 260L1400 330V470H1520V380L1620 330L1760 380V470Z" fill={mix(ink, "#2a3346", 0.4)} />
                  <rect x="1180" y="380" width="22" height="34" fill="#f2c87c" opacity="0.7" />
                </svg>
                <svg className={`${f.bg} ${f.par1}`} viewBox="0 0 1600 1000" aria-hidden="true">
                  {/* Long Room behind the hoarding: scaffold and the new saw-tooth roof */}
                  <g stroke={mix(ink, "#8a93a6", 0.45)} strokeWidth="3">
                    {Array.from({ length: 12 }, (_, i) => (
                      <path key={i} d={`M${380 + i * 76} 210V470`} />
                    ))}
                    {[230, 300, 370, 440].map((y) => (
                      <path key={y} d={`M370 ${y}H1220`} />
                    ))}
                    {Array.from({ length: 11 }, (_, i) => (
                      <path key={`b${i}`} d={`M${380 + i * 76} ${i % 2 ? 230 : 300}L${456 + i * 76} ${i % 2 ? 300 : 370}`} strokeWidth="2" />
                    ))}
                  </g>
                  <path d={`M400 330${Array.from({ length: 8 }, (_, i) => `L${400 + i * 100 + 70} 268L${400 + (i + 1) * 100} 268L${400 + (i + 1) * 100} 330`).join("")}V470H400Z`} fill={mix(ink, "#39404f", 0.5)} />
                  <path d={Array.from({ length: 8 }, (_, i) => `M${400 + i * 100 + 70} 268L${400 + (i + 1) * 100} 268`).join("")} stroke={mix("#d9a07a", paper, 0.3)} strokeWidth="3" />
                </svg>
                <div className={`${f.layer} ${f.par2}`} aria-hidden="true">
                  {[-120, 520, 1160].map((x, i) => (
                    <div key={x} className={f.panel} style={at(x, 330, 640)}>
                      <Hoarding wdth={wdth} pen={pen} id={`ff-hoard-${i}`} />
                    </div>
                  ))}
                  <span className={f.dusk} />
                  <span className={f.glow} />
                </div>
                <svg className={`${f.bg} ${f.par2}`} viewBox="0 0 1600 1000" aria-hidden="true">
                  <defs>
                    <linearGradient id="ff-pave" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor={mix(ink, "#4a4f58", 0.35)} />
                      <stop offset="1" stopColor={mix(ink, "#2a2d33", 0.2)} />
                    </linearGradient>
                    <filter id="ff-wet" x="-5%" y="-5%" width="110%" height="110%">
                      <feGaussianBlur stdDeviation="5 9" />
                    </filter>
                  </defs>
                  {/* posts and the panel joints */}
                  {[-120, 520, 1160, 1800].map((x) => (
                    <rect key={x} x={x - 7} y="322" width="14" height="352" fill={mix(ink, "#3b3f47", 0.2)} />
                  ))}
                  <rect x="-200" y="668" width="2000" height="340" fill="url(#ff-pave)" />
                  <path d={joints.join("")} stroke="#000000" strokeOpacity="0.35" strokeWidth="1.5" />
                  {/* wet pavement: the hoarding reflected, softened */}
                  <g filter="url(#ff-wet)" opacity="0.12">
                    {[-120, 520, 1160].map((x) => (
                      <g key={x}>
                        <rect x={x} y="680" width="640" height="140" fill={paper} />
                        <rect x={x} y="680" width="640" height="48" fill={ink} />
                      </g>
                    ))}
                  </g>
                  <rect x="-200" y="842" width="2000" height="14" fill={mix(t.concrete, ink, 0.3)} />
                  <rect x="-200" y="856" width="2000" height="160" fill={mix(ink, "#1a1c20", 0.5)} />
                </svg>
                <svg className={`${f.bg} ${f.par3}`} viewBox="0 0 1600 1000" aria-hidden="true">
                  <defs>
                    <radialGradient id="ff-pool" cx="0.5" cy="0.5" r="0.5">
                      <stop offset="0" stopColor="#ffd99a" stopOpacity="0.55" />
                      <stop offset="1" stopColor="#ffd99a" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <g className={f.lampOn}>
                    <ellipse cx="1150" cy="520" rx="380" ry="260" fill="url(#ff-pool)" />
                    <ellipse cx="1240" cy="760" rx="300" ry="70" fill="url(#ff-pool)" />
                    <circle cx="1300" cy="140" r="16" fill="#fff1d2" />
                  </g>
                  <rect x="1292" y="150" width="16" height="720" fill={mix(ink, "#000000", 0.3)} />
                  <path d="M1276 150H1340L1330 132H1286Z" fill={mix(ink, "#000000", 0.3)} />
                  <rect x="1270" y="860" width="60" height="16" fill={mix(ink, "#000000", 0.3)} />
                </svg>
              </div>
            </div>
            <figcaption className={f.cap}>
              <span className={f.num}>{shots[1].n}</span>
              <b className={f.capTitle}>{shots[1].title}</b>
              <span className={f.capText}>{shots[1].text}</span>
            </figcaption>
          </figure>

          {/* 03 · At the door: frosted film on glass, an engraved brass plate */}
          <figure className={f.shot} data-shot data-tone="dark" style={{ "--still": shots[2].still } as CSSProperties}>
            <div className={f.frame}>
              <div className={f.set}>
                <svg className={`${f.bg} ${f.cam3}`} viewBox="0 0 1600 1000" role="img" aria-label={shots[2].label}>
                  <defs>
                    <pattern id="ff-bond" patternUnits="userSpaceOnUse" width="72" height="26">
                      <rect width="72" height="26" fill={mix(brick, "#000000", 0.08)} />
                      <rect x="1.5" y="1.5" width="33" height="10" fill={brick} />
                      <rect x="37.5" y="1.5" width="33" height="10" fill={mix(brick, "#7d5a3e", 0.25)} />
                      <rect x="-16.5" y="14.5" width="33" height="10" fill={mix(brick, "#ffffff", 0.08)} />
                      <rect x="19.5" y="14.5" width="33" height="10" fill={mix(brick, "#6b6155", 0.2)} />
                      <rect x="55.5" y="14.5" width="33" height="10" fill={mix(brick, "#ffffff", 0.08)} />
                    </pattern>
                    <linearGradient id="ff-rake" x1="0" y1="0" x2="1" y2="0.3">
                      <stop offset="0" stopColor="#ffe9c8" stopOpacity="0.28" />
                      <stop offset="0.6" stopColor="#000000" stopOpacity="0.1" />
                      <stop offset="1" stopColor="#000000" stopOpacity="0.5" />
                    </linearGradient>
                    <linearGradient id="ff-glass" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor={mix(ink, "#2d3a40", 0.5)} />
                      <stop offset="1" stopColor={mix(ink, "#0b0d0e", 0.4)} />
                    </linearGradient>
                    <linearGradient id="ff-brass" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0" stopColor={brass2} />
                      <stop offset="0.35" stopColor={brass1} />
                      <stop offset="0.7" stopColor={brass0} />
                      <stop offset="1" stopColor={brass1} />
                    </linearGradient>
                    <filter id="ff-brushed" x="0" y="0" width="100%" height="100%">
                      <feTurbulence type="fractalNoise" baseFrequency="0.004 0.9" numOctaves="2" seed="8" result="n" />
                      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 0.95 0 0 0 0 0.8 0 0 0.6 0 -0.2" />
                      <feComposite in2="SourceGraphic" operator="in" />
                    </filter>
                    <filter id="ff-frost" x="0" y="0" width="100%" height="100%">
                      <feTurbulence type="fractalNoise" baseFrequency="1.2" numOctaves="2" seed="2" result="n" />
                      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0.9 -0.1" />
                      <feComposite in2="SourceGraphic" operator="in" />
                    </filter>
                    <clipPath id="ff-pane">
                      <rect x="600" y="170" width="400" height="690" />
                    </clipPath>
                    <filter id="ff-plate" x="-10%" y="-10%" width="130%" height="140%">
                      <feGaussianBlur in="SourceAlpha" stdDeviation="5" />
                      <feOffset dx="8" dy="10" />
                      <feComponentTransfer>
                        <feFuncA type="linear" slope="0.5" />
                      </feComponentTransfer>
                      <feMerge>
                        <feMergeNode />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <rect width="1600" height="1000" fill="url(#ff-bond)" />
                  {/* the opening: stone sill, reveal, frame */}
                  <rect x="540" y="110" width="520" height="790" fill={mix(ink, "#000000", 0.2)} />
                  <rect x="560" y="130" width="480" height="770" fill={mix(t.concrete, ink, 0.55)} />
                  <rect x="580" y="150" width="440" height="730" fill={mix(ink, "#000000", 0.1)} />
                  <rect x="600" y="170" width="400" height="690" fill="url(#ff-glass)" />
                  <g clipPath="url(#ff-pane)">
                    {/* reflections of the street sliding across the glass */}
                    <g className={f.streaks}>
                      <path d="M520 1000L760 120H830L590 1000Z" fill="#ffffff" opacity="0.08" />
                      <path d="M640 1000L880 120H900L660 1000Z" fill="#ffffff" opacity="0.12" />
                      <path d="M860 1000L1100 120H1180L940 1000Z" fill="#ffffff" opacity="0.06" />
                    </g>
                    {/* manifestation: a frosted band with the lockup cut out of it */}
                    <rect x="600" y="470" width="400" height="96" fill="#ffffff" opacity="0.5" />
                    <rect x="600" y="470" width="400" height="96" fill="#ffffff" filter="url(#ff-frost)" opacity="0.35" />
                    <g transform={`translate(${800 - ((58 + ww) * 1.15) / 2} 490) scale(1.15)`}>
                      <MarkG x={0} y={0} size={48} ink={mix(ink, "#2d3a40", 0.5)} accent={mix(ink, "#2d3a40", 0.5)} />
                      <WordG x={58} y={14} cap={20} wdth={wdth} pen={pen} ink={mix(ink, "#2d3a40", 0.5)} />
                    </g>
                  </g>
                  <rect x="960" y="520" width="12" height="150" rx="6" fill={brass1} />
                  <rect x="520" y="890" width="560" height="26" fill={mix(t.concrete, "#ffffff", 0.2)} />
                  <rect x="500" y="916" width="600" height="84" fill={mix(t.concrete, ink, 0.2)} />
                  {/* the brass plate, engraved and filled */}
                  <g filter="url(#ff-plate)">
                    <rect x="1130" y="380" width="300" height="190" fill="url(#ff-brass)" />
                    <rect x="1130" y="380" width="300" height="190" fill="#ffffff" filter="url(#ff-brushed)" opacity="0.55" />
                    <rect x="1131" y="381" width="298" height="188" fill="none" stroke="#fff6d8" strokeOpacity="0.6" strokeWidth="2" />
                    {[1146, 1414].flatMap((x) => [396, 554].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" fill={brass0} stroke="#fff1c4" strokeOpacity="0.6" />))}
                    <g transform="translate(1158 410) scale(1.2)">
                      <MarkG x={0.6} y={0.6} size={36} ink="#fff4cf" accent="#fff4cf" />
                      <MarkG x={0} y={0} size={36} ink="#2a2010" accent={red} />
                    </g>
                    <g transform="translate(1158 478)">
                      <WordG x={0.8} y={0.8} cap={22} wdth={wdth} pen={pen} ink="#fff4cf" />
                      <WordG x={0} y={0} cap={22} wdth={wdth} pen={pen} ink="#2a2010" />
                    </g>
                    <text x="1158" y="530" fontSize="15" fill="#2a2010" style={{ fontFamily: "var(--fw-sans)", fontVariationSettings: '"wdth" 84', letterSpacing: "0.08em" }}>
                      ARCHITECTS · FIRST FLOOR
                    </text>
                    <text x="1158" y="552" fontSize="10" fill="#3a2e16" style={{ fontFamily: "var(--fw-sans)", fontVariationSettings: '"wdth" 84' }}>
                      {NOTICE}
                    </text>
                  </g>
                  <rect width="1600" height="1000" fill="url(#ff-rake)" />
                </svg>
              </div>
            </div>
            <figcaption className={f.cap}>
              <span className={f.num}>{shots[2].n}</span>
              <b className={f.capTitle}>{shots[2].title}</b>
              <span className={f.capText}>{shots[2].text}</span>
            </figcaption>
          </figure>

          {/* 04 · Rolled and sent */}
          <figure className={f.shot} data-shot data-tone="light" style={{ "--still": shots[3].still } as CSSProperties}>
            <div className={f.frame}>
              <div className={f.set} role="img" aria-label={shots[3].label}>
                <div className={f.cam4}>
                  <svg className={f.bg} viewBox="0 0 1600 1000" aria-hidden="true">
                    <defs>
                      <linearGradient id="ff-chest" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor={mix(t.concrete, "#ffffff", 0.35)} />
                        <stop offset="1" stopColor={mix(t.concrete, ink, 0.12)} />
                      </linearGradient>
                    </defs>
                    <rect width="1600" height="1000" fill="url(#ff-chest)" />
                    <path d="M0 300H1600M0 640H1600" stroke={ink} strokeOpacity="0.12" strokeWidth="3" />
                    <rect x="740" y="282" width="120" height="14" rx="7" fill={mix(t.concrete, ink, 0.4)} />
                    <rect x="740" y="622" width="120" height="14" rx="7" fill={mix(t.concrete, ink, 0.4)} />
                  </svg>
                  <div className={f.slip} style={at(160, 520, 620)} aria-hidden="true">
                    <ComplimentSlip wdth={wdth} pen={pen} id="ff-slip" />
                    <span className={f.grain} />
                  </div>
                  <svg className={f.fg} viewBox="0 0 1600 1000" aria-hidden="true">
                    <defs>
                      <linearGradient id="ff-tube" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor={mix(t.concrete, "#000000", 0.35)} />
                        <stop offset="0.28" stopColor={mix(t.concrete, "#ffffff", 0.35)} />
                        <stop offset="0.6" stopColor={t.concrete} />
                        <stop offset="1" stopColor={mix(t.concrete, "#000000", 0.45)} />
                      </linearGradient>
                      <linearGradient id="ff-wrap" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#000000" stopOpacity="0.4" />
                        <stop offset="0.28" stopColor="#ffffff" stopOpacity="0.25" />
                        <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
                        <stop offset="1" stopColor="#000000" stopOpacity="0.5" />
                      </linearGradient>
                      <filter id="ff-tubesh" x="-10%" y="-50%" width="120%" height="200%">
                        <feGaussianBlur stdDeviation="14" />
                      </filter>
                      <filter id="ff-cardsh" x="-20%" y="-20%" width="140%" height="160%">
                        <feGaussianBlur stdDeviation="6" />
                      </filter>
                    </defs>
                    {/* the tube, lying across the chest */}
                    <g transform="translate(170 150) rotate(-6)">
                      <rect x="20" y="150" width="1260" height="50" fill="#000000" opacity="0.4" filter="url(#ff-tubesh)" />
                      <rect x="0" y="0" width="1240" height="160" fill="url(#ff-tube)" />
                      <rect x="420" y="0" width="420" height="160" fill={paper} />
                      <g transform="translate(446 26)">
                        <MarkG x={0} y={0} size={40} />
                        <WordG x={50} y={10} cap={20} wdth={wdth} pen={pen} />
                        <text x="0" y="74" fontSize="13" fill={ink} style={{ fontFamily: "var(--fw-sans)", fontVariationSettings: '"wdth" 84', letterSpacing: "0.06em" }}>
                          DRAWINGS ENCLOSED · LONG ROOM · 01 TO 08
                        </text>
                        <text x="0" y="94" fontSize="12" fill={ink} opacity="0.75" style={{ fontFamily: "var(--fw-sans)", fontVariationSettings: '"wdth" 84' }}>
                          {NOTICE}
                        </text>
                      </g>
                      <path d="M420 128H840" stroke={red} strokeWidth="3" strokeDasharray="22 5 4 5" />
                      <rect x="420" y="0" width="420" height="160" fill="url(#ff-wrap)" />
                      <rect x="1220" y="-6" width="44" height="172" rx="6" fill={mix(ink, t.concrete, 0.25)} />
                      <rect x="1220" y="-6" width="44" height="172" rx="6" fill="url(#ff-wrap)" />
                      <rect x="-24" y="-6" width="44" height="172" rx="6" fill={mix(ink, t.concrete, 0.25)} />
                      <rect x="-24" y="-6" width="44" height="172" rx="6" fill="url(#ff-wrap)" />
                    </g>
                    {/* letterpress card, 85 × 55 mm at 6 units to the mm */}
                    <g transform="translate(940 520) rotate(7)">
                      <rect x="8" y="12" width="510" height="330" fill="#000000" opacity="0.28" filter="url(#ff-cardsh)" />
                      <rect width="510" height="330" fill={paper} />
                      <rect width="510" height="330" fill="none" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="2" />
                      <Pressed>
                        {(c, dx, dy) => (
                          <g transform={`translate(${44 + dx} ${48 + dy})`}>
                            <MarkG x={0} y={0} size={96} ink={c} accent={c === "var(--fw-ink)" ? red : c} />
                            <WordG x={0} y={150} cap={34} wdth={wdth} pen={pen} ink={c} />
                          </g>
                        )}
                      </Pressed>
                      <text x="44" y="296" fontSize="16" fill={ink} style={{ fontFamily: "var(--fw-sans)", fontVariationSettings: '"wdth" 84' }}>
                        studio@fenwright.example
                      </text>
                      <path d="M44 312H466" stroke={red} strokeWidth="2" />
                    </g>
                  </svg>
                  <svg className={f.light} viewBox="0 0 1600 1000" aria-hidden="true">
                    <defs>
                      <linearGradient id="ff-day" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
                        <stop offset="0.7" stopColor="#000000" stopOpacity="0" />
                        <stop offset="1" stopColor="#000000" stopOpacity="0.22" />
                      </linearGradient>
                    </defs>
                    <rect width="1600" height="1000" fill="url(#ff-day)" />
                  </svg>
                </div>
              </div>
            </div>
            <figcaption className={f.cap}>
              <span className={f.num}>{shots[3].n}</span>
              <b className={f.capTitle}>{shots[3].title}</b>
              <span className={f.capText}>{shots[3].text}</span>
            </figcaption>
          </figure>

          <nav className={f.nav} aria-label="Shots of the campaign film">
            {shots.map((s, i) => (
              <button key={s.n} type="button" aria-current={i === active ? "step" : undefined} onClick={() => jump(i)}>
                <span>{s.n}</span> {s.title}
              </button>
            ))}
          </nav>
          <p className={f.mark}>
            <span className={f.markLong}>Example data · {NOTICE}</span>
            <span className={f.markShort}>Fictional brand · example data</span>
          </p>
        </div>
      </div>
    </section>
  );
}
