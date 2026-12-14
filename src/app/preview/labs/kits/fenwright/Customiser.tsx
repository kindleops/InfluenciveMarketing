"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { PRESETS, grade, type KitState, type Pair } from "@/labs/kits/fenwright/kit";
import type { Tokens } from "@/labs/sites/fenwright/tokens";
import { copyText } from "../../_site/url-state";
import k from "./kit.module.css";

/* The customiser: four colours, four type settings and the wordmark pen.
   Native inputs only; every value is shown as text and the contrast of the
   pairs that matter is recomputed and stated in words. The settings live in
   the URL (useUrlState), so "Copy link" shares exactly this version. */

type Props = {
  state: KitState;
  set: <K extends keyof KitState>(k: K, v: KitState[K]) => void;
  reset: () => void;
  tokens: Tokens;
  pairs: Pair[];
  siteHref: string;
  onCopied: (msg: string) => void;
  onCorrect: () => void;
};

function Colour({ label, hint, value, onChange }: { label: string; hint: string; value: string; onChange: (hex: string) => void }) {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const commit = (raw: string) => {
    const v = raw.trim().replace(/^#/, "").toLowerCase();
    if (/^[0-9a-f]{6}$/.test(v)) onChange(v);
    setDraft(null);
  };
  return (
    <div className={k.colour}>
      <input id={`${id}-pick`} type="color" value={`#${value}`} onChange={(e) => onChange(e.target.value.slice(1))} aria-label={`${label}, colour picker`} />
      <div className={k.colourText}>
        <label htmlFor={`${id}-hex`}>{label}</label>
        <input
          id={`${id}-hex`}
          type="text"
          inputMode="text"
          spellCheck={false}
          autoComplete="off"
          maxLength={7}
          value={draft ?? `#${value}`}
          aria-describedby={`${id}-hint`}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={(e) => commit(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && commit(e.currentTarget.value)}
        />
        <span id={`${id}-hint`} className={k.hint}>
          {hint}
        </span>
      </div>
    </div>
  );
}

function Range({ label, value, min, max, step = 1, unit, onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div className={k.range}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-valuetext={`${value}${unit ? ` ${unit}` : ""}`} />
      {/* The slider speaks its value; the output is visual only, so it is not read twice while dragging. */}
      <output htmlFor={id} aria-hidden="true">
        {value}
        {unit ? ` ${unit}` : ""}
      </output>
    </div>
  );
}

export function Customiser({ state, set, reset, tokens, pairs, siteHref, onCopied, onCorrect }: Props) {
  const [open, setOpen] = useState(false);
  const ratioName = useId();
  const active = PRESETS.find((p) => p.state.p === state.p && p.state.i === state.i && p.state.a === state.a && p.state.c === state.c)?.id;
  const failing = pairs.filter((p) => p.ratio < p.need);
  return (
    <aside className={k.panel} aria-labelledby="fw-customise-h" data-open={open || undefined}>
      <div className={k.panelHead}>
        <h2 id="fw-customise-h" className={k.panelTitle}>
          Customise
        </h2>
        <button type="button" className={k.panelToggle} aria-expanded={open} aria-controls="fw-customise-body" onClick={() => setOpen((v) => !v)}>
          {open ? "Hide" : "Show"} settings
        </button>
      </div>
      <div id="fw-customise-body" className={k.panelBody}>
        <fieldset className={k.group}>
          <legend>Palette presets</legend>
          <div className={k.presets}>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={active === p.id}
                onClick={() => {
                  set("p", p.state.p);
                  set("i", p.state.i);
                  set("a", p.state.a);
                  set("c", p.state.c);
                }}
              >
                <span className={k.presetChips} aria-hidden="true">
                  {[p.state.p, p.state.i, p.state.a, p.state.c].map((h) => (
                    <span key={h} style={{ background: `#${h}` }} />
                  ))}
                </span>
                <span>{p.name}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className={k.group}>
          <legend>Colours</legend>
          <Colour label="Paper" hint="The sheet" value={state.p} onChange={(v) => set("p", v)} />
          <Colour label="Ink" hint={`${pairs[0].ratio.toFixed(1)}:1 on paper`} value={state.i} onChange={(v) => set("i", v)} />
          <Colour label="Survey red" hint={`${pairs[3].ratio.toFixed(1)}:1 on paper · text version ${tokens.accentText}`} value={state.a} onChange={(v) => set("a", v)} />
          <Colour label="Concrete" hint="Hatching and rules only" value={state.c} onChange={(v) => set("c", v)} />
        </fieldset>
        <fieldset className={k.group}>
          <legend>Type</legend>
          <Range label="Display width (Archivo wdth)" value={state.w} min={62} max={100} onChange={(v) => set("w", v)} />
          <Range label="Display weight" value={state.g} min={300} max={700} step={10} onChange={(v) => set("g", v)} />
          <Range label="Base size" value={state.b} min={15} max={19} unit="px" onChange={(v) => set("b", v)} />
          <div className={k.radioRow} role="radiogroup" aria-labelledby={`${ratioName}-l`}>
            <span id={`${ratioName}-l`} className={k.radioLabel}>
              Scale ratio
            </span>
            {[1.2, 1.25, 1.333].map((r) => (
              <label key={r}>
                <input type="radio" name={ratioName} checked={state.r === r} onChange={() => set("r", r)} />
                <span>{r}</span>
              </label>
            ))}
          </div>
          <Range label="Wordmark pen" value={state.pen} min={0.9} max={1.8} step={0.1} onChange={(v) => set("pen", Math.round(v * 10) / 10)} />
        </fieldset>
        <div className={k.check} aria-live="polite">
          {failing.length ? (
            <p className={k.checkBad}>
              {failing.length === 1 ? "One pair is" : `${failing.length} pairs are`} below the contrast its use needs: {failing.map((p) => `${p.fgName} on ${p.bgName.toLowerCase()} (${p.ratio.toFixed(2)}:1, ${grade(p.ratio)})`).join("; ")}. Derived colours are adjusted automatically; the base pair may need a change. The guidelines&rsquo; own text and the fictional notices stay readable.
            </p>
          ) : (
            <p className={k.checkOk}>Every pair meets the contrast its use needs.</p>
          )}
        </div>
        {failing.length ? (
          <button type="button" className={k.correct} onClick={onCorrect}>
            Correct the contrast
          </button>
        ) : null}
        <div className={k.panelActions}>
          <button
            type="button"
            onClick={async () => {
              onCopied((await copyText(window.location.href)) ? "Link copied: it opens exactly these settings." : "Copy failed: your browser blocked the clipboard.");
            }}
          >
            Copy link
          </button>
          <button type="button" onClick={reset}>
            Reset
          </button>
          <Link href={siteHref}>See the website with these settings</Link>
        </div>
      </div>
    </aside>
  );
}
