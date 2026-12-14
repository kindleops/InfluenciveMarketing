"use client";

import type { ReactNode } from "react";
import { MegaMenu, type MegaLink } from "@/labs/ui/mega-menu/MegaMenu";
import { LinkDrawing } from "./drawings";
import { instrument } from "./fonts";
import { SECTIONS } from "./site";
import x from "./experience.module.css";

/* Experience: the mega-menu on a real-looking site. Datumvale, a fictional
   building-records company, with its navigation open over the home page.
   Every link draws what its page is about in the preview pane, and the
   drawing changes as you hover or tab through the links. On phones the same
   navigation opens as a full-height sheet, with the section's drawing at the
   top. Example data: the company, its pages and its drawings are fictional. */

function Preview({ link }: { link: MegaLink }) {
  return (
    <figure className={x.pv}>
      <div className={x.pvFrame}>
        <LinkDrawing href={link.href} className={x.pvArt} />
      </div>
      <figcaption className={x.pvCap}>
        <b>{link.label}</b>
        {link.note ? <span>{link.note}</span> : null}
      </figcaption>
    </figure>
  );
}

/* The hero drawing: the three floors of a building lifted apart, with the
   survey that measured them. Axonometric, drawn here. */
const iso = (px: number, py: number, z: number): [number, number] => [300 + (px - py) * 0.866, 250 + (px + py) * 0.5 - z];
const P = (px: number, py: number, z: number) => iso(px, py, z).map((n) => n.toFixed(1)).join(" ");

function Floor({ z, walls, k, accent }: { z: number; walls: string[]; k: number; accent?: boolean }) {
  return (
    <g className={x.floor} style={{ animationDelay: `${k * -1.6}s` }}>
      <path d={`M${P(0, 0, z)}L${P(220, 0, z)}L${P(220, 140, z)}L${P(0, 140, z)}z`} className={accent ? `${x.slab} ${x.slabAcc}` : x.slab} />
      <path d={`M${P(0, 140, z)}L${P(220, 140, z)}L${P(220, 140, z - 7)}L${P(0, 140, z - 7)}zM${P(220, 0, z)}L${P(220, 140, z)}L${P(220, 140, z - 7)}L${P(220, 0, z - 7)}z`} className={x.edge} />
      {walls.map((w, i) => {
        const pts = w.split(" ").map((pair) => pair.split(",").map(Number));
        return <path key={i} d={`M${pts.map(([a, b]) => P(a, b, z)).join("L")}`} className={x.wallLine} />;
      })}
    </g>
  );
}

const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

function Hero(): ReactNode {
  const r = seeded(7);
  const dust: ReactNode[] = [];
  for (let i = 0; i < 260; i++) {
    const px = r() * 220;
    const py = r() * 140;
    const edge = r() < 0.6;
    const ex = edge ? (r() < 0.5 ? 0 : 220) : px;
    const ey = edge ? py : r() < 0.5 ? 0 : 140;
    const [sx, sy] = iso(edge ? ex : px, edge ? py : ey, 290 + r() * 30);
    dust.push(<circle key={i} cx={sx.toFixed(1)} cy={sy.toFixed(1)} r={(0.6 + r() * 0.9).toFixed(2)} className={x.dust} opacity={(0.25 + r() * 0.6).toFixed(2)} />);
  }
  const corners: [number, number][] = [
    [0, 0],
    [220, 0],
    [220, 140],
    [0, 140],
  ];
  return (
    <svg viewBox="40 -70 520 520" className={x.heroArt} aria-hidden="true" focusable="false">
      {corners.map(([a, b]) => (
        <path key={`${a}${b}`} d={`M${P(a, b, 0)}L${P(a, b, 320)}`} className={x.plumb} />
      ))}
      <Floor k={0} z={0} walls={["0,70 90,70", "90,0 90,140", "150,70 220,70", "150,70 150,140"]} />
      <Floor k={1} z={124} walls={["0,60 220,60", "70,0 70,60", "140,0 140,60", "110,60 110,140"]} accent />
      <Floor k={2} z={248} walls={["0,80 120,80", "120,0 120,140", "170,0 170,140"]} />
      {dust}
      <g className={x.datum}>
        <path d={`M${P(-40, 140, 0)}L${P(260, 140, 0)}`} />
        <path d={`M${iso(-40, 140, 0)[0] - 4} ${iso(-40, 140, 0)[1] - 12}l4 7 4-7z`} />
        <text x={iso(-40, 140, 0)[0] + 8} y={iso(-40, 140, 0)[1] - 6}>
          +0.00
        </text>
      </g>
    </svg>
  );
}

export function Experience({ still = false }: { still?: boolean }) {
  return (
    <div className={`${x.root} ${instrument.variable}`} data-still={still ? "" : undefined}>
      <div className={x.site}>
        <div className={x.bar}>
          <MegaMenu
            label="Datumvale, example site"
            brand={
              <a href="#top" className={x.brand}>
                <svg viewBox="0 0 22 22" aria-hidden="true" focusable="false">
                  <path d="M11 3L3 17h16z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  <path d="M1 17h20" stroke="currentColor" strokeWidth="1.8" />
                </svg>
                Datumvale
              </a>
            }
            sections={SECTIONS}
            currentId="platform"
            defaultOpen="platform"
            defaultSheetOpen
            defaultSheetSection="platform"
            sheetPreview
            lockScroll={false}
            renderPreview={(l) => <Preview link={l} />}
            utilities={
              <>
                <a href="#signin" className={x.signin}>
                  Sign in
                </a>
                <a href="#walkthrough" className={x.cta}>
                  Book a walkthrough
                </a>
              </>
            }
          />
        </div>
        <div className={x.scrim} aria-hidden="true" />

        <section className={x.hero} aria-label="Datumvale home page (example)">
          <div className={x.copy}>
            <p className={x.headline}>
              Every building, measured once and <em>kept true.</em>
            </p>
            <p className={x.lede}>Survey, drawings and handover in one record, so the plan on screen is the building on site.</p>
            <p className={x.ctas}>
              <a href="#walkthrough" className={x.cta}>
                Book a walkthrough
              </a>
              <a href="#platform" className={x.ghost}>
                See the platform
              </a>
            </p>
          </div>
          <div className={x.artWrap}>
            <Hero />
          </div>
        </section>

        <ul className={x.strip} aria-label="On this page">
          <li>
            <b>Capture</b> scans, photos and defects on site
          </li>
          <li>
            <b>Model</b> plans, sections and schedules from the scan
          </li>
          <li>
            <b>Hand over</b> a register the owner can use
          </li>
        </ul>
      </div>
      <p className={x.caption}>Datumvale is a fictional company. Example site: the links go nowhere, and every drawing is made for this page.</p>
    </div>
  );
}
