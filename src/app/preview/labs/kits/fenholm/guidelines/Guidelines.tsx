"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { BusinessCard, Hoarding, Letterhead, MarkG, SocialPortrait, SocialSquare, TitleBlockSheet, WordG, wordWidth } from "@/labs/kits/fenholm/applications";
import { DEFAULT_STATE, NOTICE, VERSION, acceptState, contrastPairs, grade, isDefault, tokensFrom, type KitState } from "@/labs/kits/fenholm/kit";
import { ClearSpace, Convention, MarkConstruction, Misuse, WordmarkConstruction } from "@/labs/kits/fenholm/specimens";
import { Drawing } from "@/labs/sites/fenholm/drawing/svg";
import { BUILDINGS } from "@/labs/sites/fenholm/drawing/examples";
import { axo, elevation, plan, section } from "@/labs/sites/fenholm/drawing/views";
import { cssVars } from "@/labs/sites/fenholm/tokens";
import { useUrlState } from "../../../_site/url-state";
import g from "./guidelines.module.css";

/* The printable guidelines: A4 sheets, each with the running head and the
   fictional notice in its foot, so every page of a saved PDF carries it.
   Reads the same URL settings as the kit page. */

const PAGES = 12;

function Sheet({ n, section: name, children, className }: { n: number; section: string; children: ReactNode; className?: string }) {
  return (
    <section className={`${g.sheet} ${className ?? ""}`} aria-label={`Page ${n}: ${name}`}>
      <header className={g.head}>
        <span>Fenholm · Identity guidelines · edition 1</span>
        <span>{name}</span>
      </header>
      <div className={g.content}>{children}</div>
      <footer className={g.foot}>
        <span>{NOTICE}</span>
        <span>
          {n} / {PAGES}
        </span>
      </footer>
    </section>
  );
}

export function Guidelines() {
  const [state] = useUrlState<KitState>(DEFAULT_STATE, acceptState);
  const t = tokensFrom(state);
  const W = state.w;
  const P = state.pen;
  const pairs = contrastPairs(t);
  const sheets = useRef<HTMLDivElement>(null);
  const lr = BUILDINGS["long-room"];
  // The settings come from state (not window), so server and client render the
  // same link at first, and the customised query is kept once it is read.
  const q = new URLSearchParams();
  for (const [key, v] of Object.entries(state)) if (v !== DEFAULT_STATE[key as keyof KitState]) q.set(key, String(v));
  const qs = q.toString();
  const backHref = `/preview/labs/kits/fenholm${qs ? `?${qs}` : ""}`;

  useEffect(() => {
    const el = sheets.current;
    if (!el) return;
    const fit = () => {
      // clientWidth, not innerWidth: on phones the layout viewport grows to
      // fit content that overflows, so innerWidth would include the unzoomed
      // sheet and the zoom would never bring it inside the screen.
      const z = Math.min(1, (document.documentElement.clientWidth - 32) / 794);
      el.style.setProperty("zoom", String(z));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const style = {
    ...cssVars(t),
    "--fh-sans": "var(--l-archivo), Archivo, 'Arial Narrow', sans-serif",
    "--fh-serif": "var(--l-newsreader), Newsreader, Georgia, serif",
  } as CSSProperties;

  return (
    <div className={g.doc} style={style}>
      <div className={g.toolbar}>
        <Link href={backHref} className={g.back}>
          Back to the kit
        </Link>
        <p className={g.toolNote}>
          {PAGES} A4 pages{isDefault(state) ? "" : ", with your customised settings"}. Every page carries the fictional notice.
        </p>
        <button type="button" className={g.print} onClick={() => window.print()}>
          Print or save as PDF
        </button>
      </div>

      <div className={g.sheets} ref={sheets}>
        <Sheet n={1} section="Cover" className={g.cover}>
          <div className={g.coverTop}>
            <span>Identity guidelines</span>
            <span>Edition 1 · December 2026 · v{VERSION}</span>
          </div>
          <h1 className={g.coverWord}>
            <span className={g.vh}>Fenholm identity guidelines</span>
            <svg viewBox={`-2 -2 ${(48 + wordWidth(24, W, P) + P * 3).toFixed(1)} 40`} aria-hidden="true" className={g.fill}>
              <MarkG x={-2} y={-2} size={40} />
              <WordG x={46} y={6} cap={24} wdth={W} pen={P} />
            </svg>
          </h1>
          <p className={g.coverLine}>Drawn to be built.</p>
          <p className={g.coverNotice}>{NOTICE}. Fenholm is not a real practice and not client work. Brand assets under proposed terms, pending legal review · code and tokens MIT · fonts OFL 1.1.</p>
        </Sheet>

        <Sheet n={2} section="01 Positioning">
          <h2 className={g.h2}>Drawn to be built</h2>
          <p className={g.essay}>Fenholm is a small architecture practice (fictional) that designs houses, rooms for learning and new uses for old buildings. Its drawings are instructions to the people who build, so they are exact, complete and plain. The identity is made from those drawings: every device is a drawing convention that carries information.</p>
          <ul className={g.conventions}>
            {(
              [
                ["section", "Section marker", "The mark"],
                ["north", "North point", "Orientation"],
                ["title", "Title block", "Footers, letterhead, signs"],
                ["hatch", "Poché and hatch", "Cut in black, new in red"],
                ["dimension", "Dimension string", "Real numbers, in mm"],
                ["datum", "Level datum", "Heights; rules under headings"],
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
          <p className={g.label}>Contents</p>
          <ol className={g.toc}>
            {["Positioning", "Wordmark and mark", "Clear space, sizes, misuse", "Palette", "Contrast and type", "Type scale and grid", "Drawing language", "Voice, card and letterhead", "Drawing sheet and hoarding", "Social posts", "Tokens and licence"].map((x, i) => (
              <li key={x}>
                <span>{x}</span>
                <span>{i + 2}</span>
              </li>
            ))}
          </ol>
        </Sheet>

        <Sheet n={3} section="02 Wordmark and mark">
          <h2 className={g.h2}>Lettered with one pen</h2>
          <p className={g.body}>Seven capitals drawn as single lines on a ten-unit grid, with square ends, mitred right angles and bevelled sharp apexes (N, M). The proportion follows the identity&rsquo;s width setting ({W}); the pen is {P.toFixed(1)} units.</p>
          <div className={g.box}>
            <WordmarkConstruction wdth={W} pen={P} />
          </div>
          <div className={g.two}>
            <div>
              <h3 className={g.h3}>The cut</h3>
              <p className={g.body}>A section marker: a circle split by the cutting line, the line running past it, and a survey red pointer that says which way to look.</p>
            </div>
            <div className={g.box}>
              <MarkConstruction />
            </div>
          </div>
          <div className={g.two}>
            <div className={g.box}>
              <svg viewBox="0 0 140 48" className={g.fill} role="img" aria-label="Lockup on paper">
                <MarkG x={6} y={8} size={32} />
                <WordG x={44} y={18} cap={12} wdth={W} pen={P} />
              </svg>
            </div>
            <div className={g.inkBox}>
              <svg viewBox="0 0 140 48" className={g.fill} role="img" aria-label="Lockup on ink">
                <MarkG x={6} y={8} size={32} ink="var(--fh-paper)" accent="var(--fh-accent-on-ink)" />
                <WordG x={44} y={18} cap={12} wdth={W} pen={P} ink="var(--fh-paper)" />
              </svg>
            </div>
          </div>
        </Sheet>

        <Sheet n={4} section="02 Clear space, sizes, misuse">
          <h2 className={g.h2}>Room to read</h2>
          <div className={g.box}>
            <ClearSpace wdth={W} pen={P} />
          </div>
          <dl className={g.facts}>
            <div>
              <dt>Clear space</dt>
              <dd>x on every side, where x is the radius of the mark&rsquo;s circle</dd>
            </div>
            <div>
              <dt>Lockup, minimum</dt>
              <dd>24 mm wide in print · 120 px on screen</dd>
            </div>
            <div>
              <dt>Mark alone, minimum</dt>
              <dd>6 mm · 20 px</dd>
            </div>
          </dl>
          <p className={g.label}>Do not</p>
          <ul className={g.misuse}>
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
        </Sheet>

        <Sheet n={5} section="03 Palette">
          <h2 className={g.h2}>Ink on a white sheet, and one red</h2>
          <div className={g.swatches}>
            {(
              [
                ["Paper", t.paper, "Every background", t.ink],
                ["Ink", t.ink, "Text, linework, poché", t.paper],
                ["Survey red", t.accent, "Boundary, section marks, new work", t.paper],
                ["Concrete", t.concrete, "Hatching and rules, never text", t.ink],
              ] as const
            ).map(([n, hex, role, fg]) => (
              <div key={n}>
                <div className={g.chip} style={{ background: hex, color: fg }}>
                  {n}
                </div>
                <p className={g.mono}>{hex}</p>
                <p className={g.small}>{role}</p>
              </div>
            ))}
          </div>
          <p className={g.label}>Derived by rule</p>
          <table className={g.table}>
            <tbody>
              {(
                [
                  ["Graphite", t.graphite, "Secondary text, mixed to 6:1"],
                  ["Red, text", t.accentText, "Red text and buttons, 4.5:1"],
                  ["Red on ink", t.accentOnInk, "Red text on ink, 4.5:1"],
                  ["Tracing", t.tracing, "Panels and hover"],
                  ["Rule", t.rule, "Hairlines"],
                  ["Glass", t.glass, "Glazing in drawings"],
                ] as const
              ).map(([n, hex, role]) => (
                <tr key={n}>
                  <th scope="row">
                    <span className={g.dot} style={{ background: hex }} /> {n}
                  </th>
                  <td className={g.mono}>{hex}</td>
                  <td>{role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Sheet>

        <Sheet n={6} section="03 Contrast · 04 Type">
          <h2 className={g.h2}>Contrast pairs</h2>
          <table className={g.table}>
            <thead>
              <tr>
                <th scope="col">Pair</th>
                <th scope="col">Ratio</th>
                <th scope="col">WCAG 2</th>
              </tr>
            </thead>
            <tbody>
              {pairs.map((p) => (
                <tr key={p.fgName + p.bgName}>
                  <th scope="row">
                    {p.fgName} on {p.bgName.toLowerCase()}
                  </th>
                  <td className={g.mono}>{p.ratio.toFixed(2)}:1</td>
                  <td>{grade(p.ratio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h2 className={g.h2}>Archivo, narrow</h2>
          <p className={g.specimen} style={{ fontVariationSettings: `"wdth" ${W}`, fontWeight: state.g }}>
            Plans, sections, elevations
          </p>
          <ul className={g.widths}>
            {[62, 75, 90, 100, 125].map((w) => (
              <li key={w}>
                <span style={{ fontVariationSettings: `"wdth" ${w}`, fontWeight: state.g }}>Section A–A</span>
                <span className={g.small}>wdth {w}</span>
              </li>
            ))}
          </ul>
        </Sheet>

        <Sheet n={7} section="04 Type scale · 05 Grid">
          <h2 className={g.h2}>Scale, ratio {t.scaleRatio}</h2>
          <table className={g.table}>
            <tbody>
              {[...t.scale].reverse().map((s) => (
                <tr key={s.name}>
                  <th scope="row" style={{ fontSize: `${Math.min(s.px, 40)}px`, fontVariationSettings: `"wdth" ${s.px >= 24 ? W : 88}`, fontWeight: s.px >= 24 ? state.g : 440, lineHeight: 1.1 }}>
                    {s.name}
                  </th>
                  <td className={g.mono}>{s.px} px</td>
                  <td>{s.use}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={g.essay}>Newsreader is the essay face: There is a convention in architectural drawing so old that nobody we know can say where it started.</p>
          <h2 className={g.h2}>Every page is a sheet</h2>
          <p className={g.body}>Twelve columns, 24 px gutters, margins of 16 to 56 px, maximum 1520 px. The right-hand columns are the title strip. Phones get their own composition: headline first, drawings pan inside their frame, the title strip below.</p>
        </Sheet>

        <Sheet n={8} section="06 Drawing language">
          <h2 className={g.h2}>Drawings, not pictures</h2>
          <p className={g.body}>No photography, no renders. Every view is generated from one model of the building, so plan, section, elevation and axonometric agree. Cut in ink, new work in red, beyond in hair line, overhead dashed, grids in chain line.</p>
          <div className={g.views}>
            <figure>
              <Drawing view={plan(lr, 0, { annotate: false })} id="gl-plan" label="Long Room, plan" />
              <figcaption>Plan</figcaption>
            </figure>
            <figure>
              <Drawing view={section(lr)} id="gl-sec" label="Long Room, section" />
              <figcaption>Section A–A</figcaption>
            </figure>
            <figure>
              <Drawing view={elevation(lr, { annotate: false })} id="gl-el" label="Long Room, elevation" />
              <figcaption>South elevation</figcaption>
            </figure>
            <figure>
              <Drawing view={axo(lr, { gap: 10 })} id="gl-axo" label="Long Room, axonometric" />
              <figcaption>Exploded axonometric</figcaption>
            </figure>
          </div>
          <table className={g.table}>
            <tbody>
              {(
                [
                  ["Heavy", "2 px", "Ground line, sheet border"],
                  ["Medium", "1.2 px", "Door leaves, dimension ticks"],
                  ["Thin", "0.8 px", "Seen edges, glazing"],
                  ["Hair", "0.5 px", "Hatching, beyond, dimension lines"],
                ] as const
              ).map(([n, w, u]) => (
                <tr key={n}>
                  <th scope="row">{n}</th>
                  <td className={g.mono}>{w}</td>
                  <td>{u}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Sheet>

        <Sheet n={9} section="07 Voice · 08 Applications">
          <h2 className={g.h2}>Say what it is</h2>
          <ul className={g.voice}>
            <li>
              <strong>Plain words.</strong> The client, the planner and the builder read the same page.
            </li>
            <li>
              <strong>Give the number.</strong> Six metres, not &ldquo;generous&rdquo;.
            </li>
            <li>
              <strong>Name what is new.</strong> Say what changes and what is kept.
            </li>
          </ul>
          <p className={g.quote}>&ldquo;A reading room is being built here.&rdquo;</p>
          <div className={g.two}>
            <BusinessCard side="front" wdth={W} pen={P} id="gl-card-front" />
            <BusinessCard side="back" wdth={W} pen={P} id="gl-card-back" />
          </div>
          <div className={g.letter}>
            <Letterhead wdth={W} pen={P} id="gl-letter" />
          </div>
        </Sheet>

        <Sheet n={10} section="08 Applications">
          <TitleBlockSheet wdth={W} pen={P} id="gl-sheet" />
          <p className={g.small}>Drawing sheet, A3 landscape: the signature application. Title block on the right, revision table, grid zones.</p>
          <Hoarding wdth={W} pen={P} id="gl-hoarding" />
          <p className={g.small}>Site hoarding panel, 2440 × 1220 mm.</p>
        </Sheet>

        <Sheet n={11} section="08 Applications">
          <div className={g.two}>
            <SocialSquare wdth={W} pen={P} id="gl-sq" />
            <SocialPortrait wdth={W} pen={P} id="gl-pt" />
          </div>
          <p className={g.small}>Social posts, 1080 × 1080 and 1080 × 1350 px. The website hero and the email signature are shown live on the kit page.</p>
        </Sheet>

        <Sheet n={12} section="09 Tokens and licence">
          <h2 className={g.h2}>Tokens</h2>
          <p className={g.body}>Design tokens in DTCG 2025.10 JSON and CSS custom properties, derived from four colours and four type settings by the rules in the example website&rsquo;s tokens.ts. Download them from the kit page.</p>
          <table className={g.table}>
            <tbody>
              {Object.entries(cssVars(t))
                .slice(0, 14)
                .map(([k2, v]) => (
                  <tr key={k2}>
                    <th scope="row" className={g.mono}>
                      {k2}
                    </th>
                    <td className={g.mono}>{v}</td>
                  </tr>
                ))}
            </tbody>
          </table>
          <h2 className={g.h2}>Terms of use</h2>
          <p className={g.body}>Proposed terms, pending legal review: use and adapt, including commercially; no redistribution or resale of the unchanged assets; not for use as a real business&rsquo;s identity. Code and tokens: MIT. Fonts: Archivo and Newsreader, SIL Open Font License 1.1.</p>
          <p className={g.body}>
            <strong>{NOTICE}.</strong> Fenholm is not a real practice, not client work and not a case study. The name and marks may not be used as the identity of a real business. The name was checked only by preliminary web research on name and visual similarity (15 December 2026), which is not a trademark clearance.
          </p>
        </Sheet>
      </div>
    </div>
  );
}
