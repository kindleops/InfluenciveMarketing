"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { MegaMenu, type MegaLink, type MegaSection } from "@/labs/ui/mega-menu/MegaMenu";
import s from "./live.module.css";

/* U12 in place: the shipped mega-menu at desktop width (1000 px), set as a
   miniature by scaling, so its own container query keeps the panel layout.
   It opens on "Platform" so the panel is visible at once; Left and Right move
   between sections, Escape closes. Datumvale is a fictional company and every
   link here is example data that goes nowhere. */

const W = 1000;
const H = 420;

const SECTIONS: MegaSection[] = [
  {
    id: "platform",
    label: "Platform",
    statement: "Survey, model and hand over buildings with one shared record.",
    groups: [
      { title: "Capture", links: [{ label: "Site survey", href: "#survey", note: "Point clouds to measured plans" }, { label: "Condition reports", href: "#condition", note: "Defects logged against rooms" }] },
      { title: "Model", links: [{ label: "Plan editor", href: "#plans", note: "Walls, openings and levels" }, { label: "Schedules", href: "#schedules", note: "Doors, finishes, areas" }] },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    statement: "The same record, arranged for each role on a project.",
    groups: [{ title: "By role", links: [{ label: "Architects", href: "#architects", note: "Drawings that stay true" }, { label: "Contractors", href: "#contractors", note: "Snags closed on site" }, { label: "Owners", href: "#owners", note: "A building you can query" }] }],
  },
  { id: "company", label: "Company", groups: [{ title: "Company", links: [{ label: "About", href: "#about", note: "Who builds the platform" }, { label: "Careers", href: "#careers", note: "Open roles" }] }] },
];

/** A small plan drawing per link, so the preview pane shows something specific. */
function Drawing({ link }: { link: MegaLink }) {
  const seed = Array.from(link.label).reduce((a, c) => a + c.charCodeAt(0), 0);
  const rooms = [0, 1, 2, 3, 4].map((i) => ({ x: 6 + ((seed * (i + 3)) % 46), y: 6 + ((seed * (i + 7)) % 34), w: 24 + ((seed * (i + 1)) % 40), h: 18 + ((seed * (i + 5)) % 26) }));
  return (
    <figure className={s.megaPlate}>
      <svg viewBox="0 0 120 80" aria-hidden="true" focusable="false">
        <rect x="1" y="1" width="118" height="78" fill="none" stroke="currentColor" strokeWidth="1.4" />
        {rooms.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width={Math.min(r.w, 114 - r.x)} height={Math.min(r.h, 74 - r.y)} fill={i === 0 ? "currentColor" : "none"} fillOpacity={0.08} stroke="currentColor" strokeWidth="0.6" />
        ))}
      </svg>
      <figcaption>
        <b>{link.label}</b>
        {link.note ? <span>{link.note}</span> : null}
      </figcaption>
    </figure>
  );
}

const linkAs = ({ href, children, ...rest }: { href: string; className?: string; children: ReactNode; onClick?: () => void; onFocus?: () => void; onMouseEnter?: () => void }) => (
  <a
    href={href}
    {...rest}
    onClick={(e) => {
      // Example links: keep the visitor on this page.
      e.preventDefault();
      rest.onClick?.();
    }}
  >
    {children}
  </a>
);

export default function MegaLive() {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0.6);
  const [left, setLeft] = useState(0);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    // Fills its plate, up to a little over full size on a wide lead plate, and centres in what is left.
    const ro = new ResizeObserver(() => {
      const next = Math.min(1.3, el.clientWidth / W);
      setK(next);
      setLeft(Math.max(0, (el.clientWidth - W * next) / 2));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className={s.megaBox} style={{ height: H * k }}>
      <div className={s.megaScale} style={{ width: W, height: H, left, transform: `scale(${k})` }}>
        <div className={s.megaPage} aria-hidden="true">
          <p className={s.megaKicker}>Datumvale · fictional company · example data</p>
          <p className={s.megaHero}>One record for every building you survey.</p>
        </div>
        <MegaMenu
          label="Example navigation (Datumvale, fictional)"
          brand={<span className={s.megaBrand}>Datumvale</span>}
          sections={SECTIONS}
          defaultOpen="platform"
          renderPreview={(l) => <Drawing link={l} />}
          linkAs={linkAs}
        />
      </div>
    </div>
  );
}
