"use client";

import { useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Backdrop, GlowFrame } from "@/components/premium/Premium";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import type { HeroData } from "../types";
import s from "./service-web-design.module.css";

/*
 * Web design: a light, typographic hero laid on the dark site like a proof
 * sheet on a desk. The headline is the subject. Beneath it, one (fictional)
 * page is pulled as three printed proofs: 1440, 834 and 390 pixels wide, on
 * 12, 8 and 4 column grids. The page is laid out on those grids for real, so
 * the ruled columns are the ones the blocks sit on, and each width is its
 * own composition rather than a scaled copy. The only motion is the grid
 * being ruled in once; the visitor can hide it.
 */

type Bp = "d" | "t" | "p";
const PROOFS: { bp: Bp; cls: "p1" | "p2" | "p3"; tag: string; w: number; cols: number }[] = [
  { bp: "d", cls: "p1", tag: "A", w: 1440, cols: 12 },
  { bp: "t", cls: "p2", tag: "B", w: 834, cols: 8 },
  { bp: "p", cls: "p3", tag: "C", w: 390, cols: 4 },
];
const FEATURES = ["Made to last", "Repaired, not replaced", "Sold by people who use them"];

function Page({ bp, cols }: { bp: Bp; cols: number }) {
  return (
    <div className={s.page} data-bp={bp}>
      <div className={s.layout}>
        <div className={s.nav}>
          <b>Tansley &amp; Daughters</b>
          <span className={s.links}>
            <span>Tools</span>
            <span>Workshop</span>
            <span>Journal</span>
            <span>Visit</span>
          </span>
        </div>
        <p className={s.headline}>Good tools, kept for decades.</p>
        <div className={s.img} />
        <div className={s.para}>
          <i />
          <i />
          <i />
          <i />
        </div>
        {FEATURES.map((f) => (
          <div key={f} className={s.feat}>
            <b>{f}</b>
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
      <div className={s.grid}>
        {Array.from({ length: cols }, (_, n) => (
          <i key={n} style={{ "--n": n } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const [grid, setGrid] = useState(true);

  return (
    <section aria-labelledby="page-title" className={s.hero} style={HERO_SERIFS}>
      <Backdrop lightTop="46%" />
      <GlowFrame className={s.glow}>
      <div className={s.sheet} data-grid={grid ? "on" : "off"}>
        <div className={s.folio}>
          <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
          <span className={s.folioMid}>Proof 3 · one page, three widths</span>
          <span className={s.folioEnd}>Illustrative · example page</span>
        </div>

        <h1 id="page-title" className={s.h1}>
          <span>{data.title[0]}</span> <em>{data.title[1]}</em>
        </h1>

        <div className={s.spread}>
          {PROOFS.map((p) => (
            <figure key={p.bp} className={`${s.proof} ${s[p.cls]}`}>
              <figcaption className={s.cap}>
                <span>
                  <b>{p.tag}</b> · {p.w} px
                </span>
                <span>{p.cols} col</span>
              </figcaption>
              <div className={s.paper} role="img" aria-label={`Illustrative proof of an example page at ${p.w} pixels wide, laid out on a ${p.cols}-column grid.`}>
                <div className={s.clip}>
                  <Page bp={p.bp} cols={p.cols} />
                </div>
              </div>
            </figure>
          ))}

          <div className={s.notes}>
            <span className={s.notesLabel}>{data.eyebrow}</span>
            <p className={s.lead}>{data.lead}</p>
            <div className={s.ctas}>
              <Button href={data.primary.href} arrow className={s.ink}>
                {data.primary.label}
              </Button>
              {data.secondary && (
                <Button href={data.secondary.href} variant="secondary">
                  {data.secondary.label}
                </Button>
              )}
            </div>
            <button type="button" className={s.toggle} aria-pressed={grid} onClick={() => setGrid((g) => !g)}>
              <i aria-hidden="true" />
              Layout grid
            </button>
          </div>
        </div>
      </div>
      </GlowFrame>
    </section>
  );
}
