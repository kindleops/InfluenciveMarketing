"use client";

import { useCallback, useDeferredValue, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import {
  contrastPairs,
  derivePalette,
  FICTIONAL_LINE,
  fonts,
  grade,
  KIT_VERSION,
  NUMBER_WORDS,
  PRODUCTS,
  correctContrast,
  failingPairs,
  mapImport,
  readable,
  shareQuery,
  textColours,
  typeScale,
} from "@/labs/kits/halvarre/brand";
import { botanicalPlate, letterhead, PLATE_H, PLATE_IDS, PLATE_W, plateInfo, SHOP, shopfront } from "@/labs/kits/halvarre/campaign";
import { usePaletteImport } from "@/labs/kits/palette-import";
import { deltaOk, mix, oklchCss, rgbCss, simulate, type Vision } from "@/labs/kits/halvarre/color";
import { glyphBoxes, markGroup, MIN, STROKES, svgDoc, wordmarkGroup, WORDMARK_W } from "@/labs/kits/halvarre/marks";
import {
  cardBack,
  cardFront,
  cartonDielineSvg,
  cartonModel,
  ctx as makeCtx,
  frame,
  JAR_LABEL,
  jarLabelDielineSvg,
  labelArtwork,
  labelDielineSvg,
  labelGridOverlay,
  LABEL,
  LABEL_ZONES,
  lightStudy,
  packName,
  productModel,
  shelfCard,
  socialLink,
  socialPortrait,
  socialSquare,
} from "@/labs/kits/halvarre/art";
import { birch, lingonberry, spruce } from "@/labs/kits/halvarre/botanicals";
import { VOICE } from "@/labs/kits/halvarre/voice";
import { tokensCss, tokensJson } from "@/labs/kits/halvarre/tokens";
import { byteLength, kitFiles, kitZip } from "@/labs/kits/halvarre/exports";
import { copyText } from "../../_site/url-state";
import { useKitConfig } from "./useKitConfig";
import { Customise } from "./Customise";
import { Film } from "./Film";
import { Launch } from "./Launch";
import { Materials } from "./Materials";
import s from "./kit.module.css";

/* Halvarre identity book (K5). One client component holds the settings;
   every figure below is generated from them by the kit's own builders, the
   same ones that write the downloads. */

function Art({ svg, className }: { svg: string; className?: string }) {
  return <div className={className ? `${s.art} ${className}` : s.art} dangerouslySetInnerHTML={{ __html: svg }} />;
}

function Folio({ n, id, title, meta, children }: { n: string; id: string; title: string; meta: string; children?: ReactNode }) {
  return (
    <header className={s.folio}>
      <span className={s.folioN}>{n}</span>
      <h2 id={id} className={s.folioTitle}>
        {title}
      </h2>
      <span className={s.folioMeta}>{meta}</span>
      {children ? <div className={s.folioLede}>{children}</div> : null}
    </header>
  );
}

function download(name: string, content: string | Uint8Array, mime: string) {
  const blob = new Blob([content as BlobPart], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

const kb = (n: number) => (n < 1024 ? `${n} B` : `${(n / 1024).toFixed(1)} KB`);

const CONTENTS = [
  ["01", "idea", "The idea"],
  ["02", "marks", "Wordmark and mark"],
  ["03", "colour", "Colour"],
  ["04", "type", "Type"],
  ["05", "grid", "The label grid"],
  ["06", "imagery", "Imagery"],
  ["07", "voice", "Voice"],
  ["08", "applications", "Launch campaign"],
  ["09", "tokens", "Tokens"],
  ["10", "downloads", "Downloads and licence"],
] as const;

const VISIONS: { id: Vision | "normal"; name: string }[] = [
  { id: "normal", name: "Typical vision" },
  { id: "protanopia", name: "Protanopia" },
  { id: "deuteranopia", name: "Deuteranopia" },
  { id: "tritanopia", name: "Tritanopia" },
];

/** `after`: server-rendered lines at the end of the page's main element (where the kit belongs in Labs). */
export function KitBook({ after }: { after?: ReactNode } = {}) {
  const [cfg, set, reset] = useKitConfig();
  const view = useDeferredValue(cfg);
  const [construction, setConstruction] = useState(true);
  // The cover's window light drifts without end, so it has a pause control (WCAG 2.2.2).
  const [lightPaused, setLightPaused] = useState(false);
  const [gridOn, setGridOn] = useState(true);
  const [copied, setCopied] = useState("");

  const pal = useMemo(() => derivePalette(view), [view]);
  const f = useMemo(() => fonts(view, "page"), [view]);
  const c = useMemo(() => makeCtx(view, pal, f), [view, pal, f]);
  const pairs = useMemo(() => contrastPairs(pal), [pal]);
  const scale = useMemo(() => typeScale(view), [view]);
  const files = useMemo(() => kitFiles(view), [view]);
  const css = useMemo(() => tokensCss(view), [view]);
  const json = useMemo(() => tokensJson(view), [view]);
  const prod = c.prod;
  const words = NUMBER_WORDS[prod.ingredients.length];
  const Words = words.charAt(0).toUpperCase() + words.slice(1);
  const drawings = useMemo(() => {
    const st = { ink: pal.ink, accent: pal.accent, paper: pal.paper };
    return { spruce: spruce(st), birch: birch(st), lingonberry: lingonberry(st) };
  }, [pal]);
  const plates = useMemo(() => PLATE_IDS.map((id) => ({ id, ...plateInfo(id), svg: botanicalPlate(c, id) })), [c]);
  const txt = useMemo(() => textColours(pal), [pal]);
  const [phone, setPhone] = useState(false);

  const [imported, dismissImport] = usePaletteImport((roles) => {
    const { patch } = mapImport(roles);
    for (const [key, v] of Object.entries(patch)) set(key as "paper" | "ink" | "accent" | "board", v as string);
  });
  const livePal = derivePalette(cfg);
  const importFailing = imported?.ok ? failingPairs(livePal) : [];
  const titleRef = useRef<HTMLHeadingElement>(null);
  const correct = useCallback(() => {
    const next = correctContrast(cfg);
    set("ink", next.ink);
    set("accent", next.accent);
    set("board", next.board);
  }, [cfg, set]);

  const zip = useCallback(() => download("halvarre-kit.zip", kitZip(cfg), "application/zip"), [cfg]);
  const guidelinesHref = `/preview/labs/kits/halvarre/guidelines${shareQuery(cfg)}`;

  const vars = {
    "--hv-paper": pal.paper,
    // Book text uses colours kept readable on the chosen paper; the
    // specimens and artwork below use the palette exactly as chosen.
    "--hv-ink": txt.ink,
    "--hv-ink2": txt.ink2,
    "--hv-line": pal.line,
    "--hv-accent": txt.accent,
    "--hv-board": pal.board,
    "--hv-board-ink": pal.boardInk,
    "--hv-frost": pal.frost,
    "--hv-night": pal.night,
    "--hv-wash": mix(pal.paper, pal.ink, 0.045),
    "--hv-wash-2": mix(pal.paper, pal.ink, 0.08),
    "--hv-board-wash": mix(pal.paper, pal.board, 0.5),
    "--hv-frame": mix(pal.paper, pal.ink, 0.3),
    "--hv-on-night": pal.onNight,
    "--hv-accent-night": pal.accentOnNight,
    "--hv-display": view.disp === "wide" ? "var(--l-archivo), Archivo, sans-serif" : "var(--l-newsreader), Newsreader, Georgia, serif",
    "--hv-display-fvs": view.disp === "wide" ? `"wdth" ${view.lw}` : "normal",
    "--hv-dw": view.dw,
    "--hv-lw": view.lw,
    "--hv-lg": view.lg,
    "--hv-lt": `${view.lt / 100}em`,
  } as CSSProperties;

  const wmW = WORDMARK_W;
  const boxes = glyphBoxes();

  return (
    <main id="main" className={s.book} style={vars}>
      <p className={s.strip}>
        <span>Brand Studio</span>
        <span>K5 · Luxury</span>
        <span>v{KIT_VERSION}</span>
        <span>Proposed terms, pending legal review · tokens MIT</span>
        <span>Founding Collection</span>
        <span className={s.stripFlag}>{FICTIONAL_LINE}</span>
      </p>

      {imported ? (
        <div className={s.importNotice} role="status" data-bad={imported.ok ? undefined : ""}>
          <div>
            <p className={s.importTitle}>{imported.ok ? "Palette imported from the OKLCH tool" : "Palette not imported"}</p>
            {imported.ok ? (
              <p>
                {mapImport(imported.roles)
                  .mapping.map((m) => `${m.role} #${m.hex} to ${m.to ?? "nothing (Halvarre takes its one red from primary)"}`)
                  .join(" · ")}
                .{" "}
                {importFailing.length
                  ? `${importFailing.length === 1 ? "One pair is" : `${importFailing.length} pairs are`} below the contrast its use needs: ${importFailing.map((x) => `${x.fgName} on ${x.bgName} ${x.ratio.toFixed(1)}:1`).join("; ")}. The book's text and the fictional labels stay readable either way.`
                  : "Every pair meets the contrast its use needs."}
              </p>
            ) : (
              <p>{imported.reason} The kit keeps its current palette.</p>
            )}
          </div>
          <span className={s.importActions}>
            {importFailing.length ? (
              <button type="button" className={s.btn} onClick={correct}>
                Correct the contrast
              </button>
            ) : null}
            <button
              type="button"
              className={s.btnQuiet}
              onClick={() => {
                dismissImport();
                titleRef.current?.focus();
              }}
            >
              Dismiss
            </button>
          </span>
        </div>
      ) : null}

      <Launch c={c}>
        <div className={s.launchOpening}>
          <p className={s.launchKicker}>
            <span>K5 · Brand Studio</span>
            <span>Identity launch · winter edition</span>
          </p>
          <h1 className={s.launchTitle} ref={titleRef} tabIndex={-1}>
            <svg viewBox={`0 0 ${wmW} 100`} role="img" aria-label="Halvarre">
              <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, "currentColor") }} />
            </svg>
          </h1>
          <div className={s.launchLine}>
            <p className={s.launchIdea}>Cold light, few ingredients.</p>
            <p className={s.launchLede}>A fictional maker of skincare in small batches, launched over one winter morning. Scroll through five frames, from polar night to first light, as the mark and the label come up out of the dark; the identity book follows.</p>
          </div>
        </div>
      </Launch>

      <Film c={c} shelfDrawing={drawings.birch} />

      <div className={s.layout}>
        <div className={s.pages}>
          {/* ------------------------------------------------ cover */}
          <section className={s.cover} aria-labelledby="hv-title">
            <span className={`${s.reg} ${s.regTL}`} aria-hidden="true" />
            <span className={`${s.reg} ${s.regTR}`} aria-hidden="true" />
            <div className={s.coverTop}>
              <span>Identity book · K5</span>
              <span>Skincare, from the north</span>
              <span>{FICTIONAL_LINE}</span>
            </div>
            <h2 id="hv-title" className={s.coverWordmark}>
              <svg viewBox={`0 0 ${wmW} 100`} role="img" aria-label="Halvarre identity book">
                <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, pal.ink) }} />
              </svg>
            </h2>
            <div className={s.coverBody}>
              <div className={s.coverText}>
                <p className={s.coverIdea}>Cold light, few ingredients.</p>
                <p className={s.coverLede}>
                  A complete identity for Halvarre, a fictional maker of skincare in small batches through the cold months. A restrained apothecary system: one ink, one paper, one red, and a label grid that lists every ingredient and sets their number larger than anything else on the pack.
                </p>
                <dl className={s.coverMeta}>
                  <dt>Industry</dt>
                  <dd>Small-batch skincare (fictional)</dd>
                  <dt>Type</dt>
                  <dd>Newsreader · Archivo, light and wide</dd>
                  <dt>Palette</dt>
                  <dd className={s.coverChips}>
                    {pal.roles.slice(0, 4).map((r) => (
                      <span key={r.id}>
                        <i style={{ background: r.hex }} />
                        {r.name}
                      </span>
                    ))}
                  </dd>
                  <dt>Contents</dt>
                  <dd>Ten sections · {files.length} files to download</dd>
                </dl>
                <div className={s.coverActions}>
                  <button type="button" className={s.btnSolid} onClick={zip}>
                    Download the kit <span>ZIP · {files.length} files</span>
                  </button>
                  <Link className={s.btnLine} href={guidelinesHref}>
                    Printable guidelines
                  </Link>
                </div>
              </div>
              <figure className={s.coverScene}>
                <svg viewBox="0 0 320 320" role="img" aria-label={`Light study: ${prod.name} in its ${packName(c).noun}, with its carton, under cold window light`}>
                  <defs>
                    <linearGradient id="cv-wall" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor={pal.paper} />
                      <stop offset="1" stopColor={pal.frost} />
                    </linearGradient>
                    <linearGradient id="cv-floor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor={pal.board} stopOpacity="0.55" />
                      <stop offset="1" stopColor={pal.board} />
                    </linearGradient>
                    <linearGradient id="cv-beam" x1="0" y1="0" x2="0.4" y2="1">
                      <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
                      <stop offset="1" stopColor="#ffffff" stopOpacity="0.25" />
                    </linearGradient>
                  </defs>
                  <rect width="320" height="270" fill="url(#cv-wall)" />
                  <rect y="270" width="320" height="50" fill="url(#cv-floor)" />
                  <path d="M0 270.5H320" stroke={pal.ink} strokeOpacity="0.12" strokeWidth="0.6" />
                  <g className={s.beam} data-paused={lightPaused ? "" : undefined}>
                    <polygon points="128,0 222,0 132,270 14,270" fill="url(#cv-beam)" />
                    <polygon points="14,270 132,270 108,320 -30,320" fill="#ffffff" opacity="0.32" />
                  </g>
                  <g transform="translate(6 52) scale(1.2)" dangerouslySetInnerHTML={{ __html: cartonModel(c, "cv-carton") }} />
                  <g transform="translate(150 32) scale(1.25)" dangerouslySetInnerHTML={{ __html: productModel(c, "cv-bottle", -0.6) }} />
                </svg>
                <figcaption>
                  Light study, 10:40. The window light drifts slowly across the table; with reduced motion it rests here. {prod.name} {prod.no}, example data.
                  <button type="button" className={`${s.btnQuiet} ${s.lightToggle}`} onClick={() => setLightPaused((v) => !v)}>
                    {lightPaused ? "Play the light" : "Pause the light"}
                  </button>
                </figcaption>
              </figure>
            </div>
            <span className={`${s.reg} ${s.regBL}`} aria-hidden="true" />
            <span className={`${s.reg} ${s.regBR}`} aria-hidden="true" />
          </section>

          <nav className={s.contents} aria-label="Contents of the identity book">
            <h2 className={s.contentsTitle}>Contents</h2>
            <ol>
              {CONTENTS.map(([n, id, t]) => (
                <li key={id}>
                  <a href={`#${id}`}>
                    <span>{n}</span>
                    {t}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {/* ------------------------------------------------ 01 idea */}
          <section className={s.plate} aria-labelledby="idea">
            <Folio n="01" id="idea" title="The idea" meta="Positioning · fictional" />
            <p className={s.statement}>Every Halvarre product names every ingredient, and the number of ingredients is the largest thing on the pack.</p>
            <div className={s.threeCol}>
              <div>
                <h3 className={s.small}>The brand</h3>
                <p>A fictional skincare maker working in small batches through the winter. Few products, short formulas, frosted glass and paper. The identity has to feel expensive without looking decorated.</p>
              </div>
              <div>
                <h3 className={s.small}>The idea</h3>
                <p>Cold light, few ingredients. Northern winter light is low and blue-white; it shows texture and hides nothing. The system borrows that: generous white, one dark ink, one red used like a seal.</p>
              </div>
              <div>
                <h3 className={s.small}>What it must do</h3>
                <ol className={s.musts}>
                  <li>Make the ingredient list the design, not the fine print.</li>
                  <li>Hold together on a 40 mm label and a 1440 px screen.</li>
                  <li>Never need a claim to feel like it is worth the price.</li>
                </ol>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------ 02 marks */}
          <section className={s.plate} aria-labelledby="marks">
            <Folio n="02" id="marks" title="Wordmark and mark" meta="Drawn geometry · SVG · light and dark">
              <p>The wordmark is drawn, not typed: wide light capitals with hairline horizontals. The As lose their crossbars, so the middle of the name reads as a peak, its reflection and a second peak. The mark keeps the peak and its reflection on the horizon, inside a ring with a north tick.</p>
            </Folio>
            <figure className={s.construct}>
              <div className={s.constructBar}>
                <label className={s.check}>
                  <input type="checkbox" checked={construction} onChange={(e) => setConstruction(e.target.checked)} /> Show construction
                </label>
              </div>
              <svg viewBox={`-40 -40 ${wmW + 80} 200`} role="img" aria-label="Halvarre wordmark with construction lines: cap height 100 units, stems 7, hairlines 3.2, crossbar at 47">
                <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, pal.ink) }} />
                {construction ? (
                  <g className={s.constructLines} stroke={pal.accent} fill="none" strokeWidth="0.6">
                    <path d={`M-40 0H${wmW + 40}M-40 100H${wmW + 40}M-40 ${STROKES.crossbar}H${wmW + 40}`} strokeDasharray="3 3" />
                    {boxes.map((b, i) => (
                      <rect key={i} x={b.x} y={0} width={b.w} height={100} opacity="0.5" />
                    ))}
                    <path d={`M${boxes[1].x} 112H${boxes[4].x + boxes[4].w}`} />
                    <text x={(boxes[1].x + boxes[4].x + boxes[4].w) / 2} y="128" fill={pal.accent} stroke="none" fontSize="11" textAnchor="middle" className={s.svgLabel}>
                      peak · reflection · peak
                    </text>
                    <text x={-34} y={-10} fill={pal.accent} stroke="none" fontSize="10" className={s.svgLabel}>
                      cap 100
                    </text>
                    <text x={-34} y={STROKES.crossbar - 6} fill={pal.accent} stroke="none" fontSize="10" className={s.svgLabel}>
                      bar 47
                    </text>
                    <text x={wmW + 36} y={-10} fill={pal.accent} stroke="none" fontSize="10" textAnchor="end" className={s.svgLabel}>
                      stem {STROKES.stem} · hairline {STROKES.hair}
                    </text>
                  </g>
                ) : null}
              </svg>
              <figcaption>Wordmark construction. Units: cap height = 100. Spacing is set by eye per pair (VA overlaps its boxes by 19 units so the diagonals run parallel).</figcaption>
            </figure>

            <div className={s.markRow}>
              <figure className={s.nightPlate}>
                <svg viewBox={`-60 -60 ${wmW + 120} 220`} role="img" aria-label={`Wordmark in ${pal.names.light} on Polar night`}>
                  <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, pal.onNight) }} />
                </svg>
                <figcaption>On Polar night. {pal.names.light} on {pal.night}, {pairs[5].ratio.toFixed(1)}:1.</figcaption>
              </figure>
              <figure className={s.markPlate}>
                <svg viewBox="-10 -10 120 120" role="img" aria-label="The Halvarre mark: a ring with a north tick, a peak above a horizon line and its reflection below">
                  <g dangerouslySetInnerHTML={{ __html: markGroup(0, 0, 100, pal.ink) }} />
                  {construction ? (
                    <g stroke={pal.accent} strokeWidth="0.4" fill="none" strokeDasharray="1.5 1.5">
                      <circle cx="50" cy="50" r="45.4" />
                      <path d="M0 50H100M50 -6V106M25 22H75M25 78H75" />
                    </g>
                  ) : null}
                </svg>
                <figcaption>The mark. A peak on the horizon; its reflection drawn as five ripples that shorten with depth; the tick points north.</figcaption>
              </figure>
            </div>

            <div className={s.rulesRow}>
              <figure className={s.clear}>
                <svg viewBox={`0 0 ${wmW + 200} 300`} role="img" aria-label="Clear space: one cap height on every side of the wordmark">
                  <rect x="0" y="0" width={wmW + 200} height="300" fill={pal.accent} fillOpacity="0.07" />
                  <rect x="100" y="100" width={wmW} height="100" fill={pal.paper} />
                  <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(100, 100, 100, pal.ink) }} />
                  {[
                    [0, 100],
                    [wmW + 100, 100],
                    [100, 0],
                    [100, 200],
                  ].map(([x, y], i) => (
                    <g key={i}>
                      <rect x={x} y={y} width="100" height="100" fill="none" stroke={pal.accent} strokeWidth="1.2" strokeDasharray="4 4" />
                      <text x={x + 50} y={y + 60} fontSize="26" textAnchor="middle" fill={pal.accent} className={s.svgLabel}>
                        H
                      </text>
                    </g>
                  ))}
                </svg>
                <figcaption>
                  <b>Clear space.</b> One H, the cap height, on every side. The mark keeps a quarter of its diameter.
                </figcaption>
              </figure>
              <figure className={s.minimum}>
                <div className={s.minRow}>
                  <svg viewBox={`0 0 ${wmW} 100`} style={{ width: MIN.displayPx }} role="img" aria-label={`Wordmark, display cut, at its minimum width of ${MIN.displayPx} pixels`}>
                    <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, pal.ink) }} />
                  </svg>
                  <span>
                    Display cut · {MIN.displayPx} px · {MIN.displayMm} mm
                  </span>
                </div>
                <div className={s.minRow}>
                  <svg viewBox={`0 0 ${wmW} 100`} style={{ width: MIN.smallPx }} role="img" aria-label={`Wordmark, small cut, at its minimum width of ${MIN.smallPx} pixels`}>
                    <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, pal.ink, true) }} />
                  </svg>
                  <span>
                    Small cut · {MIN.smallPx} px · {MIN.smallMm} mm
                  </span>
                </div>
                <div className={s.minRow}>
                  {[64, 36, MIN.markPx].map((px) => (
                    <svg key={px} viewBox="0 0 100 100" style={{ width: px, height: px }} role="img" aria-label={`Mark at ${px} pixels`}>
                      <g dangerouslySetInnerHTML={{ __html: markGroup(0, 0, 100, pal.ink) }} />
                    </svg>
                  ))}
                  <span>
                    Mark · 64 · 36 · {MIN.markPx} px (min) · {MIN.markMm} mm
                  </span>
                </div>
                <figcaption>
                  <b>Minimum size.</b> Under 30 mm or 160 px the small cut takes over: heavier hairlines, same drawing.
                </figcaption>
              </figure>
            </div>

            <ul className={s.donts} aria-label="Misuse">
              <li>
                <svg viewBox={`-20 -20 ${wmW + 40} 140`} aria-hidden="true">
                  <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, pal.ink) }} />
                  <rect x={boxes[1].x + 18} y="62" width={boxes[1].w - 36} height="3.2" fill={pal.ink} />
                  <rect x={boxes[4].x + 18} y="62" width={boxes[4].w - 36} height="3.2" fill={pal.ink} />
                </svg>
                <span>Don&apos;t add crossbars to the As</span>
              </li>
              <li>
                <svg viewBox={`-20 -20 ${wmW + 40} 140`} aria-hidden="true">
                  <g transform="translate(0 22) scale(1 0.62)" dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, pal.ink) }} />
                </svg>
                <span>Don&apos;t condense, stretch or shrink below minimum</span>
              </li>
              <li>
                <svg viewBox={`-20 -20 ${wmW + 40} 140`} aria-hidden="true">
                  <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, pal.accent) }} />
                </svg>
                <span>Don&apos;t set the wordmark in Lingonberry</span>
              </li>
              <li>
                <span className={s.typed} aria-hidden="true">
                  Halvarre
                </span>
                <span>Don&apos;t type the name in place of the drawing</span>
              </li>
            </ul>
          </section>

          {/* ------------------------------------------------ 03 colour */}
          <section className={s.plate} aria-labelledby="colour">
            <Folio n="03" id="colour" title="Colour" meta={`${pal.roles.length} colours · WCAG 2 pairs · colour-vision check`}>
              <p>One ink, one paper, one red. Birch is a material more than a colour: it appears as board and wood, rarely as a flat field on screen. Use the colours in roughly these proportions.</p>
            </Folio>
            <div className={s.proportion} role="img" aria-label={`Proportions of use: ${pal.names.paper} 12 parts, ${pal.names.board} 4, ${pal.names.ink} 3, ${pal.names.accent} 1`}>
              <div style={{ flex: 12, background: pal.paper }}>
                <span style={{ color: readable(pal.ink, pal.paper, 4.5) }}>{pal.names.paper} · 12</span>
              </div>
              <div style={{ flex: 4, background: pal.board }}>
                <span style={{ color: readable(pal.boardInk, pal.board, 4.5) }}>{pal.names.board} · 4</span>
              </div>
              <div style={{ flex: 3, background: pal.ink }}>
                <span style={{ color: readable(pal.paper, pal.ink, 4.5) }}>{pal.names.ink} · 3</span>
              </div>
              <div style={{ flex: 1, background: pal.accent }}>
                <span className={s.srOnly}>{pal.names.accent} · 1</span>
              </div>
            </div>
            <ul className={s.swatches}>
              {pal.roles.map((r) => (
                <li key={r.id}>
                  <span className={s.swatch} style={{ background: r.hex }} />
                  <div>
                    <b>{r.name}</b> <span className={s.role}>{r.role}</span>
                    <p>{r.usage}</p>
                    <code>{r.hex}</code> <code>RGB {rgbCss(r.hex)}</code> <code>{oklchCss(r.hex)}</code>
                  </div>
                </li>
              ))}
            </ul>

            <h3 className={s.subhead}>Contrast pairs</h3>
            <div className={s.tableWrap}>
              <table className={s.table}>
                <caption className={s.srOnly}>WCAG 2 contrast ratios for the palette&apos;s text pairs</caption>
                <thead>
                  <tr>
                    <th scope="col">Sample</th>
                    <th scope="col">Text on surface</th>
                    <th scope="col">Ratio</th>
                    <th scope="col">Grade</th>
                    <th scope="col">Target</th>
                    <th scope="col">Use</th>
                  </tr>
                </thead>
                <tbody>
                  {pairs.map((p) => (
                    <tr key={p.fgName + p.bgName}>
                      <td>
                        {/* A specimen of the pair as chosen; the row header names it. */}
                        <span className={s.sample} style={{ color: p.fg, background: p.bg }} aria-hidden="true">
                          Aa 6
                        </span>
                      </td>
                      <th scope="row">
                        {p.fgName} on {p.bgName}
                      </th>
                      <td className={s.num}>{p.ratio.toFixed(2)}:1</td>
                      <td>{grade(p.ratio)}</td>
                      <td className={p.ratio >= p.need ? s.pass : s.fail}>{p.ratio >= p.need ? `Meets ${p.need}:1` : `Below ${p.need}:1`}</td>
                      <td>{p.use}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3 className={s.subhead}>Colour-vision separation</h3>
            <p className={s.note}>The four core colours simulated for the three dichromacies (Machado, Oliveira and Fernandes, 2009, full severity). Spruce and Lingonberry separate on lightness, so they stay apart in all four rows.</p>
            <div className={s.cvd}>
              {VISIONS.map((v) => {
                const sim = (h: string) => (v.id === "normal" ? h : simulate(h, v.id));
                const d = deltaOk(sim(pal.ink), sim(pal.accent));
                return (
                  <div key={v.id} className={s.cvdRow}>
                    <span className={s.cvdName}>{v.name}</span>
                    <span className={s.cvdChips} aria-hidden="true">
                      {[pal.paper, pal.board, pal.ink, pal.accent].map((h, i) => (
                        <i key={i} style={{ background: sim(h) }} />
                      ))}
                    </span>
                    <span className={s.num}>Spruce to Lingonberry ΔE ok {d.toFixed(3)}</span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ------------------------------------------------ 04 type */}
          <section className={s.plate} aria-labelledby="type">
            <Folio n="04" id="type" title="Type" meta="Newsreader · Archivo · SIL OFL 1.1">
              <p>Newsreader carries the voice, from body text to the ingredient count. Archivo, light and opened out on its width axis, sets every label: capitals, tracked, quiet.</p>
            </Folio>
            <div className={s.specimen}>
              <p className={s.specDisplay}>Few ingredients, named.</p>
              <p className={s.specLabel}>Ingredients · Batch 0412 · 30 ml · Example data</p>
            </div>
            <div className={s.faces}>
              <div>
                <h3 className={s.small}>Newsreader</h3>
                <p className={s.faceSample} style={{ fontFamily: "var(--l-newsreader), Georgia, serif" }}>
                  Aa Bb 0123456789
                </p>
                <p>Text and display. Display weight {view.dw}, text 400. Lining figures for counts and volumes. No italics: emphasis comes from size and space.</p>
              </div>
              <div>
                <h3 className={s.small}>Archivo</h3>
                <p className={s.faceSample} style={{ fontFamily: "var(--l-archivo), sans-serif", fontWeight: view.lg, fontVariationSettings: `"wdth" ${view.lw}`, letterSpacing: `${view.lt / 100}em`, textTransform: "uppercase" }}>
                  Aa Bb 0123
                </p>
                <p>
                  Labels only. Weight {view.lg}, width {view.lw}, tracking {(view.lt / 100).toFixed(2)} em, always capitals. Never for sentences.
                </p>
              </div>
            </div>
            <h3 className={s.subhead}>Scale</h3>
            <p className={s.note}>
              Ratio {view.ratio} from a {view.base} px base. Values in px and rem; the count uses step 7.
            </p>
            <ol className={s.scale}>
              {scale.map((st) => (
                <li key={st.id}>
                  <span className={s.scaleMeta}>
                    <b>{st.id}</b>
                    <span>
                      {st.px} px · {st.rem} rem
                    </span>
                  </span>
                  <span
                    className={st.id === "small" || st.id === "fine" ? s.scaleLabel : s.scaleSample}
                    style={{ fontSize: `min(${st.px}px, ${st.id === "count" ? "34vw" : "11vw"})`, color: st.id === "count" ? pal.accent : undefined }}
                  >
                    {st.id === "count" ? String(prod.ingredients.length) : st.id === "small" || st.id === "fine" ? "Ingredients, in order" : st.n >= 4 ? "Cold light" : "Cold light, few ingredients"}
                  </span>
                </li>
              ))}
            </ol>
          </section>

          {/* ------------------------------------------------ 05 label grid */}
          <section className={s.plate} aria-labelledby="grid">
            <Folio n="05" id="grid" title="The label grid" meta={`${LABEL.w} × ${LABEL.h} mm · ${LABEL.cols} columns · 5 zones`}>
              <p>The signature of the system. Every label lists every ingredient on its own line, in order of quantity, and the count sits above them in the accent. The grid makes that work on a label smaller than a business card.</p>
            </Folio>
            <div className={s.gridLayout}>
              <figure className={s.labelFigure}>
                <div className={s.constructBar}>
                  <label className={s.check}>
                    <input type="checkbox" checked={gridOn} onChange={(e) => setGridOn(e.target.checked)} /> Show grid
                  </label>
                  <span className={s.products} role="group" aria-label="Product">
                    {PRODUCTS.map((p) => (
                      <button key={p.id} type="button" aria-pressed={view.prod === p.id} onClick={() => set("prod", p.id)}>
                        {p.no}
                      </button>
                    ))}
                  </span>
                </div>
                <Art svg={svgDoc(LABEL.w + 8, LABEL.h + 8, `<g transform="translate(4 4)">${labelArtwork(c)}${gridOn ? labelGridOverlay(pal.accent, pal.accent) : ""}</g>`, { title: `Front label for ${prod.name} ${prod.no}${gridOn ? ", with its grid" : ""}` })} className={s.labelArt} />
                <figcaption>
                  Front label, {prod.name} {prod.no}, shown about three times its printed size. Example data: fictional formula.
                </figcaption>
              </figure>
              <div className={s.gridRules}>
                <ol className={s.zones}>
                  {LABEL_ZONES.map((z) => (
                    <li key={z.id}>
                      <span className={s.zoneId}>{z.id}</span>
                      <div>
                        <b>{z.name}</b> <span className={s.num}>{z.y0}–{z.y1} mm</span>
                        <p>{z.rule}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <table className={s.table}>
                  <caption className={s.capLeft}>
                    The label as text · {prod.name} {prod.no} · Example data
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">No.</th>
                      <th scope="col">Label name</th>
                      <th scope="col">Plain name</th>
                    </tr>
                  </thead>
                  <tbody>
                    {prod.ingredients.map((ing, i) => (
                      <tr key={ing.inci}>
                        <td className={s.num}>{String(i + 1).padStart(2, "0")}</td>
                        <td>{ing.inci}</td>
                        <td>{ing.plain}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------ 06 imagery */}
          <section className={s.plate} aria-labelledby="imagery">
            <Folio n="06" id="imagery" title="Imagery" meta="Drawn · no photography · no generated images">
              <p>Halvarre is drawn, never photographed: botanical plates of what is in the bottle, and light studies of the objects themselves. Plates are pen drawings: the stroke swells and tapers, shade is hatched or stippled away from a north window, each part is lettered and keyed. Only the lingonberry carries the accent.</p>
            </Folio>
            <div className={s.plates}>
              {plates.map((pl, i) => (
                <figure key={pl.id} className={i === 0 ? s.plateLead : undefined}>
                  <Art svg={`<svg viewBox="0 0 ${PLATE_W} ${PLATE_H}" role="img" aria-label="Botanical plate ${pl.no}: ${pl.name}, ${pl.latin}, an original pen drawing with lettered parts and a detail at ten times">${pl.svg}</svg>`} />
                  <figcaption>
                    <b>
                      Plate {pl.no}, {pl.name}.
                    </b>{" "}
                    {pl.id === "lingonberry" ? "The only drawing that carries the accent: berries in stipple, two leaves turned to show the dotted underside." : pl.id === "birch" ? "Doubly serrate leaves hatched on their shaded half, lenticels, two catkins of overlapping scales." : "Needles as single tapering strokes, never outlined; the ones that face you are drawn short."}
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className={s.studies}>
              {(
                [
                  ["morning", -0.75, "10:40 · low sun from the left", "The house light: low, cold, one window. Long shadows to the right."],
                  ["noon", 0.15, "13:10 · overcast", "Flat top light for product pages and the shelf. Shadows short and soft."],
                  ["blue", 0.6, "15:20 · blue hour", "The night edition. Glass glows; everything else goes to Polar night."],
                ] as const
              ).map(([tone, light, title, note]) => (
                <figure key={tone}>
                  <Art svg={frame(240, 200, lightStudy(c, `ls-${tone}`, light, tone), `Light study, ${title}`)} />
                  <figcaption>
                    <b>{title}.</b> {note}
                  </figcaption>
                </figure>
              ))}
            </div>
            <div className={s.twoLists}>
              <div>
                <h3 className={s.small}>Do</h3>
                <ul>
                  <li>Draw the ingredient, at life size where it fits.</li>
                  <li>Light from one side, as from a north window.</li>
                  <li>Let glass, paper and birch show their texture.</li>
                </ul>
              </div>
              <div>
                <h3 className={s.small}>Don&apos;t</h3>
                <ul>
                  <li>Use stock photography or generated images.</li>
                  <li>Show skin, faces or before and after.</li>
                  <li>Add gloss, lens flare or more than one accent.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------ 07 voice */}
          <section className={s.plate} aria-labelledby="voice">
            <Folio n="07" id="voice" title="Voice" meta="Four principles · sample lines" />
            <ul className={s.voiceLines}>
              {VOICE.lines.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
            <ol className={s.principles}>
              {VOICE.principles.map((v) => (
                <li key={v.name}>
                  <b>{v.name}</b>
                  <p>{v.text}</p>
                </li>
              ))}
            </ol>
            <div className={s.twoLists}>
              <div>
                <h3 className={s.small}>We write</h3>
                <ul>
                  {VOICE.write.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className={s.small}>We never write</h3>
                <ul>
                  {VOICE.avoid.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* ------------------------------------------------ 08 applications */}
          <section className={s.plate} aria-labelledby="applications">
            <Folio n="08" id="applications" title="Launch campaign" meta={`${prod.name} ${prod.no} · Example data`}>
              <p>The launch, piece by piece: the pack, the paper, the shop, the posts and the product page. Everything is generated from the current settings by the same code that writes the downloads, so change the palette or the product and the whole campaign follows.</p>
            </Folio>

            <header className={s.campHead}>
              <span className={s.campN}>8.1</span>
              <h3 id="camp-pack" className={s.campTitle}>
                Packaging
              </h3>
              <p className={s.campNote}>Frosted glass, birch board, one ink and the count. The label grid sets both.</p>
            </header>
            <div className={s.appBottle}>
              <figure className={s.bottleFig}>
                <svg viewBox="0 0 120 210" role="img" aria-label={`${prod.name} in its ${packName(c).noun}: ${packName(c).spec}`}>
                  <g dangerouslySetInnerHTML={{ __html: productModel(c, "app-bottle", -0.55) }} />
                </svg>
                <figcaption>
                  <b>{packName(c).noun.charAt(0).toUpperCase() + packName(c).noun.slice(1)}.</b> {packName(c).spec}
                </figcaption>
              </figure>
              <figure className={s.dieFig}>
                <Art svg={prod.id === 2 ? jarLabelDielineSvg(c) : labelDielineSvg(c)} />
                <figcaption>
                  {prod.id === 2 ? (
                    <>
                      <b>Jar label, laid flat.</b> {JAR_LABEL.w} × {JAR_LABEL.h} mm: the five zones of the bottle label turned landscape to wrap the jar. Cut, 2 mm bleed, safe area.
                    </>
                  ) : prod.id === 3 ? (
                    <>
                      <b>Bottle label dieline, for the oil.</b> The tube is printed direct, on the same grid. Cut, 2 mm bleed, 3 mm safe area. Download as SVG below.
                    </>
                  ) : (
                    <>
                      <b>Label dieline.</b> Cut, 2 mm bleed, 3 mm safe area. Download as SVG below.
                    </>
                  )}
                </figcaption>
              </figure>
            </div>

            <div className={s.appCarton}>
              <figure className={s.cartonFig}>
                <svg viewBox="0 0 120 200" role="img" aria-label={`Carton for ${prod.name}, three-quarter view`}>
                  <g dangerouslySetInnerHTML={{ __html: cartonModel(c, "app-carton") }} />
                </svg>
                <figcaption>
                  <b>Carton.</b> Uncoated birch board, one ink plus the accent.
                </figcaption>
              </figure>
              <figure className={s.dieFigWide}>
                <Art svg={cartonDielineSvg(c)} />
                <figcaption>
                  <b>Carton dieline.</b> Reverse tuck end, 40 × 40 × 120 mm. Front: name and count. Back: the full ingredient grid with plain names.
                </figcaption>
              </figure>
            </div>

            <header className={s.campHead}>
              <span className={s.campN}>8.2</span>
              <h3 id="camp-stock" className={s.campTitle}>
                Stock and finish
              </h3>
              <p className={s.campNote}>Board, glass, birch and label paper, close enough to see the fibre. Each is specified with the process that marks it.</p>
            </header>
            <Materials c={c} />

            <header className={s.campHead}>
              <span className={s.campN}>8.3</span>
              <h3 id="camp-paper" className={s.campTitle}>
                Stationery
              </h3>
              <p className={s.campNote}>The label grid again, at letter size: index, key, value, and nothing decorative.</p>
            </header>
            <div className={s.appPrint}>
              <figure className={s.letterFig}>
                <Art svg={frame(210, 297, letterhead(c, drawings.lingonberry), "Letterhead, A4, with an example letter")} />
                <figcaption>
                  <b>Letterhead.</b> A4. The footer is the label grid; the drawing is the lingonberry plate at a quarter size.
                </figcaption>
              </figure>
              <figure className={s.cardsFig}>
                <div className={s.cards}>
                  <Art svg={frame(85, 55, cardFront(c), "Business card, front")} className={s.cardFront} />
                  <Art svg={frame(85, 55, cardBack(c), "Business card, back")} className={s.cardBack} />
                </div>
                <figcaption>
                  <b>Business card.</b> 85 × 55 mm. Front on Polar night; back on the label grid. Addresses use the reserved .example domain.
                </figcaption>
              </figure>
            </div>
            <header className={s.campHead}>
              <span className={s.campN}>8.4</span>
              <h3 id="camp-sign" className={s.campTitle}>
                Signage
              </h3>
              <p className={s.campNote}>At the shelf the formula is read from a metre away; on the street, the fascia carries the name and the blade sign carries the mark.</p>
            </header>
            <div className={s.appSign}>
              <figure className={s.shelfFig}>
                <Art svg={frame(148, 105, shelfCard(c, drawings.birch), `Shelf card for ${prod.name}`)} />
                <figcaption>
                  <b>Shelf card.</b> A6 landscape, folds into a tent. Plain names, so a shopper can read the formula from a metre away.
                </figcaption>
              </figure>
              <figure className={s.shopFig}>
                <Art svg={frame(SHOP.w, SHOP.h, shopfront(c), "Shopfront in elevation: fascia on Polar night, frost-lettered window, door and birch blade sign")} />
                <figcaption>
                  <b>Shopfront and blade sign.</b> Elevation at 1:20. Fascia on Polar night; the window lettered in the display face; a 500 mm birch disc hangs at right angles to the wall. Example data: not a real shop.
                </figcaption>
              </figure>
            </div>
            <header className={s.campHead}>
              <span className={s.campN}>8.5</span>
              <h3 id="camp-social" className={s.campTitle}>
                Social
              </h3>
              <p className={s.campNote}>The line and one drawing; batch news at night; the link card on Birch.</p>
            </header>
            <div className={s.social}>
              <figure>
                <Art svg={frame(1080, 1080, socialSquare(c, drawings.lingonberry), "Square social post")} />
                <figcaption>
                  <b>Square post.</b> 1080 × 1080. The line and one drawing.
                </figcaption>
              </figure>
              <figure>
                <Art svg={frame(1080, 1350, socialPortrait(c, "sp-bottle"), "Portrait social post: the winter batch")} />
                <figcaption>
                  <b>Portrait post.</b> 1080 × 1350. Batch news, night edition.
                </figcaption>
              </figure>
              <figure>
                <Art svg={frame(1200, 630, socialLink(c, "sl-carton"), "Link card")} />
                <figcaption>
                  <b>Link card.</b> 1200 × 630 on Birch.
                </figcaption>
              </figure>
            </div>

            <header className={s.campHead}>
              <span className={s.campN}>8.6</span>
              <h3 id="camp-web" className={s.campTitle}>
                Product page
              </h3>
              <p className={s.campNote}>Built in HTML and CSS with the kit&apos;s tokens. Switch to the phone frame to see it recompose.</p>
            </header>
            <div className={s.webBar} role="group" aria-label="Frame for the product page">
              <button type="button" aria-pressed={!phone} onClick={() => setPhone(false)}>
                Desktop
              </button>
              <button type="button" aria-pressed={phone} onClick={() => setPhone(true)}>
                Phone, 390 px
              </button>
            </div>
            <figure className={s.webFig} data-phone={phone || undefined}>
              <div className={s.browser} inert>
                <div className={s.browserBar}>
                  <span>halvarre.example/{prod.name.toLowerCase().replace(/ /g, "-")}</span>
                  <span>Example data · fictional shop</span>
                </div>
                <div className={s.site}>
                  <div className={s.siteNav}>
                    <svg viewBox={`0 0 ${wmW} 100`} className={s.siteMark} aria-hidden="true">
                      <g dangerouslySetInnerHTML={{ __html: wordmarkGroup(0, 0, 100, pal.ink, true) }} />
                    </svg>
                    <span>Products</span>
                    <span>Ingredients</span>
                    <span>Batches</span>
                    <span className={s.siteBag}>Bag 0</span>
                  </div>
                  <div className={s.siteHero}>
                    <div className={s.siteCopy}>
                      <p className={s.siteKicker}>
                        {prod.name} · {prod.no} · {prod.volume}
                      </p>
                      <p className={s.siteTitle}>
                        {Words} ingredients. <br />
                        Each one named.
                      </p>
                      <p className={s.siteText}>
                        {prod.ingredients.map((i) => i.plain).join(", ")}. Nothing else.
                      </p>
                      <span className={s.siteBtn}>Add to bag</span>
                      <ol className={s.siteList}>
                        {prod.ingredients.map((ing, i) => (
                          <li key={ing.inci}>
                            <span>{String(i + 1).padStart(2, "0")}</span>
                            {ing.plain.charAt(0).toUpperCase() + ing.plain.slice(1)}
                          </li>
                        ))}
                      </ol>
                    </div>
                    <div className={s.siteStage}>
                      <svg viewBox="0 0 200 230" aria-hidden="true">
                        <rect width="200" height="230" fill={pal.frost} />
                        <polygon points="20,0 110,0 70,190 -40,190" fill="#ffffff" opacity="0.55" />
                        <rect y="190" width="200" height="40" fill={pal.board} />
                        <g transform="translate(40 2) scale(0.98)" dangerouslySetInnerHTML={{ __html: productModel(c, "web-bottle", -0.5) }} />
                      </svg>
                    </div>
                  </div>
                  <div className={s.siteBand}>
                    <div>
                      <p className={s.siteCount}>{prod.ingredients.length}</p>
                      <p className={s.siteBandText}>ingredients, each one named on the label and on this page, in order of quantity.</p>
                    </div>
                    <div>
                      <p className={s.siteKicker}>{prod.batch} · example data</p>
                      <p className={s.siteBandText}>Made in a small batch in the cold months. The number is on the base of every bottle.</p>
                    </div>
                    <div className={s.siteDrawing}>
                      <svg viewBox="0 0 200 240" aria-hidden="true">
                        <g dangerouslySetInnerHTML={{ __html: drawings.lingonberry }} />
                      </svg>
                      <p className={s.siteBandText}>Drawn, not photographed.</p>
                    </div>
                  </div>
                  <p className={s.siteFoot}>{FICTIONAL_LINE}</p>
                </div>
              </div>
              <figcaption>
                <b>Product page.</b> Built in HTML and CSS with the kit&apos;s tokens; the layout recomposes in the phone frame. Not a real shop.
              </figcaption>
            </figure>
          </section>

          {/* ------------------------------------------------ 09 tokens */}
          <section className={s.plate} aria-labelledby="tokens">
            <Folio n="09" id="tokens" title="Tokens" meta="DTCG 2025.10 · CSS custom properties · MIT">
              <p>The same values as design tokens. Colours carry sRGB components and hex; roles are aliases of core colours; type styles are typography composites; the label grid travels in the extensions.</p>
            </Folio>
            <div className={s.code}>
              <div className={s.codeHead}>
                <span>css/halvarre.css</span>
                <button
                  type="button"
                  className={s.btnQuiet}
                  onClick={async () => {
                    const ok = await copyText(css);
                    setCopied(ok ? "CSS copied" : "Copy failed");
                    window.setTimeout(() => setCopied(""), 2000);
                  }}
                >
                  Copy CSS
                </button>
              </div>
              <pre tabIndex={0} aria-label="CSS custom properties">
                <code>{css}</code>
              </pre>
            </div>
            <details className={s.code}>
              <summary className={s.codeHead}>
                <span>tokens/halvarre.tokens.json</span>
                <span className={s.num}>{kb(byteLength(json))}</span>
              </summary>
              <pre tabIndex={0} aria-label="Design tokens JSON">
                <code>{json}</code>
              </pre>
            </details>
            <p className={s.status} role="status" aria-live="polite">
              {copied}
            </p>
          </section>

          {/* ------------------------------------------------ 10 downloads */}
          <section className={s.plate} aria-labelledby="downloads">
            <Folio n="10" id="downloads" title="Downloads and licence" meta="Generated in your browser · nothing uploaded" />
            <div className={s.downloads}>
              <div className={s.zipBlock}>
                <button type="button" className={s.btnSolid} onClick={zip}>
                  Download everything <span>ZIP · {files.length} files · {kb(files.reduce((a, f) => a + byteLength(f.content), 0))} before packing</span>
                </button>
                <Link className={s.btnLine} href={guidelinesHref}>
                  Printable guidelines <span>Print or save as PDF</span>
                </Link>
                <p className={s.note}>Files follow the settings in the Customise panel{shareQuery(cfg) ? " (customised)" : " (house defaults)"}.</p>
              </div>
              <ul className={s.fileList}>
                {files.map((fl) => (
                  <li key={fl.path}>
                    <span className={s.fileName}>{fl.path}</span>
                    <span className={s.fileLabel}>{fl.label}</span>
                    <span className={s.num}>{kb(byteLength(fl.content))}</span>
                    <button type="button" className={s.btnQuiet} onClick={() => download(fl.path.split("/").pop()!, fl.content, fl.mime)} aria-label={`Download ${fl.path}`}>
                      Download
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className={s.licence}>
              <h3 className={s.small}>Licence</h3>
              <dl>
                <dt>Kit artwork, dielines, guidelines</dt>
                <dd>Use and adapt them, including in commercial work. Credit appreciated: &ldquo;Halvarre kit by Ascervon Labs (fictional brand)&rdquo;.</dd>
                <dt>Tokens and CSS</dt>
                <dd>MIT. Copyright (c) 2026 Ascervon.</dd>
                <dt>Allowed</dt>
                <dd>Commercial use of what you learn here: the method, the grid, the reasoning.</dd>
                <dt>Not allowed</dt>
                <dd>Using the Halvarre name, wordmark or mark as the identity of a real business, product or service. Redistributing or reselling the unchanged kit assets as a kit, template or asset pack.</dd>
                <dt>Fonts</dt>
                <dd>Not included. Newsreader and Archivo are SIL OFL 1.1.</dd>
              </dl>
              <p className={s.note}>Proposed terms, pending legal review. Halvarre is a fictional brand; its name has had a general web search only. Products, formulas and batch numbers are example data, and nothing here is a skincare claim.</p>
            </div>
            <p className={s.service}>
              Want an identity like this made for a real business? <Link href="/services/branding">Branding at Ascervon</Link>.
            </p>
          </section>
        </div>

        <Customise cfg={cfg} set={set} reset={reset} pal={livePal} onZip={zip} onCorrect={correct} />
      </div>
      {after}
    </main>
  );
}
