"use client";

import { useEffect, useId } from "react";
import { MegaMenu, type MegaSection } from "@/labs/ui/mega-menu/MegaMenu";
import { useUrlState } from "../../_site/url-state";
import s from "./demo.module.css";

/* A fictional company's navigation on a resizable stage, so the container
   query can be seen switching to the phone sheet at 900px. Example data. */

const SECTIONS: MegaSection[] = [
  {
    id: "platform",
    label: "Platform",
    href: "#platform",
    statement: "Survey, model and hand over buildings with one shared record.",
    groups: [
      { title: "Capture", links: [{ label: "Site survey", href: "#survey", note: "Point clouds to measured plans" }, { label: "Condition reports", href: "#condition", note: "Defects logged against rooms" }] },
      { title: "Model", links: [{ label: "Plan editor", href: "#plans", note: "Walls, openings and levels" }, { label: "Schedules", href: "#schedules", note: "Doors, finishes, areas", badge: "New" }] },
      { title: "Hand over", links: [{ label: "Asset register", href: "#assets", note: "Everything installed, where" }] },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    href: "#solutions",
    statement: "The same record, arranged for each role on a project.",
    groups: [{ title: "By role", links: [{ label: "Architects", href: "#architects", note: "Drawings that stay true" }, { label: "Contractors", href: "#contractors", note: "Snags closed on site" }, { label: "Owners", href: "#owners", note: "A building you can query" }] }],
  },
  { id: "company", label: "Company", groups: [{ title: "Company", links: [{ label: "About", href: "#about", note: "Who builds the platform" }, { label: "Careers", href: "#careers", note: "Open roles" }] }] },
];

function Plate({ label, note }: { label: string; note?: string }) {
  // A small drawn plate: the preview pane shows a plan-like drawing keyed to the link.
  const seed = Array.from(label).reduce((a, c) => a + c.charCodeAt(0), 0);
  const rooms = [0, 1, 2, 3].map((i) => ({ x: 8 + ((seed * (i + 3)) % 40), y: 8 + ((seed * (i + 7)) % 30), w: 30 + ((seed * (i + 1)) % 40), h: 24 + ((seed * (i + 5)) % 26) }));
  return (
    <figure className={s.plate}>
      <svg viewBox="0 0 120 80" aria-hidden="true">
        <rect x="2" y="2" width="116" height="76" fill="none" stroke="currentColor" strokeWidth="1.5" />
        {rooms.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width={Math.min(r.w, 112 - r.x)} height={Math.min(r.h, 72 - r.y)} fill="none" stroke="currentColor" strokeWidth="0.6" opacity={0.7} />
        ))}
      </svg>
      <figcaption>
        <b>{label}</b>
        {note ? <span>{note}</span> : null}
      </figcaption>
    </figure>
  );
}

export function Demo() {
  const [st, set] = useUrlState({ width: 1180, paper: false, preview: true }, (n) => ({ ...n, width: Math.min(1400, Math.max(340, n.width)) }));
  const wid = useId();
  // On a narrow screen with no shared width, start at the screen's width so
  // the phone sheet is what you see.
  useEffect(() => {
    if (window.innerWidth < 900 && !new URLSearchParams(window.location.search).has("width")) set("width", Math.max(340, window.innerWidth - 34));
  }, [set]);
  return (
    <div className={s.wrap}>
      <div className={s.controls} role="group" aria-label="Demo settings">
        <label htmlFor={wid}>Stage width</label>
        <input id={wid} type="range" min={340} max={1400} step={10} value={st.width} onChange={(e) => set("width", Number(e.target.value))} />
        <output htmlFor={wid} className={s.value}>
          {st.width} px {st.width < 900 ? "· phone sheet" : "· panels"}
        </output>
        <label className={s.check}>
          <input type="checkbox" checked={st.paper} onChange={(e) => set("paper", e.target.checked)} /> Paper theme
        </label>
        <label className={s.check}>
          <input type="checkbox" checked={st.preview} onChange={(e) => set("preview", e.target.checked)} /> Preview pane
        </label>
      </div>
      <div className={s.scroller}>
        <div className={`${s.stage} ${st.paper ? s.paper : ""}`} style={{ width: st.width }}>
          <MegaMenu
            label="Example navigation"
            brand={
              <a href="#top" className={s.brand}>
                Northline
              </a>
            }
            sections={SECTIONS}
            currentId="platform"
            defaultOpen="platform"
            renderPreview={st.preview ? (l) => <Plate label={l.label} note={l.note} /> : undefined}
            utilities={
              <a href="#start" className={s.cta}>
                Start a survey
              </a>
            }
          />
          <div className={s.page}>
            <p className={s.kicker}>Example data · fictional company</p>
            <p className={s.hero}>Open a section above. Narrow the stage below 900 px to see the phone sheet.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
