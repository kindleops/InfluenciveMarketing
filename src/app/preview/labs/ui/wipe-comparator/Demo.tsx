"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { WipeComparator, type WipeOrientation } from "@/labs/ui/wipe-comparator/WipeComparator";
import { useUrlState } from "../../_site/url-state";
import { PreviewStage } from "../../_site/stage/PreviewStage";
import { installed } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import s from "./demo.module.css";

/* Live demonstration. The two sides are original layouts drawn in CSS: the
   same fictional data plate set twice, once with browser defaults and once
   with a typographic system. Settings live in the URL. */

const DEFAULTS = { o: "horizontal", start: 46, labels: true, drag: "frame", rm: false };
type Settings = typeof DEFAULTS;
const accept = (n: Settings): Settings => ({
  o: n.o === "vertical" ? "vertical" : "horizontal",
  start: Math.min(100, Math.max(0, Math.round(n.start))),
  labels: n.labels,
  drag: n.drag === "grip" ? "grip" : "frame",
  rm: n.rm,
});

const SPECS: [string, string][] = [
  ["Lamp", "Cleatwell 40"],
  ["Arm reach", "640 mm"],
  ["Head", "Spun aluminium"],
  ["Light", "2700 K, dimmable"],
  ["Finish", "Graphite, raw brass"],
];

/* A competent first draft: everything correct, nothing composed. Same
   content as the refined side, so the comparison is fair. */
function Unrefined() {
  return (
    <div className={s.plainSheet}>
      <p className={s.plainMaker}>Cleatwell Works · fictional maker</p>
      <p className={s.plainTitle}>Cleatwell 40 Desk Lamp</p>
      <ul className={s.plainList}>
        {SPECS.map(([k, v]) => (
          <li key={k}>
            <span>{k}:</span> {v}
          </li>
        ))}
      </ul>
      <span className={s.plainButton}>View product</span>
      <p className={s.plainFoot}>Example layout</p>
    </div>
  );
}

function Refined() {
  return (
    <div className={s.setSheet}>
      <div className={s.setHead}>
        <p className={s.setMaker}>Cleatwell Works · fictional maker</p>
        <p className={s.setTitle}>
          Cleatwell <span>40</span>
        </p>
        <p className={s.setSub}>A desk lamp with a long reach and a quiet head.</p>
      </div>
      <dl className={s.setSpecs}>
        {SPECS.slice(1).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <p className={s.setFoot}>Plate 01 · Example layout</p>
    </div>
  );
}

function Segmented<T extends string>({ label, options, value, onChange }: { label: string; options: { v: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const id = useId();
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = options.findIndex((o) => o.v === value);
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % options.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + options.length) % options.length;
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
      <div role="radiogroup" aria-labelledby={id} className={s.segments} onKeyDown={onKey} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={value === o.v} tabIndex={value === o.v ? 0 : -1} className={s.segment} onClick={() => onChange(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Demo() {
  const stage = useStage();
  const [st, set, resetSettings] = useUrlState(DEFAULTS, accept);
  const [now, setNow] = useState<number | null>(null);
  const startId = useId();
  const orientation = st.o as WipeOrientation;
  const shown = now ?? st.start;

  const jsx = `<WipeComparator\n  before={<Unrefined />}\n  after={<Refined />}\n  beforeLabel="First draft"\n  afterLabel="Typographic system"\n  orientation="${orientation}"\n  defaultValue={${st.start}}${st.labels ? "" : "\n  showLabels={false}"}${st.drag === "grip" ? '\n  dragFrom="grip"' : ""}\n/>`;

  const controls = (
    <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the comparator">
      <Segmented
        label="Orientation"
        value={orientation}
        onChange={(v) => {
          setNow(null);
          set("o", v);
        }}
        options={[
          { v: "horizontal", label: "Horizontal" },
          { v: "vertical", label: "Vertical" },
        ]}
      />
      <div className={s.range}>
        <label htmlFor={startId}>Start</label>
        <input
          id={startId}
          type="range"
          min={0}
          max={100}
          value={st.start}
          onChange={(e) => {
            setNow(null);
            set("start", Number(e.target.value));
          }}
        />
        <span className={s.value} aria-hidden="true">
          {st.start}
        </span>
      </div>
      <Segmented
        label="Drag from"
        value={st.drag as "frame" | "grip"}
        onChange={(v) => set("drag", v)}
        options={[
          { v: "frame", label: "Whole frame" },
          { v: "grip", label: "Grip only" },
        ]}
      />
      <label className={s.check}>
        <input type="checkbox" checked={st.labels} onChange={(e) => set("labels", e.target.checked)} />
        Show side labels
      </label>
      <label className={s.check}>
        <input type="checkbox" checked={st.rm} onChange={(e) => set("rm", e.target.checked)} />
        Preview reduced motion
      </label>
      <p className={s.hint}>
        {st.rm
          ? "Reduced motion: keys and clicks place the divider at once. Only your own drag moves it continuously."
          : "Focus the grip, then use the arrow keys, Page Up, Page Down, Home and End. Clicks and long key jumps glide once."}
      </p>
    </form>
  );

  return (
    <div className={s.demo}>
      <PreviewStage
        stage={stage}
        label="Wipe comparator, live preview"
        slug="wipe-comparator"
        component="WipeComparator"
        code={jsx}
        controls={controls}
        onReset={() => {
          setNow(null);
          resetSettings();
        }}
        phoneNote="Both sides are drawn in container units inside one fixed-ratio frame, so they scale without measuring. In horizontal mode the frame still lets a phone scroll the page."
        example={() => ({
          title: "Wipe comparator",
          slug: "wipe-comparator",
          component: "WipeComparator",
          imports: [`import type { ReactNode } from "react";`, `import { WipeComparator } from "${installed("wipe-comparator", "WipeComparator")}";`],
          before: [
            "/* Put your two states here: two renders, two photographs, two versions of a layout. */",
            "const Side = ({ tone, children }: { tone: string; children: ReactNode }) => (",
            '  <div style={{ background: tone, color: "#f4f1ea", display: "grid", placeItems: "center", font: "600 28px system-ui" }}>{children}</div>',
            ");",
          ].join("\n"),
          jsx: [
            '<div style={{ maxWidth: 960 }}>',
            "  <WipeComparator",
            '    before={<Side tone="#3a2f2a">First draft</Side>}',
            '    after={<Side tone="#1d2a3a">Typographic system</Side>}',
            '    beforeLabel="First draft"',
            '    afterLabel="Typographic system"',
            `    orientation="${orientation}"`,
            `    defaultValue={${st.start}}`,
            ...(st.labels ? [] : ["    showLabels={false}"]),
            ...(st.drag === "grip" ? ['    dragFrom="grip"'] : []),
            ...(st.rm ? ["    forceReducedMotion"] : []),
            "  />",
            "</div>",
          ].join("\n"),
        })}
      >
        <figure className={s.stage}>
          <WipeComparator
            key={`${orientation}-${st.start}`}
            className={s.wipe}
            before={<Unrefined />}
            after={<Refined />}
            beforeLabel="First draft"
            afterLabel="Typographic system"
            orientation={orientation}
            defaultValue={st.start}
            showLabels={st.labels}
            dragFrom={st.drag as "frame" | "grip"}
            forceReducedMotion={st.rm}
            onValueChange={setNow}
          />
          <figcaption className={s.caption}>
            <span>Example layout: one fictional product plate, set twice in CSS. No photograph, no real product.</span>
            <span className={s.readout}>
              Divider <span className={s.value}>{Math.round(shown)}</span> of 100
            </span>
          </figcaption>
        </figure>
      </PreviewStage>
    </div>
  );
}
