"use client";

import type { CSSProperties } from "react";
import { useLive } from "../live/hooks";
import { Transport, Synthetic } from "../live/Controls";
import { useScrub, win, smooth, mix } from "./useScrub";
import { Scrubber } from "./Scrubber";
import { Email, Sheet, Chat, Note } from "./sources";
import { Desk, Phone } from "./portal";
import s from "./transform.module.css";

/*
 * Product transformation, witnessed. The Halden launch lives in an inbox
 * thread, a tracker, a chat channel and a status meeting. The facts that
 * matter (approvals, dates, owners, deliverables) are found, lifted out as
 * the sources recede into layers, and re-composed into the client portal's
 * real views: the Command overview on a desk and Approvals on a phone. The
 * visual system then refines, and the portal is used: an approval on the
 * phone updates the desk at once.
 *
 * Geometry lives in a design space (1100 x 640 on wide screens, 360 x 740 on
 * phones), scaled by one CSS unit (--u) from the container width, so the
 * server render is already the composed still frame at any size. Each moving
 * element carries both layouts' transforms (--td, --tm); a container query
 * picks one. Everything renders from the playhead t.
 */

const BEATS = [
  { id: "scattered", dur: 3.2 },
  { id: "found", dur: 3.0 },
  { id: "lifted", dur: 2.4 },
  { id: "composed", dur: 3.8 },
  { id: "refined", dur: 2.4 },
  { id: "used", dur: 4.2 },
] as const;
const NAMES = ["Scattered", "Found", "Lifted", "Composed", "Refined", "In use"];
const CAPTIONS = [
  "Before: the launch lives in four places, and nobody holds the whole picture.",
  "Inside the clutter sit the same few facts: approvals, dates, owners, deliverables.",
  "The facts are lifted out. The sources recede into layers behind them.",
  "Each fact lands where it belongs: a decision, a milestone, a workstream, on desk and phone.",
  "One visual system: the same type, spacing and states on every screen.",
  "Then it is used. Dana approves on her phone; Morgan’s desk updates at once.",
];

const U = (n: number) => `calc(var(--u) * ${n.toFixed(2)})`;
/** The wide design space is 1180 units; the composition is 1100 wide, centred. */
const OX = 40;

/* ---- Sources: poses ------------------------------------------------------ */
type Pose = { x: number; y: number; s: number; rx: number; rz: number };
type Src = { id: "email" | "chat" | "sheet" | "note"; d: [Pose, Pose]; m: [Pose, Pose]; label: string; ld: [number, number]; lm: number };
// [scattered, stacked]; x, y are the centre. Stack order bottom → top: sheet, note, chat, email.
const STACK = (k: number, cx: number, cy: number, gap: number, sc: number): Pose => ({ x: cx, y: cy - k * gap, s: sc, rx: 58, rz: -34 });
const SRC: Src[] = [
  { id: "email", d: [{ x: 250, y: 172, s: 1, rx: 0, rz: -2.2 }, STACK(3, 132, 438, 64, 0.5)], m: [{ x: 176, y: 112, s: 1, rx: 0, rz: -1.6 }, STACK(3, 74, 116, 22, 0.34)], label: "Inbox thread · 14 replies", ld: [8, 192], lm: 0 },
  { id: "chat", d: [{ x: 862, y: 160, s: 1, rx: 0, rz: 2 }, STACK(2, 132, 438, 64, 0.5)], m: [{ x: 190, y: 292, s: 1, rx: 0, rz: 1.6 }, STACK(2, 74, 116, 22, 0.34)], label: "Channel · unanswered 2 days", ld: [8, 256], lm: 1 },
  { id: "sheet", d: [{ x: 548, y: 468, s: 1, rx: 0, rz: 1 }, STACK(0, 132, 438, 64, 0.5)], m: [{ x: 178, y: 450, s: 1, rx: 0, rz: 0.8 }, STACK(0, 74, 116, 22, 0.34)], label: "Tracker · FINAL v3", ld: [8, 384], lm: 2 },
  { id: "note", d: [{ x: 930, y: 458, s: 1, rx: 0, rz: -1.8 }, STACK(1, 132, 438, 64, 0.5)], m: [{ x: 184, y: 632, s: 1, rx: 0, rz: -1.4 }, STACK(1, 74, 116, 22, 0.34)], label: "Status meeting · 60 min", ld: [8, 320], lm: 3 },
];
const poseT = (a: Pose, b: Pose, k: number, ox = 0) => {
  const bump = Math.sin(Math.PI * k);
  return `translate(${U(mix(a.x, b.x, k) + ox)}, ${U(mix(a.y, b.y, k) - bump * 30)}) translate(-50%, -50%) rotateX(${mix(a.rx, b.rx, k).toFixed(2)}deg) rotateZ(${mix(a.rz, b.rz, k).toFixed(2)}deg) scale(${(mix(a.s, b.s, k) * (1 + bump * 0.05)).toFixed(4)})`;
};

/* ---- Facts in flight ----------------------------------------------------- */
type Pt = [number, number];
type Chip = { id: string; tag: string; src: string; font: "em" | "ch" | "sh" | "nt"; out: string; n: number; d: [Pt, Pt, number]; m: [Pt, Pt, number]; twin?: { d: [Pt, Pt]; m: [Pt, Pt]; a: string; p: string } };
// [from, to, scale on landing]. From = the fact in its source; to = its slot in the portal.
const CHIPS: Chip[] = [
  { id: "c1", tag: "Approval", src: "confirm the dates", font: "em", out: "Confirm promotion dates", n: 0, d: [[298, 200], [379, 370], 1], m: [[247, 134], [132, 372], 1], twin: { d: [[379, 370], [925, 262]], m: [[132, 372], [48, 325]], a: "a1", p: "p1" } },
  { id: "c2", tag: "Milestone", src: "by tomorrow", font: "em", out: "Due Wed 9", n: 1, d: [[398, 200], [405, 239], 0.8], m: [[83, 156], [59, 265], 0.5] },
  { id: "c3", tag: "Approval", src: "approve the ads?", font: "ch", out: "Creative set v3", n: 2, d: [[835, 109], [379, 451], 1], m: [[172, 274], [148, 540], 1], twin: { d: [[379, 451], [935, 412]], m: [[148, 540], [48, 359]], a: "a2", p: "p2" } },
  { id: "c4", tag: "Workstream", src: "14/18 templates", font: "sh", out: "Website · 14 of 18", n: 3, d: [[541, 459], [682, 370], 1], m: [[228, 444], [171, 326], 0.5] },
  { id: "c5", tag: "Workstream", src: "BLOCKED", font: "sh", out: "Winter Light · blocked", n: 4, d: [[540, 484], [682, 437], 1], m: [[227, 470], [171, 353], 0.5] },
  { id: "c6", tag: "Workstream", src: "rough cut v2", font: "sh", out: "Brand film · rough cut v2", n: 5, d: [[540, 510], [682, 498], 1], m: [[227, 496], [171, 379], 0.5] },
  { id: "c7", tag: "Approval", src: "non-brand search $9k → $13k?", font: "nt", out: "Search budget $9k → $13k", n: 6, d: [[848, 434], [379, 533], 1], m: [[94, 645], [134, 641], 1], twin: { d: [[379, 533], [923, 500]], m: [[134, 641], [48, 394]], a: "a3", p: "p3" } },
  { id: "c8", tag: "Milestone", src: "Homepage review, end of week", font: "nt", out: "Homepage review · Sat 12", n: 7, d: [[814, 479], [510, 239], 0.8], m: [[59, 690], [102, 266], 0.5] },
  { id: "c9", tag: "Milestone", src: "picture lock Mon 14", font: "nt", out: "Picture lock · Mon 14", n: 8, d: [[883, 529], [580, 239], 0.8], m: [[127, 715], [131, 267], 0.5] },
];
const TAGW: Record<string, number> = { Approval: 74, Milestone: 80, Workstream: 92 };
const chipTimes = (n: number) => ({ det: 6.2 + n * 0.04, fly: 6.9 + n * 0.2, land: 8.6 + n * 0.2 });
const chipT = (from: Pt, to: Pt, k: number, endScale: number, lift: number, ox = 0) =>
  `translate(${U(mix(from[0], to[0], k) + ox)}, ${U(mix(from[1], to[1], k) - Math.sin(Math.PI * k) * lift)}) translateY(-50%) scale(${mix(1, endScale, k).toFixed(3)})`;

/* ---- Desk and phone frames ---------------------------------------------- */
const DESK = { d: { x: 585, y: 320, s: 1, ry: 0 }, m: { x: 132, y: 300, s: 0.42, ry: 18 } };
const PHONE = { d: { x: 1010, y: 330, s: 1 }, m: { x: 230, y: 452, s: 1.14 } };
const frameT = (p: { x: number; y: number; s: number; ry?: number }, k: number, tiltX: number, tiltY: number, depth: number, ox = 0) =>
  `translate(${U(p.x + ox)}, ${U(p.y)}) translate(-50%, -50%) rotateY(${((p.ry ?? 0) + (1 - k) * tiltY).toFixed(2)}deg) rotateX(${((1 - k) * tiltX).toFixed(2)}deg) translateZ(${U(-(1 - k) * depth)}) scale(${p.s})`;

/* The approval's journey from phone to desk (design-space quadratic curves). */
const SYNC = { d: [[976, 339], [860, 90], [592, 86]] as Pt[], m: [[192, 462], [40, 360], [133, 199]] as Pt[] };
const qb = (p: Pt[], k: number): Pt => {
  const a = (1 - k) * (1 - k), b = 2 * (1 - k) * k, c = k * k;
  return [a * p[0][0] + b * p[1][0] + c * p[2][0], a * p[0][1] + b * p[1][1] + c * p[2][1]];
};

export function Transformation() {
  const { ref, active, reduced } = useLive<HTMLDivElement>(1.5);
  const tl = useScrub(BEATS, { active, reduced });
  const t = tl.t;

  /* Stage variables: every reveal inside the static trees. */
  const vars: Record<string, string | number> = {};
  const set = (k: string, x: number) => (vars[k] = +x.toFixed(3));
  set("--e0", smooth(win(t, 1.0, 1.5)));
  set("--c0", smooth(win(t, 2.3, 2.7)));
  set("--ty", win(t, 1.5, 1.6) * (1 - win(t, 2.2, 2.3)));
  for (const c of CHIPS) {
    const { det } = chipTimes(c.n);
    set(`--h-${c.id}`, smooth(win(t, 3.45 + c.n * 0.27, 3.85 + c.n * 0.27)));
    set(`--x-${c.id}`, smooth(win(t, det, det + 0.4)));
  }
  const slot = (n: number, off = 0) => smooth(win(t, chipTimes(n).land - 0.15 + off, chipTimes(n).land + 0.35 + off));
  // Approvals land on the desk then the phone on wide screens, and the other way round on phones.
  for (const c of CHIPS) {
    if (!c.twin) continue;
    set(`--${c.twin.a}d`, slot(c.n));
    set(`--${c.twin.p}d`, slot(c.n, 0.95));
    set(`--${c.twin.a}m`, slot(c.n, 0.95));
    set(`--${c.twin.p}m`, slot(c.n));
  }
  set("--d1", slot(1));
  set("--w1", slot(3));
  set("--w2", slot(4));
  set("--w3", slot(5));
  set("--d2", slot(7));
  set("--d3", slot(8));
  set("--hd", smooth(win(t, 9.6, 10.6)));
  set("--dots", smooth(win(t, 10.2, 11.2)));
  set("--bars", smooth(win(t, 10.6, 12.2)));
  set("--r", smooth(win(t, 12.5, 14.2)));
  set("--lab", smooth(win(t, 13.2, 14.4)));
  set("--fg", smooth(win(t, 15.0, 15.7)) * (1 - win(t, 16.2, 16.6)));
  set("--tap", win(t, 15.75, 16.4));
  set("--ok", smooth(win(t, 15.85, 16.1)));
  set("--gone", smooth(win(t, 16.4, 17.0)));
  set("--sy", smooth(win(t, 17.0, 17.5)));
  set("--toast", smooth(win(t, 17.2, 17.7)));

  const recede = smooth(win(t, 12.8, 14.2));
  const pulseK = smooth(win(t, 16.3, 17.1));
  const pulseO = win(t, 16.3, 16.45) * (1 - win(t, 17.2, 17.6));
  const deskK = smooth(win(t, 6.8, 8.6));
  const phoneK = smooth(win(t, 7.2, 9.0));

  return (
    <div ref={ref} className={s.root} data-active={active || undefined}>
      <div className={s.sr}>
        <h3>Product transformation, played as a sequence</h3>
        <p>
          A launch scattered across an email thread, a spreadsheet, a chat channel and status-meeting notes. The approvals, dates, owners and deliverables inside them are lifted out and recomposed into a client portal: a command overview with a fourteen-day timeline, decisions waiting and active workstreams on desktop, and the approvals list on a phone. The visual system then refines, and an approval made on the phone updates the desktop view. Use the slider to move between before and after, or the step controls.
        </p>
      </div>

      <div className={s.stage} style={vars as CSSProperties} aria-hidden="true">
        {/* Sources */}
        {SRC.map((src, j) => {
          const k = smooth(win(t, 6.4 + j * 0.12, 8.0 + j * 0.12));
          const Body = src.id === "email" ? Email : src.id === "chat" ? Chat : src.id === "sheet" ? Sheet : Note;
          return (
            <div key={src.id} className={s.src} data-src={src.id} data-flat={k === 0 || undefined}
              style={{ "--td": poseT(src.d[0], src.d[1], k, OX), "--tm": poseT(src.m[0], src.m[1], k), "--veil": +(k * 0.5).toFixed(3), opacity: +(1 - recede * 0.5).toFixed(3), zIndex: k > 0.5 ? 1 + ["sheet", "note", "chat", "email"].indexOf(src.id) : 4 + j } as CSSProperties}>
              <Body />
            </div>
          );
        })}
        {SRC.map((src) => (
          <p key={src.id} className={s.srcLabel} style={{ "--lx": src.ld[0] + OX, "--ly": src.ld[1], "--lm": src.lm } as CSSProperties}>{src.label}</p>
        ))}
        <div className={s.srcSum}>
          <b>Four sources</b>
          <span>An inbox thread, a tracker, a channel and a status meeting</span>
          <span className={s.srcArrow}>Now one portal, on every screen</span>
        </div>

        {/* The portal: desk and phone */}
        <div className={s.deskWrap} style={{ "--td": frameT(DESK.d, deskK, 26, -14, 280, OX), "--tm": frameT(DESK.m, deskK, 26, -14, 200), opacity: +deskK.toFixed(3) } as CSSProperties}>
          <Desk />
        </div>
        <div className={s.phoneWrap} style={{ "--td": frameT(PHONE.d, phoneK, 10, -34, 220, OX), "--tm": frameT(PHONE.m, phoneK, 10, -34, 160), opacity: +phoneK.toFixed(3) } as CSSProperties}>
          <Phone />
        </div>

        {/* Facts in flight */}
        {CHIPS.map((c) => {
          const { det, fly, land } = chipTimes(c.n);
          // Start with the source text over the fact itself: shift left by the tag's width.
          const tagW = TAGW[c.tag] ?? 80;
          const fd: Pt = [c.d[0][0] - tagW, c.d[0][1]];
          const fm: Pt = [c.m[0][0] - tagW, c.m[0][1]];
          const a = smooth(win(t, det, det + 0.4));
          const f = smooth(win(t, fly, land));
          const o = a * (1 - win(t, land - 0.05, land + 0.3));
          if (o <= 0.001) return null;
          const morph = smooth(win(f, 0.3, 0.7));
          return (
            <div key={c.id} className={s.chip} data-font={c.font}
              style={{ "--td": chipT(fd, c.d[1], f, c.d[2], 70, OX), "--tm": chipT(fm, c.m[1], f, c.m[2], 40), "--g": +a.toFixed(3), "--mo": +morph.toFixed(3), opacity: +o.toFixed(3) } as CSSProperties}>
              <span className={s.chipTag}>{c.tag}</span>
              <span className={s.chipText}>
                <span className={s.chipSrc}>{c.src}</span>
                <span className={s.chipOut}>{c.out}</span>
              </span>
            </div>
          );
        })}
        {CHIPS.map((c) => {
          if (!c.twin) return null;
          const { land } = chipTimes(c.n);
          const f = smooth(win(t, land, land + 1.05));
          const o = win(t, land - 0.05, land + 0.1) * (1 - win(t, land + 0.95, land + 1.25));
          if (o <= 0.001) return null;
          return (
            <div key={`${c.id}t`} className={`${s.chip} ${s.twin}`}
              style={{ "--td": chipT(c.twin.d[0], c.twin.d[1], f, 1, 60, OX), "--tm": chipT(c.twin.m[0], c.twin.m[1], f, 0.5, 30), "--g": 1, "--mo": 1, opacity: +o.toFixed(3) } as CSSProperties}>
              <span className={s.chipTag}>Synced</span>
              <span className={s.chipText}><span className={s.chipOut}>{c.out}</span></span>
            </div>
          );
        })}

        {/* Phone → desk */}
        {(["d", "m"] as const).map((L) => {
          const P = SYNC[L];
          const [x, y] = qb(P, pulseK);
          return (
            <svg key={L} className={s.sync} data-l={L} viewBox={L === "d" ? `${-OX} 0 1180 640` : "0 0 360 740"} preserveAspectRatio="none" style={{ opacity: +pulseO.toFixed(3) }}>
              <path d={`M${P[0][0]} ${P[0][1]} Q${P[1][0]} ${P[1][1]} ${P[2][0]} ${P[2][1]}`} pathLength={1} strokeDasharray="1 1" strokeDashoffset={+(1 - pulseK).toFixed(3)} />
              <circle cx={Math.round(x * 100) / 100} cy={Math.round(y * 100) / 100} r={L === "d" ? 5 : 4} />
            </svg>
          );
        })}
      </div>

      <div className={s.bar}>
        <p className={s.caption}>
          <span className={s.capN}>{String(tl.i + 1).padStart(2, "0")}</span>
          {CAPTIONS[tl.i]}
        </p>
        <div className={s.ctrls}>
          <Scrubber label="Transformation, from before to after" t={t} total={tl.total} starts={tl.starts} names={NAMES} onSeek={tl.seek} />
          <Transport label="Transformation" i={tl.i} n={BEATS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={NAMES[tl.i]} />
        </div>
        <Synthetic>Illustrative sequence · a simplified recreation of the client portal built in this codebase, on its fictional demo data (Halden Light Co.)</Synthetic>
      </div>
    </div>
  );
}
