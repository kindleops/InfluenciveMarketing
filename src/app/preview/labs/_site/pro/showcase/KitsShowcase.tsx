"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import { BusinessCard, Hoarding, Letterhead, TitleBlockSheet } from "@/labs/kits/fenholm/applications";
import { DEFAULT_STATE, NOTICE, noticeInk, tokensFrom } from "@/labs/kits/fenholm/kit";
import { contrast, cssVars, ensureContrast } from "@/labs/sites/fenholm/tokens";
import { cardBack, cardFront, cartonDielineSvg, ctx as makeCtx, frame } from "@/labs/kits/halvarre/art";
import { birch, lingonberry } from "@/labs/kits/halvarre/botanicals";
import { DEFAULTS, derivePalette, FICTIONAL_LINE, fonts } from "@/labs/kits/halvarre/brand";
import { letterhead, shopfront, SHOP } from "@/labs/kits/halvarre/campaign";
import { Film as FenholmFilm } from "../../../kits/fenholm/Film";
import { Film as HalvarreFilm } from "../../../kits/halvarre/Film";
import s from "./showcase.module.css";

/* Brand identity production kits, shown with what exists today: each free
   kit's own campaign film (played by scrolling, laid out as stills under
   reduced motion) and its application spreads, drawn live by the kits' own
   builders in their default settings. All of it is the free kits; the
   production files are premium work that does not exist yet. Both brands
   are fictional. */

const KITS = [
  { id: "fenholm", name: "Fenholm", line: "An architecture practice", href: "/preview/labs/kits/fenholm" },
  { id: "halvarre", name: "Halvarre", line: "Skincare from the north", href: "/preview/labs/kits/halvarre" },
] as const;

function Art({ svg, className }: { svg: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: svg }} />;
}

function useFenholm() {
  return useMemo(() => {
    const t = tokensFrom(DEFAULT_STATE);
    const bw = contrast("#000000", t.paper) >= contrast("#ffffff", t.paper) ? "#000000" : "#ffffff";
    const style = {
      ...cssVars(t),
      "--fh-sans": "var(--l-archivo), Archivo, 'Arial Narrow', sans-serif",
      "--fh-serif": "var(--l-newsreader), Newsreader, Georgia, serif",
      "--fh-notice-ink": noticeInk(t),
      "--fh-text-ink": noticeInk(t),
      "--fh-text-graphite": ensureContrast(t.graphite, t.paper, 4.6, bw),
      "--fh-text-accent": ensureContrast(t.accentText, t.paper, 4.6, bw),
      "--fh-accent-deep": ensureContrast(t.accent, t.paper, 5.2, bw),
    } as CSSProperties;
    return { t, style };
  }, []);
}

function useHalvarre() {
  return useMemo(() => {
    const pal = derivePalette(DEFAULTS);
    const c = makeCtx(DEFAULTS, pal, fonts(DEFAULTS, "page"));
    const st = { ink: pal.ink, accent: pal.accent, paper: pal.paper };
    return { c, pal, drawing: lingonberry(st), shelf: birch(st) };
  }, []);
}

function FenholmSpreads() {
  const { style } = useFenholm();
  const W = DEFAULT_STATE.w;
  const P = DEFAULT_STATE.pen;
  return (
    <div className={s.spreads} style={style} data-kit="fenholm">
      <figure className={s.spread} data-layout="sheet">
        <div className={s.spreadArt}>
          <TitleBlockSheet wdth={W} pen={P} id="pro-fh-sheet" />
        </div>
        <figcaption className={s.spreadCap}>
          <span>Drawing sheet with title block · A3</span>
          <span>Free kit, live</span>
        </figcaption>
      </figure>
      <figure className={s.spread} data-layout="stationery">
        <div className={s.spreadArt} data-paper="">
          <Letterhead wdth={W} pen={P} id="pro-fh-letter" />
        </div>
        <div className={s.cards}>
          <div className={s.spreadArt} data-paper="">
            <BusinessCard side="front" wdth={W} pen={P} id="pro-fh-card-f" />
          </div>
          <div className={s.spreadArt} data-paper="">
            <BusinessCard side="back" wdth={W} pen={P} id="pro-fh-card-b" />
          </div>
        </div>
        <figcaption className={s.spreadCap}>
          <span>Letterhead · A4, and business card · 85 × 55 mm</span>
          <span>Free kit, live</span>
        </figcaption>
      </figure>
      <figure className={s.spread} data-layout="wide">
        <div className={s.spreadArt}>
          <Hoarding wdth={W} pen={P} id="pro-fh-hoarding" />
        </div>
        <figcaption className={s.spreadCap}>
          <span>Site hoarding · 2440 × 1220 mm</span>
          <span>Free kit, live</span>
        </figcaption>
      </figure>
      <p className={s.fictional}>{NOTICE}.</p>
    </div>
  );
}

function HalvarreSpreads() {
  const { c, pal, drawing } = useHalvarre();
  return (
    <div className={s.spreads} style={{ "--hv-paper": pal.paper } as CSSProperties} data-kit="halvarre">
      <figure className={s.spread} data-layout="sheet">
        <Art className={s.spreadArt} svg={cartonDielineSvg(c)} />
        <figcaption className={s.spreadCap}>
          <span>Carton dieline, as the free kit draws it on its page</span>
          <span>Print-prepared dielines are Pro (planned)</span>
        </figcaption>
      </figure>
      <figure className={s.spread} data-layout="stationery">
        <Art className={s.spreadArt} svg={frame(210, 297, letterhead(c, drawing), "Halvarre letterhead, A4, with an example letter")} />
        <div className={s.cards}>
          <Art className={s.spreadArt} svg={frame(85, 55, cardFront(c), "Halvarre business card, front")} />
          <Art className={s.spreadArt} svg={frame(85, 55, cardBack(c), "Halvarre business card, back")} />
        </div>
        <figcaption className={s.spreadCap}>
          <span>Letterhead · A4, and business card · 85 × 55 mm</span>
          <span>Free kit, live</span>
        </figcaption>
      </figure>
      <figure className={s.spread} data-layout="wide">
        <Art className={s.spreadArt} svg={frame(SHOP.w, SHOP.h, shopfront(c), "Halvarre shopfront in elevation: fascia, frost-lettered window, door and blade sign")} />
        <figcaption className={s.spreadCap}>
          <span>Shopfront · elevation</span>
          <span>Free kit, live</span>
        </figcaption>
      </figure>
      <p className={s.fictional}>{FICTIONAL_LINE}.</p>
    </div>
  );
}

function FenholmReel() {
  const { t, style } = useFenholm();
  return (
    <div style={style}>
      <FenholmFilm tokens={t} wdth={DEFAULT_STATE.w} pen={DEFAULT_STATE.pen} />
    </div>
  );
}

function HalvarreReel() {
  const { c, shelf } = useHalvarre();
  return <HalvarreFilm c={c} shelfDrawing={shelf} />;
}

export function KitsShowcase() {
  const [kit, setKit] = useState<(typeof KITS)[number]["id"]>("fenholm");
  const current = KITS.find((k) => k.id === kit) ?? KITS[0];
  return (
    <section className={s.showcase} data-show="kits" aria-labelledby="show-h">
      <header className={s.showHead}>
        <h2 id="show-h" className={s.showTitle}>
          Two fictional brands, at work
        </h2>
        <p className={s.showLede}>Each free kit&rsquo;s campaign film and its applications, drawn live by the kit&rsquo;s own code. The production editions take these to print; this is the free work they start from.</p>
      </header>
      <div className={s.benchPick} role="group" aria-label="Kit">
        {KITS.map((k) => (
          <button key={k.id} type="button" aria-pressed={kit === k.id} className={s.benchBtn} onClick={() => setKit(k.id)}>
            <span className={s.benchName}>
              {k.name} <span className={s.flag}>Fictional</span>
            </span>
            <span className={s.benchLine}>{k.line}</span>
          </button>
        ))}
      </div>

      <div className={s.reel} key={`reel-${kit}`} data-kit={kit}>
        <p className={s.built}>
          <span className={s.builtTag}>Included free</span>
          The campaign film from the free <Link href={current.href}>{current.name} kit</Link>
        </p>
        {kit === "fenholm" ? <FenholmReel /> : <HalvarreReel />}
      </div>

      <div className={s.spreadsHead}>
        <h3 className={s.subTitle}>Application spreads</h3>
        <p className={s.subLede}>What the production edition prepares for a printer: stationery, signage and, for Halvarre, packaging. Shown here as the free kit draws them.</p>
      </div>
      {kit === "fenholm" ? <FenholmSpreads /> : <HalvarreSpreads />}
    </section>
  );
}
