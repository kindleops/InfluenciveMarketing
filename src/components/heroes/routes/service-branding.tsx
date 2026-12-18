"use client";

import { useState } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Backdrop, GlowFrame } from "@/components/premium/Premium";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-branding.module.css";

/*
 * Branding: an identity specimen sheet for a fictional regional rail line,
 * Norrow Line. The page title is set as the sheet's display sample. Switching
 * the applied context (signage, app, document) re-draws the application and
 * marks which colours, sizes and mark the system used for it.
 */

type Ctx = "signage" | "app" | "document";
const CTX: { id: Ctx; label: string; colours: string[]; sizes: string[] }[] = [
  { id: "signage", label: "Signage", colours: ["ink", "signal", "chalk"], sizes: ["d", "l"] },
  { id: "app", label: "App", colours: ["chalk", "ink", "signal", "rail"], sizes: ["t", "b", "l"] },
  { id: "document", label: "Document", colours: ["chalk", "ink", "rail"], sizes: ["d", "b"] },
];
const COLOURS = [
  { id: "ink", name: "Norrow Ink", hex: "#141B2D" },
  { id: "signal", name: "Signal", hex: "#D9482B" },
  { id: "chalk", name: "Chalk", hex: "#F2EFE8" },
  { id: "rail", name: "Rail Grey", hex: "#5E6875" },
];
const SIZES = [
  { id: "d", px: 40, name: "Display 64" },
  { id: "t", px: 26, name: "Title 28" },
  { id: "b", px: 17, name: "Text 17" },
  { id: "l", px: 12, name: "Label 12" },
];

function Mark({ size, tone = "ink" }: { size: number; tone?: "ink" | "chalk" }) {
  const bg = tone === "ink" ? "#141B2D" : "#F2EFE8";
  const fg = tone === "ink" ? "#F2EFE8" : "#141B2D";
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className={s.mark}>
      <rect width="48" height="48" rx="11" fill={bg} />
      <path d="M14 36V12h4.5l11 16.5V12H34v24h-4.5l-11-16.5V36z" fill={fg} />
      <circle cx="38.5" cy="9.5" r="4" fill="#D9482B" />
    </svg>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const [ctx, setCtx] = useState<Ctx>("signage");
  const on = CTX.find((c) => c.id === ctx)!;

  return (
    <section aria-labelledby="page-title" className={s.hero}>
      <Backdrop lightTop="46%" />
      <GlowFrame className={s.glow}>
      <div className={s.sheet}>
        <div className={s.meta}>
          <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
          <span className={s.metaMid}>Norrow Line · identity specimen · sheet 01</span>
          <span>Fictional brand · example work</span>
        </div>

        <div className={s.main}>
          <div className={s.type}>
            <p className={s.spec}>
              <b>A</b> Display · Inter 650 · 64/62 · −3.5
            </p>
            <h1 id="page-title" className={s.title}>
              <span>{data.title[0]}</span> <span>{data.title[1]}</span>
            </h1>
            <p className={s.spec}>
              <b>B</b> Text · Inter 400 · 17/26
            </p>
            <p className={s.lead}>{data.lead}</p>
            <div className={s.ctas}>
              <Button href={data.primary.href} arrow className={s.primary}>
                {data.primary.label}
              </Button>
              {data.secondary && (
                <Button href={data.secondary.href} variant="secondary" className={s.secondary}>
                  {data.secondary.label}
                </Button>
              )}
            </div>
            <p className={`${s.spec} ${s.gridNote}`}>
              <b>H</b> Grid · 12 columns · 24 gutter · 8 baseline
            </p>
          </div>

          <div className={s.applied}>
            <div className={s.switch}>
              <p className={s.spec} id="br-ctx">
                <b>C</b> Applied to
              </p>
              <div role="group" aria-labelledby="br-ctx" className={s.tabs}>
                {CTX.map((c) => (
                  <button key={c.id} type="button" aria-pressed={ctx === c.id} onClick={() => setCtx(c.id)}>
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className={s.stage} role="img" aria-label={`Example ${on.label.toLowerCase()} for the fictional Norrow Line`}>
              <div className={s.sign} data-on={ctx === "signage" || undefined}>
                <div className={s.signTop}>
                  <Mark size={44} tone="chalk" />
                  <span>Norrow Line</span>
                </div>
                <div className={s.signName}>Kelby Junction</div>
                <div className={s.signRow}>
                  <i>2</i>
                  <span>Trains to Ashwater and Merrow</span>
                  <svg width="40" height="20" viewBox="0 0 40 20" aria-hidden="true">
                    <path d="M0 10h36M28 2l8 8-8 8" stroke="#F2EFE8" strokeWidth="2.4" fill="none" />
                  </svg>
                </div>
              </div>

              <div className={s.app} data-on={ctx === "app" || undefined}>
                <div className={s.phone}>
                  <div className={s.appBar}>
                    <Mark size={22} />
                    <span>Tickets</span>
                  </div>
                  <p className={s.appRoute}>
                    Kelby Junction
                    <br />
                    to Ashwater
                  </p>
                  <div className={s.appTime}>
                    <b>08:42</b>
                    <i>Platform 2</i>
                  </div>
                  <div className={s.appCode} />
                  <span className={s.appBtn}>Show ticket</span>
                </div>
              </div>

              <div className={s.doc} data-on={ctx === "document" || undefined}>
                <div className={s.page}>
                  <div className={s.docHead}>
                    <Mark size={26} />
                    <span>Norrow Line</span>
                  </div>
                  <p className={s.docTitle}>Spring timetable</p>
                  <p className={s.docSub}>Kelby Junction to Ashwater, weekdays</p>
                  <table className={s.docTable}>
                    <tbody>
                      {[
                        ["06:12", "06:58", "2"],
                        ["07:12", "07:58", "2"],
                        ["08:42", "09:27", "2"],
                        ["09:42", "10:28", "1"],
                      ].map((r) => (
                        <tr key={r[0]}>
                          <td>{r[0]}</td>
                          <td>{r[1]}</td>
                          <td>P{r[2]}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className={s.strip}>
          <div className={s.mod}>
            <p className={s.spec}>
              <b>D</b> Colour
            </p>
            <ul className={s.swatches}>
              {COLOURS.map((c) => (
                <li key={c.id} data-used={on.colours.includes(c.id) || undefined}>
                  <i style={{ background: c.hex }} aria-hidden="true" />
                  <span>{c.name}</span>
                  <code>{c.hex}</code>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.mod}>
            <p className={s.spec}>
              <b>E</b> Scale
            </p>
            <ul className={s.scale}>
              {SIZES.map((z) => (
                <li key={z.id} data-used={on.sizes.includes(z.id) || undefined}>
                  <span style={{ fontSize: z.px }} aria-hidden="true">
                    Aa
                  </span>
                  <code>{z.name}</code>
                </li>
              ))}
            </ul>
          </div>
          <div className={`${s.mod} ${s.marks}`}>
            <p className={s.spec}>
              <b>F</b> Mark
            </p>
            <div className={s.markRow}>
              <span className={s.clear}>
                <Mark size={52} />
              </span>
              <Mark size={32} />
              <Mark size={20} />
            </div>
          </div>
          <div className={`${s.mod} ${s.voice}`}>
            <p className={s.spec}>
              <b>G</b> Voice
            </p>
            <p className={s.words}>Plain. Punctual. Warm.</p>
            <p className={s.dodont}>
              <span>Say</span> “Next train 08:42, platform 2.”
              <br />
              <span>Not</span> “Exciting journeys await!”
            </p>
          </div>
        </div>
      </div>
      </GlowFrame>
    </section>
  );
}
