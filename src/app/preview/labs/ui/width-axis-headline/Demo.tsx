"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";
import { useUrlState } from "../../_site/url-state";
import { PreviewStage, StageAction } from "../../_site/stage/PreviewStage";
import { installed, lit } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import { EASE_DEFAULT, checkEase } from "./easing";
import s from "./demo.module.css";

/* The live demonstration on the shared stage. Every control is a native
   input; the trigger and curve are radio groups with arrow keys. Settings
   live in the URL, the entry curve as ?ease= (the easing editor's hand-off,
   validated in ./easing.ts). It plays once on arrival so the motion is the
   first thing seen; reduced motion shows the final setting. */

type Trigger = "enter" | "pointer" | "wave" | "none";
const TRIGGERS: { v: Trigger; label: string }[] = [
  { v: "enter", label: "Entry" },
  { v: "pointer", label: "Pointer" },
  { v: "wave", label: "Wave" },
  { v: "none", label: "Static" },
];
const CURVES = [
  { v: "", label: "Settle", css: EASE_DEFAULT },
  { v: "cubic-bezier(0.65, 0, 0.35, 1)", label: "Even", css: "cubic-bezier(0.65, 0, 0.35, 1)" },
  { v: "linear(0, 1)", label: "Linear", css: "linear(0, 1)" },
];

const DEFAULTS = { text: "Built to hold", fw: 62, fg: 200, tw: 112, tg: 760, stagger: 28, dur: 900, trigger: "enter" };
type Settings = typeof DEFAULTS;
const clamp = (n: number, lo: number, hi: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, Math.round(n))) : lo);
const accept = (n: Settings): Settings => ({
  text: n.text.slice(0, 40),
  fw: clamp(n.fw, 62, 125),
  fg: clamp(n.fg, 100, 900),
  tw: clamp(n.tw, 62, 125),
  tg: clamp(n.tg, 100, 900),
  stagger: clamp(n.stagger, 0, 120),
  dur: clamp(n.dur, 200, 2400),
  trigger: TRIGGERS.some((t) => t.v === n.trigger) ? n.trigger : "enter",
});

function Range({ label, unit, min, max, step = 1, value, onChange }: { label: string; unit?: string; min: number; max: number; step?: number; value: number; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div className={s.range}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <span className={s.value} aria-hidden="true">
        {value}
        {unit ? ` ${unit}` : ""}
      </span>
    </div>
  );
}

function Radios<V extends string>({ label, options, value, onChange }: { label: string; options: { v: V; label: string }[]; value: V | null; onChange: (v: V) => void }) {
  const id = useId();
  const current = Math.max(
    0,
    options.findIndex((o) => o.v === value),
  );
  const onKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (current + 1) % options.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (current - 1 + options.length) % options.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = options.length - 1;
    if (n < 0) return;
    e.preventDefault();
    onChange(options[n].v);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };
  return (
    <div className={s.field}>
      <span id={id}>{label}</span>
      <div role="radiogroup" aria-labelledby={id} className={s.segments} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }} onKeyDown={onKeys}>
        {options.map((o, i) => (
          <button key={o.v} type="button" role="radio" aria-checked={o.v === value} tabIndex={i === current ? 0 : -1} className={s.segment} onClick={() => onChange(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** The easing editor, opened on this curve when it is a cubic-bezier. */
function editorLink(curve: string) {
  const m = /^cubic-bezier\(([^)]*)\)$/.exec(curve);
  const base = "/preview/labs/tools/easing-editor";
  if (!m) return base;
  const [x1, y1, x2, y2] = m[1].split(",").map((n) => Number(n.trim()));
  return `${base}?${new URLSearchParams({ x1: String(x1), y1: String(y1), x2: String(x2), y2: String(y2) })}`;
}

/** The entry curve, kept in ?ease= beside the other settings. */
function useEase() {
  const [ease, setEaseState] = useState("");
  const [notice, setNotice] = useState<{ kind: "imported" | "refused"; text: string } | null>(null);
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("ease");
    if (raw === null) return;
    const c = checkEase(raw);
    /* eslint-disable react-hooks/set-state-in-effect -- reading the shared link once after hydration */
    if (c.ok) {
      setEaseState(c.value === EASE_DEFAULT ? "" : c.value);
      setNotice({ kind: "imported", text: `Curve from the link: ${c.value.length > 90 ? `${c.value.slice(0, 88)}…` : c.value}` });
    } else setNotice({ kind: "refused", text: `The curve in the link was not used. ${c.reason}` });
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);
  const setEase = (v: string) => {
    setEaseState(v);
    const q = new URLSearchParams(window.location.search);
    if (v) q.set("ease", v);
    else q.delete("ease");
    const qs = q.toString();
    window.history.replaceState(window.history.state, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
  };
  return { ease, setEase, notice, dismiss: () => setNotice(null) };
}

export function Demo() {
  const stage = useStage();
  const [st, set, resetSettings] = useUrlState(DEFAULTS, accept);
  const { ease, setEase, notice, dismiss } = useEase();
  const [draft, setDraft] = useState<string | null>(null);
  const [draftError, setDraftError] = useState("");
  const [drawable, setDrawable] = useState(true);
  const [replay, setReplay] = useState(0);
  const textId = useId();
  const easeId = useId();
  const first = useRef(true);
  const trigger = st.trigger as Trigger;
  const curve = ease || EASE_DEFAULT;

  // Can this browser draw the curve? (linear() needs Safari 17.2 and later.)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- a browser capability, known only on the client
    setDrawable(typeof CSS === "undefined" || CSS.supports("transition-timing-function", curve));
  }, [curve]);

  // Play on arrival, and again whenever the motion itself changes.
  useEffect(() => {
    if (trigger !== "enter" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => setReplay((n) => n + 1), first.current ? 450 : 250);
    first.current = false;
    return () => window.clearTimeout(t);
  }, [trigger, ease, st.dur, st.stagger, st.fw, st.fg]);

  const pickCurve = (v: string) => {
    setDraft(null);
    setDraftError("");
    setEase(v);
  };
  const commitDraft = () => {
    if (draft === null) return;
    const c = checkEase(draft);
    if (!c.ok) {
      setDraftError(c.reason);
      return;
    }
    setDraftError("");
    setDraft(null);
    setEase(c.value === EASE_DEFAULT ? "" : c.value);
  };

  const preset = CURVES.find((c) => c.v === ease)?.v ?? null;
  const used = drawable ? curve : EASE_DEFAULT;
  const props = { text: st.text, from: { width: st.fw, weight: st.fg }, to: { width: st.tw, weight: st.tg }, trigger, stagger: st.stagger, duration: st.dur, easing: used };
  const jsx = [
    "<WidthAxisHeadline",
    `  text=${lit(st.text)}`,
    `  from={{ width: ${st.fw}, weight: ${st.fg} }}`,
    `  to={{ width: ${st.tw}, weight: ${st.tg} }}`,
    `  trigger="${trigger}"`,
    `  stagger={${st.stagger}}`,
    ...(st.dur !== 900 ? [`  duration={${st.dur}}`] : []),
    ...(ease ? [`  easing=${lit(ease)}`] : []),
    "/>",
  ].join("\n");

  const controls = (
    <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the headline">
      <div className={s.field}>
        <label htmlFor={textId}>Text</label>
        <input id={textId} type="text" value={st.text} maxLength={40} onChange={(e) => set("text", e.target.value)} />
      </div>
      <fieldset className={s.group}>
        <legend>Start</legend>
        <Range label="Width" min={62} max={125} value={st.fw} onChange={(n) => set("fw", n)} />
        <Range label="Weight" min={100} max={900} step={10} value={st.fg} onChange={(n) => set("fg", n)} />
      </fieldset>
      <fieldset className={s.group}>
        <legend>Settle</legend>
        <Range label="Width" min={62} max={125} value={st.tw} onChange={(n) => set("tw", n)} />
        <Range label="Weight" min={100} max={900} step={10} value={st.tg} onChange={(n) => set("tg", n)} />
      </fieldset>
      <fieldset className={s.group}>
        <legend>Timing</legend>
        <Range label="Stagger" unit="ms" min={0} max={120} value={st.stagger} onChange={(n) => set("stagger", n)} />
        <Range label="Duration" unit="ms" min={200} max={2400} step={50} value={st.dur} onChange={(n) => set("dur", n)} />
        <Radios label="Curve" options={CURVES} value={preset} onChange={pickCurve} />
        <div className={s.field}>
          <label htmlFor={easeId}>Curve as CSS</label>
          <input
            id={easeId}
            type="text"
            spellCheck={false}
            autoComplete="off"
            className={s.mono}
            value={draft ?? curve}
            maxLength={2000}
            aria-invalid={draftError ? true : undefined}
            aria-describedby={`${easeId}-hint`}
            onChange={(e) => {
              setDraft(e.target.value);
              setDraftError("");
            }}
            onBlur={commitDraft}
            onKeyDown={(e) => e.key === "Enter" && commitDraft()}
          />
          <span id={`${easeId}-hint`} className={draftError ? s.error : s.hint}>
            {draftError ? `Not applied. ${draftError}` : "cubic-bezier(…) or linear(…). Press Enter to apply."}
          </span>
          <a className={s.toolLink} href={editorLink(used)}>
            Shape a curve in the easing editor
          </a>
        </div>
      </fieldset>
      <Radios label="Trigger" options={TRIGGERS} value={trigger} onChange={(v) => set("trigger", v)} />
    </form>
  );

  return (
    <div className={s.demo}>
      <PreviewStage
        stage={stage}
        label="Width-axis headline, live preview"
        slug="width-axis-headline"
        component="WidthAxisHeadline"
        themes
        code={jsx}
        controls={controls}
        onReset={() => {
          resetSettings();
          pickCurve("");
          dismiss();
        }}
        actions={
          <StageAction onClick={() => setReplay((n) => n + 1)} disabled={trigger !== "enter"}>
            Replay
          </StageAction>
        }
        phoneNote="The line wraps between words only, at the final setting, so nothing jumps as the letters widen."
        example={() => ({
          title: "Width-axis headline",
          slug: "width-axis-headline",
          component: "WidthAxisHeadline",
          imports: [`import type { CSSProperties } from "react";`, `import { WidthAxisHeadline } from "${installed("width-axis-headline", "WidthAxisHeadline")}";`],
          before: "/* Needs a variable font with a wdth axis, such as Archivo (SIL OFL 1.1). */\nconst display = { \"--a-display-font\": \"Archivo, system-ui, sans-serif\", fontSize: \"clamp(48px, 9vw, 128px)\", lineHeight: 1 } as CSSProperties;",
          jsx: `<div style={display}>\n${jsx.replace("<WidthAxisHeadline", '<WidthAxisHeadline\n  as="h1"').replace(/^/gm, "  ")}\n</div>`,
        })}
      >
        <figure className={s.stage}>
          <WidthAxisHeadline {...props} as="p" replayKey={replay} className={s.specimen} key={`${trigger}-${st.text}`} />
          <figcaption className={s.caption}>
            {trigger === "pointer" ? "Move the pointer near the line: letters within reach widen." : trigger === "wave" ? "A swell runs through the line, from the settle setting towards the start and back, inside each letter's box." : trigger === "enter" ? "Plays once on arrival, and on Replay." : "Static: the final setting only."}
            {notice ? (
              <span className={notice.kind === "refused" ? s.error : s.notice}>
                {notice.text}{" "}
                <button type="button" className={s.dismiss} onClick={dismiss}>
                  Dismiss
                </button>
              </span>
            ) : null}
            {!drawable ? <span className={s.error}>This browser cannot draw {curve.slice(0, 40)}…, so it plays the default curve.</span> : null}
          </figcaption>
        </figure>
      </PreviewStage>

      <figure className={s.quiet}>
        <WidthAxisHeadline {...props} as="p" forceReducedMotion className={s.specimenSmall} />
        <figcaption className={s.caption}>Reduced motion: the same line at its final setting, nothing in flight. Your system setting gives the same.</figcaption>
      </figure>
    </div>
  );
}
