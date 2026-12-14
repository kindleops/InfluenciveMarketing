"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { labelArtwork, labelGridOverlay, LABEL, LABEL_ZONES, type Ctx } from "@/labs/kits/halvarre/art";
import { FICTIONAL_LINE, NUMBER_WORDS } from "@/labs/kits/halvarre/brand";
import { glyphBoxes, markGeometry, STROKES, wordmarkGroup, wordmarkPaths, WORDMARK_W } from "@/labs/kits/halvarre/marks";
import l from "./launch.module.css";

/* The Halvarre launch: one winter morning, from polar night to first light,
   in five frames. The whole system is there from the first frame as a faint
   frost line on the dark; each frame lights one part of it, and the ground
   turns from Polar night to Snow as the day comes up. Nothing is pinned to
   the scroll wheel: the frames follow the text as it passes, and the clock
   under the plate jumps to a frame. Under reduced motion the frames change
   without fades or drift. */

type Frame = { time: string; title: string; text: string; specs: string[]; day: boolean };

const G = markGeometry();
const MS = 3.2; // mark: 100 units = 320
const MX = 56;
const MY = 52;
const LS = 5.4; // label: 40 × 64 mm = 216 × 345.6
const LX = 520;
const LY = 44;
const WH = 84; // wordmark cap height on the plate
const WX = 56;
const WY = 452;

/** One element of the plate: a frost outline until its frame, then lit. */
function Part({ at, step, ghost, children }: { at: number; step: number; ghost: ReactNode; children: ReactNode }) {
  const lit = step >= at;
  return (
    <g className={l.part} data-lit={lit || undefined} data-new={step === at || undefined}>
      <g className={l.ghost} aria-hidden="true">
        {ghost}
      </g>
      <g className={l.lit}>{children}</g>
    </g>
  );
}

export function Launch({ c, children }: { c: Ctx; children: ReactNode }) {
  const prod = c.prod;
  const count = prod.ingredients.length;
  const words = NUMBER_WORDS[count];
  const frames: Frame[] = [
    { time: "06:40", title: "North", text: "The day starts dark. A ring and a tick: the mark points north, where the winter light comes from. Everything else is already there in frost, waiting for the light.", specs: ["Ring radius 45.6", "Stroke 2.6", "Tick 2.6 × 10"], day: false },
    { time: "07:30", title: "The horizon", text: "A peak stands on a horizon line 74 units wide. Its legs are unequal, thin on the left and thick on the right, the contrast of the name's own capitals.", specs: ["Peak 50 × 28", "Legs 2.6 and 5", "Apex 3.4 · horizon 74 × 1.8"], day: false },
    { time: "08:50", title: "The reflection", text: "Below the line the peak comes back as five ripples, each shorter than the last and set left or right by 1.4, the way still water breaks a reflection. The ring is the only curve.", specs: ["Five ripples, 1.8 thick", "Pitch 5.2", "Offset ±1.4"], day: false },
    { time: "09:40", title: "The name", text: "Eight wide, light capitals with hairline horizontals. The two As have no crossbars, so the middle of the name reads peak, reflection, peak. Under 30 mm a heavier small cut takes over.", specs: [`Cap 100 · stem ${STROKES.stem} · hairline ${STROKES.hair}`, `Bar ${STROKES.crossbar}`, "Small cut under 30 mm · 160 px"], day: true },
    { time: "10:40", title: "The count", text: `Full daylight. On every label the number of ingredients is the largest thing, in Lingonberry, and every one is named beneath it. ${prod.name} ${prod.no}: ${words} ingredients.`, specs: [`Label ${LABEL.w} × ${LABEL.h} mm`, "6 columns · 5 zones", "Count: step 7 of the scale"], day: true },
  ];

  const [step, setStep] = useState(0);
  const refs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const els = refs.current.filter(Boolean) as HTMLLIElement[];
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStep(Number((e.target as HTMLElement).dataset.i));
      },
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

  const day = frames[step].day;
  const boxes = glyphBoxes();
  const ws = WH / 100;
  const m = (v: number) => v * MS;

  return (
    <section className={l.launch} data-day={day || undefined} aria-labelledby="hv-launch-h">
      {children}

      <div className={l.sequence}>
        <div className={l.stage}>
          <svg viewBox="0 0 800 560" className={l.plate} role="img" aria-label={`The Halvarre launch plate at ${frames[step].time}: the mark drawn on its 100-unit square, the wordmark with its glyph boxes and the ${prod.name} label. Each frame is described in the text beside it.`}>
            <defs>
              <linearGradient id="hl-beam" x1="0" y1="0" x2="0.5" y2="1">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.85" />
                <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="hl-dawn" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0" stopColor="var(--hv-frost)" stopOpacity="0.55" />
                <stop offset="1" stopColor="var(--hv-frost)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect width="800" height="560" className={l.ground} />
            <rect y="240" width="800" height="320" fill="url(#hl-dawn)" className={l.dawn} data-step={step} />
            <polygon points="300,0 470,0 260,560 40,560" fill="url(#hl-beam)" className={l.beam} data-step={step} />

            {/* the mark's square and its axes */}
            <g className={l.frost} aria-hidden="true">
              <rect x={MX} y={MY} width={m(100)} height={m(100)} />
              <path d={`M${MX} ${MY + m(50)}H${MX + m(100)}M${MX + m(50)} ${MY}V${MY + m(100)}`} strokeDasharray="2 4" />
            </g>

            <g transform={`translate(${MX} ${MY}) scale(${MS})`}>
              <Part at={0} step={step} ghost={<circle cx={G.ring.cx} cy={G.ring.cy} r={G.ring.r} className={l.ghostLine} />}>
                <circle cx={G.ring.cx} cy={G.ring.cy} r={G.ring.r} className={l.inkStroke} strokeWidth={G.ring.stroke} />
                <path d={G.tick} className={l.inkFill} />
              </Part>
              <Part at={1} step={step} ghost={<path d={G.peak + G.horizon} className={l.ghostLine} />}>
                <path d={G.peak} className={l.inkFill} />
                <path d={G.horizon} className={l.inkFill} />
              </Part>
              <Part at={2} step={step} ghost={<path d={G.ripples.join("")} className={l.ghostLine} />}>
                {G.ripples.map((d, i) => (
                  <path key={i} d={d} className={step === 2 ? l.accentFill : l.inkFill} />
                ))}
              </Part>
            </g>

            {/* annotations, one set per frame */}
            <g className={l.notes}>
              <g data-on={step === 0 || undefined}>
                <path d={`M${MX + m(50)} ${MY + m(50)}L${MX + m(50) + m(45.6) * 0.7071} ${MY + m(50) - m(45.6) * 0.7071}`} className={l.dim} />
                <text x={MX + m(50) + m(45.6) * 0.7071 + 10} y={MY + m(50) - m(45.6) * 0.7071 - 4} className={l.t}>
                  r 45.6 · stroke 2.6
                </text>
                <text x={MX + m(50) + 10} y={MY - 6} className={l.t}>
                  N · tick 10
                </text>
              </g>
              <g data-on={step === 1 || undefined}>
                <path d={`M${MX + m(25)} ${MY + m(18)}H${MX + m(75)}M${MX + m(25)} ${MY + m(16)}v${m(4)}M${MX + m(75)} ${MY + m(16)}v${m(4)}`} className={l.dim} />
                <text x={MX + m(50)} y={MY + m(15)} textAnchor="middle" className={l.t}>
                  50
                </text>
                <path d={`M${MX + m(82)} ${MY + m(22)}V${MY + m(50)}M${MX + m(80)} ${MY + m(22)}h${m(4)}M${MX + m(80)} ${MY + m(50)}h${m(4)}`} className={l.dim} />
                <text x={MX + m(86)} y={MY + m(38)} className={l.t}>
                  28
                </text>
              </g>
              <g data-on={step === 2 || undefined}>
                {G.ripples.map((_, i) => (
                  <path key={i} d={`M${MX + m(90)} ${MY + m(54.2 + i * 5.2)}h${m(6)}`} className={l.dim} />
                ))}
                <text x={MX + m(98)} y={MY + m(66)} className={l.t}>
                  5 × 1.8
                </text>
                <text x={MX + m(98)} y={MY + m(66) + 16} className={l.t}>
                  pitch 5.2
                </text>
              </g>
            </g>

            {/* the wordmark, with its glyph boxes while it is new */}
            <Part at={3} step={step} ghost={<g transform={`translate(${WX} ${WY}) scale(${ws})`} dangerouslySetInnerHTML={{ __html: `<g fill="none" stroke="currentColor" stroke-width="${(1 / ws).toFixed(2)}">${wordmarkPaths()}</g>` }} />}>
              <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(WX, WY, WH, "currentColor") }} />
            </Part>
            <g className={l.notes}>
              <g data-on={step === 3 || undefined}>
                {boxes.map((b, i) => (
                  <rect key={i} x={WX + b.x * ws} y={WY} width={b.w * ws} height={WH} className={l.box} />
                ))}
                <path d={`M${WX - 12} ${WY + STROKES.crossbar * ws}H${WX + WORDMARK_W * ws + 12}`} className={l.dim} strokeDasharray="3 3" />
                <text x={WX + WORDMARK_W * ws + 16} y={WY + STROKES.crossbar * ws + 4} className={l.t}>
                  bar 47
                </text>
                <text x={WX + (boxes[1].x + (boxes[4].x + boxes[4].w)) * ws * 0.5} y={WY - 14} textAnchor="middle" className={l.t}>
                  peak · reflection · peak
                </text>
              </g>
            </g>

            {/* the label grid's five zones, lettered A to E until the label is lit */}
            {step < 4 ? (
              <g aria-hidden="true">
                {LABEL_ZONES.map((z) => (
                  <text key={z.id} x={LX - 10} y={LY + ((z.y0 + z.y1) / 2) * LS + 4} textAnchor="end" className={l.t}>
                    {z.id}
                  </text>
                ))}
              </g>
            ) : null}

            {/* the label, in daylight */}
            <Part
              at={4}
              step={step}
              ghost={
                <>
                  <g transform={`translate(${LX} ${LY}) scale(${LS})`} dangerouslySetInnerHTML={{ __html: labelGridOverlay("currentColor", "currentColor") }} />
                  <rect x={LX} y={LY} width={LABEL.w * LS} height={LABEL.h * LS} className={l.ghostLine} />
                </>
              }
            >
              <g transform={`translate(${LX} ${LY}) scale(${LS})`} dangerouslySetInnerHTML={{ __html: labelArtwork(c) }} />
              <rect x={LX} y={LY} width={LABEL.w * LS} height={LABEL.h * LS} className={l.labelEdge} />
            </Part>
            <g className={l.notes}>
              <g data-on={step === 4 || undefined}>
                <path d={`M${LX - 14} ${LY + 16.6 * LS}V${LY + 34.2 * LS}M${LX - 18} ${LY + 16.6 * LS}h8M${LX - 18} ${LY + 34.2 * LS}h8`} className={l.dim} />
                <text x={LX - 22} y={LY + 26 * LS} textAnchor="end" className={l.t}>
                  Zone C · count
                </text>
                <text x={LX + LABEL.w * LS} y={LY + LABEL.h * LS + 22} textAnchor="end" className={l.t}>
                  {`${LABEL.w} × ${LABEL.h} mm · shown at ${LS}:1`}
                </text>
              </g>
            </g>
          </svg>

          <nav className={l.clock} aria-label="Frames of the launch">
            <span className={l.clockNow} aria-hidden="true">
              {frames[step].time} · {frames[step].title}
            </span>
            <span className={l.clockTrack}>
              {frames.map((f, i) => (
                <button key={f.time} type="button" aria-label={`${f.time}, ${f.title}`} aria-current={i === step ? "step" : undefined} data-past={i < step || undefined} onClick={() => go(i)}>
                  {f.time}
                </button>
              ))}
            </span>
          </nav>
        </div>

        <ol className={l.frames}>
          {frames.map((f, i) => (
            <li
              key={f.time}
              ref={(el) => {
                refs.current[i] = el;
              }}
              data-i={i}
              data-active={i === step || undefined}
              className={l.frame}
            >
              <p className={l.frameTime}>
                <span>{f.time}</span>
                <span>
                  Frame {i + 1} of {frames.length}
                </span>
              </p>
              <h2 className={l.frameTitle}>{f.title}</h2>
              <p className={l.frameText}>{f.text}</p>
              <ul className={l.frameSpecs}>
                {f.specs.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      <p className={l.coda}>
        <span>{FICTIONAL_LINE}</span>
        <span>The identity book follows: every rule, every application, every file.</span>
      </p>
    </section>
  );
}
