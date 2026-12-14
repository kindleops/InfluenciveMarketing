"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { APPLICATION_FILES, BusinessCard, ComplimentSlip, Hoarding, Letterhead, MarkG, SiteBoard, SocialPortrait, SocialSquare, TitleBlockSheet, TubeElevation, TubeLabel, WordG, wordWidth } from "@/labs/kits/fenwright/applications";
import { download, buildZip, exportSvg, markFiles } from "@/labs/kits/fenwright/export";
import { DEFAULT_STATE, NOTICE, VERSION, acceptState, contrastPairs, grade, isDefault, mapImport, noticeInk, siteQuery, tokensCss, tokensFrom, tokensJson, type KitState } from "@/labs/kits/fenwright/kit";
import { usePaletteImport } from "@/labs/kits/palette-import";
import { ClearSpace, Convention, MarkConstruction, Misuse, WordmarkConstruction } from "@/labs/kits/fenwright/specimens";
import { Drawing } from "@/labs/sites/fenwright/drawing/svg";
import { BUILDINGS } from "@/labs/sites/fenwright/drawing/examples";
import { axo, elevation, plan, section } from "@/labs/sites/fenwright/drawing/views";
import { contrast, cssVars, ensureContrast } from "@/labs/sites/fenwright/tokens";
import { copyText, useUrlState } from "../../_site/url-state";
import { Customiser } from "./Customiser";
import { Film } from "./Film";
import { Launch } from "./Launch";
import { Materials } from "./Materials";
import { SiteMiniature } from "./SiteMiniature";
import k from "./kit.module.css";
import { labsFile } from "@/labs/static-path";

/* The Fenwright identity book. Composed as printed spreads (running heads,
   folios, a fold between pages) on the Labs field, driven live by the
   customiser: every swatch, specimen, application and export reads the same
   tokens, derived by the example website's own tokens.ts. */

const SITE = "/preview/labs/sites/fenwright";

const SHEETS = [
  { id: "positioning", title: "Positioning" },
  { id: "marks", title: "Wordmark and mark" },
  { id: "palette", title: "Palette" },
  { id: "type", title: "Type" },
  { id: "grid", title: "Grid" },
  { id: "imagery", title: "Drawing language" },
  { id: "voice", title: "Voice" },
  { id: "applications", title: "Launch campaign" },
  { id: "tokens", title: "Tokens and files" },
];

function Spread({ n, id, title, left, right, wide }: { n: number; id: string; title: string; left: ReactNode; right?: ReactNode; wide?: boolean }) {
  return (
    <section className={`${k.spread} ${wide ? k.spreadWide : ""}`} id={id} aria-labelledby={`${id}-h`}>
      <header className={k.runningHead}>
        <span>Fenwright · Identity guidelines</span>
        <span>
          {String(n).padStart(2, "0")} {title}
        </span>
      </header>
      <div className={k.pages}>
        <div className={k.page}>{left}</div>
        {right ? <div className={k.page}>{right}</div> : null}
      </div>
      <footer className={k.runningFoot}>
        <span>{String(n * 2).padStart(2, "0")}</span>
        <span className={k.noticeText}>{NOTICE}</span>
        <span>{String(n * 2 + 1).padStart(2, "0")}</span>
      </footer>
    </section>
  );
}

function Swatch({ name, hex, role, text }: { name: string; hex: string; role: string; text: string }) {
  // The chip's name stays legible even when the chosen pair does not.
  const label = contrast(text, hex) >= 4.5 ? text : contrast("#000000", hex) >= contrast("#ffffff", hex) ? "#000000" : "#ffffff";
  return (
    <div className={k.swatch}>
      <div className={k.swatchChip} style={{ background: hex, color: label }}>
        <span>{name}</span>
      </div>
      <dl className={k.swatchMeta}>
        <div>
          <dt>Hex</dt>
          <dd>{hex}</dd>
        </div>
        <div>
          <dt>RGB</dt>
          <dd>
            {parseInt(hex.slice(1, 3), 16)} {parseInt(hex.slice(3, 5), 16)} {parseInt(hex.slice(5, 7), 16)}
          </dd>
        </div>
      </dl>
      <p className={k.swatchRole}>{role}</p>
    </div>
  );
}

export function KitBook() {
  const [state, set, reset] = useUrlState<KitState>(DEFAULT_STATE, acceptState);
  const t = tokensFrom(state);
  const pairs = contrastPairs(t);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const query = siteQuery(state);
  const [printHref, setPrintHref] = useState("/preview/labs/kits/fenwright/guidelines");

  useEffect(() => {
    const q = new URLSearchParams();
    for (const [key, v] of Object.entries(state)) if (v !== DEFAULT_STATE[key as keyof KitState]) q.set(key, String(v));
    const qs = q.toString();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors the customiser into the print link
    setPrintHref(`/preview/labs/kits/fenwright/guidelines${qs ? `?${qs}` : ""}`);
  }, [state]);

  const say = useCallback((m: string) => {
    setStatus(m);
    window.setTimeout(() => setStatus((s) => (s === m ? "" : s)), 4000);
  }, []);

  const [imported, dismissImport] = usePaletteImport((roles) => {
    const { patch } = mapImport(roles);
    for (const [key, v] of Object.entries(patch)) set(key as "p" | "i" | "a" | "c", v as string);
  });
  const importMapping = imported?.ok ? mapImport(imported.roles).mapping : [];
  const importFailing = imported?.ok ? pairs.filter((p) => p.ratio < p.need) : [];
  const titleRef = useRef<HTMLHeadingElement>(null);

  const custom = !isDefault(state);
  const bw = contrast("#000000", t.paper) >= contrast("#ffffff", t.paper) ? "#000000" : "#ffffff";
  /** Moves Ink (to 7:1) and, if it is too faint for graphics, Survey red (to 3:1) the least distance that makes every pair pass. */
  const correct = () => {
    const ink = ensureContrast(t.ink, t.paper, 7.05, bw);
    set("i", ink.slice(1));
    if (contrast(t.accent, t.paper) < 3.05) set("a", ensureContrast(t.accent, t.paper, 3.05, ink).slice(1));
  };
  const bookStyle = {
    ...cssVars(t),
    "--fw-font-archivo": "var(--l-archivo)",
    "--fw-font-newsreader": "var(--l-newsreader)",
    "--fw-sans": "var(--l-archivo), Archivo, 'Arial Narrow', sans-serif",
    "--fw-serif": "var(--l-newsreader), Newsreader, Georgia, serif",
    // The fictional notices always read, whatever the customiser chose.
    "--fw-notice-ink": noticeInk(t),
    // The book's own text (prose, labels, tables, notices) is kept readable
    // whatever the customiser chose; drawings and specimens keep the chosen
    // colours exactly, and the contrast check says which pairs fall short.
    "--fw-text-ink": noticeInk(t),
    "--fw-text-graphite": ensureContrast(t.graphite, t.paper, 4.6, bw),
    "--fw-text-accent": ensureContrast(t.accentText, t.paper, 4.6, bw),
    // Red for small annotation on the launch sheet, with headroom over 4.5:1.
    "--fw-accent-deep": ensureContrast(t.accent, t.paper, 5.2, bw),
  } as CSSProperties;

  const fy = BUILDINGS["four-yards"];
  const lr = BUILDINGS["long-room"];
  const appFiles = APPLICATION_FILES.map((a) => ({ ...a, unit: (a.id.startsWith("app-social") ? "px" : "mm") as "px" | "mm" }));
  const drawingFiles = [
    { id: "dwg-plan", file: "drawings/four-yards-ground-plan.svg" },
    { id: "dwg-section", file: "drawings/four-yards-section-aa.svg" },
    { id: "dwg-elevation", file: "drawings/four-yards-south-elevation.svg" },
    { id: "dwg-axo", file: "drawings/four-yards-axonometric.svg" },
  ];

  const getZip = async () => {
    setBusy(true);
    try {
      const data = await buildZip(t, state.w, state.pen, custom, appFiles, drawingFiles);
      download(custom ? "fenwright-kit-custom.zip" : "fenwright-kit.zip", data, "application/zip");
      say(`ZIP ready: ${Math.round(data.length / 1024)} KB, made in your browser.`);
    } finally {
      setBusy(false);
    }
  };
  const getApp = (id: string, file: string, unit: "mm" | "px") => {
    const svg = exportSvg(id, t, unit);
    if (svg) download(file.split("/").pop() ?? file, svg, "image/svg+xml");
  };

  const marks = markFiles(t, state.w, state.pen);
  const W = state.w;
  const P = state.pen;

  return (
    <div className={k.kit} style={bookStyle}>
      {imported ? (
        <div className={k.importNotice} role="status" data-bad={imported.ok ? undefined : ""}>
          <div>
            <p className={k.importTitle}>{imported.ok ? "Palette imported from the OKLCH tool" : "Palette not imported"}</p>
            {imported.ok ? (
              <p>
                {importMapping.map((m) => `${m.role} #${m.hex} to ${m.to ?? "nothing (Fenwright takes its one colour from primary)"}`).join(" · ")}.{" "}
                {importFailing.length ? `${importFailing.length === 1 ? "One pair is" : `${importFailing.length} pairs are`} below the contrast its use needs; the customiser lists them. Derived colours have been adjusted; the notices stay readable.` : "Every pair meets the contrast its use needs."}
              </p>
            ) : (
              <p>{imported.reason} The kit keeps its current palette.</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => {
              dismissImport();
              titleRef.current?.focus();
            }}
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <Launch tokens={t} wdth={state.w} pen={state.pen}>
        <header className={k.intro}>
          <div className={k.introText}>
            <p className={k.kicker}>
              <span>K3</span>
              <span>Brand Studio · kit</span>
              <span>v{VERSION}</span>
              <span>Proposed terms, pending legal review · tokens MIT</span>
              <span>Identity launch · edition 1</span>
            </p>
            <h1 className={k.title} ref={titleRef} tabIndex={-1}>
              Fenwright
            </h1>
            <p className={k.lede}>
              A complete identity for a fictional architecture practice, made from the conventions of its own drawings<span className={k.ledeMore}>: section lines, north points, title blocks, hatching and dimension strings. Below, the launch drawing is inked one revision at a time; then the guidelines, the campaign and every file</span>.
            </p>
            <p className={k.fictionLine}>Fictional brand · example by Ascervon Labs · proposed terms, pending legal review</p>
            <div className={k.introActions}>
              <Link className={k.primary} href={`${SITE}${query}`}>
                See the website
              </Link>
              <button type="button" className={k.secondary} onClick={getZip} disabled={busy}>
                {busy ? "Making the ZIP…" : "Download everything (ZIP)"}
              </button>
              <Link className={`${k.secondary} ${k.printLink}`} href={printHref}>
                Print or save as PDF
              </Link>
            </div>
          </div>
          <aside className={k.fiction} aria-label="Fictional brand">
            <p className={k.fictionTitle}>Fictional brand · example by Ascervon Labs</p>
            <p>Fenwright is not a client, not a case study and not a real practice. Ascervon Labs made it to show what a finished identity system contains. The projects are unbuilt examples and the name was checked only by a general web search (13 December 2026), which is not a trademark clearance.</p>
            <p>Proposed terms, pending legal review: use and adapt, including commercially; no redistribution or resale of the unchanged assets; not for use as a real business&rsquo;s identity. Code and tokens: MIT.</p>
          </aside>
        </header>
      </Launch>

      <Film tokens={t} wdth={state.w} pen={state.pen} />

      <div className={k.layout}>
        <div className={k.book}>
          {/* cover */}
          <section className={`${k.spread} ${k.cover}`} aria-labelledby="cover-h">
            <div className={k.coverInner}>
              <p className={k.coverTop}>
                <span>Identity guidelines</span>
                <span>Edition 1 · December 2026</span>
              </p>
              <h2 id="cover-h" className={k.coverWord}>
                <span className={k.visuallyHidden}>Fenwright identity guidelines</span>
                <svg viewBox={`-2 -2 ${(48 + wordWidth(24, W, P) + P * 3).toFixed(1)} 40`} aria-hidden="true" style={{ display: "block", height: "auto", justifySelf: "stretch", overflow: "visible" }}>
                  <MarkG x={-2} y={-2} size={40} />
                  <WordG x={46} y={6} cap={24} wdth={W} pen={P} />
                </svg>
              </h2>
              <p className={k.coverLine}>Drawn to be built.</p>
              <p className={k.coverNotice}>{NOTICE}</p>
            </div>
            <nav className={k.contents} aria-label="Contents of the guidelines">
              <p className={k.label}>Contents</p>
              <ol>
                {SHEETS.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <span>{s.title}</span>
                      <span>{String((i + 1) * 2).padStart(2, "0")}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </section>

          <Spread
            n={1}
            id="positioning"
            title="Positioning"
            left={
              <>
                <p className={k.label}>01 Positioning</p>
                <h2 id="positioning-h" className={k.h2}>
                  Drawn to be built
                </h2>
                <p className={k.essay}>Fenwright is a small architecture practice (fictional) that designs houses, rooms for learning and new uses for old buildings. Its drawings are instructions to the people who build, so they are exact, complete and plain.</p>
                <p className={k.essay}>The identity is made from those drawings. Nothing is decoration: every device is a drawing convention that carries information, and is used where it means something.</p>
              </>
            }
            right={
              <>
                <p className={k.label}>Six conventions the identity is made from</p>
                <ul className={k.conventions}>
                  {(
                    [
                      ["section", "Section marker", "The mark. Where we cut, and which way we look."],
                      ["north", "North point", "Orientation on every plan."],
                      ["title", "Title block", "The footer of the website, the letterhead and the sign."],
                      ["hatch", "Poché and hatch", "Cut material in black; new work in red."],
                      ["dimension", "Dimension string", "Real numbers, in millimetres."],
                      ["datum", "Level datum", "Heights, and the rule under headings."],
                    ] as const
                  ).map(([kind, name, use]) => (
                    <li key={kind}>
                      <Convention kind={kind} />
                      <p>
                        <strong>{name}</strong> {use}
                      </p>
                    </li>
                  ))}
                </ul>
              </>
            }
          />

          <Spread
            n={2}
            id="marks"
            title="Wordmark and mark"
            left={
              <>
                <p className={k.label}>02 Wordmark</p>
                <h2 id="marks-h" className={k.h2}>
                  Lettered with one pen
                </h2>
                <p className={k.body}>The wordmark is not typeset. Nine capitals are drawn as single lines on a ten-unit grid, the way titles were lettered on drawings with a stencil and a technical pen. Its proportion follows the identity&rsquo;s width setting, so it narrows with Archivo.</p>
                <div className={k.figure}>
                  <WordmarkConstruction wdth={W} pen={P} />
                </div>
                <p className={k.label}>Light and dark</p>
                <div className={k.lightDark}>
                  <div className={k.onPaper}>
                    <svg viewBox="0 0 140 48" aria-label="Lockup on paper" role="img" style={{ display: "block", height: "auto", justifySelf: "stretch" }}>
                      <MarkG x={6} y={8} size={32} />
                      <WordG x={44} y={18} cap={12} wdth={W} pen={P} />
                    </svg>
                  </div>
                  <div className={k.onInk}>
                    <svg viewBox="0 0 140 48" aria-label="Lockup on ink" role="img" style={{ display: "block", height: "auto", justifySelf: "stretch" }}>
                      <MarkG x={6} y={8} size={32} ink="var(--fw-paper)" accent="var(--fw-accent-on-ink)" />
                      <WordG x={44} y={18} cap={12} wdth={W} pen={P} ink="var(--fw-paper)" />
                    </svg>
                  </div>
                </div>
                <p className={k.label}>Clear space</p>
                <div className={k.figure}>
                  <ClearSpace wdth={W} pen={P} />
                </div>
                <p className={k.label}>Minimum sizes, drawn at size</p>
                <div className={k.minSpec}>
                  <figure>
                    <svg viewBox={`0 0 ${(48 + 10 + wordWidth(20, W, P) + P * 2).toFixed(1)} 48`} style={{ width: 120, height: "auto", display: "block" }} role="img" aria-label="The lockup at its minimum width on screen, 120 pixels">
                      <MarkG x={0} y={0} size={48} />
                      <WordG x={58} y={14} cap={20} wdth={W} pen={P} />
                    </svg>
                    <figcaption>Lockup · 120 px</figcaption>
                  </figure>
                  <figure>
                    <svg viewBox="0 0 48 48" style={{ width: 20, height: 20, display: "block" }} role="img" aria-label="The mark alone at its minimum size on screen, 20 pixels">
                      <MarkG x={0} y={0} size={48} />
                    </svg>
                    <figcaption>Mark · 20 px</figcaption>
                  </figure>
                  <figure>
                    <svg viewBox="0 0 48 48" style={{ width: 48, height: 48, display: "block" }} role="img" aria-label="The mark at 48 pixels, the size of an app icon or favicon source">
                      <MarkG x={0} y={0} size={48} />
                    </svg>
                    <figcaption>Mark · 48 px</figcaption>
                  </figure>
                </div>
                <dl className={k.minSizes}>
                  <div>
                    <dt>Lockup, minimum</dt>
                    <dd>24 mm wide in print · 120 px on screen</dd>
                  </div>
                  <div>
                    <dt>Mark alone, minimum</dt>
                    <dd>6 mm · 20 px</dd>
                  </div>
                  <div>
                    <dt>Clear space</dt>
                    <dd>x on every side, where x is the radius of the mark&rsquo;s circle</dd>
                  </div>
                </dl>
              </>
            }
            right={
              <>
                <p className={k.label}>02 Mark</p>
                <h3 className={k.h3}>The cut</h3>
                <p className={k.body}>A section marker: a circle split by the cutting line, the line running past it, and a survey red pointer that says which way to look. It is the only place red appears in the logo.</p>
                <div className={`${k.figure} ${k.figureSmall}`}>
                  <MarkConstruction />
                </div>
                <p className={k.label}>Do not</p>
                <ul className={k.misuse}>
                  {(
                    [
                      ["stretch", "Stretch or squash"],
                      ["recolour", "Recolour the pointer or the name"],
                      ["typeset", "Retype the name in a font"],
                      ["busy", "Set it on hatching or busy drawings"],
                    ] as const
                  ).map(([kind, l]) => (
                    <li key={kind}>
                      <Misuse kind={kind} wdth={W} pen={P} />
                      <span>{l}</span>
                    </li>
                  ))}
                </ul>
              </>
            }
          />

          <Spread
            n={3}
            id="palette"
            title="Palette"
            left={
              <>
                <p className={k.label}>03 Palette</p>
                <h2 id="palette-h" className={k.h2}>
                  Ink on a white sheet, and one red
                </h2>
                <p className={k.body}>Four colours are chosen; the rest are derived by rule, so a change keeps its contrast promises. Survey red is the colour of the site boundary and of new work: use it for those, for the pointer and for one action per view.</p>
                <div className={k.swatches}>
                  <Swatch name="Paper" hex={t.paper} role="Architectural white: every background" text={t.ink} />
                  <Swatch name="Ink" hex={t.ink} role="Text, linework, poché" text={t.paper} />
                  <Swatch name="Survey red" hex={t.accent} role="Boundary, section marks, new work. Graphics and large text" text={t.paper} />
                  <Swatch name="Concrete" hex={t.concrete} role="Hatching and rules. Never text" text={t.ink} />
                </div>
                <p className={k.label}>Derived</p>
                <div className={k.derived}>
                  {(
                    [
                      ["Graphite", t.graphite, "Secondary text, mixed to 6:1"],
                      ["Red, text", t.accentText, "Red text and buttons, 4.5:1"],
                      ["Red on ink", t.accentOnInk, "Red text on ink, 4.5:1"],
                      ["Tracing", t.tracing, "Panels and hover"],
                      ["Rule", t.rule, "Hairlines between rows"],
                      ["Glass", t.glass, "Glazing in drawings"],
                    ] as const
                  ).map(([n, hex, role]) => (
                    <div key={n} className={k.derivedItem}>
                      <span className={k.derivedChip} style={{ background: hex }} />
                      <span className={k.derivedName}>{n}</span>
                      <code>{hex}</code>
                      <span className={k.derivedRole}>{role}</span>
                    </div>
                  ))}
                </div>
              </>
            }
            right={
              <>
                <p className={k.label}>Contrast pairs · WCAG 2</p>
                <div className={k.tableScroll} role="region" aria-label="Contrast pairs, scrolls sideways on small screens" tabIndex={0}>
                  <table className={k.pairs}>
                    <caption className={k.visuallyHidden}>Contrast of each colour pair, live for the current settings</caption>
                    <thead>
                      <tr>
                        <th scope="col">Pair</th>
                        <th scope="col">Ratio</th>
                        <th scope="col">Result</th>
                        <th scope="col">Use</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pairs.map((p) => {
                        const ok = p.ratio >= p.need;
                        return (
                          <tr key={p.fgName + p.bgName}>
                            <th scope="row">
                              {p.need >= 4.5 ? (
                                <span className={k.pairChip} style={{ background: p.bg, color: p.fg }} aria-hidden="true">
                                  Aa
                                </span>
                              ) : (
                                <span className={k.pairChip} style={{ background: p.bg }} aria-hidden="true">
                                  <span className={k.pairBar} style={{ background: p.fg }} />
                                </span>
                              )}
                              {p.fgName} on {p.bgName.toLowerCase()}
                            </th>
                            <td className={k.num}>{p.ratio.toFixed(2)}:1</td>
                            <td>
                              {grade(p.ratio)}
                              {!ok ? <strong className={k.fail}> · below what this use needs</strong> : null}
                            </td>
                            <td>{p.use}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className={k.small}>Ratios are computed live from the current settings with the WCAG 2 relative luminance formula. Concrete is never used for text, so it has no text target.</p>
              </>
            }
          />

          <Spread
            n={4}
            id="type"
            title="Type"
            left={
              <>
                <p className={k.label}>04 Type</p>
                <h2 id="type-h" className={k.h2}>
                  Archivo, narrow
                </h2>
                <p className={k.specimen} style={{ fontVariationSettings: `"wdth" ${W}`, fontWeight: state.g }}>
                  Plans, sections, elevations
                </p>
                <div className={k.widths}>
                  {[62, 75, 90, 100, 125].map((w) => (
                    <div key={w} className={w === W ? k.widthOn : undefined}>
                      <span style={{ fontVariationSettings: `"wdth" ${w}`, fontWeight: state.g }}>Section A–A</span>
                      <span className={k.small}>wdth {w}</span>
                    </div>
                  ))}
                </div>
                <p className={k.body}>Archivo (SIL OFL 1.1) carries headings, interface and annotation. Display type is set narrow (width {W}, weight {state.g}) so long project names fit a title block; labels use width 82 in capitals with real information only: a drawing number, a scale, a date.</p>
              </>
            }
            right={
              <>
                <p className={k.label}>Newsreader, for essays</p>
                <p className={k.newsreader}>There is a convention in architectural drawing so old that nobody we know can say where it started. When you draw an alteration, the existing fabric is drawn in black and the new work in red.</p>
                <p className={k.label}>Scale · ratio {t.scaleRatio} from {t.baseSize} px</p>
                <table className={k.scaleTable}>
                  <caption className={k.visuallyHidden}>Type scale</caption>
                  <thead>
                    <tr>
                      <th scope="col">Step</th>
                      <th scope="col">Size</th>
                      <th scope="col">Line</th>
                      <th scope="col">Use</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...t.scale].reverse().map((s) => (
                      <tr key={s.name}>
                        <th scope="row" style={{ fontSize: Math.min(s.px, 44), fontVariationSettings: `"wdth" ${s.px >= 24 ? W : 88}`, fontWeight: s.px >= 24 ? state.g : 440, lineHeight: 1.1 }}>
                          {s.name}
                        </th>
                        <td className={k.num}>{s.px} px</td>
                        <td className={k.num}>{s.lineHeight}</td>
                        <td>{s.use}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            }
          />

          <Spread
            n={5}
            id="grid"
            title="Grid"
            left={
              <>
                <p className={k.label}>05 Grid</p>
                <h2 id="grid-h" className={k.h2}>
                  Every page is a sheet
                </h2>
                <p className={k.body}>Twelve columns with a 24 px gutter and a margin of 16 to 56 px. The right-hand columns act as the title strip: schedules of facts, captions and notes sit there, as they do on a drawing. Rules are hairlines; corners are square.</p>
                <svg viewBox="0 0 480 300" className={k.gridFig} role="img" aria-label="Desktop grid: twelve columns, gutters and margins, with the right four columns marked as the title strip">
                  <rect x="0" y="0" width="480" height="300" style={{ fill: "var(--fw-paper)", stroke: "var(--fw-ink)", strokeWidth: 1 }} />
                  {Array.from({ length: 12 }, (_, i) => {
                    const cw = (480 - 2 * 20 - 11 * 8) / 12;
                    const x = 20 + i * (cw + 8);
                    return <rect key={i} x={x} y={36} width={cw} height={244} style={{ fill: i >= 8 ? "var(--fw-tracing)" : "var(--fw-paper)", stroke: "var(--fw-concrete)", strokeWidth: 0.6 }} />;
                  })}
                  <path d="M0 24H480" style={{ stroke: "var(--fw-ink)", strokeWidth: 1 }} />
                  <path d="M20 292H460M20 288V296M460 288V296" style={{ stroke: "var(--fw-accent)", strokeWidth: 0.8 }} />
                  <text x="240" y="290" textAnchor="middle" style={{ fill: "var(--fw-accent)", fontSize: 9, fontFamily: "var(--fw-sans)" }}>
                    12 columns · gutter 24 · max 1520
                  </text>
                  <text x="338" y="60" style={{ fill: "var(--fw-ink)", fontSize: 10, fontFamily: "var(--fw-sans)", fontWeight: 600 }}>
                    Title strip
                  </text>
                  <text x="26" y="16" style={{ fill: "var(--fw-ink)", fontSize: 9, fontFamily: "var(--fw-sans)" }}>
                    Header · 72 px · ink rule
                  </text>
                </svg>
              </>
            }
            right={
              <>
                <p className={k.label}>Phone · 390 px</p>
                <div className={k.phoneRow}>
                  <svg viewBox="0 0 160 300" className={k.phoneFig} role="img" aria-label="Phone grid: one column with 16 px margins; the title strip moves below the drawing">
                    <rect x="0" y="0" width="160" height="300" style={{ fill: "var(--fw-paper)", stroke: "var(--fw-ink)", strokeWidth: 1 }} />
                    <path d="M0 22H160" style={{ stroke: "var(--fw-ink)", strokeWidth: 1 }} />
                    <rect x="8" y="34" width="144" height="40" style={{ fill: "var(--fw-paper)", stroke: "var(--fw-concrete)", strokeWidth: 0.6 }} />
                    <rect x="8" y="80" width="144" height="120" style={{ fill: "var(--fw-paper)", stroke: "var(--fw-concrete)", strokeWidth: 0.6 }} />
                    <rect x="8" y="206" width="144" height="80" style={{ fill: "var(--fw-tracing)", stroke: "var(--fw-concrete)", strokeWidth: 0.6 }} />
                    <text x="14" y="58" style={{ fill: "var(--fw-ink)", fontSize: 9, fontFamily: "var(--fw-sans)" }}>
                      Title first
                    </text>
                    <text x="14" y="144" style={{ fill: "var(--fw-ink)", fontSize: 9, fontFamily: "var(--fw-sans)" }}>
                      Drawing, pans sideways
                    </text>
                    <text x="14" y="248" style={{ fill: "var(--fw-ink)", fontSize: 9, fontFamily: "var(--fw-sans)", fontWeight: 600 }}>
                      Title strip below
                    </text>
                  </svg>
                  <ul className={k.rules}>
                    <li>Phones get their own composition: the headline first, drawings at a legible scale that pan inside their frame, the title strip below.</li>
                    <li>Content is visible at load. The one motion, the axonometric settling into place, is still under reduced motion.</li>
                    <li>Touch targets are at least 44 px; links are underlined or carry an arrow.</li>
                  </ul>
                </div>
              </>
            }
          />

          <Spread
            n={6}
            id="imagery"
            title="Drawing language"
            wide
            left={
              <>
                <p className={k.label}>06 Imagery</p>
                <h2 id="imagery-h" className={k.h2}>
                  Drawings, not pictures
                </h2>
                <p className={k.body}>Fenwright uses no photography and no renders. Its imagery is its drawings, generated from one model of each building so the plan, section, elevation and axonometric always agree. Below: Long Room, four views from the same data.</p>
                <div className={k.views}>
                  <figure>
                    <Drawing view={plan(lr, 0, { annotate: false })} id="kit-lr-plan" label="Long Room, plan" />
                    <figcaption>Plan · cut at 1.2 m</figcaption>
                  </figure>
                  <figure>
                    <Drawing view={section(lr)} id="kit-lr-section" label="Long Room, section" />
                    <figcaption>Section A–A</figcaption>
                  </figure>
                  <figure>
                    <Drawing view={elevation(lr, { annotate: false })} id="kit-lr-elev" label="Long Room, south elevation" />
                    <figcaption>South elevation</figcaption>
                  </figure>
                  <figure>
                    <Drawing view={axo(lr, { gap: 10 })} id="kit-lr-axo" label="Long Room, exploded axonometric" />
                    <figcaption>Exploded axonometric</figcaption>
                  </figure>
                </div>
              </>
            }
            right={
              <>
                <p className={k.label}>Pens</p>
                <ul className={k.pens}>
                  {(
                    [
                      [2, "Heavy", "Ground line, sheet border"],
                      [1.2, "Medium", "Door leaves, dimension ticks"],
                      [0.8, "Thin", "Seen edges, glazing"],
                      [0.5, "Hair", "Hatching, beyond, dimension lines"],
                    ] as const
                  ).map(([w, n, u]) => (
                    <li key={n}>
                      <svg viewBox="0 0 80 10" aria-hidden="true">
                        <path d="M0 5H80" style={{ stroke: "var(--fw-ink)", strokeWidth: w, vectorEffect: "non-scaling-stroke" }} />
                      </svg>
                      <span>
                        <strong>{n}</strong> {w} px · {u}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className={k.label}>Rules</p>
                <ul className={k.rules}>
                  <li>Cut material is solid ink; new work in an existing building is solid red.</li>
                  <li>What is beyond the cut is drawn in hair line; overhead is dashed; grids are chain lines.</li>
                  <li>Every drawing carries a number, a title, a scale and a revision in its title strip.</li>
                  <li>No people, cars or skies: the drawing is the building.</li>
                </ul>
              </>
            }
          />

          <Spread
            n={7}
            id="voice"
            title="Voice"
            left={
              <>
                <p className={k.label}>07 Voice</p>
                <h2 id="voice-h" className={k.h2}>
                  Say what it is
                </h2>
                <ol className={k.voice}>
                  <li>
                    <strong>Plain words.</strong> Write so the client, the planner and the builder read the same thing.
                  </li>
                  <li>
                    <strong>Give the number.</strong> Six metres, not &ldquo;generous&rdquo;. Every figure should be checkable.
                  </li>
                  <li>
                    <strong>Name what is new.</strong> Say what changes and what is kept, as the drawings do in red.
                  </li>
                </ol>
              </>
            }
            right={
              <>
                <p className={k.label}>Three sample lines</p>
                <ul className={k.samples}>
                  <li>
                    <span className={k.sampleWhere}>Site hoarding</span>
                    <q>A reading room is being built here.</q>
                  </li>
                  <li>
                    <span className={k.sampleWhere}>Project page</span>
                    <q>The building was sound, well lit and already shaped like a workshop. It needed very little.</q>
                  </li>
                  <li>
                    <span className={k.sampleWhere}>Letter to a client</span>
                    <q>We have measured the shed. The survey is enclosed: four sheets, the existing structure in black.</q>
                  </li>
                </ul>
                <table className={k.sayTable}>
                  <caption className={k.visuallyHidden}>Words we use and words we avoid</caption>
                  <thead>
                    <tr>
                      <th scope="col">We write</th>
                      <th scope="col">Instead of</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>We drew</td>
                      <td>We crafted</td>
                    </tr>
                    <tr>
                      <td>A gallery inside an old shed</td>
                      <td>A bold reimagining</td>
                    </tr>
                    <tr>
                      <td>Unbuilt example</td>
                      <td>Visionary concept</td>
                    </tr>
                  </tbody>
                </table>
              </>
            }
          />

          <section className={`${k.spread} ${k.spreadWide}`} id="applications" aria-labelledby="applications-h">
            <header className={k.runningHead}>
              <span>Fenwright · Identity guidelines</span>
              <span>08 Launch campaign</span>
            </header>
            <div className={k.appsIntro}>
              <p className={k.label}>08 Launch campaign</p>
              <h2 id="applications-h" className={k.h2}>
                Issued for use
              </h2>
              <p className={k.body}>The identity goes out the way a practice issues a drawing set: paper first, then the tube it travels in, the boards on site, the posts that announce it and the website. Each piece is drawn at its real size and redraws as you customise. Download any of them as SVG; the ZIP holds all of them.</p>
            </div>

            <div className={k.cGroup} aria-labelledby="camp-stationery">
              <header className={k.cHead}>
                <p className={k.label}>8.1</p>
                <h3 id="camp-stationery" className={k.h3}>
                  Stationery
                </h3>
                <p className={k.small}>A title block on every sheet of paper: who, what, when, and the section line in red.</p>
              </header>
              <div className={k.apps}>
                <figure className={k.appCard}>
                  <div className={k.cardPair}>
                    <BusinessCard side="front" wdth={W} pen={P} id="app-card-front" />
                    <BusinessCard side="back" wdth={W} pen={P} id="app-card-back" />
                  </div>
                  <figcaption>
                    <span>Business card · front and back · 85 × 55 mm, 3 mm bleed, crop marks</span>
                    <span className={k.appButtons}>
                      <button type="button" aria-label="Download business card front SVG" onClick={() => getApp("app-card-front", "business-card-front.svg", "mm")}>
                        Front SVG
                      </button>
                      <button type="button" aria-label="Download business card back SVG" onClick={() => getApp("app-card-back", "business-card-back.svg", "mm")}>
                        Back SVG
                      </button>
                    </span>
                  </figcaption>
                </figure>
                <figure className={k.appLetter}>
                  <Letterhead wdth={W} pen={P} id="app-letterhead" />
                  <figcaption>
                    <span>Letterhead · A4 · fold marks in red</span>
                    <span className={k.appButtons}>
                      <button type="button" aria-label="Download letterhead SVG" onClick={() => getApp("app-letterhead", "letterhead-a4.svg", "mm")}>
                        SVG
                      </button>
                    </span>
                  </figcaption>
                </figure>
                <figure className={k.appSlip}>
                  <ComplimentSlip wdth={W} pen={P} id="app-compliments" />
                  <figcaption>
                    <span>Compliments slip · 210 × 99 mm · writing rules in concrete</span>
                    <span className={k.appButtons}>
                      <button type="button" aria-label="Download compliments slip SVG" onClick={() => getApp("app-compliments", "compliments-slip-dl.svg", "mm")}>
                        SVG
                      </button>
                    </span>
                  </figcaption>
                </figure>
                <figure className={k.appEmail}>
                  <div className={k.email}>
                    <p className={k.emailBody}>Thank you. The survey drawings are attached.</p>
                    <div className={k.emailSig}>
                      <svg viewBox="0 0 120 30" aria-hidden="true" style={{ display: "block", width: 160, height: "auto" }}>
                        <MarkG x={0} y={3} size={24} />
                        <WordG x={30} y={10} cap={9} wdth={W} pen={P} />
                      </svg>
                      <p>
                        <strong>Project architect</strong>
                        <br />
                        studio@fenwright.example
                        <br />
                        <span className={k.noticeText}>{NOTICE}</span>
                      </p>
                    </div>
                  </div>
                  <figcaption>
                    <span>Email signature</span>
                    <span className={k.appButtons}>
                      <button
                        type="button"
                        onClick={async () => {
                          const html = `<table role="presentation" style="font-family:Archivo,Arial Narrow,sans-serif;color:${t.ink}"><tr><td style="padding:0 12px 0 0;border-right:1px solid ${t.ink}"><strong style="letter-spacing:0.08em">FENWRIGHT</strong><br><span style="color:${t.accentText}">Architects</span></td><td style="padding:0 0 0 12px"><strong>Project architect</strong><br>studio@fenwright.example<br><small>${NOTICE}</small></td></tr></table>`;
                          say((await copyText(html)) ? "Signature HTML copied." : "Copy failed: your browser blocked the clipboard.");
                        }}
                      >
                        Copy HTML
                      </button>
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>

            <div className={k.cGroup} aria-labelledby="camp-materials">
              <header className={k.cHead}>
                <p className={k.label}>8.2</p>
                <h3 id="camp-materials" className={k.h3}>
                  Stock and finish
                </h3>
                <p className={k.small}>What each piece is made of, close enough to see the fibre. The identity is specified like a building: material, process, fixing.</p>
              </header>
              <Materials tokens={t} wdth={W} pen={P} />
            </div>

            <div className={k.cGroup} aria-labelledby="camp-packaging">
              <header className={k.cHead}>
                <p className={k.label}>8.3</p>
                <h3 id="camp-packaging" className={k.h3}>
                  Packaging: the drawing tube
                </h3>
                <p className={k.small}>Drawings travel rolled. The wrap label lists the sheets inside, and the section line runs right round the tube.</p>
              </header>
              <div className={k.apps}>
                <figure className={k.appTube}>
                  <TubeElevation wdth={W} pen={P} id="app-tube" />
                  <figcaption>
                    <span>Drawing tube · elevation · ⌀ 80 × 620 mm</span>
                    <span className={k.appButtons}>
                      <button type="button" aria-label="Download drawing tube elevation SVG" onClick={() => getApp("app-tube", "drawing-tube-elevation.svg", "mm")}>
                        SVG
                      </button>
                    </span>
                  </figcaption>
                </figure>
                <figure className={k.appTubeLabel}>
                  <TubeLabel wdth={W} pen={P} id="app-tube-label" />
                  <figcaption>
                    <span>Wrap label, flat · 263 × 110 mm · four panels and a 12 mm glue overlap</span>
                    <span className={k.appButtons}>
                      <button type="button" aria-label="Download drawing tube wrap label SVG" onClick={() => getApp("app-tube-label", "drawing-tube-wrap-label.svg", "mm")}>
                        SVG
                      </button>
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>

            <div className={k.cGroup} aria-labelledby="camp-site">
              <header className={k.cHead}>
                <p className={k.label}>8.4</p>
                <h3 id="camp-site" className={k.h3}>
                  Signage on site
                </h3>
                <p className={k.small}>Say what is being built, in plain words, at the size of a building. The drawing sheet is the signature application.</p>
              </header>
              <div className={k.apps}>
                <figure className={k.appHoarding}>
                  <Hoarding wdth={W} pen={P} id="app-hoarding" />
                  <figcaption>
                    <span>Site hoarding · 2440 × 1220 mm panel</span>
                    <span className={k.appButtons}>
                      <button type="button" aria-label="Download site hoarding SVG" onClick={() => getApp("app-hoarding", "site-hoarding.svg", "mm")}>
                        SVG
                      </button>
                    </span>
                  </figcaption>
                </figure>
                <figure className={k.appBoard}>
                  <SiteBoard wdth={W} pen={P} id="app-site-board" />
                  <figcaption>
                    <span>Site board · 1200 × 900 mm · the team, the plan and the section marker</span>
                    <span className={k.appButtons}>
                      <button type="button" aria-label="Download site board SVG" onClick={() => getApp("app-site-board", "site-board.svg", "mm")}>
                        SVG
                      </button>
                    </span>
                  </figcaption>
                </figure>
                <figure className={k.appSheet}>
                  <TitleBlockSheet wdth={W} pen={P} id="app-title-block" />
                  <figcaption>
                    <span>Signature application · drawing sheet with title block · A3 landscape</span>
                    <span className={k.appButtons}>
                      <button type="button" aria-label="Download drawing sheet SVG" onClick={() => getApp("app-title-block", "drawing-sheet-a3.svg", "mm")}>
                        SVG
                      </button>
                    </span>
                  </figcaption>
                </figure>
              </div>
            </div>

            <div className={k.cGroup} aria-labelledby="camp-social">
              <header className={k.cHead}>
                <p className={k.label}>8.5</p>
                <h3 id="camp-social" className={k.h3}>
                  Announcing it
                </h3>
                <p className={k.small}>Drawings and sentences, never photographs. A short run of posts for the launch week.</p>
              </header>
              <div className={k.apps}>
                <figure className={k.appSocial}>
                  <div className={k.socialPair}>
                    <SocialSquare wdth={W} pen={P} id="app-social-square" />
                    <SocialPortrait wdth={W} pen={P} id="app-social-portrait" />
                  </div>
                  <figcaption>
                    <span>Social posts · 1080 × 1080 and 1080 × 1350</span>
                    <span className={k.appButtons}>
                      <button type="button" aria-label="Download social post square SVG" onClick={() => getApp("app-social-square", "social-square.svg", "px")}>
                        Square SVG
                      </button>
                      <button type="button" aria-label="Download social post portrait SVG" onClick={() => getApp("app-social-portrait", "social-portrait.svg", "px")}>
                        Portrait SVG
                      </button>
                    </span>
                  </figcaption>
                </figure>
                <div className={k.appPlan}>
                  <table className={k.sayTable}>
                    <caption className={k.capLeft}>Launch week · example schedule</caption>
                    <thead>
                      <tr>
                        <th scope="col">Day</th>
                        <th scope="col">Post</th>
                        <th scope="col">Says</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        ["1", "Lockup on paper", "A practice that draws before it builds."],
                        ["2", "Plate 02, square", "Four Yards, ground floor. Every wall measured."],
                        ["3", "Journal line, portrait", "The red line is also a kind of promise."],
                        ["4", "Site board", "A reading room is being built here."],
                        ["5", "Website", "Five pages, one model, every drawing."],
                      ].map(([d, post, says]) => (
                        <tr key={d}>
                          <td className={k.num}>{d}</td>
                          <td>{post}</td>
                          <td>{says}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className={k.small}>Example data: a plan for a fictional practice. No accounts, audiences or results are implied.</p>
                </div>
              </div>
            </div>

            <div className={k.cGroup} aria-labelledby="camp-web">
              <header className={k.cHead}>
                <p className={k.label}>8.6</p>
                <h3 id="camp-web" className={k.h3}>
                  The website
                </h3>
                <p className={k.small}>The real example website, live in miniature and driven by these tokens. Choose a page; open it full size.</p>
              </header>
              <div className={k.apps}>
                <div className={k.appWeb}>
                  <SiteMiniature tokens={t} site={SITE} query={query} />
                </div>
              </div>
            </div>
            <footer className={k.runningFoot}>
              <span>16</span>
              <span className={k.noticeText}>{NOTICE}</span>
              <span>17</span>
            </footer>
          </section>

          <Spread
            n={9}
            id="tokens"
            title="Tokens and files"
            left={
              <>
                <p className={k.label}>09 Tokens</p>
                <h2 id="tokens-h" className={k.h2}>
                  One file drives everything
                </h2>
                <p className={k.body}>The tokens are the example website&rsquo;s own: <code>src/labs/sites/fenwright/tokens.ts</code> derives every colour and size from the four colours and four type settings you choose. The exports below are made from the current settings{custom ? " (customised)" : ""}.</p>
                <pre className={k.code} tabIndex={0} aria-label="CSS custom properties">
                  {tokensCss(t)}
                </pre>
              </>
            }
            right={
              <>
                <p className={k.label}>Downloads · made in your browser, nothing uploaded</p>
                <ul className={k.downloads}>
                  <li>
                    <button type="button" onClick={() => download("fenwright.tokens.json", tokensJson(t), "application/json")}>
                      Design tokens <span>DTCG 2025.10 · JSON</span>
                    </button>
                  </li>
                  <li>
                    <button type="button" onClick={() => download("fenwright.css", tokensCss(t), "text/css")}>
                      CSS custom properties <span>fenwright.css</span>
                    </button>
                  </li>
                  {marks.map((m) => (
                    <li key={m.name}>
                      <button type="button" onClick={() => download(m.name.split("/")[1], m.data as string, "image/svg+xml")}>
                        {m.name
                          .split("/")[1]
                          .replace("fenwright-", "")
                          .replace(".svg", "")
                          .replace("-", ", ")
                          .replace(/^\w/, (c) => c.toUpperCase())}{" "}
                        <span>SVG</span>
                      </button>
                    </li>
                  ))}
                  <li>
                    <Link href={printHref}>
                      Guidelines <span>Print or save as PDF</span>
                    </Link>
                  </li>
                  <li>
                    <button type="button" className={k.zipButton} onClick={getZip} disabled={busy}>
                      {busy ? "Making the ZIP…" : "Everything"} <span>ZIP · tokens, CSS, marks, applications, drawings, fonts, licences</span>
                    </button>
                  </li>
                </ul>
                <p className={k.small}>
                  Default files are also available as static files: <a href={labsFile("kits/fenwright/fenwright.tokens.json")}>tokens.json</a>, <a href={labsFile("kits/fenwright/fenwright.css")}>fenwright.css</a>, <a href={labsFile("kits/fenwright/fenwright-lockup-light.svg")}>lockup.svg</a>, <a href={labsFile("kits/fenwright/fenwright-kit.zip")}>fenwright-kit.zip</a>.
                </p>
                <div className={k.licence}>
                  <p className={k.label}>Terms of use</p>
                  <p>Brand assets: proposed terms, pending legal review: use and adapt, including commercially; no redistribution or resale of the unchanged assets; not for use as a real business&rsquo;s identity. Code and tokens: MIT. Fonts: SIL OFL 1.1, included. The Fenwright name and marks may not be used as the identity of a real business.</p>
                </div>
                <div className={k.hidden} aria-hidden="true">
                  <Drawing view={plan(fy, 0)} id="dwg-plan-x" label="" exportId="dwg-plan" />
                  <Drawing view={section(fy)} id="dwg-section-x" label="" exportId="dwg-section" />
                  <Drawing view={elevation(fy)} id="dwg-elevation-x" label="" exportId="dwg-elevation" />
                  <Drawing view={axo(fy, { gap: 13 })} id="dwg-axo-x" label="" exportId="dwg-axo" />
                </div>
              </>
            }
          />

          <section className={`${k.spread} ${k.back}`} aria-label="Back cover">
            <svg viewBox="0 0 48 48" aria-hidden="true" className={k.backMark}>
              <MarkG x={0} y={0} size={48} />
            </svg>
            <p>{NOTICE}</p>
            <p className={k.small}>Fenwright identity guidelines, edition 1. Brand assets under proposed terms, pending legal review · code and tokens MIT · fonts OFL 1.1.</p>
            <Link className={k.primary} href={`${SITE}${query}`}>
              See the website
            </Link>
          </section>
        </div>

        <Customiser state={state} set={set} reset={reset} tokens={t} pairs={pairs} siteHref={`${SITE}${query}`} onCopied={say} onCorrect={correct} />
      </div>
      <p className={k.status} role="status" aria-live="polite">
        {status}
      </p>
    </div>
  );
}
