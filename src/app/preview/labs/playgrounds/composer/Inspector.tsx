"use client";

import { useId, type ReactNode } from "react";
import { findPart, GLASS_MATERIALS, partsFor, TEXTURE_NOTES, type PartDef, type PropSpec, type PropValue, type Props, type SlotId } from "@/labs/composer/registry";
import { clampNumber, coerceAccent, sideEffect, TOKEN_SPECS, type Composition } from "@/labs/composer/schema";
import { ACCENTS, FACES, PAIRS, type DerivedTokens, type FaceId, type PairId } from "@/labs/composer/tokens";
import { AxisPlot, PropControl, Range, Segments } from "./controls";
import s from "./composer.module.css";

/* The inspector: the selected slot's part, then its settings in named
   groups (content, typography, motion, material, optics, light). Every
   control is a native input; values come from and go back through the
   registry's prop specs, so nothing here can produce an invalid value. */

export type TabId = SlotId | "tokens";

export type Check = { ok: boolean; text: string; tone?: "note"; action?: { label: string; id: "accent" | "fit" } };

export type InspectorApi = {
  doc: Composition;
  tokens: DerivedTokens;
  still: boolean;
  choosePart: (slot: SlotId, type: string) => void;
  setProp: (slot: SlotId, key: string, value: PropValue) => void;
  setProps: (slot: SlotId, patch: Props, label: string) => void;
  setTokens: (patch: Partial<Composition["tokens"]>, key: string) => void;
  replay: () => void;
  /** The nearest accent whose button label reaches 4.5:1, when the current one does not. */
  fixedAccent: string | null;
  fixAccent: () => void;
};

function LayoutIcon({ type }: { type: string }) {
  const blocks: Record<string, [number, number, number, number, number?][]> = {
    left: [
      [6, 24, 24, 5],
      [6, 31, 17, 5],
      [6, 39, 15, 5, 0.4],
    ],
    centre: [
      [11, 16, 26, 5],
      [15, 23, 18, 5],
      [17, 31, 14, 6, 0.4],
    ],
    split: [
      [6, 28, 22, 5],
      [6, 35, 16, 5],
      [31, 27, 11, 14, 0.4],
    ],
    editorial: [
      [6, 13, 36, 6],
      [6, 21, 28, 6],
      [26, 33, 16, 9, 0.4],
    ],
    overlap: [
      [8, 16, 32, 6],
      [12, 24, 24, 6],
      [14, 27, 20, 12, 0.45],
    ],
  };
  return (
    <svg className={s.icon} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="46" height="46" fill="none" stroke="currentColor" strokeOpacity="0.45" />
      <line x1="1" y1="9" x2="47" y2="9" stroke="currentColor" strokeOpacity="0.45" />
      {type === "editorial" ? <line x1="6" y1="11" x2="42" y2="11" stroke="currentColor" strokeWidth="1" /> : null}
      {(blocks[type] ?? []).map(([x, y, w, h, o], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill="currentColor" fillOpacity={o ?? 0.9} />
      ))}
    </svg>
  );
}

function TextureIcon({ type }: { type: string }) {
  const body: Record<string, ReactNode> = {
    none: null,
    rules: [8, 14, 20, 26, 32, 38].map((y) => <line key={y} x1="4" x2="44" y1={y} y2={y} />),
    grid: [12, 24, 36].flatMap((v) => [<line key={`x${v}`} x1={v} x2={v} y1="4" y2="44" />, <line key={`y${v}`} x1="4" x2="44" y1={v} y2={v} />]),
    columns: [8, 14, 20, 26, 32, 38].map((x) => <line key={x} x1={x} x2={x} y1="4" y2="44" />),
    elevation: [
      <line key="h" x1="4" x2="44" y1="36" y2="36" />,
      <rect key="r" x="20" y="12" width="20" height="24" fill="none" />,
      <line key="a" x1="27" x2="27" y1="12" y2="36" />,
      <line key="b" x1="33" x2="33" y1="12" y2="36" />,
      <line key="c" x1="20" x2="40" y1="24" y2="24" />,
    ],
    halo: <circle cx="24" cy="22" r="13" fill="none" />,
  };
  return (
    <svg className={s.icon} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="46" height="46" fill="none" stroke="currentColor" strokeOpacity="0.45" />
      <g stroke="currentColor" strokeWidth="1.2">{body[type]}</g>
    </svg>
  );
}

const Swatch = ({ colours, big }: { colours: string[]; big?: boolean }) => (
  <span className={big ? s.swatchBig : s.swatch} aria-hidden="true">
    {colours.map((c, i) => (
      <span key={`${c}${i}`} style={{ background: c }} />
    ))}
  </span>
);

function Group({ title, children, note }: { title: string; children: ReactNode; note?: ReactNode }) {
  return (
    <fieldset className={s.group}>
      <legend>{title}</legend>
      {note ? <p className={s.groupNote}>{note}</p> : null}
      {children}
    </fieldset>
  );
}

const GROUPS: Record<string, { title: string; keys: string[]; note?: string }[]> = {
  caustic: [
    { title: "Light", keys: ["light", "intensity", "focus"] },
    { title: "Motion", keys: ["speed", "seed"], note: "Still under reduced motion: one frame, drawn once." },
  ],
  obsidian: [{ title: "Texture", keys: ["texture"] }],
  paper: [{ title: "Texture", keys: ["texture"] }],
  "mega-menu": [{ title: "Content", keys: ["brand"], note: "The sections and links are fixed example data for a fictional studio." }],
  "width-axis": [
    { title: "Content", keys: ["text"] },
    { title: "Typography", keys: ["size", "case", "leading", "tracking"] },
    { title: "Motion", keys: ["motion", "fromWidth", "fromWeight", "toWidth", "toWeight"] },
  ],
  optical: [
    { title: "Content", keys: ["line", "button", "label", "href"] },
    { title: "Optics", keys: ["refraction", "dispersion", "thickness", "blur", "bezel", "sheen", "profile", "radius"] },
    { title: "Tone", keys: ["tone"] },
  ],
};

export function Panel({ tab, api }: { tab: TabId; api: InspectorApi }) {
  if (tab === "tokens") return <TokenPanel api={api} />;
  return <SlotPanel slot={tab} api={api} />;
}

function SlotPanel({ slot, api }: { slot: SlotId; api: InspectorApi }) {
  const { doc } = api;
  const current = doc.parts[slot];
  const def = findPart(slot, current.type)!;
  const parts = partsFor(slot);
  const effects = parts
    .filter((p) => p.type !== current.type)
    .map((p) => {
      const e = sideEffect(slot, p.type, doc);
      return e ? `${p.label}: ${e.toLowerCase()}.` : null;
    })
    .filter(Boolean);
  const control = (key: string) => {
    const spec: PropSpec | undefined = def.props[key];
    if (!spec) return null;
    if (slot === "glass" && (key === "label" || key === "href") && !current.props.button) return null;
    if (key === "texture") {
      return (
        <Segments
          key={key}
          label="Drawn behind the type"
          variant="tiles"
          columns={3}
          options={(spec.kind === "enum" ? spec.options : []).map((o) => ({ v: o.v, label: o.label, icon: <TextureIcon type={o.v} /> }))}
          value={String(current.props.texture)}
          onChange={(v) => api.setProp(slot, key, v)}
          hint={TEXTURE_NOTES[String(current.props.texture)]}
        />
      );
    }
    return <PropControl key={`${current.type}-${key}`} spec={spec} value={current.props[key]} onChange={(v) => api.setProp(slot, key, v)} />;
  };
  const groups = GROUPS[def.type] ?? [];
  return (
    <>
      <Segments
        label={slot === "layout" ? "Arrangement" : "Part"}
        variant={slot === "layout" ? "tiles" : "segments"}
        options={parts.map((p: PartDef) => ({ v: p.type, label: p.label, icon: slot === "layout" ? <LayoutIcon type={p.type} /> : undefined }))}
        value={current.type}
        columns={slot === "layout" ? 3 : parts.length}
        onChange={(t) => api.choosePart(slot, t)}
        hint={
          <>
            {def.summary}
            {effects.length ? <span className={s.effect}> {effects.join(" ")}</span> : null}
          </>
        }
      />
      {def.component ? (
        <p className={s.source}>
          Built from <a href={`/preview/labs/ui/${def.component.slug}`}>{def.label}</a>, a Labs component under the MIT licence, imported unchanged.
        </p>
      ) : null}
      {def.type === "optical" ? <Materials api={api} /> : null}
      {groups.map((g) => (
        <Group key={g.title} title={g.title} note={g.note}>
          {g.keys.map(control)}
          {g.title === "Motion" && def.type === "width-axis" ? (
            <>
              <AxisPlot
                from={{ width: Number(current.props.fromWidth), weight: Number(current.props.fromWeight) }}
                to={{ width: Number(current.props.toWidth), weight: Number(current.props.toWeight) }}
              />
              <button type="button" className={s.secondary} onClick={api.replay} disabled={api.still || current.props.motion !== "enter"}>
                Replay entry
              </button>
            </>
          ) : null}
          {g.title === "Motion" && def.type === "caustic" ? (
            <button type="button" className={s.secondary} onClick={() => api.setProp(slot, "seed", Math.floor(Math.random() * 1000))}>
              Another surface
            </button>
          ) : null}
        </Group>
      ))}
    </>
  );
}

function Materials({ api }: { api: InspectorApi }) {
  const p = api.doc.parts.glass.props;
  const current = GLASS_MATERIALS.find((m) => Object.entries(m.props).every(([k, v]) => p[k] === v))?.id ?? null;
  return (
    <Group title="Material" note={current ? undefined : "Custom: the optics below no longer match a material."}>
      <Segments
        label="Start from a material"
        variant="list"
        options={GLASS_MATERIALS.map((m) => ({ v: m.id, label: m.label, note: m.note, icon: <span className={s.material} data-material={m.id} aria-hidden="true" /> }))}
        value={current}
        onChange={(id) => {
          const m = GLASS_MATERIALS.find((x) => x.id === id);
          if (m) api.setProps("glass", m.props, `Glass material: ${m.label}.`);
        }}
      />
    </Group>
  );
}

function Ratio({ label, value, need }: { label: string; value: number; need: number }) {
  const grade = value >= 7 ? "AAA" : value >= 4.5 ? "AA" : value >= 3 ? "Large text only" : "Fails";
  return (
    <div className={s.ratio} data-ok={value >= need ? "" : undefined}>
      <dt>{label}</dt>
      <dd>
        <span className={s.ratioValue}>{value.toFixed(1)}:1</span>
        <span className={s.ratioGrade}>{grade}</span>
      </dd>
    </div>
  );
}

function TokenPanel({ api }: { api: InspectorApi }) {
  const { doc, tokens } = api;
  const colourId = useId();
  const ground = doc.parts.background.type === "paper" ? "light" : "dark";
  const button = doc.parts.glass.type === "optical" && doc.parts.glass.props.button;
  return (
    <>
      <Group title="Colour">
        <Segments
          label="Ink and paper"
          variant="list"
          options={PAIRS.map((p) => ({ v: p.id, label: p.label, icon: <Swatch big colours={[p.dark, p.light]} /> }))}
          value={doc.tokens.pair}
          onChange={(v) => api.setTokens({ pair: v as PairId }, "pair")}
          hint={`The ${ground} colour of the pair is the ground; the background part decides which.`}
        />
        <Segments
          label="Accent"
          variant="tiles"
          columns={4}
          options={ACCENTS.map((a) => ({ v: a.hex, label: a.label, icon: <Swatch big colours={[a.hex]} /> }))}
          value={ACCENTS.some((a) => a.hex === doc.tokens.accent) ? doc.tokens.accent : null}
          onChange={(v) => api.setTokens({ accent: coerceAccent(v) }, "accent")}
        />
        <div className={s.colour}>
          <label htmlFor={colourId}>Any accent</label>
          <input id={colourId} type="color" value={doc.tokens.accent} onChange={(e) => api.setTokens({ accent: coerceAccent(e.target.value) }, "accent-any")} />
          <output htmlFor={colourId} className={s.value}>
            {doc.tokens.accent.toUpperCase()}
          </output>
        </div>
      </Group>
      <Group title="Contrast" note="WCAG 2 ratios, computed from the tokens and written into the export.">
        <dl className={s.ratios}>
          <Ratio label="Ink on ground" value={tokens.ratios.ink} need={7} />
          <Ratio label="Secondary ink" value={tokens.ratios.ink2} need={4.5} />
          {button ? <Ratio label="Button label on accent" value={tokens.ratios.onAccent} need={4.5} /> : null}
        </dl>
        {api.fixedAccent ? (
          <button type="button" className={s.fix} onClick={api.fixAccent}>
            <Swatch colours={[api.fixedAccent]} /> Use the nearest accessible accent, {api.fixedAccent.toUpperCase()}
          </button>
        ) : null}
        <dl className={s.derived}>
          {[
            ["Ground", tokens.ground],
            ["Ink", tokens.ink],
            ["Secondary", tokens.ink2],
            ["On accent", tokens.onAccent],
          ].map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>
                <Swatch colours={[v]} /> {v}
              </dd>
            </div>
          ))}
        </dl>
      </Group>
      <Group title="Type">
        <Segments
          label="Running text"
          options={FACES.map((f) => ({ v: f.id, label: f.label, note: f.note }))}
          value={doc.tokens.face}
          onChange={(v) => api.setTokens({ face: v as FaceId }, "face")}
          hint="Display type is always Archivo, for its width axis. Both faces are SIL OFL 1.1."
        />
        <Range
          label={TOKEN_SPECS.width.label}
          min={TOKEN_SPECS.width.min}
          max={TOKEN_SPECS.width.max}
          step={TOKEN_SPECS.width.step}
          hint={TOKEN_SPECS.width.hint}
          value={doc.tokens.width}
          onChange={(n) => api.setTokens({ width: clampNumber(n, TOKEN_SPECS.width) }, "width")}
        />
      </Group>
    </>
  );
}
