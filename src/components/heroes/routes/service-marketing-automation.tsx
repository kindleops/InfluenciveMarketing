"use client";

import { useEffect, useRef, useState } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { rise } from "@/components/kit/Kit";
import { Backdrop } from "@/components/premium/Premium";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { HeroData } from "../types";
import s from "./service-marketing-automation.module.css";

/*
 * Marketing automation: a radial routing hub, drawn as architecture. Leads
 * arrive from the edges, pass a consent gate (or are held at it), are scored
 * at the core, routed to an owner and written back to the CRM along the base.
 * Example leads only; the motion pauses off screen and on request.
 */

type Src = { id: string; label: string; x: number; y: number; theta: number; side: -1 | 1 };
type Own = { id: string; label: string; x: number; y: number; theta: number };
type Geo = { w: number; h: number; cx: number; cy: number; rGate: number; rRoute: number; rCore: number; crmY: number; crmX: [number, number]; fs: number; sources: Src[]; owners: Own[] };

const DESK: Geo = {
  w: 1440,
  h: 404,
  cx: 720,
  cy: 192,
  rGate: 166,
  rRoute: 112,
  rCore: 50,
  crmY: 392,
  crmX: [330, 1110],
  fs: 13,
  sources: [
    { id: "form", label: "Web form", x: 60, y: 70, theta: 205, side: -1 },
    { id: "webinar", label: "Webinar list", x: 60, y: 290, theta: 155, side: -1 },
    { id: "chat", label: "Live chat", x: 1380, y: 70, theta: -25, side: 1 },
    { id: "partner", label: "Partner referral", x: 1380, y: 290, theta: 25, side: 1 },
  ],
  owners: [
    { id: "dana", label: "Dana · enterprise", x: 480, y: 348, theta: 128 },
    { id: "sam", label: "Sam · mid-market", x: 720, y: 362, theta: 90 },
    { id: "nurture", label: "Nurture · no call yet", x: 960, y: 348, theta: 52 },
  ],
};
/* Between the two, so the words are still words on a tablet. */
const TABLET: Geo = {
  w: 820,
  h: 410,
  cx: 410,
  cy: 188,
  rGate: 142,
  rRoute: 98,
  rCore: 44,
  crmY: 396,
  crmX: [36, 784],
  fs: 13,
  sources: [
    { id: "form", label: "Web form", x: 36, y: 64, theta: 205, side: -1 },
    { id: "webinar", label: "Webinar list", x: 36, y: 318, theta: 155, side: -1 },
    { id: "chat", label: "Live chat", x: 784, y: 64, theta: -25, side: 1 },
    { id: "partner", label: "Partner referral", x: 784, y: 318, theta: 25, side: 1 },
  ],
  owners: [
    { id: "dana", label: "Dana · enterprise", x: 280, y: 352, theta: 128 },
    { id: "sam", label: "Sam · mid-market", x: 410, y: 368, theta: 90 },
    { id: "nurture", label: "Nurture · no call yet", x: 548, y: 352, theta: 52 },
  ],
};
const MOBILE: Geo = {
  w: 390,
  h: 420,
  cx: 195,
  cy: 190,
  rGate: 112,
  rRoute: 76,
  rCore: 38,
  crmY: 404,
  crmX: [24, 366],
  fs: 11,
  sources: [
    { id: "form", label: "Form", x: 14, y: 34, theta: 222, side: -1 },
    { id: "webinar", label: "Webinar", x: 14, y: 250, theta: 150, side: -1 },
    { id: "chat", label: "Chat", x: 376, y: 34, theta: -42, side: 1 },
    { id: "partner", label: "Partner", x: 376, y: 250, theta: 30, side: 1 },
  ],
  owners: [
    { id: "dana", label: "Dana", x: 80, y: 362, theta: 125 },
    { id: "sam", label: "Sam", x: 195, y: 374, theta: 90 },
    { id: "nurture", label: "Nurture", x: 310, y: 362, theta: 55 },
  ],
};

/* The example leads, in the order they arrive. */
const LEADS = [
  { src: "form", owner: "dana", score: 86 },
  { src: "webinar", owner: null, score: 0 },
  { src: "chat", owner: "sam", score: 64 },
  { src: "partner", owner: "nurture", score: 31 },
] as const;
const GAP = 2300;
const TRAVEL = 5200;
const CYCLE = GAP * LEADS.length;

const rad = (d: number) => (d * Math.PI) / 180;
/* Rounded, so the server and the browser print identical coordinates. */
const r2 = (n: number) => Math.round(n * 100) / 100;
const onRing = (g: Geo, r: number, th: number): [number, number] => [r2(g.cx + r * Math.cos(rad(th))), r2(g.cy + r * Math.sin(rad(th)))];

function inPath(g: Geo, src: Src) {
  const [gx, gy] = onRing(g, g.rGate, src.theta);
  const mx = (src.x + gx) / 2;
  return `M${src.x} ${src.y} C${mx} ${src.y} ${mx} ${gy} ${gx} ${gy}`;
}
function outPath(g: Geo, o: Own) {
  const [px, py] = onRing(g, g.rRoute, o.theta);
  return `L${px} ${py} L${o.x} ${o.y} L${o.x} ${g.crmY}`;
}

function Stage({ g, running, className }: { g: Geo; running: boolean; className: string }) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = svg.current;
    if (!el || !running) return;
    const q = <T extends Element>(sel: string) => el.querySelector<T>(sel);
    const routes = LEADS.map((l, i) => {
      const path = q<SVGPathElement>(`[data-route="${i}"]`)!;
      const gate = q<SVGPathElement>(`[data-in="${l.src}"]`)!;
      return { path, len: path.getTotalLength(), gateLen: gate.getTotalLength(), dot: q<SVGCircleElement>(`[data-dot="${i}"]`)! };
    });
    const score = q<SVGTextElement>("[data-score]")!;
    const held = q<SVGGElement>("[data-held-label]")!;
    const owners = Object.fromEntries(g.owners.map((o) => [o.id, q<SVGGElement>(`[data-owner="${o.id}"]`)!]));
    const coreLen = (i: number) => routes[i].gateLen + g.rGate;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      if (el.getClientRects().length) {
        const t = (now - t0) % CYCLE;
        LEADS.forEach((l, i) => {
          const r = routes[i];
          const local = (t - i * GAP + CYCLE) % CYCLE;
          const p = Math.min(1, local / TRAVEL);
          const ease = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
          const total = l.owner ? r.len : r.gateLen;
          const d = ease * total;
          const pt = r.path.getPointAtLength(d);
          const visible = local < TRAVEL + (l.owner ? 300 : 1400);
          r.dot.setAttribute("cx", pt.x.toFixed(1));
          r.dot.setAttribute("cy", pt.y.toFixed(1));
          r.dot.style.opacity = visible ? "1" : "0";
          if (!l.owner) {
            if (p >= 1) r.dot.dataset.held = "";
            else delete r.dot.dataset.held;
            if (p >= 1 && visible) held.dataset.on = "";
            else delete held.dataset.on;
          }
          if (l.owner && d >= coreLen(i) && d < coreLen(i) + 40) score.textContent = String(l.score);
          if (l.owner) {
            const o = owners[l.owner];
            if (p >= 0.93 && visible) o.dataset.hit = "";
            else if (local > TRAVEL + 300) delete o.dataset.hit;
          }
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [g, running]);

  const srcById = Object.fromEntries(g.sources.map((x) => [x.id, x]));
  const ownById = Object.fromEntries(g.owners.map((x) => [x.id, x]));
  const [hx, hy] = onRing(g, g.rGate, srcById.webinar.theta);
  /* Server render: one lead held at the gate, one at the core being scored. */
  const formGate = onRing(g, g.rGate, srcById.form.theta);
  const formAt = [r2(formGate[0] + (g.cx - formGate[0]) * 0.82), r2(formGate[1] + (g.cy - formGate[1]) * 0.82)];

  return (
    <svg ref={svg} className={className} viewBox={`0 0 ${g.w} ${g.h}`} aria-hidden="true" style={{ fontSize: g.fs }}>
      <defs>
        <radialGradient id={`ma-core-${g.w}`}>
          <stop offset="0" stopColor="#24346e" />
          <stop offset="1" stopColor="#0b1024" />
        </radialGradient>
      </defs>
      {/* architecture */}
      <circle cx={g.cx} cy={g.cy} r={g.rGate + 90} className={s.faint} />
      <circle cx={g.cx} cy={g.cy} r={g.rGate} className={s.gate} />
      <circle cx={g.cx} cy={g.cy} r={g.rRoute} className={s.ring} />
      {Array.from({ length: 48 }, (_, i) => {
        const [x1, y1] = onRing(g, g.rRoute - 5, i * 7.5);
        const [x2, y2] = onRing(g, g.rRoute + (i % 4 ? 0 : 6), i * 7.5);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={s.tick} />;
      })}
      <text x={g.cx} y={g.cy - g.rGate + g.fs * 1.6} className={s.ringLabel} textAnchor="middle">
        Consent gate
      </text>
      <line x1={g.crmX[0]} x2={g.crmX[1]} y1={g.crmY} y2={g.crmY} className={s.crm} />
      <text x={g.crmX[0]} y={g.crmY - 8} className={s.crmLabel}>
        CRM · every decision written back
      </text>

      {g.sources.map((src) => {
        const [gx, gy] = onRing(g, g.rGate, src.theta);
        const [kx, ky] = onRing(g, g.rCore, src.theta);
        const [ax, ay] = onRing(g, g.rGate - 9, src.theta);
        const [bx, by] = onRing(g, g.rGate + 9, src.theta);
        return (
          <g key={src.id}>
            <path d={inPath(g, src)} data-in={src.id} className={s.wire} />
            <line x1={gx} y1={gy} x2={kx} y2={ky} className={s.wire} />
            <line x1={ax} y1={ay} x2={bx} y2={by} className={s.gatePost} />
            <circle cx={src.x} cy={src.y} r={4} className={s.node} />
            <text x={src.x + src.side * -12} y={src.y - 10} textAnchor={src.side < 0 ? "start" : "end"} className={s.label}>
              {src.label}
            </text>
          </g>
        );
      })}
      {g.owners.map((o) => {
        const [kx, ky] = onRing(g, g.rCore, o.theta);
        return (
          <g key={o.id} data-owner={o.id} className={s.owner}>
            <path d={`M${kx} ${ky} ${outPath(g, o)}`} className={s.wire} />
            <circle cx={o.x} cy={o.y} r={6} className={s.ownerDot} />
            <circle cx={o.x} cy={g.crmY} r={3} className={s.node} />
            <text x={o.x + (o.theta > 90 ? -14 : 14)} y={o.y + 4} textAnchor={o.theta > 90 ? "end" : "start"} className={s.label}>
              {o.label}
            </text>
          </g>
        );
      })}

      {/* the core */}
      <circle cx={g.cx} cy={g.cy} r={g.rCore} fill={`url(#ma-core-${g.w})`} className={s.core} />
      <text x={g.cx} y={g.cy + g.rCore * 0.16} textAnchor="middle" className={s.score} data-score="" style={{ fontSize: g.rCore * 0.72 }}>
        86
      </text>
      <text x={g.cx} y={g.cy + g.rCore * 0.52} textAnchor="middle" className={s.scoreLabel} style={{ fontSize: Math.max(10.5, g.fs * 0.78) }}>
        score
      </text>

      <g data-held-label="" data-on="" className={s.held}>
        <text x={hx - 14} y={hy + 26} textAnchor="end" className={s.heldText}>
          {g.w < 500 ? "No consent" : "Held · no consent recorded"}
        </text>
      </g>

      {/* routes the leads travel (invisible) and the leads themselves */}
      {LEADS.map((l, i) => {
        const src = srcById[l.src];
        const d = inPath(g, src) + ` L${g.cx} ${g.cy}` + (l.owner ? ` ${outPath(g, ownById[l.owner])}` : "");
        const at = i === 0 ? formAt : i === 1 ? [hx, hy] : [src.x, src.y];
        return (
          <g key={i}>
            <path d={d} data-route={i} fill="none" stroke="none" />
            <circle data-dot={i} r={g.fs * 0.42} cx={at[0]} cy={at[1]} className={s.dot} data-held={i === 1 ? "" : undefined} style={{ opacity: i < 2 ? 1 : 0 }} />
          </g>
        );
      })}
    </svg>
  );
}

function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return v;
}

export default function Hero({ data }: { data: HeroData }) {
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root);
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const running = inView && !reduced && !paused;

  return (
    <section ref={root} aria-labelledby="page-title" className={s.hero}>
      <Backdrop lightTop="70%" />
      <div className={s.wrap}>
        <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
        <h1 id="page-title" className={s.title}>
          <span className={`${s.l1} ${pm.rise} ${pm.ink}`} style={rise(0)}>
            {data.title[0]}
          </span>{" "}
          <span className={`${s.l2} ${pm.rise} ${pm.ink}`} style={rise(1)}>
            {data.title[1]}
          </span>
        </h1>
        <p className={`${s.lead} ${pm.rise}`} style={rise(2)}>
          {data.lead}
        </p>
        <div className={`${s.ctas} ${pm.rise}`} style={rise(3)}>
          <Button href={data.primary.href} arrow>
            {data.primary.label}
          </Button>
          {data.secondary && (
            <Button href={data.secondary.href} variant="secondary">
              {data.secondary.label}
            </Button>
          )}
        </div>
      </div>

      <figure className={s.hub}>
        <Stage g={DESK} running={running} className={s.desk} />
        <Stage g={TABLET} running={running} className={s.tablet} />
        <Stage g={MOBILE} running={running} className={s.mobile} />
        <figcaption className={s.cap}>
          <span>
            Example leads: arrive from the edges, pass the consent gate or are held at it, are scored at the core, routed to an owner and written back to the CRM.
          </span>
          {!reduced && (
            <button type="button" className={s.pause} onClick={() => setPaused((p) => !p)} aria-pressed={paused}>
              {paused ? "Play motion" : "Pause motion"}
            </button>
          )}
        </figcaption>
      </figure>
    </section>
  );
}
