"use client";

import type { CSSProperties } from "react";
import { brand } from "@/config/brand";
import { Film, type ActDef } from "../Film";
import { Logo, delay } from "../parts";
import { Thumb } from "./Thumb";
import s from "./demo.module.css";

/*
 * /services/frontend-development hero: a cabin-booking product's front end,
 * three ways a front-end team keeps it healthy. Three acts:
 *
 *   Components     one card in the design system, every state it can be
 *                  in (loading, sold out, error), its tokens with their
 *                  real contrast against the page, and the visual check.
 *   Performance    a pull request measured against the budgets: loading,
 *                  responsiveness, layout shift and JavaScript, before and
 *                  after, then the two loads side by side as a filmstrip.
 *   Accessibility  an audit of the booking form, each issue fixed in turn
 *                  while keyboard focus walks the form in order.
 */

/* WCAG relative-luminance contrast, so every ratio on screen is the real one. */
function lum(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const ratio = (a: string, b = "#ffffff") => `${contrast(a, b).toFixed(1)}:1`;

const TOKENS = [
  { name: "ink", hex: "#1b1f1d" },
  { name: "ink-muted", hex: "#55605a" },
  { name: "pine", hex: "#1f5c45" },
  { name: "clay", hex: "#a5452a" },
];

const STATES = ["Default", "Loading", "Sold out", "Error"] as const;
const PROPS = [
  ["cabin", "Cabin", "required"],
  ["state", `"ready" | "loading" | "soldOut" | "error"`, `"ready"`],
  ["size", `"s" | "m" | "l"`, `"m"`],
  ["onRetry", "() => void", "none"],
];

const BUDGETS = [
  { name: "Largest paint (LCP)", unit: "s", budget: 2.5, before: 3.4, after: 1.9, max: 4, fmt: (v: number) => `${v.toFixed(1)} s` },
  { name: "Response to input (INP)", unit: "ms", budget: 200, before: 280, after: 140, max: 320, fmt: (v: number) => `${v} ms` },
  { name: "Layout shift (CLS)", unit: "", budget: 0.1, before: 0.21, after: 0.03, max: 0.25, fmt: (v: number) => v.toFixed(2) },
  { name: "JavaScript, gzipped", unit: "KB", budget: 200, before: 412, after: 176, max: 460, fmt: (v: number) => `${v} KB` },
];
/* What each frame of the load shows: 0 blank, 1 header, 2 hero photo, 3 cards. */
const STRIP_BEFORE = [0, 0, 1, 1, 1, 2, 2, 3];
const STRIP_AFTER = [0, 1, 2, 3, 3, 3, 3, 3];

const ISSUES = [
  { title: "Guest buttons have no name", fix: "Named “Add guest” and “Remove guest”", rule: "4.1.2" },
  { title: `Nightly price at ${ratio("#9aa29e")} contrast`, fix: `Darkened to ${ratio("#55605a")}`, rule: "1.4.3" },
  { title: "Dates can’t be picked by keyboard", fix: "Arrow keys move a day, Page Down a month", rule: "2.1.1" },
  { title: "Focus lost when the photo dialog closes", fix: "Returns to the photo that opened it", rule: "2.4.3" },
  { title: "Form errors aren’t announced", fix: "Tied to each field and read out on submit", rule: "3.3.1" },
];
/* The form's tab stops, in order. */
const STOPS = ["Check-in", "Check-out", "Remove guest", "Add guest", "Bring a pet", "Reserve"];

const ACTS: ActDef[] = [
  { key: "components", label: "Components", caption: "One card, every state", beats: STATES.length, delay: (b) => (b === 0 ? 700 : 650) },
  { key: "performance", label: "Performance", caption: "Checked against budgets", beats: BUDGETS.length + 2, delay: (b) => (b === 0 ? 500 : 520) },
  { key: "accessibility", label: "Accessibility", caption: "Audited, then fixed", beats: ISSUES.length + 1, delay: (b) => (b === 0 ? 600 : 560) },
];

/* Tall enough on phones for each act's last line. */
const PHONE = 580;

export function FrontendDemo() {
  return (
    <Film
      id="demo"
      label={`${brand.name} front-end workspace, demonstration: Pinemark cabin booking`}
      acts={ACTS}
      product={brand.name}
      opening="finished"
      phoneHeight={PHONE}
      project={{ mark: "P", name: "Pinemark", sub: "Cabin booking · Asheville, NC" }}
      tone={{ "--f-chrome-a": "#232a27", "--f-chrome-b": "#191f1c", "--f-accent": "#2f7a5c", "--f-focus": "#9fd8bf" } as CSSProperties}
      render={(act, beat) => (act === 0 ? <Components beat={beat} /> : act === 1 ? <Performance beat={beat} /> : <Accessibility beat={beat} />)}
    />
  );
}

/* ---- the product's own card, used in every act ----------------------------------- */
function CabinCard({ state = "Default" }: { state?: (typeof STATES)[number] }) {
  if (state === "Loading") {
    return (
      <div className={s.card} data-state="loading" aria-hidden="true">
        <span className={s.skelImg} />
        <span className={s.skel} style={{ width: "70%" }} />
        <span className={s.skel} style={{ width: "45%" }} />
      </div>
    );
  }
  if (state === "Error") {
    return (
      <div className={s.card} data-state="error">
        <p className={s.err}>
          <b>Couldn’t load prices.</b> Your dates are saved.
        </p>
        <span className={s.retry}>Try again</span>
      </div>
    );
  }
  const sold = state === "Sold out";
  return (
    <div className={s.card} data-state={sold ? "sold" : undefined}>
      <Thumb variant={0} />
      <p className={s.cardTitle}>
        <b>Laurel Ridge A-frame</b>
        <span>Asheville, NC · sleeps 4</span>
      </p>
      <p className={s.cardFoot}>
        {sold ? <span className={s.soldTag}>Sold out these dates</span> : <span>$189 a night</span>}
        <span className={s.rating}>4.9 (212)</span>
      </p>
    </div>
  );
}

/* ---- act 1 --------------------------------------------------------------------- */
function Components({ beat }: { beat: number }) {
  const checked = beat >= STATES.length;
  return (
    <div className={s.sys}>
      <nav className={s.stories} aria-hidden="true">
        <b>Components</b>
        {["Button", "CabinCard", "DatePicker", "Dialog", "GuestStepper", "PriceTag"].map((x) => (
          <span key={x} data-on={x === "CabinCard" ? "" : undefined}>
            {x}
          </span>
        ))}
        <b>Tokens</b>
        {["Color", "Type", "Space"].map((x) => (
          <span key={x}>{x}</span>
        ))}
      </nav>
      <div className={s.canvas}>
        <p className={s.canvasHead}>
          <b>CabinCard</b>
          <span>4 states · 3 sizes</span>
        </p>
        <div className={s.stateGrid}>
          {STATES.map((st, i) => (
            <figure key={st} className={s.state} data-on={i <= beat ? "" : undefined}>
              <CabinCard state={st} />
              <figcaption>{st}</figcaption>
            </figure>
          ))}
        </div>
        <table className={s.props}>
          <thead>
            <tr>
              <th scope="col">Prop</th>
              <th scope="col">Type</th>
              <th scope="col">Default</th>
            </tr>
          </thead>
          <tbody>
            {PROPS.map(([k, t, d]) => (
              <tr key={k}>
                <th scope="row">
                  <code>{k}</code>
                </th>
                <td>
                  <code>{t}</code>
                </td>
                <td>{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <aside className={s.tokens}>
        <p className={s.panelHead}>Color tokens</p>
        <ul role="list">
          {TOKENS.map((t) => (
            <li key={t.name}>
              <span className={s.swatch} style={{ background: t.hex }} aria-hidden="true" />
              <code>{t.name}</code>
              <span>{ratio(t.hex)}</span>
            </li>
          ))}
        </ul>
        <p className={s.panelHead}>Space</p>
        <p className={s.space} aria-hidden="true">
          {[4, 8, 12, 16, 24, 32].map((n) => (
            <span key={n} style={{ width: n, height: n }} />
          ))}
        </p>
        <p className={s.visual} data-on={checked ? "" : undefined}>
          <span className={s.tick} aria-hidden="true" />
          {checked ? "Visual check: 24 stories, no unexpected changes" : "Visual check: 24 stories"}
        </p>
      </aside>
    </div>
  );
}

/* ---- act 2 --------------------------------------------------------------------- */
function Strip({ frames, upTo }: { frames: number[]; upTo: number }) {
  return (
    <ol className={s.strip} role="list">
      {frames.map((f, i) => (
        <li key={i} data-on={i < upTo ? "" : undefined}>
          <span className={s.mini} data-paint={f}>
            <i />
            <i />
            <i />
          </span>
          <small>{((i + 1) * 0.4).toFixed(1)} s</small>
        </li>
      ))}
    </ol>
  );
}

function Performance({ beat }: { beat: number }) {
  const shown = Math.min(beat, BUDGETS.length);
  const strip = beat > BUDGETS.length;
  const done = beat > BUDGETS.length + 1;
  return (
    <div className={s.perf}>
      <div className={s.perfHead}>
        <Logo slug="github" size={15} color="#1b1f1d" />
        <p>
          <b>Lazy-load the map, serve AVIF photos</b>
          <span>#88 · Search results, Moto G Power on a 4G profile</span>
        </p>
        <span className={s.verdict} data-on={done ? "" : undefined}>
          {done ? "Within all four budgets" : "Four budgets"}
        </span>
      </div>
      <div className={s.budgets}>
        <p className={s.legend} aria-hidden="true">
          <span data-k="before">main</span>
          <span data-k="after">this branch</span>
          <span data-k="budget">budget</span>
        </p>
        {BUDGETS.map((b, i) => {
          const on = i < shown;
          return (
            <div key={b.name} className={s.budget} data-on={on ? "" : undefined}>
              <p className={s.bName}>
                <b>{b.name}</b>
                <span>budget {b.fmt(b.budget)}</span>
              </p>
              <div className={s.bars}>
                <span className={s.bar} data-k="before" style={{ width: `${(b.before / b.max) * 100}%` }} />
                <span className={s.bar} data-k="after" style={{ width: on ? `${(b.after / b.max) * 100}%` : 0 }} />
                <span className={s.line} style={{ left: `${(b.budget / b.max) * 100}%` }} aria-hidden="true" />
              </div>
              <p className={s.bVals}>
                <span>{b.fmt(b.before)}</span>
                <b>{on ? b.fmt(b.after) : "…"}</b>
              </p>
            </div>
          );
        })}
      </div>
      <div className={s.film} data-on={strip ? "" : undefined}>
        <div>
          <span>main</span>
          <Strip frames={STRIP_BEFORE} upTo={strip ? 8 : 0} />
        </div>
        <div>
          <span>this branch</span>
          <Strip frames={STRIP_AFTER} upTo={strip ? 8 : 0} />
        </div>
      </div>
    </div>
  );
}

/* ---- act 3 --------------------------------------------------------------------- */
function Accessibility({ beat }: { beat: number }) {
  const fixed = Math.min(beat, ISSUES.length);
  const stop = beat >= 1 ? Math.min(beat - 1, STOPS.length - 1) : -1;
  const done = beat > ISSUES.length;
  const focus = (name: string) => (STOPS[done ? STOPS.length - 1 : stop] === name ? "" : undefined);
  const n = (name: string) => STOPS.indexOf(name) + 1;
  return (
    <div className={s.a11y}>
      <div className={s.form}>
        <Thumb variant={0} />
        <p className={s.formTitle}>
          <b>Laurel Ridge A-frame</b>
          <span>$189 a night · Asheville, NC</span>
        </p>
        <div className={s.dates}>
          <span className={s.field} data-focus={focus("Check-in")}>
            <small>Check-in</small>Fri, Jan 16<em>{n("Check-in")}</em>
          </span>
          <span className={s.field} data-focus={focus("Check-out")}>
            <small>Check-out</small>Sun, Jan 18<em>{n("Check-out")}</em>
          </span>
        </div>
        <div className={s.guests}>
          <span>Guests</span>
          <span className={s.step} data-focus={focus("Remove guest")}>
            −<em>{n("Remove guest")}</em>
          </span>
          <b>3</b>
          <span className={s.step} data-focus={focus("Add guest")}>
            +<em>{n("Add guest")}</em>
          </span>
        </div>
        <span className={s.toggle} data-focus={focus("Bring a pet")}>
          <span className={s.switch} aria-hidden="true" />
          Bring a pet<em>{n("Bring a pet")}</em>
        </span>
        <span className={s.reserve} data-focus={focus("Reserve")}>
          Reserve · $378 before taxes<em>{n("Reserve")}</em>
        </span>
      </div>
      <div className={s.audit}>
        <p className={s.auditHead}>
          <b>Booking form · WCAG 2.2 AA</b>
          <span>
            {fixed} of {ISSUES.length} fixed
          </span>
        </p>
        <ol className={s.issues} role="list">
          {ISSUES.map((x, i) => {
            const ok = i < fixed;
            return (
              <li key={x.title} data-ok={ok ? "" : undefined} style={delay(i)}>
                <span className={s.mark} aria-hidden="true" />
                <p>
                  <b>{x.title}</b>
                  <span>{ok ? x.fix : "Open"}</span>
                </p>
                <code>{x.rule}</code>
              </li>
            );
          })}
        </ol>
        <p className={s.sr} data-on={done ? "" : undefined}>
          {done ? "Tab order follows the page. Checked with VoiceOver and NVDA." : "Tab order and screen readers next"}
        </p>
      </div>
    </div>
  );
}
