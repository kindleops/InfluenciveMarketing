/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * Practice: what the studio believes (written as the general notes on a
 * drawing), how a commission runs, how to read its drawings, and who you
 * would work with. Roles only: Fenwright is fictional and lists no people. */

import Link from "next/link";
import { PRINCIPLES, ROLES, STAGES } from "../content";
import { cssPalette, penStyle } from "../drawing/svg";
import type { Pen } from "../drawing/views";
import { to } from "../paths";
import p from "../pages.module.css";
import site from "../site.module.css";

const LEGEND: { pen: Pen; kind: "fill" | "line"; name: string; text: string }[] = [
  { pen: "poche", kind: "fill", name: "Cut", text: "Solid black: material the plan or section cuts through" },
  { pen: "pocheNew", kind: "fill", name: "New", text: "Solid red: new work in an existing building" },
  { pen: "thin", kind: "line", name: "Beyond", text: "Fine line: what you see beyond the cut" },
  { pen: "dash", kind: "line", name: "Overhead", text: "Dashed: roofs and floors above the cut" },
  { pen: "chain", kind: "line", name: "Grid", text: "Chain line: the structural grid, numbered and lettered" },
  { pen: "redChain", kind: "line", name: "Boundary", text: "Red chain: the site boundary and section lines" },
];

function Swatch({ pen, kind }: { pen: Pen; kind: "fill" | "line" }) {
  return (
    <svg width="72" height="24" viewBox="0 0 72 24" aria-hidden="true" className={p.swatch}>
      {kind === "fill" ? <rect x="0" y="4" width="72" height="16" style={penStyle(pen, cssPalette)} /> : <path d="M0 12H72" style={penStyle(pen, cssPalette)} />}
    </svg>
  );
}

export default function Practice() {
  return (
    <>
      <header className={`${site.wrap} ${p.pageHead}`}>
        <p className={site.label}>Practice</p>
        <h1 className={site.h1}>A small practice that draws everything it builds</h1>
        <p className={site.lead}>
          Fenwright designs houses, rooms for learning and new uses for old buildings. We take on a few commissions at a time, and the architect who draws your first survey is the one who signs off the last certificate.
        </p>
      </header>

      <section className={`${site.wrap} ${p.generalNotes}`} aria-labelledby="fw-gn">
        <div className={p.gnBox}>
          <h2 id="fw-gn" className={p.gnTitle}>
            General notes
          </h2>
          <ol className={p.gnList}>
            {PRINCIPLES.map((n, i) => (
              <li key={n.title}>
                <span className={p.gnNo}>{i + 1}.</span>
                <div>
                  <h3>{n.title}</h3>
                  <p>{n.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={`${site.wrap} ${p.stages}`} aria-labelledby="fw-stages">
        <div className={p.sectionHead}>
          <p className={site.label}>Process</p>
          <h2 id="fw-stages" className={site.h2}>
            Six stages, one drawing set
          </h2>
          <p className={site.muted}>Each stage ends with something you can hold, read and decide on. You can stop after any of them.</p>
        </div>
        <ol className={p.stageList}>
          {STAGES.map((st) => (
            <li key={st.no} className={p.stage}>
              <span className={p.stageNo} aria-hidden="true">
                {st.no}
              </span>
              <h3 className={p.stageName}>
                <span className={p.visuallyHidden}>Stage {st.no}: </span>
                {st.name}
              </h3>
              <dl className={p.stageFacts}>
                <div>
                  <dt>We draw</dt>
                  <dd>{st.draw}</dd>
                </div>
                <div>
                  <dt>You receive</dt>
                  <dd>{st.receive}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <section className={`${site.wrap} ${p.legend}`} aria-labelledby="fw-legend">
        <div className={p.sectionHead}>
          <p className={site.label}>Key to our drawings</p>
          <h2 id="fw-legend" className={site.h2}>
            How to read a Fenwright drawing
          </h2>
          <p className={site.muted}>We use the conventions every architect and builder learns, so our drawings can be read on any site without us there to explain them.</p>
        </div>
        <ul className={p.legendList}>
          {LEGEND.map((l) => (
            <li key={l.name}>
              <Swatch pen={l.pen} kind={l.kind} />
              <span className={p.legendName}>{l.name}</span>
              <span className={p.legendText}>{l.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={`${site.wrap} ${p.roles}`} aria-labelledby="fw-roles">
        <div className={p.sectionHead}>
          <p className={site.label}>The studio</p>
          <h2 id="fw-roles" className={site.h2}>
            Who you would work with
          </h2>
          <p className={site.muted}>Roles, not names: Fenwright is a fictional practice, so this page describes the people a commission needs without inventing any.</p>
        </div>
        <ul className={p.roleList}>
          {ROLES.map((r) => (
            <li key={r.role}>
              <h3>{r.role}</h3>
              <p>{r.text}</p>
            </li>
          ))}
        </ul>
        <p className={p.rolesCta}>
          <Link className={site.button} href={to("/contact")}>
            Start with the site <span className={site.arrow} aria-hidden="true" />
          </Link>
        </p>
      </section>
    </>
  );
}
