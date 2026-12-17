"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { brand } from "@/config/brand";
import { BarLead, Workspace, type ActDef } from "../kit/Workspace";
import { Scaled } from "../kit/Scaled";
import { HEADLINES, Site } from "./Site";
import s from "./web.module.css";

/*
 * The /services/web-design hero: the design file of a furniture maker's new
 * site, carried from canvas to live page in three views.
 *
 *   Design      the home page frame in the design tool. The product card is
 *               a component: turning on its lead-time property updates all
 *               three cards on the page at once; then the spacing is measured.
 *   Responsive  the same page in code, resized from 1280 to 390: the menu
 *               folds, the grid drops to two columns, then one.
 *   Live        the published site beside its CMS: an editor changes the
 *               headline and publishes, no developer involved; field Core Web
 *               Vitals stay in the green.
 */

const ACTS: ActDef[] = [
  { key: "design", label: "Design", caption: "Components, not one-off pages", delays: [700, 1000, 1100] },
  { key: "responsive", label: "Responsive", caption: "One page at every width", delays: [800, 900, 900] },
  { key: "live", label: "Live", caption: "Published by your team", delays: [900, 1100] },
];

const WIDTHS = [
  { w: 1280, name: "Desktop", note: "Three columns, full menu" },
  { w: 1024, name: "Laptop", note: "Margins tighten" },
  { w: 768, name: "Tablet", note: "Menu folds, two columns" },
  { w: 390, name: "Phone", note: "One column, headline first" },
] as const;

export function WebDemo({ id }: { id: string }) {
  return (
    <Workspace
      id={id}
      label={`${brand.name} web design workspace, demonstration: Tenonbury, Grand Rapids`}
      acts={ACTS}
      theme={s.theme}
      chrome="light"
      bar={<BarLead product={brand.name} initial="T" name="Tenonbury website" host="tenonbury.example" tint="linear-gradient(160deg, #4a5a45, #2e5236)" />}
    >
      {(film, api) => (
        <>
          {film.act === 0 && <DesignAct beat={film.beat} />}
          {film.act === 1 && <ResponsiveAct beat={film.beat} onPick={(b) => api.set(1, b)} />}
          {film.act === 2 && <LiveAct beat={film.beat} />}
        </>
      )}
    </Workspace>
  );
}

/** True when the canvas is phone-narrow (the layout changes, not just its size). */
function useNarrow() {
  const ref = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setNarrow(el.clientWidth < 640);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, narrow] as const;
}

function Diamond({ main }: { main?: boolean }) {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" className={s.diamond}>
      {main ? <path d="M6 1 11 6 6 11 1 6Z M6 3.4 8.6 6 6 8.6 3.4 6Z" fill="currentColor" fillRule="evenodd" /> : <path d="M6 1.5 10.5 6 6 10.5 1.5 6Z" fill="none" stroke="currentColor" strokeWidth="1.3" />}
    </svg>
  );
}

function FrameIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
      <path d="M3.5 1v10M8.5 1v10M1 3.5h10M1 8.5h10" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
}

function DesignAct({ beat }: { beat: number }) {
  const card = beat >= 1;
  const lead = beat >= 2;
  const measure = beat >= 3;
  const layers: { name: string; depth: number; icon: "frame" | "inst" | "main" | "group"; sel?: boolean }[] = [
    { name: "Home — Desktop", depth: 0, icon: "frame", sel: !card },
    { name: "Nav", depth: 1, icon: "inst" },
    { name: "Hero", depth: 1, icon: "group" },
    { name: "Collection", depth: 1, icon: "group" },
    { name: "Card / Product", depth: 2, icon: "inst", sel: card },
    { name: "Card / Product", depth: 2, icon: "inst" },
    { name: "Card / Product", depth: 2, icon: "inst" },
    { name: "Footer", depth: 1, icon: "inst" },
  ];
  return (
    <div className={s.design}>
      <aside className={s.layers} aria-label="Layers">
        <p className={s.file}>Tenonbury — Website</p>
        <p className={s.panelHead}>Pages</p>
        <ul role="list" className={s.pages}>
          {["Home", "Product", "Journal", "Components"].map((p, i) => (
            <li key={p} data-on={i === 0 ? "" : undefined}>
              {p}
            </li>
          ))}
        </ul>
        <p className={s.panelHead}>Layers</p>
        <ul role="list" className={s.tree}>
          {layers.map((l, i) => (
            <li key={i} style={{ paddingLeft: 10 + l.depth * 14 }} data-sel={l.sel ? "" : undefined} data-icon={l.icon}>
              {l.icon === "frame" ? <FrameIcon /> : l.icon === "group" ? <span className={s.groupIcon} aria-hidden="true" /> : <Diamond />}
              {l.name}
            </li>
          ))}
        </ul>
      </aside>

      <Board card={card} lead={lead} measure={measure} />

      <aside className={s.inspector} aria-label="Design properties">
        <p className={s.inspTabs}>
          <span data-on="">Design</span>
          <span>Prototype</span>
          <span>Code</span>
        </p>
        {!card ? (
          <div className={s.insp} key="frame">
            <p className={s.inspTitle}>
              <FrameIcon /> Frame
            </p>
            <dl className={s.props}>
              <div>
                <dt>W</dt>
                <dd>1280</dd>
              </div>
              <div>
                <dt>H</dt>
                <dd>Hug</dd>
              </div>
              <div>
                <dt>Grid</dt>
                <dd>12 columns · 24 gutter</dd>
              </div>
              <div>
                <dt>Fill</dt>
                <dd>
                  <i style={{ background: "#f6f2ea" }} /> surface/limestone
                </dd>
              </div>
            </dl>
          </div>
        ) : (
          <div className={s.insp} key="card">
            <p className={s.inspTitle} data-main="">
              <Diamond main /> Card / Product
            </p>
            <p className={s.inspNote}>Main component · 3 instances on this page</p>
            <p className={s.inspHead}>Properties</p>
            <dl className={s.props}>
              <div>
                <dt>Variant</dt>
                <dd className={s.select}>Default</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>
                  <span className={s.toggle} data-on="" aria-hidden="true" />
                  <span className="sr-only">On</span>
                </dd>
              </div>
              <div data-flash={lead && !measure ? "" : undefined}>
                <dt>Lead time</dt>
                <dd>
                  <span className={s.toggle} data-on={lead ? "" : undefined} aria-hidden="true" />
                  <span className="sr-only">{lead ? "On" : "Off"}</span>
                </dd>
              </div>
            </dl>
            <p className={s.inspHead}>Layout</p>
            <dl className={s.props}>
              <div data-measure={measure ? "" : undefined}>
                <dt>Gap</dt>
                <dd>
                  24 <span className={s.token}>space/6</span>
                </dd>
              </div>
              <div>
                <dt>Radius</dt>
                <dd>
                  8 <span className={s.token}>radius/sm</span>
                </dd>
              </div>
            </dl>
          </div>
        )}
      </aside>
    </div>
  );
}

/* The canvas: the whole frame at first, then the camera moves in on the collection, as a designer zooms to a selection. */
const PAGE_H = 1130;
const ZOOM = { x: 36, y: 652 };

function Board({ card, lead, measure }: { card: boolean; lead: boolean; measure: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 642, h: 484 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const narrow = box.w < 520;
  const pad = narrow ? 14 : 28;
  const top = 34;
  const k0 = Math.min((box.w - pad * 2) / 1280, (box.h - top - 8) / PAGE_H);
  const region = narrow ? 420 : 740;
  const k1 = (box.w - pad * 2) / region;
  const k = card ? k1 : k0;
  const x = card ? pad - ZOOM.x * k1 : (box.w - 1280 * k0) / 2;
  const y = card ? top - ZOOM.y * k1 : top;
  // Cursors stay inside the canvas with room for their name tags.
  const at = (dx: number, dy: number) => ({
    left: Math.min(Math.max(x + dx * k, 6), box.w - 72),
    top: Math.min(Math.max(y + dy * k, 6), box.h - 44),
  });
  return (
    <div ref={ref} className={s.board}>
      <p className={s.frameLabel} style={{ left: x, top: y - 22, width: 1280 * k }}>
        <span>Home — Desktop</span>
        <span>1280</span>
      </p>
      <div className={s.cam} style={{ transform: `translate(${x}px, ${y}px) scale(${k})` }}>
        <div className={s.frameInner} role="img" aria-label="Tenonbury home page, desktop frame: headline, workshop photograph and three product cards">
          <Site uid="wd-d" leadTime={lead} mark={measure ? "spacing" : card ? "cards" : undefined} />
        </div>
      </div>
      <span className={s.cursor} style={card ? at(narrow ? 300 : 330, 860) : at(900, 330)} aria-hidden="true">
        <svg width="16" height="18" viewBox="0 0 16 18">
          <path d="M1.5 1.5v13.2l3.6-3.3 2.4 5.3 2.4-1.1-2.4-5.2h5z" fill="#1e1e1e" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
        <em>Dana</em>
      </span>
      <span className={s.cursor2} data-on={measure ? "" : undefined} style={measure ? at(452, 900) : at(700, 1060)} aria-hidden="true">
        <svg width="16" height="18" viewBox="0 0 16 18">
          <path d="M1.5 1.5v13.2l3.6-3.3 2.4 5.3 2.4-1.1-2.4-5.2h5z" fill="#0fa968" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
        <em>Theo</em>
      </span>
    </div>
  );
}

function Ruler({ w }: { w: number }) {
  return (
    <div className={s.ruler} aria-hidden="true">
      {WIDTHS.map((x) => (
        <span key={x.w} style={{ left: `${(x.w / 1280) * 100}%` }} data-on={x.w === w ? "" : undefined}>
          {x.w}
        </span>
      ))}
      <i style={{ left: `${(w / 1280) * 100}%` }} />
    </div>
  );
}

function ResponsiveAct({ beat, onPick }: { beat: number; onPick: (b: number) => void }) {
  const [ref, narrow] = useNarrow();
  const cur = WIDTHS[beat];
  return (
    <div ref={ref} className={s.resp}>
      <div className={s.respStage}>
        <Scaled width={narrow ? cur.w : 1280} height={narrow ? 900 : 940} initial={0.5} transition fitWidth={narrow} className={s.respFrameBox}>
          {!narrow && <Ruler w={cur.w} />}
          {!narrow && (
            <div className={s.guides} aria-hidden="true">
              {WIDTHS.filter((x) => x.w > cur.w).map((x) => (
                <i key={x.w} style={{ left: x.w }} />
              ))}
            </div>
          )}
          <div className={s.respFrame} style={{ width: narrow ? "100%" : cur.w }} role="img" aria-label={`Tenonbury home page at ${cur.w} pixels wide: ${cur.note.toLowerCase()}`}>
            <Site uid="wd-r" leadTime />
          </div>
        </Scaled>
      </div>
      <div className={s.bps} role="radiogroup" aria-label="Width">
        <p className={s.panelHead}>Breakpoints</p>
        {WIDTHS.map((x, i) => (
          <button
            key={x.w}
            type="button"
            role="radio"
            aria-checked={i === beat}
            className={s.bp}
            onClick={() => onPick(i)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
              if (!d) return;
              e.preventDefault();
              const n = (i + d + WIDTHS.length) % WIDTHS.length;
              onPick(n);
              (e.currentTarget.parentElement?.querySelectorAll("button")[n] as HTMLButtonElement | undefined)?.focus();
            }}
            tabIndex={i === beat ? 0 : -1}
          >
            <span className={s.bpName}>{x.name}</span>
            <span className={s.bpW}>{x.w}</span>
            <span className={s.bpNote}>{x.note}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

const VITALS = [
  { k: "LCP", v: ["1.9 s", "1.8 s"], label: "Largest paint" },
  { k: "INP", v: ["96 ms", "92 ms"], label: "Response to input" },
  { k: "CLS", v: ["0.02", "0.02"], label: "Layout shift" },
];

function LiveAct({ beat }: { beat: number }) {
  const [ref, narrow] = useNarrow();
  const edited = beat >= 1;
  const published = beat >= 2;
  const headline = published ? HEADLINES[1] : HEADLINES[0];
  return (
    <div ref={ref} className={s.live}>
      <div className={s.cms} aria-label="Content editor">
        <p className={s.cmsTop}>
          <span className={s.cmsDoc}>Homepage</span>
          <span className={s.cmsState} data-state={published ? "live" : edited ? "draft" : "live"}>
            {published ? "Published just now" : edited ? "Unpublished changes" : "Published"}
          </span>
        </p>
        <div className={s.field} data-edited={edited && !published ? "" : undefined}>
          <span className={s.fieldLabel}>Headline</span>
          <span className={s.fieldValue} key={edited ? "b" : "a"}>
            {edited ? HEADLINES[1] : HEADLINES[0]}
          </span>
        </div>
        <div className={`${s.field} ${s.fieldMore}`}>
          <span className={s.fieldLabel}>Featured products</span>
          <span className={s.chips}>
            <span>Ledger Table</span>
            <span>Arlo Chair</span>
            <span>Ostrel Sideboard</span>
          </span>
        </div>
        <div className={`${s.field} ${s.fieldMore}`}>
          <span className={s.fieldLabel}>Hero image</span>
          <span className={s.fieldValue}>workshop-dining-north-light.jpg</span>
        </div>
        <p className={s.cmsFoot}>
          <span className={s.editor}>
            <span aria-hidden="true">MR</span> Maya, marketing
          </span>
          <span className={s.publish} data-ready={edited && !published ? "" : undefined} data-done={published ? "" : undefined}>
            {published ? "Published" : "Publish"}
          </span>
        </p>
      </div>

      <div className={s.browser}>
        <p className={s.address}>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M8.5 3 4.5 7l4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className={s.fwd}>
            <path d="m5.5 3 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className={s.url}>
            <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true">
              <path d="M3.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5M2.5 5.5h7v5h-7z" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            tenonbury.example
          </span>
        </p>
        <Scaled width={narrow ? 320 : 1280} height={narrow ? 900 : 1000} initial={0.6} max={narrow ? 1.25 : 1} fitWidth className={s.page}>
          <div className={s.pageInner} role="img" aria-label={`Tenonbury home page, live. Headline: ${headline}`}>
            <Site uid="wd-l" headline={headline} leadTime short={narrow} />
          </div>
        </Scaled>
        {published && (
          <p className={s.toast} role="status">
            Live<span className={s.toastWhere}> on tenonbury.example</span>
          </p>
        )}
        <dl className={s.vitals} aria-label="Core Web Vitals, real visits, 75th percentile">
          {VITALS.map((v) => (
            <div key={v.k}>
              <dt>
                <abbr title={v.label}>{v.k}</abbr>
              </dt>
              <dd>
                <span className={s.vitalValue} key={published ? 1 : 0}>
                  {v.v[published ? 1 : 0]}
                </span>
                <span className={s.good}>Good</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
