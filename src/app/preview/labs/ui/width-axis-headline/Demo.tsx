"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { WidthAxisHeadline } from "@/labs/ui/width-axis-headline/WidthAxisHeadline";
import s from "./demo.module.css";

/* The live demonstration with real-time customisation. Every control is a
   native input; the trigger is a radio group with arrow-key support. The
   current settings are printed as the JSX a developer would paste. */

type Trigger = "enter" | "pointer" | "none";
const TRIGGERS: { v: Trigger; label: string }[] = [
  { v: "enter", label: "Entry" },
  { v: "pointer", label: "Pointer" },
  { v: "none", label: "Static" },
];

function Range({ label, unit, min, max, step = 1, value, onChange }: { label: string; unit?: string; min: number; max: number; step?: number; value: number; onChange: (n: number) => void }) {
  const id = useId();
  return (
    <div className={s.range}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output htmlFor={id} className={s.value}>
        {value}
        {unit ? ` ${unit}` : ""}
      </output>
    </div>
  );
}

export function Demo() {
  const [text, setText] = useState("Built to hold");
  const [fromW, setFromW] = useState(62);
  const [fromG, setFromG] = useState(200);
  const [toW, setToW] = useState(112);
  const [toG, setToG] = useState(760);
  const [stagger, setStagger] = useState(28);
  const [trigger, setTrigger] = useState<Trigger>("enter");
  const [replay, setReplay] = useState(0);
  const textId = useId();

  const onTriggerKeys = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TRIGGERS.findIndex((t) => t.v === trigger);
    let n = i;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % TRIGGERS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + TRIGGERS.length) % TRIGGERS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = TRIGGERS.length - 1;
    else return;
    e.preventDefault();
    setTrigger(TRIGGERS[n].v);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };

  const props = { text, from: { width: fromW, weight: fromG }, to: { width: toW, weight: toG }, trigger, stagger };
  const jsx = `<WidthAxisHeadline\n  text=${JSON.stringify(text)}\n  from={{ width: ${fromW}, weight: ${fromG} }}\n  to={{ width: ${toW}, weight: ${toG} }}\n  trigger="${trigger}"\n  stagger={${stagger}}\n/>`;

  return (
    <div className={s.demo}>
      <div className={s.stages}>
        <figure className={s.stage}>
          <WidthAxisHeadline {...props} as="p" replayKey={replay} className={s.specimen} key={`${trigger}-${text}`} />
          <figcaption className={s.caption}>
            {trigger === "pointer" ? "Move the pointer across the line" : trigger === "enter" ? "Plays once when scrolled into view, or on Replay" : "Static: the final setting only"}
          </figcaption>
        </figure>
        <figure className={`${s.stage} ${s.stageQuiet}`}>
          <WidthAxisHeadline {...props} as="p" forceReducedMotion className={s.specimenSmall} />
          <figcaption className={s.caption}>Reduced motion: the same line, final setting, nothing in flight</figcaption>
        </figure>
      </div>

      <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the headline">
        <div className={s.field}>
          <label htmlFor={textId}>Text</label>
          <input id={textId} type="text" value={text} maxLength={40} onChange={(e) => setText(e.target.value)} />
        </div>
        <fieldset className={s.group}>
          <legend>Start</legend>
          <Range label="Width" min={62} max={125} value={fromW} onChange={setFromW} />
          <Range label="Weight" min={100} max={900} step={10} value={fromG} onChange={setFromG} />
        </fieldset>
        <fieldset className={s.group}>
          <legend>Settle</legend>
          <Range label="Width" min={62} max={125} value={toW} onChange={setToW} />
          <Range label="Weight" min={100} max={900} step={10} value={toG} onChange={setToG} />
        </fieldset>
        <Range label="Stagger" unit="ms" min={0} max={120} value={stagger} onChange={setStagger} />
        <div className={s.field}>
          <span id={`${textId}-trigger`}>Trigger</span>
          <div role="radiogroup" aria-labelledby={`${textId}-trigger`} className={s.segments} onKeyDown={onTriggerKeys}>
            {TRIGGERS.map((t) => (
              <button
                key={t.v}
                type="button"
                role="radio"
                aria-checked={trigger === t.v}
                tabIndex={trigger === t.v ? 0 : -1}
                className={s.segment}
                onClick={() => setTrigger(t.v)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className={s.replay} onClick={() => setReplay((n) => n + 1)} disabled={trigger !== "enter"}>
          Replay entry
        </button>
      </form>

      <div className={s.snippet}>
        <p className={s.snippetLabel}>Current settings as code</p>
        <pre className={s.code}><code>{jsx}</code></pre>
      </div>
    </div>
  );
}
