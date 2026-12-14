"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { MARK, letter, widthFromAxis } from "@/labs/sites/fenwright/marks";
import { MarkG, WordG, wordWidth } from "@/labs/kits/fenwright/applications";
import { NOTICE } from "@/labs/kits/fenwright/kit";
import type { Tokens } from "@/labs/sites/fenwright/tokens";
import l from "./launch.module.css";

/* The Fenwright launch: one drawing sheet, issued in seven revisions. The
   construction of the mark and the name is drawn in pencil from the first
   frame (content is visible at load). As each step of the text scrolls past,
   that revision is inked: what is new in the revision is drawn in survey red,
   the drawing convention for new work, and turns to ink at the next one. The
   page scrolls normally; nothing is pinned to the wheel. Under reduced motion
   the revisions change without any drawing-in. The step rail jumps to a
   revision. */

type Step = { rev: string; title: string; text: string; specs: string[] };

function steps(w: number, pen: number, t: Tokens): Step[] {
  return [
    { rev: "A", title: "Set out the square", text: "The mark is drawn on a square of 48 units, divided every 4. Everything that follows lands on this grid: the centre of the circle, the ends of the cutting line, the corners of the pointer.", specs: ["Square 48 × 48", "Grid 4 units", "Centre 20, 24"] },
    { rev: "B", title: "Draw the circle", text: "A circle of radius 13, set left of centre so the line can run on past it. Its radius is the identity's unit, x: the clear space kept on every side of the lockup.", specs: ["Radius 13 · diameter 26", "Pen 2.6", "x = 13"] },
    { rev: "C", title: "Cut the line", text: "The cutting line runs 44 units, from 2 to 46, through the circle and out the other side, the way a section line crosses a plan. Same pen as the circle; square ends.", specs: ["Length 44", "From 2 to 46", "Square ends"] },
    { rev: "D", title: "Point the view", text: "A right-angled triangle, 10.6 units on each short side, sits on the line where it leaves the circle and says which way to look. It is the only red in the logo.", specs: ["10.6 × 10.6", "Survey red", `${t.accent}`] },
    { rev: "E", title: "Letter the name", text: "Nine capitals, each a single line on a 10-unit cap height, drawn with one pen. Crossbars sit at 4.8. The proportion follows the Archivo width setting, so the name narrows with the type.", specs: ["Cap 10 · bar 4.8", `Pen ${pen.toFixed(1)}`, `Proportion ${widthFromAxis(w).toFixed(2)} at wdth ${w}`] },
    { rev: "F", title: "Lock them up", text: "Side by side, the name's cap height is 20 units against the 48-unit mark, 10 units apart and centred on the cutting line. Keep x clear on every side. Below 24 mm or 120 px use the mark alone, down to 6 mm or 20 px.", specs: ["Cap 20 : mark 48", "Gap 10 · clear space x", "Minimum 24 mm · 120 px"] },
    { rev: "G", title: "Specify the system", text: "Ink on a white sheet and one red, with concrete for hatching; Archivo set narrow for every word on the drawing. The sheet is issued: everything below is built from it.", specs: [`Paper ${t.paper} · Ink ${t.ink}`, `Red ${t.accent} · Concrete ${t.concrete}`, `Archivo wdth ${w}`] },
  ];
}

/** Draws children twice: a pencil copy (always there) and the inked copy for its revision. */
function Layer({ at, step, children, draw = true }: { at: number; step: number; children: ReactNode | ((pencil: boolean) => ReactNode); draw?: boolean }) {
  const state = step < at ? "pencil" : step === at ? "new" : "done";
  const body = (pencil: boolean) => (typeof children === "function" ? children(pencil) : children);
  return (
    <>
      <g className={l.pencil} aria-hidden="true">
        {body(true)}
      </g>
      <g className={l.ink} data-state={state} data-draw={draw || undefined}>
        {body(false)}
      </g>
    </>
  );
}

/** Annotation that appears with its revision: red while new, ink after. */
function Note({ at, step, children }: { at: number; step: number; children: ReactNode }) {
  const state = step < at ? "pencil" : step === at ? "new" : "done";
  return (
    <g className={l.note} data-state={state}>
      {children}
    </g>
  );
}

const S = 7; // mark construction: 1 unit = 7 sheet units
const MX = 44;
const MY = 52;

export function Launch({ tokens: t, wdth, pen, children }: { tokens: Tokens; wdth: number; pen: number; children: ReactNode }) {
  const list = steps(wdth, pen, t);
  const [step, setStep] = useState(-1);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const els = refs.current.filter(Boolean) as HTMLLIElement[];
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.i));
      },
      // On narrow screens the sheet sits at the top, so the reading line is lower.
      { rootMargin: window.matchMedia("(max-width: 960px)").matches ? "-56% 0px -34% 0px" : "-42% 0px -52% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (i: number) => {
    setStep(i);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    refs.current[i]?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  };

  /* ---------- geometry ---------- */
  const u = (v: number) => v * S;
  const grid: string[] = [];
  for (let i = 4; i < 48; i += 4) grid.push(`M${MX + u(i)} ${MY}V${MY + u(48)}M${MX} ${MY + u(i)}H${MX + u(48)}`);
  const c = MARK.circle;
  const cx = MX + u(c.cx);
  const cy = MY + u(c.cy);

  // wordmark construction band
  const lw = letter("FENWRIGHT", { width: widthFromAxis(wdth), pen });
  const K = Math.min(8, 660 / (lw.width + 2));
  const WX = 44;
  const WY = 468;
  const wGrid: string[] = [];
  for (let x = 0; x <= Math.floor(lw.width); x += 1) wGrid.push(`M${WX + x * K} ${WY - 6}V${WY + 10 * K + 6}`);
  for (let y = 0; y <= 10; y += 1) wGrid.push(`M${WX - 6} ${WY + y * K}H${WX + lw.width * K + 6}`);

  // lockup (cap 20 against a 48-unit mark, gap 10), with clear space x = 13
  const lockW = 48 + 10 + wordWidth(20, wdth, pen) + pen * 2;
  const LS = Math.min(1.3, 290 / (lockW + 26));
  const LX = 432 + 13 * LS;
  const LY = 92;
  const x = 13 * LS;

  const ink = "var(--fw-ink)";
  const red = "var(--fw-accent)";
  const swatches: [string, string, string][] = [
    ["Paper", "var(--fw-paper)", t.paper],
    ["Ink", "var(--fw-ink)", t.ink],
    ["Survey red", "var(--fw-accent)", t.accent],
    ["Concrete", "var(--fw-concrete)", t.concrete],
  ];
  const current = step >= 0 ? list[step] : null;

  return (
    <section className={l.launch} aria-labelledby="fw-launch-h">
      {children}

      <div className={l.sequence}>
        <div className={l.stage}>
          <div className={l.sheet}>
            <svg viewBox="0 0 760 600" className={l.drawing} role="img" aria-label="Drawing FW-ID-01: the construction of the Fenwright mark on a 48-unit grid, the lettered name on a 10-unit grid, the lockup with its clear space, and the palette. Each revision is described in the steps beside it.">
              <rect x="0" y="0" width="760" height="600" style={{ fill: "var(--fw-paper)" }} />
              <rect x="10" y="10" width="740" height="580" className={l.frame} />
              {/* zone ticks along the border, as on a drawing sheet */}
              {Array.from({ length: 7 }, (_, i) => (
                <path key={i} d={`M${10 + (i + 1) * (740 / 8)} 10v6M${10 + (i + 1) * (740 / 8)} 590v-6`} className={l.frame} />
              ))}

              {/* A: the square and its grid */}
              <Layer at={0} step={step} draw={false}>
                <path d={grid.join("")} style={{ fill: "none", stroke: "var(--fw-concrete)", strokeWidth: 0.6 }} />
              </Layer>
              <Layer at={0} step={step}>
                <rect x={MX} y={MY} width={u(48)} height={u(48)} pathLength={1} style={{ fill: "none", stroke: "currentColor", strokeWidth: 1 }} />
                <path d={`M${cx - 10} ${cy}H${cx + 10}M${cx} ${cy - 10}V${cy + 10}`} pathLength={1} style={{ fill: "none", stroke: "currentColor", strokeWidth: 0.8 }} />
              </Layer>
              <Note at={0} step={step}>
                <path d={`M${MX} ${MY - 18}H${MX + u(48)}M${MX} ${MY - 23}V${MY - 13}M${MX + u(48)} ${MY - 23}V${MY - 13}`} className={l.dim} />
                <text x={MX + u(24)} y={MY - 24} textAnchor="middle" className={l.t}>
                  48
                </text>
                <text x={cx + 12} y={cy + 16} className={l.tSmall}>
                  20, 24
                </text>
              </Note>

              {/* B: the circle */}
              <Layer at={1} step={step}>
                <circle cx={cx} cy={cy} r={u(c.r)} pathLength={1} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.6 * S }} />
              </Layer>
              <Note at={1} step={step}>
                <path d={`M${cx} ${cy}L${cx - u(c.r) * 0.7071} ${cy + u(c.r) * 0.7071}`} className={l.dim} />
                <text x={cx - u(c.r) * 0.7071 - 10} y={cy + u(c.r) * 0.7071 + 18} className={l.t} textAnchor="end">
                  r 13 = x
                </text>
              </Note>

              {/* C: the cutting line */}
              <Layer at={2} step={step}>
                <path d={`M${MX + u(2)} ${cy}H${MX + u(46)}`} pathLength={1} style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.6 * S, strokeLinecap: "square" }} />
              </Layer>
              <Note at={2} step={step}>
                <path d={`M${MX + u(2)} ${MY + u(48) + 18}H${MX + u(46)}M${MX + u(2)} ${MY + u(48) + 13}V${MY + u(48) + 23}M${MX + u(46)} ${MY + u(48) + 13}V${MY + u(48) + 23}`} className={l.dim} />
                <text x={MX + u(24)} y={MY + u(48) + 36} textAnchor="middle" className={l.t}>
                  44 · cutting line
                </text>
              </Note>

              {/* D: the pointer, always red once inked */}
              <g className={l.pencil} aria-hidden="true">
                <path d={`M${MX + u(35.4)} ${cy}H${MX + u(46)}L${MX + u(35.4)} ${cy - u(10.6)}Z`} style={{ fill: "none", stroke: "currentColor", strokeWidth: 1 }} />
              </g>
              <g className={l.pointer} data-state={step < 3 ? "pencil" : "done"}>
                <path d={`M${MX + u(35.4)} ${cy}H${MX + u(46)}L${MX + u(35.4)} ${cy - u(10.6)}Z`} style={{ fill: red }} />
              </g>
              <Note at={3} step={step}>
                <path d={`M${MX + u(35.4)} ${cy - u(10.6) - 14}H${MX + u(46)}M${MX + u(35.4)} ${cy - u(10.6) - 19}V${cy - u(10.6) - 9}M${MX + u(46)} ${cy - u(10.6) - 19}V${cy - u(10.6) - 9}`} className={l.dim} />
                <text x={MX + u(40.7)} y={cy - u(10.6) - 20} textAnchor="middle" className={l.t}>
                  10.6
                </text>
              </Note>

              {/* E: the lettered name */}
              <Layer at={4} step={step} draw={false}>
                <path d={wGrid.join("")} style={{ fill: "none", stroke: "var(--fw-concrete)", strokeWidth: 0.4 }} />
              </Layer>
              <Layer at={4} step={step}>
                <g transform={`translate(${WX} ${WY}) scale(${K})`}>
                  <path d={lw.d} pathLength={1} style={{ fill: "none", stroke: "currentColor", strokeWidth: pen, strokeLinecap: "square", strokeLinejoin: "miter", strokeMiterlimit: 2.5 }} />
                </g>
              </Layer>
              <Note at={4} step={step}>
                <path d={`M${WX - 10} ${WY + 4.8 * K}H${WX + lw.width * K + 10}`} className={l.dimDash} />
                <text x={WX + lw.width * K + 14} y={WY + 4.8 * K + 4} className={l.tSmall}>
                  bar 4.8
                </text>
                <path d={`M${WX - 18} ${WY}V${WY + 10 * K}M${WX - 22} ${WY}H${WX - 14}M${WX - 22} ${WY + 10 * K}H${WX - 14}`} className={l.dim} />
                <text x={WX - 24} y={WY + 5 * K + 4} textAnchor="end" className={l.tSmall}>
                  10
                </text>
              </Note>

              {/* F: the lockup, clear space and minimum sizes */}
              <Layer at={5} step={step} draw={false}>
                {(pencil: boolean) => (
                  <>
                    <rect x={LX - x} y={LY - x} width={lockW * LS + 2 * x} height={48 * LS + 2 * x} style={{ fill: "none", stroke: pencil ? "currentColor" : red, strokeWidth: 0.8, strokeDasharray: "5 4" }} />
                    <g transform={`translate(${LX} ${LY}) scale(${LS})`}>
                      <MarkG x={0} y={0} size={48} ink="currentColor" accent={pencil ? "currentColor" : red} />
                      <WordG x={58} y={14} cap={20} wdth={wdth} pen={pen} ink="currentColor" />
                    </g>
                  </>
                )}
              </Layer>
              <Note at={5} step={step}>
                {[
                  [LX - x, LY + 24 * LS, LX, LY + 24 * LS],
                  [LX + 24 * LS, LY - x, LX + 24 * LS, LY],
                ].map(([x1, y1, x2, y2], i) => (
                  <g key={i}>
                    <path d={`M${x1} ${y1}L${x2} ${y2}`} className={l.dim} />
                    <text x={(x1 + x2) / 2 + (i ? 4 : 0)} y={(y1 + y2) / 2 - (i ? 0 : 4)} textAnchor={i ? "start" : "middle"} className={l.tSmall}>
                      x
                    </text>
                  </g>
                ))}
                <text x={LX - x} y={LY + 48 * LS + x + 22} className={l.tSmall}>
                  Clear space x on every side · cap 20 : mark 48 · gap 10
                </text>
                <g transform={`translate(${LX - x} ${LY + 48 * LS + x + 42})`}>
                  <g transform="scale(0.42)">
                    <MarkG x={0} y={0} size={48} ink="currentColor" accent={red} />
                    <WordG x={58} y={14} cap={20} wdth={wdth} pen={pen} ink="currentColor" />
                  </g>
                  <text x={0} y={36} className={l.tSmall}>
                    Lockup min. 24 mm · 120 px
                  </text>
                  <g transform="translate(196 0) scale(0.42)">
                    <MarkG x={0} y={0} size={48} ink="currentColor" accent={red} />
                  </g>
                  <text x={196} y={36} className={l.tSmall}>
                    Mark min. 6 mm · 20 px
                  </text>
                </g>
              </Note>

              {/* G: the palette and type, as a material legend */}
              <Note at={6} step={step}>
                <g transform="translate(432 330)">
                  <text x={0} y={0} className={l.tSmall}>
                    Legend
                  </text>
                  {swatches.map(([name, v, hex], i) => (
                    <g key={name} transform={`translate(${(i % 2) * 150} ${12 + Math.floor(i / 2) * 34})`}>
                      <rect width="26" height="22" style={{ fill: v, stroke: ink, strokeWidth: 0.8 }} />
                      <text x={34} y={10} className={l.tSmall}>
                        {name}
                      </text>
                      <text x={34} y={21} className={l.tHex}>
                        {hex}
                      </text>
                    </g>
                  ))}
                  <text x={0} y={104} className={l.tType} style={{ fontVariationSettings: `"wdth" ${wdth}` } as CSSProperties}>
                    Section A–A · 1:50
                  </text>
                </g>
              </Note>
            </svg>
          </div>

          <div className={l.titleBlock}>
            <div className={l.tbFull}>
              <svg viewBox={`-1 -1 ${(48 + 10 + wordWidth(20, wdth, pen) + pen * 2 + 2).toFixed(1)} 50`} className={l.tbMark} aria-hidden="true">
                <MarkG x={0} y={0} size={48} />
                <WordG x={58} y={14} cap={20} wdth={wdth} pen={pen} />
              </svg>
              <dl className={l.tbRows}>
                <div>
                  <dt>Project</dt>
                  <dd>Identity launch</dd>
                </div>
                <div>
                  <dt>Drawing</dt>
                  <dd>Construction of the mark and name</dd>
                </div>
                <div className={l.tbHalf}>
                  <dt>Scale</dt>
                  <dd>1 unit = 1/48 mark</dd>
                </div>
                <div className={l.tbHalf}>
                  <dt>Date</dt>
                  <dd>Dec 2026</dd>
                </div>
              </dl>
              <table className={l.revs}>
                <caption className={l.vh}>Revisions of drawing FW-ID-01</caption>
                <thead>
                  <tr>
                    <th scope="col">Rev</th>
                    <th scope="col">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((s, i) => (
                    <tr key={s.rev} data-state={i < step ? "done" : i === step ? "new" : "pencil"}>
                      <th scope="row">{s.rev}</th>
                      <td>
                        {s.title}
                        {i === step ? <span className={l.vh}> (current revision)</span> : i > step ? <span className={l.vh}> (not yet drawn)</span> : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className={l.tbNo}>
                <span>
                  <span className={l.tbLabel}>Drawing no.</span>
                  FW-ID-01
                </span>
                <span className={l.tbRev}>
                  <span className={l.tbLabel}>Rev</span>
                  {current ? current.rev : "–"}
                </span>
              </div>
              <p className={l.tbNotice}>{NOTICE}</p>
            </div>
            <nav className={l.rail} aria-label="Revisions of the launch drawing">
              <span className={l.railNow} aria-hidden="true">
                {current ? `Rev ${current.rev} · ${current.title}` : "Pencil · not yet inked"}
              </span>
              <span className={l.railButtons}>
                {list.map((s, i) => (
                  <button key={s.rev} type="button" aria-label={`Revision ${s.rev}: ${s.title}`} aria-current={i === step ? "step" : undefined} data-done={i < step || undefined} onClick={() => go(i)}>
                    {s.rev}
                  </button>
                ))}
              </span>
            </nav>
          </div>
        </div>

        <ol className={l.steps}>
          {list.map((s, i) => (
            <li
              key={s.rev}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-i={i}
              data-active={i === step || undefined}
              className={l.step}
            >
              <p className={l.stepRev}>
                <span className={l.stepLetter}>{s.rev}</span> Revision {s.rev} of 7
              </p>
              <h2 className={l.stepTitle}>{s.title}</h2>
              <p className={l.stepText}>{s.text}</p>
              <ul className={l.stepSpecs}>
                {s.specs.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
