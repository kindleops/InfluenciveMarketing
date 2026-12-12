"use client";

import { createContext, useContext, useEffect, useId, useReducer, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Segmented, StepRail, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./design.module.css";

/*
 * UI/UX and product design: one screen, from research to a working build.
 *
 * The product is the "Book a visit" screen of a fictional field-service
 * company, Northgate Home Services. Four research findings come from a
 * participant matrix (the counts are computed from it), and every design
 * decision after that cites one of them. Wireframe, design and prototype are
 * the same <Booking> component at three fidelity levels; the phone layout is
 * a different composition of the same parts, not a scaled copy.
 */

type Fid = "wire" | "design" | "proto";
type View = "desktop" | "phone";
type Anchor = "ia-book" | "ia-when" | "flow-next" | "flow-conflict" | "dates" | "windows" | "slots" | "sys-full" | "sys-target" | "summary" | "form" | "confirm";

const STEPS: (Step & { detail: string; fid?: Fid; view?: View })[] = [
  { id: "research", label: "Research", detail: "8 interviews, 4 findings", ms: 5600 },
  { id: "structure", label: "Information architecture", detail: "where booking lives", ms: 4400 },
  { id: "flow", label: "User flow", detail: "happy and recovery paths", ms: 4600 },
  { id: "wireframe", label: "Wireframe", detail: "layout before style", ms: 4600, fid: "wire", view: "desktop" },
  { id: "system", label: "Design system", detail: "tokens and components", ms: 4400 },
  { id: "design", label: "High-fidelity design", detail: "the same layout, styled", ms: 4400, fid: "design", view: "desktop" },
  { id: "prototype", label: "Prototype", detail: "choose, fail, recover, book", ms: 9600, fid: "proto", view: "desktop" },
  { id: "responsive", label: "Responsive", detail: "a phone layout of its own", ms: 5200, fid: "proto", view: "phone" },
];

/* ---- Research: the matrix is the source of every count ------------------- */

const MATRIX: [string, number[]][] = [
  ["P1", [1, 1, 1, 0]],
  ["P2", [1, 0, 1, 1]],
  ["P3", [1, 1, 1, 0]],
  ["P4", [0, 1, 1, 1]],
  ["P5", [1, 0, 0, 0]],
  ["P6", [1, 1, 1, 1]],
  ["P7", [0, 0, 1, 0]],
  ["P8", [1, 1, 1, 1]],
];
const seenIn = (f: number) => MATRIX.filter(([, row]) => row[f - 1]).map(([pid]) => pid);

const FINDINGS = [
  { f: 1, col: "Phoned", title: "Availability was hidden behind a form", claim: "phoned to book, because times only appeared after a nine-field callback form.", quote: "I'd rather ring than fill in nine boxes and still not know if Tuesday works.", who: "P3", hmw: "How might we show real availability before asking for anything?" },
  { f: 2, col: "Needs a time", title: "“Morning” is not a time", claim: "needed to know when to be home; a morning or afternoon slot meant losing the day.", quote: "Morning could be eight or twelve. I need a window.", who: "P6", hmw: "How might we promise a time someone can plan a day around?" },
  { f: 3, col: "On a phone", title: "Booking happens on a phone, in a gap", claim: "tried to book on a phone, mostly in short breaks and often one-handed.", quote: "I was doing it on the bus with one hand.", who: "P2", hmw: "How might we make booking work with one thumb in two minutes?" },
  { f: 4, col: "Gave up", title: "Empty days were dead ends", claim: "gave up when a day showed no times and nothing pointed to another date.", quote: "It just said nothing available, so I closed it.", who: "P4", hmw: "How might we turn a full day into a next step?" },
].map((x) => ({ ...x, seen: seenIn(x.f) }));

/* ---- Decisions: each stage adds some; each cites a finding --------------- */

const DECISIONS: { n: number; stage: number; f: number; at: Anchor; title: string; why: string }[] = [
  { n: 1, stage: 1, f: 1, at: "ia-book", title: "Booking moves to the top level", why: "It sat three levels down as a callback form. It is now one tap from home and linked from every service page." },
  { n: 2, stage: 1, f: 1, at: "ia-when", title: "When comes before who", why: "The first step answers the question customers ask first: when can someone come? Details come after a window is held." },
  { n: 3, stage: 2, f: 4, at: "flow-next", title: "A full day never ends the journey", why: "If a day has no windows, the flow offers the next day that does instead of an empty list." },
  { n: 4, stage: 2, f: 3, at: "flow-conflict", title: "A lost window keeps what was typed", why: "If another customer takes the window first, the details stay filled in and the nearest free windows are offered." },
  { n: 5, stage: 3, f: 1, at: "windows", title: "Windows above the form", why: "Availability is the first thing on the page. Nobody types a name before seeing a time that works." },
  { n: 6, stage: 3, f: 2, at: "slots", title: "Arrival windows written as times", why: "08:00–10:00, not “Morning”. Two-hour windows are what the dispatch team can actually commit to." },
  { n: 7, stage: 3, f: 4, at: "dates", title: "Each day shows what is left", why: "A count under every date sets expectations before a tap, so a full day is never a surprise." },
  { n: 8, stage: 4, f: 4, at: "sys-full", title: "Full days stay visible, labelled", why: "Hiding them made the week look broken. A muted chip that still opens the next-available prompt keeps people moving." },
  { n: 9, stage: 4, f: 3, at: "sys-target", title: "Every choice is 44 px tall on touch", why: "Days, windows and the primary action share one target token, sized for a thumb, not a cursor." },
  { n: 10, stage: 5, f: 2, at: "summary", title: "The chosen window sits beside Confirm", why: "The commitment is restated at the moment of commitment, in the same words as the window itself." },
  { n: 11, stage: 5, f: 3, at: "form", title: "Two fields, not nine", why: "Name and mobile only. The address comes from the postcode already used to check coverage." },
  { n: 12, stage: 6, f: 3, at: "form", title: "Errors inline; choices kept", why: "A missing field is explained beside the field and focused. The chosen day and window are never cleared." },
  { n: 13, stage: 6, f: 2, at: "confirm", title: "Confirmation repeats the window", why: "The booked screen and the text message both state the day and the window, with a link to change it." },
  { n: 14, stage: 7, f: 3, at: "confirm", title: "Confirm fixed at thumb reach", why: "On a phone the summary and the primary action are pinned to the bottom edge, always visible while scrolling." },
  { n: 15, stage: 7, f: 3, at: "dates", title: "Dates swipe; windows stack", why: "One row of dates scrolls sideways and windows become one full-width column: one thumb, no zooming." },
];

/* ---- The product's data -------------------------------------------------- */

const WINDOWS = ["08:00–10:00", "10:00–12:00", "13:00–15:00", "15:00–17:00"];
const DAYS = [
  { id: "mon", dow: "Mon", d: 14, free: [0, 0, 1, 0] },
  { id: "tue", dow: "Tue", d: 15, free: [1, 1, 0, 1] },
  { id: "wed", dow: "Wed", d: 16, free: [0, 1, 1, 1] },
  { id: "thu", dow: "Thu", d: 17, free: [0, 0, 0, 0] },
  { id: "fri", dow: "Fri", d: 18, free: [1, 0, 0, 1] },
  { id: "sat", dow: "Sat", d: 19, free: [1, 0, 0, 0] },
];
const leftOn = (x: (typeof DAYS)[number]) => x.free.filter(Boolean).length;

/** Design tokens: one list drives the screen's CSS variables and the system panel. */
const TOKENS: { name: string; v: string; value: string; use: string }[] = [
  { name: "color.ink", v: "--bw-ink", value: "#14161b", use: "Text" },
  { name: "color.muted", v: "--bw-muted", value: "#5b6170", use: "Secondary text" },
  { name: "color.line", v: "--bw-line", value: "#dde1e7", use: "Borders" },
  { name: "color.canvas", v: "--bw-canvas", value: "#f4f5f7", use: "Page" },
  { name: "color.surface", v: "--bw-surface", value: "#ffffff", use: "Cards, controls" },
  { name: "color.accent", v: "--bw-accent", value: "#0a6c74", use: "Selected, primary action" },
  { name: "color.accent-soft", v: "--bw-soft", value: "#e2f1f1", use: "Selected fill" },
  { name: "color.danger", v: "--bw-danger", value: "#b42318", use: "Errors" },
];
const SIZES: [string, string, string][] = [
  ["size.target", "44px", "Touch targets"],
  ["radius.control", "10px", "Chips, windows, fields"],
  ["radius.card", "14px", "Cards, sheets"],
  ["space.step", "4px", "4 · 8 · 12 · 16 · 24"],
];
const TYPE: [string, string, string][] = [
  ["type.display", "22/28 · 650", "Book a boiler service"],
  ["type.title", "15/20 · 600", "Arrival window"],
  ["type.body", "13/18 · 400", "Engineer arrives in this window"],
  ["type.label", "11/14 · 550", "3 LEFT"],
];
const TOKVARS = Object.fromEntries(TOKENS.map((t) => [t.v, t.value])) as CSSProperties;

/* ---- Prototype state ----------------------------------------------------- */

type PS = { day: string; slot: number | null; name: string; phone: string; attempt: number; booked: boolean };
type Act = { t: "day"; id: string } | { t: "slot"; k: number } | { t: "name" | "phone"; v: string } | { t: "confirm" } | { t: "reset" } | { t: "load"; st: PS };

const INIT: PS = { day: "tue", slot: 1, name: "", phone: "", attempt: 0, booked: false };
const SAMPLE: PS = { ...INIT, name: "Sam Reyes", phone: "07700 900123" };

function errorsOf(st: PS) {
  if (!st.attempt) return { slot: false, name: false, phone: false };
  return { slot: st.slot == null, name: st.name.trim().length < 2, phone: !/^07\d{9}$/.test(st.phone.replace(/\D/g, "")) };
}

function reduce(st: PS, a: Act): PS {
  switch (a.t) {
    case "day":
      return { ...st, day: a.id, slot: null, booked: false };
    case "slot":
      return { ...st, slot: a.k };
    case "name":
    case "phone":
      return { ...st, [a.t]: a.v };
    case "confirm": {
      const e = errorsOf({ ...st, attempt: 1 });
      return e.slot || e.name || e.phone ? { ...st, attempt: st.attempt + 1 } : { ...st, attempt: st.attempt + 1, booked: true };
    }
    case "reset":
      return INIT;
    case "load":
      return a.st;
  }
}

/** The prototype step, played as a visitor would use it: a full day, recovery, an error, a fix, a booking. */
function script(p: number): { st: PS; hl?: string } {
  const b: PS = { ...INIT, slot: null };
  if (p < 0.12) return { st: b };
  if (p < 0.26) return { st: { ...b, day: "thu" }, hl: "thu" };
  if (p < 0.36) return { st: { ...b, day: "fri" }, hl: "fri" };
  if (p < 0.46) return { st: { ...b, day: "fri", slot: 3 }, hl: "slot3" };
  const f = { ...b, day: "fri", slot: 3, attempt: 1 };
  if (p < 0.58) return { st: f, hl: "confirm" };
  const name = "Sam Reyes";
  const phone = "07700 900123";
  if (p < 0.84) {
    const t = (p - 0.58) / 0.26;
    return { st: { ...f, name: name.slice(0, portion(name.length, t * 2)), phone: phone.slice(0, portion(phone.length, t * 2 - 1)) }, hl: t < 0.5 ? "name" : "phone" };
  }
  return { st: { ...f, attempt: 2, name, phone, booked: true } };
}

const refOf = (st: PS) => `NG-${1800 + (DAYS.find((x) => x.id === st.day)?.d ?? 0) * 4 + (st.slot ?? 0)}`;

/* ---- Pins: numbered decisions on the canvas ------------------------------ */

type PinState = { decs: typeof DECISIONS; open: number | null; onOpen: (n: number) => void };
const PinCtx = createContext<PinState>({ decs: [], open: null, onOpen: () => {} });

function Pins({ at, corner }: { at: Anchor; corner?: "tl" | "bl" | "in" }) {
  const c = useContext(PinCtx);
  const list = c.decs.filter((x) => x.at === at);
  if (!list.length) return null;
  return (
    <span className={s.pins} data-corner={corner}>
      {list.map((x) => (
        <button key={x.n} type="button" className={s.pin} aria-pressed={c.open === x.n} aria-label={`Decision ${x.n}: ${x.title}`} onClick={() => c.onOpen(x.n)}>
          {x.n}
        </button>
      ))}
    </span>
  );
}

/* ---- The product screen at three fidelity levels ------------------------- */

function Booking({ fid, view, st, act, hl }: { fid: Fid; view: View; st: PS; act?: (a: Act) => void; hl?: string }) {
  const live = fid === "proto" && !!act;
  const wire = fid === "wire";
  const uid = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const day = DAYS.find((x) => x.id === st.day) ?? DAYS[1];
  const left = leftOn(day);
  const next = DAYS.slice(DAYS.indexOf(day) + 1).find((x) => leftOn(x) > 0);
  const err = errorsOf(st);
  const T = (text: string, w = 70) => (wire ? <i className={s.bar} style={{ width: `${w}%` }} aria-hidden="true" /> : text);
  const go = (a: Act) => live && act?.(a);

  // A failed confirm focuses the first field that needs attention (inside the screen only).
  useEffect(() => {
    if (!live || !st.attempt || st.booked) return;
    const el = root.current?.querySelector<HTMLElement>("[aria-invalid='true'], [data-err]");
    if (!el) return;
    el.focus({ preventScroll: true });
    const box = scroller.current;
    if (box && box.contains(el)) box.scrollTop = Math.max(0, el.offsetTop - 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [st.attempt]);

  const chosen = st.slot != null ? `${day.dow} ${day.d} Dec · ${WINDOWS[st.slot]}` : "Choose a window";

  const top =
    view === "desktop" ? (
      <header className={s.top}>
        <span className={s.logo}>{wire ? "[ logo ]" : <><i aria-hidden="true" />Northgate</>}</span>
        <nav aria-label="Site">
          <span>Services</span>
          <span>My bookings</span>
          <span>Help</span>
        </nav>
        <span className={s.navCta}>Book a visit</span>
      </header>
    ) : (
      <header className={s.top}>
        <span className={s.back} aria-hidden="true">‹</span>
        <b>Book a visit</b>
        <span className={s.logoDot} aria-hidden="true" />
      </header>
    );

  const days = (
    <div className={`${s.days} ${s.anchor}`} role="group" aria-label="Day">
      {DAYS.map((x) => {
        const n = leftOn(x);
        return (
          <button key={x.id} type="button" className={s.day} aria-pressed={x.id === st.day} data-full={n ? undefined : ""} data-hl={hl === x.id ? "" : undefined} disabled={!live} onClick={() => go({ t: "day", id: x.id })}>
            <small>{x.dow}</small>
            <b>{x.d}</b>
            <em>{n ? `${n} left` : "Full"}</em>
          </button>
        );
      })}
      <Pins at="dates" />
    </div>
  );

  const windows = (
    <section className={`${s.win} ${s.anchor}`} aria-label="Arrival window">
      <h4>
        Arrival window <span className={s.hint}>{T("engineer arrives within it", 40)}</span>
        <Pins at="windows" corner="in" />
      </h4>
      {left === 0 ? (
        <div className={s.empty}>
          <p>
            <b>No windows left on {day.dow} {day.d} Dec.</b>
            {next && <span>The next day with free windows is {next.dow} {next.d} Dec.</span>}
          </p>
          {next && (
            <button type="button" className={s.ghost} disabled={!live} onClick={() => go({ t: "day", id: next.id })}>
              See {next.dow} {next.d} Dec · {leftOn(next)} {leftOn(next) === 1 ? "window" : "windows"}
            </button>
          )}
        </div>
      ) : (
        <div className={`${s.slots} ${s.anchor}`} data-err={err.slot ? "" : undefined} tabIndex={err.slot ? -1 : undefined}>
          {WINDOWS.map((w, k) => (
            <button key={w} type="button" className={s.slot} aria-pressed={st.slot === k} data-taken={day.free[k] ? undefined : ""} data-hl={hl === `slot${k}` ? "" : undefined} disabled={!live || !day.free[k]} onClick={() => go({ t: "slot", k })}>
              <b>{w}</b>
              <small>{day.free[k] ? "Available" : "Taken"}</small>
            </button>
          ))}
          <Pins at="slots" corner="bl" />
        </div>
      )}
      {err.slot && left > 0 && <p className={s.err}>Choose an arrival window to continue.</p>}
    </section>
  );

  const field = (k: "name" | "phone", label: string, msg: string, extra: { inputMode?: "tel"; autoComplete: string; placeholder: string }) => (
    <div className={s.field} data-hl={hl === k ? "" : undefined}>
      <label htmlFor={`${uid}-${k}`}>{label}</label>
      <input
        id={`${uid}-${k}`}
        value={wire ? "" : st[k]}
        readOnly={!live}
        tabIndex={live ? undefined : -1}
        aria-invalid={err[k] || undefined}
        aria-describedby={err[k] ? `${uid}-${k}-e` : undefined}
        onChange={(e) => go({ t: k, v: e.target.value })}
        {...extra}
      />
      {err[k] && (
        <span className={s.err} id={`${uid}-${k}-e`}>
          {msg}
        </span>
      )}
    </div>
  );
  const form = (
    <div className={`${s.form} ${s.anchor}`}>
      {field("name", "Name", "Enter your name.", { autoComplete: "name", placeholder: "Full name" })}
      {field("phone", "Mobile", "Enter a UK mobile, like 07700 900123.", { inputMode: "tel", autoComplete: "tel", placeholder: "07…" })}
      <Pins at="form" />
    </div>
  );
  const cta = (
    <button type="button" className={s.cta} data-hl={hl === "confirm" ? "" : undefined} disabled={!live} onClick={() => go({ t: "confirm" })}>
      {wire ? "[ Confirm booking ]" : "Confirm booking"}
    </button>
  );

  if (st.booked) {
    const done = (
      <div className={`${s.done} ${s.anchor}`} role="status">
        <span className={s.tick} aria-hidden="true">✓</span>
        <h3>You’re booked</h3>
        <p className={s.when}>
          {day.dow} {day.d} December · {st.slot != null ? WINDOWS[st.slot] : ""}
        </p>
        <dl>
          <div>
            <dt>Reference</dt>
            <dd>{refOf(st)}</dd>
          </div>
          <div>
            <dt>Text sent to</dt>
            <dd>{st.phone}</dd>
          </div>
        </dl>
        <p className={s.hint}>The text repeats the window and has a link to change or cancel.</p>
        {live && (
          <button type="button" className={s.ghost} onClick={() => go({ t: "reset" })}>
            Book another visit
          </button>
        )}
        <Pins at="confirm" />
      </div>
    );
    return (
      <div ref={root} className={s.app} data-fid={fid} data-view={view} style={wire ? undefined : TOKVARS}>
        {top}
        <div className={s.doneWrap}>{done}</div>
      </div>
    );
  }

  return (
    <div ref={root} className={s.app} data-fid={fid} data-view={view} style={wire ? undefined : TOKVARS}>
      {top}
      {view === "desktop" ? (
        <div className={s.dBody}>
          <div className={s.dMain}>
            <div className={s.title}>
              <h3>Book a boiler service</h3>
              <p>{T("About 60 minutes. We text you when the engineer is on the way.", 70)}</p>
            </div>
            <h4 className={s.h4}>Choose a day</h4>
            {days}
            {windows}
          </div>
          <aside className={s.card} aria-label="Your visit">
            <h4 className={s.h4}>Your visit</h4>
            <div className={`${s.sum} ${s.anchor}`}>
              <small>{T("Boiler service · about 60 min", 60)}</small>
              <b data-empty={st.slot == null ? "" : undefined}>{chosen}</b>
              <Pins at="summary" />
            </div>
            {form}
            <div className={s.anchor}>
              {cta}
              <Pins at="confirm" />
            </div>
            <p className={s.fine}>{T("We text a link to change or cancel.", 80)}</p>
          </aside>
        </div>
      ) : (
        <>
          <div className={s.pScroll} ref={scroller}>
            <div className={s.title}>
              <h3>Boiler service</h3>
              <p>{T("About 60 minutes", 50)}</p>
            </div>
            <h4 className={s.h4}>Choose a day</h4>
            {days}
            {windows}
            <h4 className={s.h4}>Your details</h4>
            {form}
          </div>
          <div className={`${s.pBar} ${s.anchor}`}>
            <div className={`${s.sum} ${s.anchor}`}>
              <b data-empty={st.slot == null ? "" : undefined}>{chosen}</b>
              <Pins at="summary" corner="tl" />
            </div>
            {cta}
            <Pins at="confirm" corner="tl" />
          </div>
        </>
      )}
    </div>
  );
}

/* ---- Other canvases ------------------------------------------------------ */

function Dots({ n }: { n: number }) {
  return (
    <span className={s.dots} aria-label={`${n} of 8 participants`} role="img">
      {Array.from({ length: 8 }, (_, k) => (
        <i key={k} data-on={k < n ? "" : undefined} />
      ))}
    </span>
  );
}

function Finding({ x, compact }: { x: (typeof FINDINGS)[number]; compact?: boolean }) {
  return (
    <article className={s.finding} data-compact={compact ? "" : undefined}>
      <header>
        <span className={s.fTag}>F{x.f}</span>
        <Dots n={x.seen.length} />
        <span className={s.fCount}>{x.seen.length} of 8</span>
      </header>
      <h4>{x.title}</h4>
      <p>
        {x.seen.length} of 8 participants {x.claim}
      </p>
      <blockquote>
        “{x.quote}” <cite>{x.who}</cite>
      </blockquote>
      {!compact && (
        <footer>
          <b>{x.hmw}</b>
          <span>Seen in {x.seen.join(" ")}</span>
        </footer>
      )}
    </article>
  );
}

const IA = [
  { n: "Book a visit", pin: "ia-book" as Anchor, isNew: true, kids: [{ n: "Date and window", pin: "ia-when" as Anchor }, { n: "Your details" }, { n: "Booked + text" }] },
  { n: "Services", kids: [{ n: "Boiler service" }, { n: "Repairs" }, { n: "Coverage area" }] },
  { n: "My bookings", kids: [{ n: "Upcoming" }, { n: "Change a visit" }, { n: "Cancel" }] },
  { n: "Help", kids: [{ n: "Prices" }, { n: "Contact" }] },
];

function Sitemap({ p }: { p: number }) {
  return (
    <div className={s.ia}>
      <div className={s.iaRoot}>Home</div>
      <ol className={s.iaCols} aria-label="Sitemap">
        {IA.map((c, k) => (
          <li key={c.n} data-hidden={p < k * 0.18 ? "" : undefined}>
            <div className={`${s.iaNode} ${s.anchor}`} data-new={c.isNew ? "" : undefined}>
              {c.n}
              {c.isNew && <em>moved up</em>}
              {c.pin && <Pins at={c.pin} />}
            </div>
            <ul>
              {c.kids.map((g) => (
                <li key={g.n} className={s.anchor} data-new={c.isNew ? "" : undefined}>
                  {g.n}
                  {"pin" in g && g.pin && <Pins at={g.pin} />}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
      <p className={s.before}>
        <span>Before</span>
        <s>Services › Boiler service › Request a callback</s> nine fields, no times shown, an agent phones back within two working days.
      </p>
    </div>
  );
}

const FN: { id: string; x: number; y: number; w: number; t: string[]; rec?: boolean }[] = [
  { id: "start", x: 8, y: 150, w: 96, t: ["Home or", "service page"] },
  { id: "date", x: 124, y: 150, w: 96, t: ["Choose a day"] },
  { id: "win", x: 240, y: 150, w: 96, t: ["Choose a", "window"] },
  { id: "det", x: 356, y: 150, w: 96, t: ["Name and", "mobile"] },
  { id: "conf", x: 472, y: 150, w: 96, t: ["Confirm"] },
  { id: "done", x: 588, y: 150, w: 124, t: ["Booked,", "text sent"] },
  { id: "full", x: 96, y: 290, w: 152, t: ["Day full: offer the", "next free day"], rec: true },
  { id: "inv", x: 328, y: 290, w: 152, t: ["Field invalid: inline", "error, focus field"], rec: true },
  { id: "taken", x: 404, y: 30, w: 176, t: ["Window taken: nearest", "windows, details kept"], rec: true },
];

function Flow({ p }: { p: number }) {
  const on = (k: number) => (p >= k * 0.12 ? "" : undefined);
  return (
    <div className={s.flowWrap}>
      <div className={s.flow}>
        <svg viewBox="0 0 720 360" role="img" aria-label="User flow: home, choose a day, choose a window, name and mobile, confirm, booked. Recovery paths: a full day offers the next free day; an invalid field shows an inline error; a window taken during booking offers the nearest windows with details kept.">
          <defs>
            <marker id="ds-ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 8 4 0 8z" fill="#8f9bff" />
            </marker>
            <marker id="ds-aw" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 8 4 0 8z" fill="#f1c37a" />
            </marker>
          </defs>
          <g className={s.happy} data-on={on(1)}>
            {[104, 220, 336, 452, 568].map((x) => (
              <path key={x} d={`M${x + 2} 172 H${x + 18}`} markerEnd="url(#ds-ah)" />
            ))}
          </g>
          <g className={s.recov} data-on={on(3)}>
            <path d="M160 196 V288" markerEnd="url(#ds-aw)" />
            <path d="M190 288 V198" markerEnd="url(#ds-aw)" />
            <path d="M392 196 V288" markerEnd="url(#ds-aw)" />
            <path d="M420 288 V198" markerEnd="url(#ds-aw)" />
            <path d="M520 148 V76" markerEnd="url(#ds-aw)" />
            <path d="M404 52 H288 V146" markerEnd="url(#ds-aw)" />
            <text x="166" y="246">no windows</text>
            <text x="398" y="246">invalid</text>
            <text x="526" y="118">taken</text>
          </g>
          {FN.map((n, k) => (
            <g key={n.id} className={s.fnode} data-rec={n.rec ? "" : undefined} data-on={on(n.rec ? 4 : k * 0.4)}>
              <rect x={n.x} y={n.rec ? n.y - 2 : n.y} width={n.w} height={n.rec ? 48 : 44} rx="10" />
              {n.t.map((line, j) => (
                <text key={line} x={n.x + n.w / 2} y={(n.rec ? n.y - 2 : n.y) + (n.t.length === 1 ? 27 : 19 + j * 14)} textAnchor="middle">
                  {line}
                </text>
              ))}
            </g>
          ))}
        </svg>
        <span className={s.flowPin} style={{ left: `${(248 / 720) * 100}%`, top: `${(288 / 360) * 100}%` }}>
          <Pins at="flow-next" />
        </span>
        <span className={s.flowPin} style={{ left: `${(580 / 720) * 100}%`, top: `${(28 / 360) * 100}%` }}>
          <Pins at="flow-conflict" />
        </span>
      </div>
      <ul className={s.legend} aria-hidden="true">
        <li data-k="happy">Happy path</li>
        <li data-k="rec">Recovery path</li>
        <li data-k="hint">Swipe to see the whole flow</li>
      </ul>
    </div>
  );
}

function System() {
  return (
    <div className={s.sys}>
      <section aria-label="Tokens">
        <h4 className={s.sysH}>Colour</h4>
        <ul className={s.swatches}>
          {TOKENS.map((t) => (
            <li key={t.name}>
              <i style={{ background: t.value }} aria-hidden="true" />
              <code>{t.name}</code>
              <span>
                {t.value} · {t.use}
              </span>
            </li>
          ))}
        </ul>
        <h4 className={s.sysH}>Type, size, space</h4>
        <ul className={s.specs}>
          {[...TYPE, ...SIZES].map(([k, v, u]) => (
            <li key={k}>
              <code>{k}</code>
              <b>{v}</b>
              <span>{u}</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="Components" className={s.sysComp}>
        <div className={s.app} data-fid="design" data-view="desktop" style={TOKVARS}>
          <h4 className={s.sysH}>DayChip · default, selected, full</h4>
          <div className={`${s.days} ${s.anchor}`} data-spec="">
            {[DAYS[2], DAYS[1], DAYS[3]].map((x) => (
              <button key={x.id} type="button" className={s.day} aria-pressed={x.id === "tue"} data-full={leftOn(x) ? undefined : ""} disabled>
                <small>{x.dow}</small>
                <b>{x.d}</b>
                <em>{leftOn(x) ? `${leftOn(x)} left` : "Full"}</em>
              </button>
            ))}
            <Pins at="sys-full" />
          </div>
          <h4 className={s.sysH}>WindowOption · free, selected, taken</h4>
          <div className={`${s.slots} ${s.anchor}`} data-spec="" data-cols="3">
            {[0, 1, 2].map((k) => (
              <button key={k} type="button" className={s.slot} aria-pressed={k === 1} data-taken={k === 2 ? "" : undefined} disabled>
                <b>{WINDOWS[k]}</b>
                <small>{k === 2 ? "Taken" : "Available"}</small>
              </button>
            ))}
            <span className={s.redline} aria-hidden="true">
              <b>44</b>
            </span>
            <Pins at="sys-target" />
          </div>
          <h4 className={s.sysH}>Field · error · Button</h4>
          <div className={s.form} data-spec="">
            <div className={s.field}>
              <label htmlFor="ds-sys-mobile">Mobile</label>
              <input id="ds-sys-mobile" value="0770" readOnly tabIndex={-1} aria-invalid />
              <span className={s.err}>Enter a UK mobile, like 07700 900123.</span>
            </div>
            <button type="button" className={s.cta} disabled>
              Confirm booking
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---- Fit a fixed-size screen into the canvas ----------------------------- */

function useFit(w: number, h: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(([e]) => {
      const r = e.contentRect;
      setK(Math.min(1, (r.width - 24) / w, (r.height - 24) / h));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h]);
  return [ref, k] as const;
}

/** The shared Device outline, kept interactive: ui.tsx's <Device> is role="img", which hides a working prototype from assistive technology. */
function Shell({ kind, label, children, style }: { kind: View; label: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <div className={d.device} data-kind={kind} role="group" aria-label={label} style={style}>
      <div className={d.screen}>{children}</div>
    </div>
  );
}

/* ---- The studio ---------------------------------------------------------- */

const FID_OPTS: { id: Fid; label: string }[] = [
  { id: "wire", label: "Wireframe" },
  { id: "design", label: "Design" },
  { id: "proto", label: "Prototype" },
];
const VIEW_OPTS: { id: View; label: string }[] = [
  { id: "desktop", label: "Desktop" },
  { id: "phone", label: "Phone" },
];
const FID_NAME: Record<Fid, string> = { wire: "Wireframe, greyscale", design: "Design, static mock", proto: "Prototype, working: try it" };

export default function DesignStudio() {
  const sim = useSimulation(STEPS);
  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const [fidPick, setFidPick] = useState<{ f: Fid; at: number } | null>(null);
  const [viewPick, setViewPick] = useState<{ v: View; at: number } | null>(null);
  const [openPick, setOpenPick] = useState<{ n: number; at: number } | null>(null);
  const [st, dispatch] = useReducer(reduce, INIT);

  const screen = !!step.fid;
  const fid: Fid | null = step.fid ? (fidPick?.at === i ? fidPick.f : step.fid) : null;
  const view: View = step.view ? (viewPick?.at === i ? viewPick.v : step.view) : "desktop";
  const scripted = i === 6 && sim.playing && fid === "proto";
  const scene = scripted ? script(p) : null;
  const shown: PS = scene ? scene.st : fid === "proto" ? st : SAMPLE;

  // Pausing mid-script hands the scripted state to the visitor, so nothing jumps.
  const was = useRef({ playing: false, manual: false });
  useEffect(() => {
    if (was.current.playing && !sim.playing && sim.index === 6 && !was.current.manual) dispatch({ t: "load", st: script(sim.progress).st });
    was.current = { playing: sim.playing, manual: false };
  }, [sim.playing, sim.index, sim.progress]);

  const halt = () => {
    if (!sim.playing) return;
    was.current.manual = true;
    sim.pause();
  };
  const act = (a: Act) => {
    if (scripted) dispatch({ t: "load", st: script(p).st });
    halt();
    dispatch(a);
  };

  const stageDecs = DECISIONS.filter((x) => x.stage === i);
  const shownDecs = stageDecs.filter((_, k) => p >= 0.1 + k * 0.28);
  const open = openPick?.at === i ? openPick.n : (shownDecs[shownDecs.length - 1]?.n ?? null);
  const earlier = DECISIONS.filter((x) => x.stage < i);
  const pins: PinState = {
    decs: shownDecs,
    open,
    onOpen: (n) => {
      halt();
      setOpenPick({ n, at: i });
    },
  };

  const onFid = (f: Fid) => {
    halt();
    if (screen) setFidPick({ f, at: i });
    else sim.go(f === "wire" ? 3 : f === "design" ? 5 : 6);
  };
  const onView = (v: View) => {
    halt();
    const at = screen ? i : v === "phone" ? 7 : 6;
    if (!screen) sim.go(at);
    setViewPick({ v, at });
  };

  const [W, H] = view === "phone" ? [280, 500] : [760, 452];
  const [fitRef, k] = useFit(W, H + 20);

  const status = sim.playing ? `Stage ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? "Ready for build" : `Paused · stage ${i + 1}`;
  const tone: Tone = sim.playing ? "run" : sim.done ? "ok" : "idle";
  const err = errorsOf(st);
  const announce = fid === "proto" && !scripted ? (st.booked ? `Booked: ${refOf(st)}.` : st.attempt && (err.slot || err.name || err.phone) ? `${[err.slot, err.name, err.phone].filter(Boolean).length} fields need attention.` : "") : "";

  const caption = screen
    ? `Book a visit · ${FID_NAME[fid ?? "proto"]} · ${view === "phone" ? "phone, one column" : "desktop, two columns"}`
    : i === 0
      ? "Synthesis · 8 interviews (P1–P8), 2 call-centre listening sessions, Nov 2026"
      : i === 1
        ? "Sitemap · customer site, booking path highlighted"
        : i === 2
          ? "User flow · booking, with every way it can go wrong"
          : "Design system · tokens and components used by the booking screen";

  return (
    <DemoFrame
      label="UI and product design demonstration: one booking screen from research to a working prototype"
      title="product-studio"
      path={["northgate-booking", step.id]}
      status={status}
      tone={tone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Fidelity</span>
          <Segmented label="Fidelity" options={FID_OPTS} value={(fid ?? "none") as Fid} onChange={onFid} />
          <span className={s.tbLabel}>Viewport</span>
          <Segmented label="Viewport" options={VIEW_OPTS} value={(screen ? view : "none") as View} onChange={onView} />
        </>
      }
    >
      <PinCtx.Provider value={pins}>
        <div className={s.grid}>
          <aside className={s.rail}>
            <StepRail sim={sim} steps={STEPS} label="Design stages" />
          </aside>

          <div className={s.canvas} role="region" aria-label={`Canvas: ${step.label}`}>
            <p className={s.caption}>
              <span>{caption}</span>
              {stageDecs.length > 0 && <span className={s.capPins}>{stageDecs.length} pinned</span>}
            </p>
            <div className={s.stage} ref={fitRef}>
              {i === 0 && (
                <div className={s.board} tabIndex={0} role="region" aria-label="Research findings (scrollable)">
                  {FINDINGS.map((x, n) => (
                    <div key={x.f} data-hidden={p < n * 0.2 ? "" : undefined} aria-hidden={p < n * 0.2 ? true : undefined}>
                      <Finding x={x} />
                    </div>
                  ))}
                </div>
              )}
              {i === 1 && <Sitemap p={p} />}
              {i === 2 && <Flow p={p} />}
              {i === 4 && <System />}
              {screen && fid && (
                <Shell kind={view} label={`Booking screen, ${fid === "wire" ? "wireframe" : fid === "design" ? "design" : "working prototype"}, ${view}`} style={{ width: W * k + (view === "phone" ? 20 : 16) }}>
                  <div className={s.fit} style={{ width: W * k, height: H * k }}>
                    <div className={s.fitIn} style={{ width: W, height: H, transform: `scale(${k})`, "--inv": 1 / k } as CSSProperties}>
                      <Booking fid={fid} view={view} st={shown} act={fid === "proto" && !scripted ? act : undefined} hl={scene?.hl} />
                    </div>
                  </div>
                </Shell>
              )}
            </div>
            <p className={d.sr} aria-live="polite">
              {announce}
            </p>
          </div>

          <aside className={s.side} tabIndex={0} aria-label={i === 0 ? "Evidence" : "Decisions"}>
            {i === 0 ? (
              <>
                <h3 className={s.sideH}>Evidence · who said what</h3>
                <table className={s.matrix}>
                  <thead>
                    <tr>
                      <th scope="col">Participant</th>
                      {FINDINGS.map((x) => (
                        <th key={x.f} scope="col" title={x.col}>
                          F{x.f}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {MATRIX.map(([pid, row]) => (
                      <tr key={pid}>
                        <th scope="row">{pid}</th>
                        {row.map((v, c) => (
                          <td key={c} data-on={v ? "" : undefined}>
                            {v ? "●" : "·"}
                            <span className={d.sr}>{v ? "yes" : "no"}</span>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th scope="row">Total</th>
                      {FINDINGS.map((x) => (
                        <td key={x.f}>{x.seen.length}</td>
                      ))}
                    </tr>
                  </tfoot>
                </table>
                <dl className={s.keyList}>
                  {FINDINGS.map((x) => (
                    <div key={x.f}>
                      <dt>F{x.f}</dt>
                      <dd>{x.col}</dd>
                    </div>
                  ))}
                </dl>
                <p className={s.sideNote}>Every decision from here on cites one of these four findings. Open the next stage to see the first two.</p>
              </>
            ) : (
              <>
                <h3 className={s.sideH}>
                  Decisions at this stage <span>{stageDecs.length}</span>
                </h3>
                <ol className={s.decs}>
                  {stageDecs.map((x) => {
                    const f = FINDINGS[x.f - 1];
                    const isOpen = open === x.n;
                    const visible = shownDecs.includes(x);
                    return (
                      <li key={x.n} data-open={isOpen ? "" : undefined} data-hidden={visible ? undefined : ""}>
                        <button type="button" aria-expanded={isOpen} onClick={() => pins.onOpen(x.n)} tabIndex={visible ? undefined : -1}>
                          <span className={s.dn}>{x.n}</span>
                          <span className={s.dt}>{x.title}</span>
                          <span className={s.df}>F{x.f}</span>
                        </button>
                        {isOpen && (
                          <div className={s.dBody2}>
                            <p>{x.why}</p>
                            <span className={s.answers}>Answers finding F{x.f}</span>
                            <Finding x={f} compact />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
                <h3 className={s.sideH}>
                  Carried forward <span>{earlier.length}</span>
                </h3>
                <ul className={s.earlier}>
                  {earlier.map((x) => (
                    <li key={x.n}>
                      <button
                        type="button"
                        onClick={() => {
                          sim.go(x.stage);
                          setOpenPick({ n: x.n, at: x.stage });
                        }}
                      >
                        <span className={s.dn}>{x.n}</span>
                        {x.title}
                        <span className={s.df}>F{x.f}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </aside>
        </div>
      </PinCtx.Provider>
    </DemoFrame>
  );
}
