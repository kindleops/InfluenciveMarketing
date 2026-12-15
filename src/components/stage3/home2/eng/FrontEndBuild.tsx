"use client";

import { createContext, memo, useContext, useMemo, useRef, useState, type RefObject } from "react";
import { useLive, useTimeline, useFrame, ease, span } from "../live/hooks";
import { Synthetic } from "../live/Controls";
import { ScenariosM, TransportM } from "./controls";
import { CodeLines, plan, still, typed, type Plan, type View } from "./code";
import { useFit } from "./fit";
import { RoomArt } from "./art";
import { D5, FILES, LIVE_STAY, S, STATUS_LABEL, STAYS, STEPS, SWEEP, TAB_ORDER, type Comp, type Stay, type Step, type Theme } from "./feData";
import s from "./fe.module.css";

/*
 * Front end, being built. The demo opens on the finished product: the front
 * desk of Hollowmere (fictional), a group of country house hotels, with
 * today's arrivals, the stay, the room and the car that meets the train. The
 * editor walks the code that makes each component, then the build rewinds and
 * plays forward edit by edit. After each save the preview hot-reloads in a
 * desktop frame and a phone frame that share one state, and the line that
 * produces a component is wired to it as it mounts. Everything renders from
 * (beat, progress).
 */

type Ui = {
  shell: boolean;
  rail: boolean;
  header: boolean;
  list: boolean;
  styled: boolean;
  split: boolean;
  data: "fixture" | "skeleton" | "loaded";
  rows: number;
  selected: boolean;
  sent: boolean;
  toast: number;
  cursor: { x: number; y: number; o: number; down: number } | null;
  responsive: boolean;
  live: number;
  car: number;
  hmr: number;
  theme: Theme;
  link: Comp | null;
  rewind: number;
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const save = (b: number) => STEPS[b].w[1] + 0.07;

/** The opening beat: the finished app, a sweep from code to component, then a rewind. */
function opening(p: number, theme: Theme, hold: boolean): Ui {
  const r = hold ? 0 : ease(span(p, 0.6, 0.95));
  const on = (x: number) => r < x;
  const sw = hold ? -1 : Math.floor((p - 0.05) / 0.105);
  return {
    shell: on(0.93),
    rail: on(0.86),
    header: on(0.82),
    list: on(0.78),
    styled: on(0.68),
    split: on(0.58),
    data: on(0.48) ? "loaded" : "fixture",
    rows: on(0.48) ? 6 : 0,
    selected: on(0.3),
    sent: on(0.22),
    toast: 0,
    cursor: null,
    responsive: on(0.4),
    live: on(0.1) ? 1 : 0,
    car: on(0.22) ? 0.62 : 0,
    hmr: 0,
    theme,
    link: p >= 0.05 && sw >= 0 && sw < SWEEP.length ? SWEEP[sw].comp : null,
    rewind: r,
  };
}

function derive(i: number, p: number, theme: Theme, done: (sub: string) => boolean, link: Comp | null, hold: boolean): Ui {
  if (i === S.result) return opening(p, theme, hold);
  const after = (b: number, x: number) => i > b || (i === b && p >= x);
  let data: Ui["data"] = "fixture";
  let rows = 0;
  if (i > S.data) {
    data = "loaded";
    rows = 6;
  } else if (i === S.data && p >= save(S.data)) {
    data = p < 0.7 ? "skeleton" : "loaded";
    rows = data === "loaded" ? Math.min(6, Math.floor((p - 0.7) / 0.035) + 1) : 0;
  }
  let cursor: Ui["cursor"] = null;
  if (i === S.interact && p > 0.36) {
    const a = ease(span(p, 0.38, 0.5));
    const b = ease(span(p, 0.55, 0.68));
    const x = lerp(lerp(500, 176, a), 466, b);
    const y = lerp(lerp(70, 156, a), 374, b);
    const down = Math.max(span(p, 0.5, 0.515) * (1 - span(p, 0.53, 0.55)), span(p, 0.69, 0.705) * (1 - span(p, 0.72, 0.74)));
    cursor = { x, y, o: span(p, 0.36, 0.4) * (1 - span(p, 0.9, 0.96)), down };
  }
  const sent = after(S.interact, 0.705);
  const car = !sent ? 0 : i === S.interact ? 0.3 * ease(span(p, 0.72, 1)) : i === S.live ? 0.3 + 0.32 * ease(span(p, 0.62, 1)) : 0.3;
  return {
    shell: after(S.code, save(S.code)),
    rail: i > S.compose || (i === S.compose && done("<Rail")),
    header: i > S.compose || (i === S.compose && done("<Header")),
    list: i > S.compose || (i === S.compose && done("<ArrivalList")),
    styled: after(S.tokens, save(S.tokens)),
    split: after(S.layout, save(S.layout)),
    data,
    rows,
    selected: after(S.interact, 0.515),
    sent,
    toast: i === S.interact ? span(p, 0.71, 0.75) * (1 - span(p, 0.93, 0.99)) : 0,
    cursor,
    responsive: after(S.responsive, save(S.responsive)),
    live: i === S.live ? ease(span(p, 0.62, 0.76)) : i > S.live ? 1 : 0,
    car,
    hmr: p >= save(i) && i > 0 ? 1 - span(p, save(i), save(i) + 0.16) : 0,
    theme,
    link,
    rewind: 0,
  };
}

/** Which line-to-component link is lit at (step, p), if any. */
function activeLink(step: Step, p: number, pl: Plan): { sub: string; comp: Comp } | null {
  let best: { sub: string; comp: Comp; at: number } | null = null;
  for (const l of step.links) {
    let at = save(STEPS.indexOf(step));
    if (l.on === "typed") {
      const r = pl.rows.find((x) => (x.kind === "ins" || x.kind === "mod") && x.text.includes(l.sub));
      if (r && pl.total) {
        const end = r.at + (r.kind === "mod" ? (r.mid ?? "").length : r.text.length);
        at = step.w[0] + (end / pl.total) * (step.w[1] - step.w[0]) + 0.01;
      }
    }
    if (p >= at && (!best || at > best.at)) best = { ...l, at };
  }
  if (!best) return null;
  const nextAt = step.links.length > 1 ? 0.24 : 0.34;
  return p < best.at + nextAt ? best : null;
}

export function FrontEndBuild() {
  const { ref, active, reduced } = useLive<HTMLElement>(1.5);
  const tl = useTimeline(STEPS, { active, reduced });
  const [theme, setTheme] = useState<Theme>("paper");
  const { i, p } = tl;
  const step = STEPS[i];
  // A visitor who lands on the opening beat (stepping, or reduced motion) sees the finished app, not the rewound frame.
  const hold = i === S.result && !tl.playing;

  const pl = useMemo(() => plan(step.from(theme), step.to(theme)), [step, theme]);
  const q = span(p, step.w[0], step.w[1]);
  const typing = i > 0 && q > 0 && q < 1;
  let view: { lines: View[]; caretLine: number };
  let lk: { sub: string; comp: Comp } | null;
  if (i === S.result) {
    const r = hold ? 0 : ease(span(p, 0.6, 0.95));
    const all = still(D5);
    const keep = all.length * (1 - r);
    const n = Math.ceil(keep);
    const lines = all.slice(0, n).map((l, k) => (k === n - 1 && r > 0 ? { ...l, text: l.text.slice(0, Math.round(l.text.length * (1 - (n - keep)))) } : l));
    const sw = hold ? -1 : Math.floor((p - 0.05) / 0.105);
    lk = p >= 0.05 && sw >= 0 && sw < SWEEP.length ? SWEEP[sw] : null;
    const at = lk ? lines.findIndex((l) => l.text.includes(lk!.sub)) : -1;
    const caretLine = r > 0 ? Math.max(0, lines.length - 1) : at >= 0 ? at : 10;
    if (r > 0 && lines.length) lines[caretLine] = { ...lines[caretLine], caret: lines[caretLine].text.length };
    view = { lines, caretLine };
  } else {
    view = typed(pl, q, { sel: p > step.w[0] * 0.4, autoIn: q >= 1 });
    lk = activeLink(step, p, pl);
  }
  if (lk) {
    const at = view.lines.findIndex((l) => l.text.includes(lk!.sub));
    if (at >= 0) view.lines[at] = { ...view.lines[at], mark: "link" };
  }
  const done = (sub: string) => {
    const r = pl.rows.find((x) => x.kind === "ins" && x.text.includes(sub));
    return !r || Math.round(q * pl.total) >= r.at + r.text.length;
  };
  const ui = derive(i, p, theme, done, lk?.comp ?? null, hold);

  const saved = i > 0 && p >= step.w[1] + 0.07;
  const compiling = i > 0 && p >= step.w[1] && !saved;
  const checks = i === S.live ? [0.36, 0.44, 0.52].filter((x) => p >= x).length : 0;
  const mounted = [ui.shell, ui.rail, ui.header, ui.list, ui.split].filter(Boolean).length;

  const deskRef = useFit<HTMLDivElement>(600, 1.08);
  const bodyRef = useRef<HTMLDivElement>(null);
  const wire = useLinkWire(bodyRef, active && ui.link !== null && ui.rewind === 0, ui.link);

  const status = i === S.result
    ? ui.rewind > 0
      ? { state: "rewind", text: "Rewinding to the first line" }
      : { state: "ok", text: "Finished build · in sync on both viewports" }
    : compiling
      ? { state: "compiling", text: `Compiling ${FILES[step.file].name}` }
      : saved
        ? { state: "ok", text: `Preview updated · ${step.ms} ms` }
        : typing
          ? { state: "edit", text: "Editing" }
          : { state: "idle", text: "Ready" };

  return (
    <figure ref={ref} className={s.root} data-active={active || undefined} aria-labelledby="fe-name" aria-describedby="fe-sum">
      {CAPTION}

      <div className={s.top}>
        <ol className={s.steps} aria-label="Build steps" style={{ ["--sp" as string]: p }}>
          <StepItems i={i} go={tl.go} />
        </ol>
        <div className={s.token}>
          <span className={s.tokenL} id="fe-token">
            Surface token
          </span>
          <ScenariosM label="Surface token" value={theme} options={THEMES} onChange={setTheme} />
        </div>
      </div>

      <div className={s.body} ref={bodyRef}>
        {/* Editor */}
        <div className={s.editor} aria-hidden="true" data-rewind={ui.rewind > 0 || undefined}>
          <EditorHead file={step.file} typing={typing} comp={lk?.comp ?? null} />
          <div className={s.code}>
            <CodeLines lines={view.lines} lang={FILES[step.file].lang} caretLine={view.caretLine} className={s.codeLines} />
          </div>
          <div className={s.status}>
            {i === S.live && p >= 0.34 ? (
              <span className={s.checks}>
                {["Types", "Accessibility", "Budgets"].map((c, k) => (
                  <span key={c} data-ok={k < checks || undefined}>
                    <svg viewBox="0 0 12 12">
                      <path d="m2.5 6.2 2.3 2.3 4.7-4.9" />
                    </svg>
                    {c}
                  </span>
                ))}
              </span>
            ) : (
              <span className={s.hmr} data-state={status.state}>
                {status.state === "rewind" ? (
                  <svg viewBox="0 0 14 10" className={s.rw}>
                    <path d="M7 1 2 5l5 4zM13 1 8 5l5 4z" />
                  </svg>
                ) : (
                  <i />
                )}
                {status.text}
              </span>
            )}
            <span className={s.pos}>
              Ln {view.caretLine + 1}, Col {(view.lines[view.caretLine]?.caret ?? view.lines[view.caretLine]?.text.length ?? 0) + 1}
            </span>
          </div>
        </div>

        <Previews ui={ui} vp={i > 0 && mounted < 5 ? `${mounted} of 5 mounted` : "1280 px"} deskRef={deskRef} />

        <svg className={s.wire} aria-hidden="true" style={{ opacity: wire ? 1 : 0 }}>
          {WIRE}
        </svg>
      </div>

      <div className={s.foot}>
        <TransportM label="Front-end build" i={i} n={STEPS.length} playing={tl.playing} canPlay={tl.canPlay} onToggle={tl.toggle} onReplay={tl.replay} onPrev={tl.prev} onNext={tl.next} beatLabel={step.label} />
        {DISCLOSURE}
      </div>
    </figure>
  );
}

function labelFor(c: Comp) {
  if (c === "Theme") return "every surface";
  if (c === "Send") return "<Button onClick>";
  if (c === "Phone") return "phone layout";
  if (c === "Feed") return "new booking row";
  return `<${c} />`;
}

/* ---- Static markup, built once ------------------------------------------- */

const DISCLOSURE = <Synthetic>Illustrative build · fictional company and data · not a live system</Synthetic>;

const THEMES: { id: Theme; label: string }[] = [
  { id: "paper", label: "Paper" },
  { id: "obsidian", label: "Obsidian" },
];

const CAPTION = (
  <figcaption className={s.sr}>
    <span id="fe-name">Front-end build, played step by step</span>
    <span id="fe-sum">
      An editor and a live preview side by side. It opens on the finished app, the front desk for a fictional group of country house hotels, showing today&apos;s arrivals, a selected stay with its room and the car sent to meet the train. The build then rewinds and is written again in eight edits: the component is written, its parts assemble, design tokens style it, the layout splits into a list and a stay panel, arrivals load behind skeletons, sending a car starts working, a container query fixes the phone layout, and a live booking feed arrives in both the desktop and phone previews at once. Each line of code is linked to the component it produces. Use the controls to step through.
    </span>
  </figcaption>
);

const CHROME = (
  <>
    <span className={s.dots}>
      <i />
      <i />
      <i />
    </span>
    <span className={s.url}>
      <svg viewBox="0 0 12 12">
        <path d="M3.5 5.5V4a2.5 2.5 0 0 1 5 0v1.5M3 5.5h6v4.5H3z" />
      </svg>
      localhost:3000/arrivals
    </span>
  </>
);

const PHONE_TOP = (
  <>
    <span className={s.island} />
    <div className={s.statusBar}>
      <span>09:12</span>
      <span className={s.sig}>
        <i />
        <i />
        <i />
      </span>
    </div>
  </>
);

const WIRE = (
  <>
    <path data-w="glow" />
    <path data-w="line" />
    <circle data-w="a" r="3.5" />
    <circle data-w="b" r="4.5" />
  </>
);

/** Tabs and breadcrumbs: they change with the file, the dirty dot and the linked component. */
const EditorHead = memo(function EditorHead({ file, typing, comp }: { file: Step["file"]; typing: boolean; comp: Comp | null }) {
  return (
    <>
      <div className={s.tabs}>
        {TAB_ORDER.map((f) => (
          <span key={f} className={s.tab} data-on={f === file || undefined}>
            <i data-lang={FILES[f].lang} />
            {FILES[f].name}
            {f === file && typing ? <b className={s.dirty} /> : null}
          </span>
        ))}
      </div>
      <div className={s.crumbs}>
        <span>src</span>
        <i>/</i>
        <span>desk</span>
        <i>/</i>
        <b>{FILES[file].name}</b>
        {comp ? (
          <span className={s.linkTag}>
            <svg viewBox="0 0 12 12">
              <path d="M5 7 7 5M4.2 5.6 3 6.8a1.7 1.7 0 0 0 2.4 2.4l1.2-1.2M7.8 6.4 9 5.2A1.7 1.7 0 0 0 6.6 2.8L5.4 4" />
            </svg>
            {labelFor(comp)}
          </span>
        ) : null}
      </div>
    </>
  );
});

/**
 * The two previews. They re-render only when something they draw has changed,
 * so the frames spent typing in the editor skip them entirely.
 */
const Previews = memo(
  function Previews({ ui, vp, deskRef }: { ui: Ui; vp: string; deskRef: RefObject<HTMLDivElement | null> }) {
    return (
      <CarCtx.Provider value={ui.car}>
        {/* Desktop preview */}
        <div className={s.desk} ref={deskRef} aria-hidden="true">
          <div className={s.deskFrame} data-theme={ui.theme}>
            <div className={s.chrome}>
              {CHROME}
              <span className={s.vp}>{vp}</span>
            </div>
            <div className={s.screen} data-link={ui.link === "Theme" || undefined}>
              <DesktopAppM ui={ui} />
              <CursorM c={ui.cursor} />
              <span className={s.hmrRing} style={{ opacity: ui.hmr }} />
            </div>
          </div>
        </div>

        {/* Phone preview */}
        <div className={s.phoneWrap} aria-hidden="true">
          <div className={s.phone}>
            <div className={s.phoneScreen} data-link={ui.link === "Phone" || undefined} data-dark={(ui.theme === "obsidian" && ui.styled) || undefined}>
              {PHONE_TOP}
              <div className={s.phoneView} data-on={!ui.responsive || undefined}>
                <div className={s.squeezed}>
                  <DesktopAppM ui={ui} mirror />
                  {ui.responsive ? null : <CursorM c={ui.cursor} />}
                </div>
                {ui.shell && ui.rewind === 0 ? <span className={s.overflow}>Overflows at 390 px</span> : null}
              </div>
              <div className={s.phoneView} data-on={ui.responsive || undefined}>
                <PhoneAppM ui={ui} />
              </div>
              <span className={s.hmrRing} style={{ opacity: ui.hmr }} />
            </div>
          </div>
          <span className={s.syncTag} data-on={ui.responsive || undefined}>
            <i />
            {ui.live > 0.5 ? "Same feed, both viewports" : "390 px"}
          </span>
        </div>
      </CarCtx.Provider>
    );
  },
  (a, b) => a.vp === b.vp && a.deskRef === b.deskRef && sameFrame(a.ui, b.ui),
);

/** Everything the previews draw, the pointer and the HMR flash included. */
function sameFrame(a: Ui, b: Ui) {
  if (!sameUi(a, b) || a.car !== b.car || a.hmr !== b.hmr || a.rewind > 0 !== b.rewind > 0) return false;
  const x = a.cursor;
  const y = b.cursor;
  return x === y || (!!x && !!y && x.x === y.x && x.y === y.y && x.o === y.o && x.down === y.down);
}

/** The step buttons. They change only with the beat; the running bar reads --sp from the list. */
const StepItems = memo(function StepItems({ i, go }: { i: number; go: (k: number) => void }) {
  return STEPS.map((x, k) => (
    <li key={x.id}>
      <button type="button" className={s.step} onClick={() => go(k)} aria-current={k === i ? "step" : undefined} data-done={k < i || undefined} data-first={k === 0 || undefined} aria-label={`Step ${k + 1}: ${x.label}`}>
        <span className={s.stepBar} aria-hidden="true">
          <i style={{ transform: k < i ? "scaleX(1)" : k === i ? "scaleX(var(--sp))" : "scaleX(0)" }} />
        </span>
        <span className={s.stepN}>{String(k + 1).padStart(2, "0")}</span>
        <span className={s.stepL}>{x.short}</span>
      </button>
    </li>
  ));
});

/**
 * Draws a wire from the linked line of code to the component it produces.
 * Positions are read from the DOM on the shared clock and written straight
 * to the SVG, so following a moving component costs no React render.
 */
function useLinkWire(body: RefObject<HTMLDivElement | null>, on: boolean, link: Comp | null) {
  // The last geometry written, so frames where nothing moved write nothing.
  const last = useRef("");
  // The dashes march in this same frame callback (0.9 s per 9 px pattern x2),
  // so the wire never asks for frames of its own.
  const t = useRef(0);
  useFrame(on, (dt) => {
    const el = body.current;
    if (!el) return;
    const svg = el.querySelector<SVGSVGElement>(`.${s.wire}`);
    if (!svg) return;
    t.current = (t.current + dt) % 0.9;
    svg.querySelector('[data-w="line"]')?.setAttribute("stroke-dashoffset", (-18 * (t.current / 0.9)).toFixed(2));
    const line = el.querySelector<HTMLElement>("[data-linkline]");
    const target = link === "Phone" ? el.querySelector<HTMLElement>(`.${s.phoneScreen}`) : el.querySelector<HTMLElement>(`.${s.desk} [data-link]`);
    const ed = el.querySelector<HTMLElement>(`.${s.editor}`);
    if (!line || !target || !ed) return;
    const b = el.getBoundingClientRect();
    const lr = line.getBoundingClientRect();
    const er = ed.getBoundingClientRect();
    const tr = target.getBoundingClientRect();
    const side = tr.left > er.right - 4;
    const ly = Math.min(er.bottom - 40, Math.max(er.top + 70, lr.top + lr.height / 2));
    let ax: number, ay: number, bx: number, by: number, d: string;
    if (side) {
      ax = er.right - 10 - b.left;
      ay = ly - b.top;
      bx = tr.left - b.left;
      by = Math.min(tr.bottom - 8, Math.max(tr.top + 8, tr.top + Math.min(tr.height / 2, 24))) - b.top;
      const mx = (ax + bx) / 2;
      d = `M${ax} ${ay} C${mx} ${ay} ${mx} ${by} ${bx} ${by}`;
    } else {
      ax = Math.min(er.right - 20, lr.left + 140) - b.left;
      ay = er.bottom - 6 - b.top;
      bx = tr.left + Math.min(tr.width / 2, 60) - b.left;
      by = tr.top - b.top;
      const my = (ay + by) / 2;
      d = `M${ax} ${ay} C${ax} ${my} ${bx} ${my} ${bx} ${by}`;
    }
    const key = `${b.width}x${b.height}|${d}`;
    if (key === last.current) return;
    last.current = key;
    svg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
    svg.querySelectorAll("path").forEach((pth) => pth.setAttribute("d", d));
    svg.querySelector('[data-w="a"]')?.setAttribute("cx", String(ax));
    svg.querySelector('[data-w="a"]')?.setAttribute("cy", String(ay));
    svg.querySelector('[data-w="b"]')?.setAttribute("cx", String(bx));
    svg.querySelector('[data-w="b"]')?.setAttribute("cy", String(by));
  });
  return on;
}

/* ---- The app being built -------------------------------------------------- */

/**
 * The app re-renders only when something it shows has changed. Most frames
 * of a beat are typing in the editor, where the preview holds still, so the
 * two previews skip those frames entirely.
 */
function sameUi(a: Ui, b: Ui, link = true) {
  for (const k of Object.keys(a) as (keyof Ui)[]) {
    // The pointer is drawn by <Cursor>; the app only cares whether it is pressing the button.
    // The rewind and the HMR flash are drawn by the editor and the frame, not by the app.
    // The car's progress is read from CarCtx by the few leaves that draw it.
    if (k === "hmr" || k === "cursor" || k === "rewind" || k === "car" || (k === "link" && !link)) continue;
    if (a[k] !== b[k]) return false;
  }
  return pressed(a) === pressed(b);
}

const pressed = (ui: Ui) => (ui.cursor?.down ?? 0) > 0.3 && ui.cursor !== null && ui.cursor.y > 300;

function Pill({ stay }: { stay: Stay }) {
  return (
    <span className={s.pill} data-s={stay.status}>
      {stay.status === "enroute" && stay.car ? `Car ${stay.car} en route` : STATUS_LABEL[stay.status]}
    </span>
  );
}

const STAYS_SENT: Stay[] = STAYS.map((j, k) => (k === 0 ? { ...j, status: "enroute" as const, car: "2" } : j));
const staysFor = (ui: Ui): Stay[] => (ui.sent ? STAYS_SENT : STAYS);

function Thumb({ stay, ui, big }: { stay: Stay; ui: { styled: boolean }; big?: boolean }) {
  return (
    <span className={big ? s.hero : s.thumb}>
      {ui.styled ? <RoomArt art={stay.art} className={s.art} /> : <span className={s.ph} />}
    </span>
  );
}

const FIXTURES = [0, 1, 2, 3];

function DesktopApp({ ui, mirror }: { ui: Ui; mirror?: boolean }) {
  const stays = staysFor(ui);
  const count = 7 + (ui.live > 0.5 ? 1 : 0);
  const needs = stays.filter((j) => j.status === "needscar").length + (ui.live > 0.5 ? 1 : 0);
  const L = (c: Comp) => (!mirror && ui.link === c) || undefined;
  return (
    <div className={s.app} data-theme={ui.theme} data-wire={!ui.styled || undefined} data-shell={ui.shell || undefined} data-split={ui.split || undefined}>
      <div className={s.appTop} data-c="Shell" data-on={ui.shell || undefined} data-link={L("Shell")}>
        <span className={s.brand}>
          <svg viewBox="0 0 20 20" className={s.mark}>
            <circle cx="10" cy="10" r="8.6" />
            <path d="M4.4 11.6c1.9-1.2 3.7-1.2 5.6 0s3.7 1.2 5.6 0M5.6 14.4c1.5-.9 2.9-.9 4.4 0s2.9.9 4.4 0M7 8.2a3 3 0 0 1 6 0" />
          </svg>
          Hollowmere
        </span>
        <span className={s.crumb}>
          <span>/</span> Lakeside House
        </span>
        <span className={s.search}>
          Search guests, rooms, cars <kbd>⌘K</kbd>
        </span>
        <span className={s.me}>FD</span>
      </div>
      <div className={s.appBody}>
        <nav className={s.rail} data-c="Rail" data-on={ui.rail || undefined} data-link={L("Rail")}>
          {["arrivals", "rooms", "cars", "inbox"].map((k, n) => (
            <span key={k} data-on={n === 0 || undefined}>
              <RailIcon k={k} />
            </span>
          ))}
        </nav>
        <div className={s.main}>
          <header className={s.head} data-c="Header" data-on={ui.header || undefined} data-link={L("Header")}>
            <div>
              <h4>
                Arrivals
                {ui.live > 0 ? (
                  <span className={s.liveChip} style={{ opacity: ui.live }}>
                    <i />
                    Live
                  </span>
                ) : null}
              </h4>
              <p>
                Tue 15 December{ui.data === "loaded" ? ` · ${count} arrivals · ${needs} need a car` : ""}
              </p>
            </div>
            <div className={s.headR}>
              <span className={s.seg}>
                <i data-on="">Today</i>
                <i>Tomorrow</i>
              </span>
              <span className={s.newBtn}>New booking</span>
            </div>
          </header>
          <div className={s.board}>
            <section className={s.list} data-c="ArrivalList" data-on={ui.list || undefined} data-link={L("ArrivalList")}>
              <div className={s.listHead}>
                <span className={s.cTime}>Due</span>
                <span />
                <span>Guest · room</span>
                <span className={s.cParty}>Party</span>
                <span className={s.cStat}>Status</span>
              </div>
              <div className={s.rows}>
                {ui.data === "fixture"
                  ? FIXTURES.map((k) => (
                      <div key={k} className={s.row} data-fix="">
                        <span className={`${s.time} ${s.cTime}`}>12:00</span>
                        <span className={s.thumb}>
                          <span className={s.ph} />
                        </span>
                        <span className={s.jt}>
                          <b>Guest name</b>
                          <span>Room name</span>
                        </span>
                        <span className={s.cParty}>2 guests</span>
                        <span className={`${s.pill} ${s.cStat}`}>Status</span>
                      </div>
                    ))
                  : null}
                {ui.data === "skeleton"
                  ? [0, 1, 2, 3, 4, 5].map((k) => (
                      <div key={k} className={s.row} data-skel="">
                        <span className={`${s.sk} ${s.cTime}`} style={{ inlineSize: 32 }} />
                        <span className={s.sk} style={{ inlineSize: 34, blockSize: 34, borderRadius: 8 }} />
                        <span className={s.sk2}>
                          <span className={s.sk} style={{ inlineSize: `${74 - k * 6}%` }} />
                          <span className={s.sk} style={{ inlineSize: `${44 + (k % 3) * 8}%` }} />
                        </span>
                        <span className={`${s.sk} ${s.cParty}`} style={{ inlineSize: 40 }} />
                        <span className={`${s.sk} ${s.cStat}`} style={{ inlineSize: 76, blockSize: 20, borderRadius: 99 }} />
                      </div>
                    ))
                  : null}
                {ui.data === "loaded" ? (
                  <>
                    <div className={s.row} data-new="" data-link={L("Feed")} style={{ opacity: ui.live, transform: `translateY(${(1 - ui.live) * -12}px)` }}>
                      <StayRow stay={LIVE_STAY} styled={ui.styled} fresh />
                    </div>
                    {stays.map((j, k) => (
                      <div
                        key={j.id}
                        className={s.row}
                        data-sel={(k === 0 && ui.selected) || undefined}
                        data-flash={(k === 0 && ui.sent && !ui.live) || undefined}
                        style={{ opacity: k < ui.rows ? 1 : 0, transform: `translateY(${ui.live * 48 + (k < ui.rows ? 0 : 8)}px)` }}
                      >
                        <StayRow stay={j} styled={ui.styled} />
                      </div>
                    ))}
                  </>
                ) : null}
              </div>
            </section>
            <section className={s.detail} data-c="StayPanel" data-on={ui.split || undefined} data-link={L("StayPanel")}>
              {ui.selected ? (
                <Detail ui={ui} link={L("Send")} />
              ) : (
                <div className={s.detailEmpty}>
                  <svg viewBox="0 0 48 32">
                    <path d="M4 28h40M9 28V15l15-10 15 10v13M19 28v-8h10v8M14 17h4v4h-4zM30 17h4v4h-4z" />
                  </svg>
                  <b>Select an arrival</b>
                  <span>The stay, the room and the car appear here.</span>
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
      {ui.toast > 0 ? (
        <div className={s.toast} style={{ opacity: ui.toast, transform: `translateY(${(1 - ui.toast) * 8}px)` }}>
          <svg viewBox="0 0 12 12">
            <path d="m2.5 6.2 2.3 2.3 4.7-4.9" />
          </svg>
          Car 2 sent · guest told by text
          <b>Undo</b>
        </div>
      ) : null}
    </div>
  );
}

/** The pointer over the app. Its own component, so moving it re-renders nothing else. */
function Cursor({ c }: { c: Ui["cursor"] }) {
  if (!c) return null;
  return (
    <span className={s.cursor} style={{ transform: `translate(${c.x}px, ${c.y}px)`, opacity: c.o }}>
      <span className={s.ripple} style={{ opacity: c.down, transform: `scale(${0.4 + c.down * 0.8})` }} />
      <svg viewBox="0 0 20 20" style={{ transform: `scale(${1 - c.down * 0.12})` }}>
        <path d="M3 2.5v13.2l3.6-3.3 2.4 5.3 2.3-1-2.4-5.2h5z" />
      </svg>
    </span>
  );
}

/** One arrival. Memoised on what it shows, so a moving car or a fading row re-renders none of them. */
const StayRow = memo(function StayRow({ stay, styled, fresh }: { stay: Stay; styled: boolean; fresh?: boolean }) {
  const ui = { styled };
  return (
    <>
      <span className={`${s.time} ${s.cTime}`}>{stay.at}</span>
      <Thumb stay={stay} ui={ui} />
      <span className={s.jt}>
        <b>
          {stay.guest}
          {fresh ? <em className={s.newTag}>New</em> : null}
        </b>
        <span>
          <i className={s.room}>{stay.room}</i>
          <span className={s.subTime}> · {stay.at}</span>
        </span>
      </span>
      <span className={s.cParty}>
        {stay.party} {stay.party > 1 ? "guests" : "guest"}
        <small>
          {stay.nights} {stay.nights > 1 ? "nights" : "night"}
        </small>
      </span>
      <span className={s.cStat}>
        <Pill stay={stay} />
      </span>
    </>
  );
});

function Detail({ ui, link }: { ui: Ui; link?: true }) {
  const stay = staysFor(ui)[0];
  // Car 2 drives from the garage at the house to Kelso station, in map coordinates.
  const route = "M196 22 L160 22 L160 44 L104 44 L104 62 L22 62";
  return (
    <div className={s.det}>
      <div className={s.detHero}>
        <Thumb stay={stay} ui={ui} big />
        <span className={s.detId}>{stay.id}</span>
        <span className={s.detCap}>
          <b>{stay.room}</b>
          <span>Lakeside suite · sleeps 3</span>
        </span>
      </div>
      <div className={s.detMeta}>
        <span>
          {stay.guest} · {stay.party} guests · {stay.nights} nights
        </span>
        <span className={s.detDue}>Train {stay.at}</span>
      </div>
      <div className={s.map}>
        <svg viewBox="0 8 214 70" preserveAspectRatio="xMidYMid slice">
          <path className={s.water} d="M-4 74 C40 64 70 92 120 82 S190 60 220 70 V96 H-4z" />
          {[10, 32, 54].map((y) => (
            <path key={`h${y}`} className={s.street} d={`M0 ${y + 12}H214`} />
          ))}
          {[30, 104, 160, 188].map((x) => (
            <path key={`v${x}`} className={s.street} d={`M${x} 0V92`} />
          ))}
          <path className={s.block} d="M40 26h50v12H40zM116 26h36v12h-36zM8 34h16v20H8zM170 48h30v10h-30z" />
          <path className={s.routeBase} d={route} />
          <path className={s.route} d={route} pathLength={1} style={{ strokeDashoffset: ui.sent ? 0 : 1 }} />
          <circle className={s.siteRing} cx="22" cy="62" r="9" />
          <circle className={s.site} cx="22" cy="62" r="4" />
          <rect className={s.house} x="190" y="16" width="12" height="12" rx="2" />
          <CarDot />
        </svg>
        <span className={s.eta}>{ui.sent ? <Eta>{(m) => `${m} min to Kelso`}</Eta> : "Kelso station"}</span>
      </div>
      <div className={s.cars}>
        <div data-on="">
          <b>Car 2</b>
          <small>Estate · {ui.sent ? <Eta>{(m) => `${m} min`}</Eta> : "14 min"}</small>
        </div>
        <div>
          <b>Car 4</b>
          <small>Saloon · 23 min</small>
        </div>
      </div>
      <span className={s.assign} data-c="Send" data-on="" data-link={link} data-done={ui.sent || undefined} data-press={pressed(ui) ? "" : undefined}>
        {ui.sent ? (
          <>
            <svg viewBox="0 0 12 12">
              <path d="m2.5 6.2 2.3 2.3 4.7-4.9" />
            </svg>
            Car 2 on its way to Kelso
          </>
        ) : (
          "Send Car 2 to meet the train"
        )}
      </span>
    </div>
  );
}

/** The car's progress along its route, 0..1. Provided by <Previews>, read only by the leaves that draw it. */
const CarCtx = createContext(0);
// Car 2 drives from the garage at the house to Kelso station, in map coordinates.
const ROUTE_PTS: [number, number][] = [[196, 22], [160, 22], [160, 44], [104, 44], [104, 62], [22, 62]];

function CarDot() {
  const at = alongPts(ROUTE_PTS, useContext(CarCtx));
  return (
    <g transform={`translate(${at[0]} ${at[1]})`}>
      <circle className={s.crewDot} r="7" />
      <text className={s.crewTxt} y="3.4">
        2
      </text>
    </g>
  );
}

/** Minutes to the station, as text. */
function Eta({ children }: { children: (m: number) => string }) {
  return <>{children(Math.max(4, Math.round(14 - useContext(CarCtx) * 13)))}</>;
}

function alongPts(pts: [number, number][], k: number): [number, number] {
  const lens = pts.slice(1).map((pt, n) => Math.hypot(pt[0] - pts[n][0], pt[1] - pts[n][1]));
  let d = lens.reduce((a, b) => a + b, 0) * k;
  for (let n = 0; n < lens.length; n++) {
    if (d <= lens[n]) {
      const f = lens[n] ? d / lens[n] : 0;
      return [pts[n][0] + (pts[n + 1][0] - pts[n][0]) * f, pts[n][1] + (pts[n + 1][1] - pts[n][1]) * f];
    }
    d -= lens[n];
  }
  return pts[pts.length - 1];
}

function PhoneApp({ ui }: { ui: Ui }) {
  const stays = staysFor(ui);
  const next = stays[0];
  const list = (ui.live > 0 ? [LIVE_STAY, ...stays.slice(1)] : stays.slice(1)).slice(0, 4);
  return (
    <div className={s.papp} data-theme={ui.theme} data-wire={!ui.styled || undefined}>
      <div className={s.pHead}>
        <h4>
          Arrivals
          {ui.live > 0 ? (
            <span className={s.liveChip} style={{ opacity: ui.live }}>
              <i />
              Live
            </span>
          ) : null}
        </h4>
        <p>Tue 15 Dec · {7 + (ui.live > 0.5 ? 1 : 0)} arrivals</p>
      </div>
      <div className={s.pNext} data-flash={(ui.sent && !ui.live) || undefined}>
        <Thumb stay={next} ui={ui} big />
        <span className={s.pNextTag}>Next · {next.at}</span>
        <span className={s.pNextCap}>
          <b>{next.room}</b>
          <span>{ui.sent ? <Eta>{(m) => `Car 2 · ${m} min to Kelso`}</Eta> : `${next.guest} · needs a car`}</span>
        </span>
      </div>
      <div className={s.pCards}>
        {list.map((j) => (
          <div key={j.id} className={s.pCard} data-new={j.id === LIVE_STAY.id || undefined} style={j.id === LIVE_STAY.id ? { opacity: ui.live, transform: `translateY(${(1 - ui.live) * -10}px)` } : undefined}>
            <Thumb stay={j} ui={ui} />
            <span className={s.pMain}>
              <b>{j.guest}</b>
              <span>
                <i className={s.room}>{j.room}</i> · {j.at}
              </span>
            </span>
            <span className={s.pDot} data-s={j.status} />
          </div>
        ))}
      </div>
      <nav className={s.pTabs}>
        {[
          ["arrivals", "Arrivals"],
          ["rooms", "Rooms"],
          ["cars", "Cars"],
          ["inbox", "Inbox"],
        ].map(([k, l], n) => (
          <span key={k} data-on={n === 0 || undefined}>
            <RailIcon k={k} />
            {l}
          </span>
        ))}
      </nav>
    </div>
  );
}

// The phone shows one of two views; the hidden one holds its last frame instead of re-rendering.
const DesktopAppM = memo(DesktopApp, (a, b) => a.mirror === b.mirror && ((a.mirror && a.ui.responsive && b.ui.responsive) || sameUi(a.ui, b.ui, !a.mirror)));
const PhoneAppM = memo(PhoneApp, (a, b) => (!a.ui.responsive && !b.ui.responsive) || sameUi(a.ui, b.ui, false));
const CursorM = memo(Cursor, (a, b) => a.c === b.c || (!!a.c && !!b.c && a.c.x === b.c.x && a.c.y === b.c.y && a.c.o === b.c.o && a.c.down === b.c.down));

function RailIcon({ k }: { k: string }) {
  const d: Record<string, string> = {
    arrivals: "M3 15.5h14M5.5 15.5V8.2L10 5l4.5 3.2v7.3M8.5 15.5v-3.6h3v3.6",
    rooms: "M3 14V6M3 11h14v3M17 14v-3.2a2 2 0 0 0-2-2H9.5V11M5.6 9.6a1.3 1.3 0 1 0 0-2.6 1.3 1.3 0 0 0 0 2.6z",
    cars: "M3.5 12.5 5 8.4A2 2 0 0 1 6.9 7h6.2a2 2 0 0 1 1.9 1.4l1.5 4.1v2.5h-13zM3.5 12.5h13M6 15v1.5M14 15v1.5M6 10.5h.01M14 10.5h.01",
    inbox: "M3 11.5 5 4.5h10l2 7v4H3zM3 11.5h4.2l1 2h3.6l1-2H17",
  };
  return (
    <svg viewBox="0 0 20 20">
      <path d={d[k]} />
    </svg>
  );
}
