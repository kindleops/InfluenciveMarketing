"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { contrastRatio, cssOklch, formatRatio, verdict } from "@/labs/tools/oklch-palette/color";
import { buildScale, exportDtcg, type Seed } from "@/labs/tools/oklch-palette/palette";
import { useNote, writeClipboard } from "../../tool-bench/bench-client";
import s from "./showcase.module.css";

/* The design-system package, shown with what exists today: tokens computed
   live in the browser by the FREE OKLCH palette tool's own code, from
   Ascervon's working system colours, with a type scale, a spacing scale and
   the Labs motion curve beside them. Every value can be copied, and the
   whole set as W3C design tokens. The scales are examples of the format;
   the package's own values are set before release. */

const SEEDS: Seed[] = [
  { name: "ultramarine", role: "p", l: 0.5302, c: 0.2378, h: 266.2 },
  { name: "titanium", role: "n", l: 0.6202, c: 0.0108, h: 75.4 },
  { name: "signal", role: "s", l: 0.6197, c: 0.1386, h: 158.6 },
  { name: "amber", role: "w", l: 0.7887, c: 0.1478, h: 74.8 },
  { name: "vermilion", role: "d", l: 0.6146, c: 0.1952, h: 35.2 },
];
const SETTINGS = { light: 0.975, dark: 0.27, endChroma: 0.3, hueShift: 0, pin: true };

const BASE = 16;
const RATIO = 1.25;
const TYPE = [-1, 0, 1, 2, 3, 4, 5].map((n) => ({ name: n < 0 ? "step--1" : `step-${n}`, px: Math.round(BASE * RATIO ** n * 100) / 100 }));
const SPACE = [4, 8, 12, 16, 24, 32, 48, 64, 96].map((px, i) => ({ name: `space-${i + 1}`, px }));
const MOTION = [
  { name: "ease-out", value: "cubic-bezier(0.16, 1, 0.3, 1)", note: "The Labs curve: fast out, long settle" },
  { name: "duration-short", value: "180ms", note: "State changes" },
  { name: "duration-medium", value: "320ms", note: "Panels and sheets" },
  { name: "duration-long", value: "520ms", note: "Cross-page transitions" },
];

function tokensJson(scalesJson: string) {
  const colour = JSON.parse(scalesJson) as { color: unknown };
  const dim = (px: number) => ({ $type: "dimension", $value: { value: px, unit: "px" } });
  return JSON.stringify(
    {
      ...colour,
      type: Object.fromEntries(TYPE.map((t) => [t.name, dim(t.px)])),
      space: Object.fromEntries(SPACE.map((t) => [t.name, dim(t.px)])),
      motion: {
        "ease-out": { $type: "cubicBezier", $value: [0.16, 1, 0.3, 1] },
        ...Object.fromEntries(MOTION.slice(1).map((m) => [m.name, { $type: "duration", $value: { value: parseInt(m.value, 10), unit: "ms" } }])),
      },
    },
    null,
    2,
  );
}

export function DesignSystemShowcase() {
  const [hue, setHue] = useState(SEEDS[0].h);
  const [group, setGroup] = useState<"colour" | "type" | "space" | "motion">("colour");
  const [note, show] = useNote();

  const scales = useMemo(() => SEEDS.map((seed, i) => buildScale(i === 0 ? { ...seed, h: hue } : seed, SETTINGS)), [hue]);
  const json = useMemo(() => tokensJson(exportDtcg(scales, { p3: false, source: "Ascervon Labs design-system preview (example values)" })), [scales]);
  const primary = scales[0];
  const neutral = scales[1];
  const ink = neutral.swatches[9].hex;
  const paper = neutral.swatches[0].hex;
  const ratio = contrastRatio(primary.swatches[6].hex, paper);

  /* The ramps are one grid with a single tab stop: arrow keys move between
     swatches (left and right along a ramp, up and down across ramps), Home
     and End jump to a ramp's ends, Enter or Space copies. */
  const [cell, setCell] = useState<[number, number]>([0, 6]);
  const cells = useRef(new Map<string, HTMLButtonElement>());
  const moveTo = (r: number, c: number) => {
    const rr = Math.max(0, Math.min(scales.length - 1, r));
    const cc = Math.max(0, Math.min(scales[rr].swatches.length - 1, c));
    setCell([rr, cc]);
    cells.current.get(`${rr}:${cc}`)?.focus();
  };
  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const [r, c] = cell;
    const last = scales[r].swatches.length - 1;
    const to: Record<string, [number, number]> = { ArrowRight: [r, c + 1], ArrowLeft: [r, c - 1], ArrowDown: [r + 1, c], ArrowUp: [r - 1, c], Home: [r, 0], End: [r, last] };
    const next = to[e.key];
    if (!next) return;
    e.preventDefault();
    moveTo(next[0], next[1]);
  };

  const copy = async (value: string, label: string) => {
    if (await writeClipboard(value)) show(`Copied ${label}: ${value.length > 60 ? `${value.slice(0, 57)}...` : value}`);
    else show("Clipboard unavailable here. Select the value and press Ctrl+C or Cmd+C.", "info");
  };

  const GROUPS = [
    { id: "colour", name: "Colour", count: `${scales.length} ramps` },
    { id: "type", name: "Type", count: `${TYPE.length} steps` },
    { id: "space", name: "Space", count: `${SPACE.length} steps` },
    { id: "motion", name: "Motion", count: `${MOTION.length} tokens` },
  ] as const;

  return (
    <section className={s.showcase} data-show="system" aria-labelledby="show-h">
      <header className={s.showHead}>
        <h2 id="show-h" className={s.showTitle}>
          Tokens, live
        </h2>
        <p className={s.showLede}>Computed in your browser by the free OKLCH palette tool&rsquo;s own code. Turn the primary hue and every step, contrast figure and token below follows. Press any value to copy it.</p>
      </header>

      <div className={s.tokens}>
        <div className={s.tokenSide}>
          <div className={s.tokenGroups} role="group" aria-label="Token group">
            {GROUPS.map((g) => (
              <button key={g.id} type="button" aria-pressed={group === g.id} className={s.tokenGroup} onClick={() => setGroup(g.id)}>
                <span>{g.name}</span>
                <span className={s.tokenCount}>{g.count}</span>
              </button>
            ))}
          </div>
          <label className={s.hue}>
            <span className={s.hueLabel}>
              Primary hue <output>{Math.round(hue)}°</output>
            </span>
            <input type="range" min={0} max={359} step={1} value={hue} onChange={(e) => setHue(Number(e.target.value))} style={{ "--hue-a": primary.swatches[5].hex } as CSSProperties} />
          </label>
          <div className={s.sample} style={{ background: paper, color: ink }}>
            <p className={s.sampleHead} style={{ color: primary.swatches[7].hex }}>
              Primary 700 on titanium 50
            </p>
            <p className={s.sampleText}>Body text in titanium 900. The primary 600 on this paper measures {formatRatio(ratio)}:1, {verdict(ratio).label}.</p>
            <span className={s.sampleBtn} style={{ background: primary.swatches[6].hex, color: "#ffffff" }}>
              Primary 600
            </span>
          </div>
        </div>

        <div className={s.tokenMain}>
          {group === "colour" ? (
            <div className={s.ramps} role="grid" aria-label="Colour ramps. Arrow keys move between swatches; Enter copies one." onKeyDown={onGridKey}>
              {scales.map((sc, r) => (
                <div key={sc.seed.name} className={s.ramp} role="row">
                  <p className={s.rampName} role="rowheader">
                    {sc.seed.name}
                  </p>
                  <div className={s.rampSteps}>
                    {sc.swatches.map((w, c) => (
                      <div key={w.step} role="gridcell">
                        <button
                          type="button"
                          ref={(el) => {
                            if (el) cells.current.set(`${r}:${c}`, el);
                            else cells.current.delete(`${r}:${c}`);
                          }}
                          tabIndex={cell[0] === r && cell[1] === c ? 0 : -1}
                          className={s.swatch}
                          style={{ background: w.hex }}
                          onFocus={() => setCell([r, c])}
                          onClick={() => copy(cssOklch(w.srgb), `${sc.seed.name} ${w.step}`)}
                          aria-label={`Copy ${sc.seed.name} ${w.step}, ${cssOklch(w.srgb)}`}
                        >
                          <span className={s.swatchStep} style={{ color: w.srgb.l > 0.6 ? "#111" : "#fff" }} aria-hidden="true">
                            {w.step}
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : null}
          {group === "type" ? (
            <ul className={s.typeList}>
              {TYPE.slice()
                .reverse()
                .map((t) => (
                  <li key={t.name}>
                    <button type="button" className={s.tokenRow} onClick={() => copy(`${t.px}px`, `type ${t.name}`)} aria-label={`Copy type ${t.name}, ${t.px} pixels`}>
                      <span className={s.typeSample} style={{ fontSize: Math.min(t.px, 48) }}>
                        Drawn to be built
                      </span>
                      <code>
                        type.{t.name} · {t.px}px
                      </code>
                    </button>
                  </li>
                ))}
            </ul>
          ) : null}
          {group === "space" ? (
            <ul className={s.spaceList}>
              {SPACE.map((t) => (
                <li key={t.name}>
                  <button type="button" className={s.tokenRow} onClick={() => copy(`${t.px}px`, `space ${t.name}`)} aria-label={`Copy ${t.name}, ${t.px} pixels`}>
                    <span className={s.spaceBar} style={{ inlineSize: t.px * 3 }} />
                    <code>
                      space.{t.name} · {t.px}px
                    </code>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          {group === "motion" ? (
            <ul className={s.motionList}>
              {MOTION.map((m) => (
                <li key={m.name}>
                  <button type="button" className={s.tokenRow} onClick={() => copy(m.value, `motion ${m.name}`)} aria-label={`Copy motion ${m.name}, ${m.value}`}>
                    <span className={s.motionTrack} aria-hidden="true">
                      <span className={s.motionDot} style={{ animationDuration: m.name === "ease-out" ? "1400ms" : m.value }} />
                    </span>
                    <code>
                      motion.{m.name} · {m.value}
                    </code>
                    <span className={s.motionWhat}>{m.note}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <p className={s.tokenStatus} role="status" aria-live="polite" data-tone={note?.tone}>
            {note?.text ?? ""}
          </p>
        </div>
      </div>

      <div className={s.export}>
        <div className={s.exportHead}>
          <h3 className={s.subTitle}>The whole set, as W3C design tokens</h3>
          <button type="button" className={s.secondary} onClick={() => copy(json, "the tokens JSON")}>
            Copy the tokens
          </button>
        </div>
        <pre className={s.code} tabIndex={0} aria-label="Design tokens JSON">
          <code>{json}</code>
        </pre>
        <p className={s.motionNote}>Colour tokens come from the free tool&rsquo;s exporter; type, space and motion are example values in the same format. Files in this format are importable by common Figma token plugins and by build tools. There is no Figma file.</p>
        <p className={s.built}>
          <span className={s.builtTag}>Included free</span>
          Built with the free <Link href="/preview/labs/tools/oklch-palette">OKLCH palette</Link>, which exports these formats today
        </p>
      </div>
    </section>
  );
}
