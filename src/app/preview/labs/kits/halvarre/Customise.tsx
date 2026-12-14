"use client";

import { useId, useState } from "react";
import { DEFAULTS, failingPairs, grade, PRESETS, PRODUCTS, RATIOS, type KitConfig, type Palette } from "@/labs/kits/halvarre/brand";
import { contrast } from "@/labs/kits/halvarre/color";
import { copyText } from "../../_site/url-state";
import { useHexDraft } from "../../_site/hex-draft";
import s from "./kit.module.css";

/* The Customise panel. Native inputs only; every change is written to the
   URL (useUrlState), so "Copy link" shares exactly this state. On wide
   screens it is a sticky rail; on phones a bottom sheet opened by a button. */

type Set = <K extends keyof KitConfig>(k: K, v: KitConfig[K]) => void;

function Range({ label, value, min, max, step = 1, unit, onChange, format }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (n: number) => void; format?: (n: number) => string }) {
  const id = useId();
  return (
    <div className={s.range}>
      <label htmlFor={id}>{label}</label>
      {/* The slider speaks its value; the output is visual only, so it is not read twice while dragging. */}
      <output htmlFor={id} aria-hidden="true">
        {format ? format(value) : value}
        {unit ? ` ${unit}` : ""}
      </output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} aria-valuetext={`${format ? format(value) : value}${unit ? ` ${unit}` : ""}`} />
    </div>
  );
}

function ColourField({ label, role, value, against, need, onChange }: { label: string; role: string; value: string; against?: string; need?: number; onChange: (hex: string) => void }) {
  const id = useId();
  const hex = useHexDraft({ value: `#${value}`, valid: (t) => /^#?[0-9a-f]{6}$/i.test(t), commit: (t) => onChange(t.replace("#", "").toLowerCase()) });
  const ratio = against ? contrast(`#${value}`, against) : null;
  const describedBy = [hex.invalid ? `${id}-e` : "", ratio !== null ? `${id}-r` : ""].filter(Boolean).join(" ");
  return (
    <div className={s.colour}>
      <input id={`${id}-c`} type="color" value={`#${value}`} onChange={(e) => onChange(e.target.value.slice(1))} aria-label={`${label} colour picker`} />
      <div className={s.colourText}>
        <label htmlFor={id}>
          {label} {label.toLowerCase() !== role ? <span>{role}</span> : null}
        </label>
        <input
          id={id}
          type="text"
          inputMode="text"
          spellCheck={false}
          autoComplete="off"
          maxLength={7}
          value={hex.text}
          onFocus={hex.onFocus}
          onChange={(e) => hex.onChange(e.target.value)}
          onBlur={hex.onBlur}
          onKeyDown={hex.onKeyDown}
          aria-invalid={hex.invalid || undefined}
          aria-describedby={describedBy || undefined}
        />
        <span id={`${id}-e`} className={s.colourError} aria-live="polite">
          {hex.invalid ? `Not a colour. Enter 6 hex digits, such as #2f4a3a. Still using #${value}.` : ""}
        </span>
      </div>
      {ratio !== null ? (
        <span id={`${id}-r`} className={s.colourRatio} data-low={need && ratio < need ? "" : undefined}>
          {ratio.toFixed(1)}:1{need && ratio < need ? ` · below ${need}` : ""}
        </span>
      ) : null}
    </div>
  );
}

export function Customise({ cfg, set, reset, pal, onZip, onCorrect }: { cfg: KitConfig; set: Set; reset: () => void; pal: Palette; onZip: () => void; onCorrect: () => void }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState("");
  const preset = PRESETS.find((p) => p.ink === cfg.ink && p.paper === cfg.paper && p.accent === cfg.accent && p.board === cfg.board);
  const changed = (Object.keys(DEFAULTS) as (keyof KitConfig)[]).filter((k) => cfg[k] !== DEFAULTS[k]).length;
  const sheetId = useId();
  const failing = failingPairs(pal);

  const applyPreset = (id: string) => {
    const p = PRESETS.find((x) => x.id === id);
    if (!p) return;
    set("ink", p.ink);
    set("paper", p.paper);
    set("accent", p.accent);
    set("board", p.board);
  };

  return (
    <aside className={s.rail} aria-label="Customise the kit" data-open={open ? "" : undefined}>
      <div className={s.railBar}>
        <button type="button" className={s.railToggle} aria-expanded={open} aria-controls={sheetId} onClick={() => setOpen((o) => !o)}>
          <span>Customise</span>
          <span className={s.railState}>{preset ? preset.name : "Custom palette"}</span>
          <span className={s.railChips} aria-hidden="true">
            {[cfg.paper, cfg.ink, cfg.accent, cfg.board].map((h, i) => (
              <i key={i} style={{ background: `#${h}` }} />
            ))}
          </span>
        </button>
      </div>
      <div className={s.railBody} id={sheetId}>
        <div className={s.railHead}>
          <h2 className={s.railTitle}>Customise</h2>
          <p className={s.railNote}>Every application, guideline and export below follows these settings. The link keeps them.</p>
        </div>

        <fieldset className={s.group}>
          <legend>Product on the applications</legend>
          <div className={s.radios}>
            {PRODUCTS.map((p) => (
              <label key={p.id} className={s.radio}>
                <input type="radio" name="hv-product" value={p.id} checked={cfg.prod === p.id} onChange={() => set("prod", p.id)} />
                <span>
                  {p.name} <em>{p.ingredients.length} ingredients</em>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className={s.group}>
          <legend>Palette</legend>
          <div className={s.radios}>
            {PRESETS.map((p) => (
              <label key={p.id} className={s.radio}>
                <input type="radio" name="hv-preset" value={p.id} checked={preset?.id === p.id} onChange={() => applyPreset(p.id)} />
                <span>
                  {p.name}
                  <span className={s.presetChips} aria-hidden="true">
                    {[p.paper, p.ink, p.accent, p.board].map((h) => (
                      <i key={h} style={{ background: `#${h}` }} />
                    ))}
                  </span>
                </span>
              </label>
            ))}
          </div>
          <ColourField label={pal.names.paper} role="surface" value={cfg.paper} onChange={(v) => set("paper", v)} />
          <ColourField label={pal.names.ink} role="ink" value={cfg.ink} against={pal.paper} need={7} onChange={(v) => set("ink", v)} />
          <ColourField label={pal.names.accent} role="accent" value={cfg.accent} against={pal.paper} need={4.5} onChange={(v) => set("accent", v)} />
          <ColourField label={pal.names.board} role="material" value={cfg.board} onChange={(v) => set("board", v)} />
          <p className={s.hint}>Ratios are against {pal.names.paper === "Surface" ? "the surface" : pal.names.paper}. Lichen, Frost, Polar night and the on-dark colours are derived to keep their own contrast targets.</p>
          {/* Announced politely, as in the Fenwright kit; the book's own text and the fictional labels stay readable whatever is chosen. */}
          <div className={s.checkBox} aria-live="polite">
            {failing.length ? (
              <p className={s.checkBad}>
                {failing.length === 1 ? "One pair is" : `${failing.length} pairs are`} below the contrast its use needs: {failing.map((x) => `${x.fgName} on ${x.bgName} (${x.ratio.toFixed(2)}:1, ${grade(x.ratio)}, needs ${x.need}:1)`).join("; ")}. The specimens show your colours as chosen; the book&apos;s text is kept readable.
              </p>
            ) : (
              <p className={s.checkOk}>Every pair meets the contrast its use needs.</p>
            )}
          </div>
          {failing.length ? (
            <button type="button" className={s.btn} onClick={onCorrect}>
              Correct the contrast
            </button>
          ) : null}
        </fieldset>

        <fieldset className={s.group}>
          <legend>Type</legend>
          <div className={s.radios} role="radiogroup" aria-label="Display face">
            <label className={s.radio}>
              <input type="radio" name="hv-disp" value="serif" checked={cfg.disp === "serif"} onChange={() => set("disp", "serif")} />
              <span>Newsreader display</span>
            </label>
            <label className={s.radio}>
              <input type="radio" name="hv-disp" value="wide" checked={cfg.disp === "wide"} onChange={() => set("disp", "wide")} />
              <span>Archivo wide display</span>
            </label>
          </div>
          <Range label="Display weight" value={cfg.dw} min={200} max={600} step={10} onChange={(v) => set("dw", v)} />
          <Range label="Label width (wdth)" value={cfg.lw} min={100} max={125} onChange={(v) => set("lw", v)} />
          <Range label="Label weight" value={cfg.lg} min={200} max={500} step={10} onChange={(v) => set("lg", v)} />
          <Range label="Label tracking" value={cfg.lt} min={0} max={30} onChange={(v) => set("lt", v)} format={(v) => (v / 100).toFixed(2)} unit="em" />
          <div className={s.select}>
            <label htmlFor="hv-ratio">Scale ratio</label>
            <select id="hv-ratio" value={cfg.ratio} onChange={(e) => set("ratio", Number(e.target.value))}>
              {RATIOS.map((r) => (
                <option key={r.v} value={r.v}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <Range label="Base size" value={cfg.base} min={14} max={20} unit="px" onChange={(v) => set("base", v)} />
        </fieldset>

        <div className={s.railActions}>
          <button
            type="button"
            className={s.btn}
            onClick={async () => {
              const ok = await copyText(window.location.href);
              setCopied(ok ? "Link copied" : "Copy failed: use the address bar");
              window.setTimeout(() => setCopied(""), 2400);
            }}
          >
            Copy link
          </button>
          <button type="button" className={s.btnQuiet} onClick={reset} disabled={changed === 0}>
            Reset{changed ? ` (${changed})` : ""}
          </button>
          <button type="button" className={s.btnQuiet} onClick={onZip}>
            Download ZIP
          </button>
          <p className={s.status} role="status" aria-live="polite">
            {copied}
          </p>
        </div>
      </div>
    </aside>
  );
}
