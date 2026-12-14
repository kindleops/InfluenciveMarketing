"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   T1 · OKLCH palette. Result first (scales and an inspector), controls
   beside it, then the palette on a real interface fragment, the full WCAG 2
   contrast matrix and the exports. All settings live in the URL. */

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { contrastRatio, cssOklch, formatRatio, hexToOklch, inGamut, mapToGamut, maxChroma, oklchToSrgb, toHex, verdict, type Oklch } from "@/labs/tools/oklch-palette/color";
import {
  ROLES,
  STEPS,
  buildScale,
  MAX_SEEDS,
  clamp,
  decodeSeeds,
  encodeSeeds,
  exportCss,
  exportDtcg,
  exportTailwind,
  gamutOf,
  sanitiseName,
  uniqueNames,
  type RoleKey,
  type Scale,
  type Seed,
} from "@/labs/tools/oklch-palette/palette";
import { KITS, brandRoles, kitImportHref, type RolePick } from "@/labs/tools/oklch-palette/handoff";
import { useUrlState } from "../../_site/url-state";
import { ExportPanel, Status, useBenchTop, useNote, writeClipboard } from "../../_site/tool-bench/bench-client";
import b from "../../_site/tool-bench/bench.module.css";
import { Slider } from "../../_site/tool-bench/fields";
import { useHexDraft } from "../../_site/hex-draft";
import s from "./tool.module.css";

/* Opens on Ascervon's own working system colours (ultramarine accent,
   warm titanium neutral, signal green, amber, vermilion), not a generic set. */
const EXAMPLE: Seed[] = [
  { name: "ultramarine", role: "p", l: 0.5302, c: 0.2378, h: 266.2 },
  { name: "titanium", role: "n", l: 0.6202, c: 0.0108, h: 75.4 },
  { name: "signal", role: "s", l: 0.6197, c: 0.1386, h: 158.6 },
  { name: "amber", role: "w", l: 0.7887, c: 0.1478, h: 74.8 },
  { name: "vermilion", role: "d", l: 0.6146, c: 0.1952, h: 35.2 },
];

const DEFAULTS = {
  seeds: encodeSeeds(EXAMPLE),
  sel: 0,
  light: 0.975,
  dark: 0.27,
  endc: 0.3,
  shift: 0,
  pin: true,
  fg: 0,
  bg: 1,
  min: 0,
  p3: true,
  out: "css",
};
type State = typeof DEFAULTS;

const accept = (n: State): State => {
  const seeds = decodeSeeds(n.seeds) ?? EXAMPLE;
  const count = seeds.length;
  return {
    ...n,
    seeds: encodeSeeds(seeds),
    sel: clamp(Math.round(n.sel), 0, count - 1),
    light: clamp(n.light, 0.85, 1),
    dark: clamp(n.dark, 0.05, 0.5),
    endc: clamp(n.endc, 0, 1),
    shift: clamp(n.shift, -60, 60),
    fg: clamp(Math.round(n.fg), 0, count - 1),
    bg: clamp(Math.round(n.bg), -1, count - 1),
    min: [0, 3, 4.5, 7].includes(n.min) ? n.min : 0,
    out: ["css", "tw", "dtcg"].includes(n.out) ? n.out : "css",
  };
};

/* Black or white, whichever contrasts more: at least 4.58:1 on any colour. */
const ink = (hex: string) => (contrastRatio(hex, "#ffffff") >= contrastRatio(hex, "#000000") ? "#ffffff" : "#000000");
const trackOf = (cs: Oklch[]) => `linear-gradient(90deg, ${cs.map((c) => toHex(oklchToSrgb(mapToGamut(c, "srgb")))).join(", ")})`;

export function Tool() {
  const [st, set, reset] = useUrlState(DEFAULTS, accept);
  const seeds = useMemo(() => decodeSeeds(st.seeds) ?? EXAMPLE, [st.seeds]);
  const settings = useMemo(() => ({ light: st.light, dark: st.dark, endChroma: st.endc, hueShift: st.shift, pin: st.pin }), [st.light, st.dark, st.endc, st.shift, st.pin]);
  const scales = useMemo(() => seeds.map((seed) => buildScale(seed, settings)), [seeds, settings]);
  const names = useMemo(() => uniqueNames(scales), [scales]);
  const sel = Math.min(st.sel, seeds.length - 1);
  const seed = seeds[sel];

  const [inspect, setInspect] = useState<{ scale: number; step: number } | null>(null);
  const insp = inspect && inspect.scale < scales.length ? inspect : { scale: sel, step: scales[sel].seedIndex };

  const rootRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLElement>(null);
  useBenchTop(rootRef);
  useEffect(() => {
    const root = rootRef.current;
    const el = resultRef.current;
    if (!root || !el) return;
    const ro = new ResizeObserver(() => root.style.setProperty("--result-h", `${Math.round(el.getBoundingClientRect().height)}px`));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const setSeeds = useCallback((next: Seed[]) => set("seeds", encodeSeeds(next)), [set]);
  const patchSeed = (patch: Partial<Seed>) => setSeeds(seeds.map((x, i) => (i === sel ? { ...x, ...patch } : x)));

  const source = useMemo(() => {
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(st)) if (v !== DEFAULTS[k as keyof State]) q.set(k, typeof v === "boolean" ? (v ? "1" : "0") : String(v));
    const qs = q.toString();
    return `ascervon.com/labs/tools/oklch-palette${qs ? `?${qs}` : ""}`;
  }, [st]);

  const roles = useMemo(() => brandRoles(scales, names, settings), [scales, names, settings]);

  const exportsTabs = useMemo(() => {
    const o = { p3: st.p3, source };
    return [
      { id: "css", label: "CSS variables", filename: "palette.css", mime: "text/css;charset=utf-8", content: exportCss(scales, o), note: "hex, then oklch() inside @supports" },
      { id: "tw", label: "Tailwind v4", filename: "palette.tailwind.css", mime: "text/css;charset=utf-8", content: exportTailwind(scales, o), note: "an @theme block of --color-* variables" },
      { id: "dtcg", label: "DTCG 2025.10", filename: "palette.tokens.json", mime: "application/json;charset=utf-8", content: exportDtcg(scales, o), note: "colour tokens, $type color, oklch with hex fallback" },
    ];
  }, [scales, st.p3, source]);

  return (
    <div className={s.tool} ref={rootRef}>
      <div className={s.workbench}>
        <div className={s.pair}>
          <section className={s.result} aria-label="Scales" ref={resultRef}>
            <Scales scales={scales} names={names} selected={insp} onSelect={(scale, step) => setInspect({ scale, step })} />
            <Inspector scale={scales[insp.scale]} name={names[insp.scale]} index={insp.step} />
          </section>

          <form className={s.controls} aria-label="Palette settings" onSubmit={(e) => e.preventDefault()}>
            <fieldset className={s.group}>
              <legend className={s.legend}>Seeds</legend>
              <div className={s.seedList}>
                {seeds.map((x, i) => {
                  const hex = scales[i].swatches[scales[i].seedIndex].hex;
                  return (
                    <label key={i} className={s.seedRow} style={{ "--seed": hex } as CSSProperties}>
                      <input type="radio" name="seed" checked={i === sel} onChange={() => set("sel", i)} />
                      <span className={s.seedChip} style={{ background: toHex(oklchToSrgb(mapToGamut(x, "srgb"))) }} aria-hidden="true" />
                      <span className={s.seedName}>{names[i]}</span>
                      <span className={s.seedRole}>{ROLES[x.role]}</span>
                      <span className={s.seedHex}>{hex}</span>
                    </label>
                  );
                })}
              </div>
              <div className={s.row}>
                <button
                  type="button"
                  className={b.btnQuiet}
                  disabled={seeds.length >= MAX_SEEDS}
                  onClick={() => {
                    const h = (seed.h + 137.5) % 360;
                    setSeeds([...seeds, { name: `scale-${seeds.length + 1}`, role: "a", l: 0.6, c: 0.15, h: +h.toFixed(2) }]);
                    set("sel", seeds.length);
                  }}
                >
                  Add a seed
                </button>
                <span className={s.hint}>
                  {seeds.length} of {MAX_SEEDS}
                </span>
              </div>
            </fieldset>

            <SeedEditor
              key={sel}
              seed={seed}
              canRemove={seeds.length > 1}
              onPatch={patchSeed}
              onRemove={() => {
                setSeeds(seeds.filter((_, i) => i !== sel));
                set("sel", Math.max(0, sel - 1));
              }}
            />

            <fieldset className={s.group}>
              <legend className={s.legend}>Scale, all seeds</legend>
              <Slider label="Lightest step (50), L" value={st.light} min={0.85} max={1} step={0.001} digits={3} onChange={(v) => set("light", v)} />
              <Slider label="Darkest step (950), L" value={st.dark} min={0.05} max={0.5} step={0.001} digits={3} onChange={(v) => set("dark", v)} />
              <Slider label="Chroma at the ends" hint="share of the seed's chroma at 50 and 950" value={st.endc} min={0} max={1} step={0.01} digits={2} onChange={(v) => set("endc", v)} />
              <Slider label="Hue drift" hint="lighter steps turn by +, darker by −" value={st.shift} min={-60} max={60} step={1} digits={0} unit="deg" onChange={(v) => set("shift", v)} />
              <label className={s.check}>
                <input type="checkbox" checked={st.pin} onChange={(e) => set("pin", e.target.checked)} />
                <span>Pin each seed to its nearest step, exactly</span>
              </label>
              <button type="button" className={b.btnQuiet} onClick={() => { reset(); setInspect(null); }}>
                Reset to the example
              </button>
            </fieldset>
          </form>
        </div>

        <Preview scales={scales} />
      </div>

      <Matrix scales={scales} names={names} fg={st.fg} bg={st.bg} min={st.min} onFg={(v) => set("fg", v)} onBg={(v) => set("bg", v)} onMin={(v) => set("min", v)} />

      <Handoff roles={roles} />

      <section className={s.section} aria-labelledby="exports-title">
        <div className={s.sectionHead}>
          <h2 id="exports-title" className={s.h2}>
            Export
          </h2>
          <label className={s.check}>
            <input type="checkbox" checked={st.p3} onChange={(e) => set("p3", e.target.checked)} />
            <span>Include Display P3 values for steps that hold more chroma there</span>
          </label>
        </div>
        <ExportPanel label="Export format" tabs={exportsTabs} value={st.out} onChange={(v) => set("out", v)} />
      </section>
    </div>
  );
}

/* ---------------- Hand-off to Brand Studio ---------------- */

function Handoff({ roles }: { roles: RolePick[] }) {
  const primary = roles[0].hex;
  return (
    <section className={s.section} aria-labelledby="handoff-title">
      <div className={s.sectionHead}>
        <h2 id="handoff-title" className={s.h2}>
          Open in a brand kit
        </h2>
        <p className={s.hint}>Five roles travel in the link. The kit fits them to its own palette and checks contrast as its customiser does.</p>
      </div>
      <ol className={s.roleStrip} aria-label="The five colours that travel">
        {roles.map((r) => (
          <li key={r.role} style={{ background: r.hex, color: ink(r.hex) }}>
            <span className={s.roleStripName}>{r.role}</span>
            <span className={s.roleStripHex}>{r.hex}</span>
          </li>
        ))}
      </ol>
      <div className={s.handoff}>
        <table className={s.roleTable}>
          <caption className={b.sr}>How the palette maps to brand kit roles</caption>
          <thead>
            <tr>
              <th scope="col">Kit role</th>
              <th scope="col">Colour</th>
              <th scope="col">Taken from, and why</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.role}>
                <th scope="row">{r.role}</th>
                <td>
                  <span className={s.roleChip} style={{ background: r.hex }} aria-hidden="true" />
                  <code>{r.hex}</code>
                </td>
                <td>
                  {r.from}
                  <span className={s.roleRule}>{r.rule}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className={s.handoffActions}>
          {KITS.map((k) => (
            <a key={k.id} className={b.btn} href={kitImportHref(k.id, roles)}>
              Open in {k.title}
            </a>
          ))}
          <a className={b.btnQuiet} href={`/preview/labs/tools/share-ready-head?accent=${primary.replace("#", "%23")}`}>
            Primary as a social card accent
          </a>
          <p className={s.hint}>
            Change a seed&apos;s role above to change what travels: the Accent role, for instance, picks the accent. Fenwright and Halvarre are fictional brands; the link
            only carries colours.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Scales and inspector ---------------- */

function Scales({ scales, names, selected, onSelect }: { scales: Scale[]; names: string[]; selected: { scale: number; step: number }; onSelect: (scale: number, step: number) => void }) {
  return (
    <div className={s.scales}>
      <div className={s.stepHead} aria-hidden="true">
        <span />
        {STEPS.map((x) => (
          <span key={x}>{x}</span>
        ))}
      </div>
      {scales.map((sc, i) => (
        <div key={i} className={s.scaleRow} role="group" aria-label={`${names[i]} scale, ${ROLES[sc.seed.role]}`}>
          <span className={s.scaleName}>
            {names[i]}
            <span className={s.scaleRole}>{ROLES[sc.seed.role]}</span>
          </span>
          {sc.swatches.map((w, j) => {
            const on = selected.scale === i && selected.step === j;
            return (
              <button
                key={w.step}
                type="button"
                className={s.chip}
                style={{ background: w.hex, color: ink(w.hex) }}
                aria-pressed={on}
                aria-label={`${names[i]} ${w.step}, ${w.hex}, ${cssOklch(w.srgb)}${w.isSeed ? ", seed" : ""}${w.p3Wider ? ", more chroma in Display P3" : ""}`}
                onClick={() => onSelect(i, j)}
              >
                <span className={s.chipStep}>{w.step}</span>
                <span className={s.chipHex}>{w.hex.slice(1)}</span>
                <span className={s.chipMarks}>
                  {w.isSeed ? <span className={s.mark}>seed</span> : null}
                  {w.p3Wider ? <span className={s.mark}>P3</span> : null}
                </span>
              </button>
            );
          })}
        </div>
      ))}
      <p className={s.legendLine}>
        <span className={s.markInline}>seed</span> the step pinned to the seed colour · <span className={s.markInline}>P3</span> Display P3 holds more chroma at this step than sRGB · select any step to inspect it · the grey surround has no hue, so it does not tint the scale
      </p>
    </div>
  );
}

function Inspector({ scale, name, index }: { scale: Scale; name: string; index: number }) {
  const w = scale.swatches[index];
  const [note, show] = useNote();
  const onWhite = contrastRatio(w.hex, "#ffffff");
  const onBlack = contrastRatio(w.hex, "#000000");
  const copy = async (label: string, text: string) => {
    const ok = await writeClipboard(text);
    show(ok ? `Copied ${label}: ${text}` : `Clipboard unavailable here. Select the value and copy it: ${text}`, ok ? "done" : "info");
  };
  return (
    <div className={s.inspector}>
      <div className={s.inspSwatch} aria-hidden="true">
        <span style={{ background: w.hex }} />
        <span className={s.inspP3} style={{ "--p3": cssOklch(w.p3), "--hex": w.hex } as CSSProperties} />
        <i className={s.inspSwTag}>sRGB</i>
        <i className={s.inspSwTag} data-p3="">
          P3
        </i>
      </div>
      <div className={s.inspMain}>
        <p className={s.inspName}>
          <b>
            {name} {w.step}
          </b>
          {w.isSeed ? <span className={s.markInline}>seed</span> : null}
          {w.p3Wider ? <span className={s.markInline}>P3</span> : null}
        </p>
        <dl className={s.lch} aria-label="OKLCH components after mapping into sRGB">
          <div>
            <dt>L</dt>
            <dd>{w.srgb.l.toFixed(3)}</dd>
          </div>
          <div>
            <dt>C</dt>
            <dd>{w.srgb.c.toFixed(3)}</dd>
          </div>
          <div>
            <dt>h</dt>
            <dd>
              {w.srgb.h.toFixed(1)}
              <small>deg</small>
            </dd>
          </div>
        </dl>
        <dl className={s.inspList}>
          <div>
            <dt>Token</dt>
            <dd>
              --{name}-{w.step}
            </dd>
          </div>
          <div>
            <dt>OKLCH, sRGB</dt>
            <dd>
              <button type="button" className={s.valueBtn} onClick={() => copy("OKLCH", cssOklch(w.srgb))}>
                {cssOklch(w.srgb)}
              </button>
            </dd>
          </div>
          <div>
            <dt>Hex</dt>
            <dd>
              <button type="button" className={s.valueBtn} onClick={() => copy("hex", w.hex)}>
                {w.hex}
              </button>
            </dd>
          </div>
          <div>
            <dt>Gamut</dt>
            <dd>{w.reduced ? `chroma ${w.target.c.toFixed(3)} reduced to ${w.srgb.c.toFixed(3)} for sRGB` : "fits sRGB as asked"}</dd>
          </div>
          <div>
            <dt>Display P3</dt>
            <dd>{w.p3Wider ? cssOklch(w.p3) : "no wider than sRGB here"}</dd>
          </div>
          <div>
            <dt>Contrast</dt>
            <dd className={s.inspContrast}>
              <span className={s.onChip} data-ground="white">
                <span className={s.onSample} style={{ color: w.hex }} aria-hidden="true">
                  Aa
                </span>
                {formatRatio(onWhite)}:1 on white, {verdict(onWhite).label}
              </span>
              <span className={s.onChip} data-ground="black">
                <span className={s.onSample} style={{ color: w.hex }} aria-hidden="true">
                  Aa
                </span>
                {formatRatio(onBlack)}:1 on black, {verdict(onBlack).label}
              </span>
            </dd>
          </div>
        </dl>
        <Status note={note} className={s.inspStatus} />
      </div>
      <GamutPlane scale={scale} index={index} name={name} />
    </div>
  );
}

/* ---------------- L–C slice: where the scale sits in the gamut ---------------- */

const PLANE_C = 0.37;
const PW_ = 120;
const PH_ = 150;

/** Lightness (up) against chroma (right) at one hue, painted with the real sRGB colours; P3-only colours are shown dimmed. */
function GamutPlane({ scale, index, name }: { scale: Scale; index: number; name: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const hue = +scale.seed.h.toFixed(1);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    const img = ctx.createImageData(PW_, PH_);
    for (let y = 0; y < PH_; y++) {
      const l = 1 - (y + 0.5) / PH_;
      for (let x = 0; x < PW_; x++) {
        const c = ((x + 0.5) / PW_) * PLANE_C;
        const lch = { l, c, h: hue };
        const i = (y * PW_ + x) * 4;
        if (inGamut(lch, "srgb")) {
          const [r, g, b2] = oklchToSrgb(lch);
          img.data[i] = Math.round(r * 255);
          img.data[i + 1] = Math.round(g * 255);
          img.data[i + 2] = Math.round(b2 * 255);
          img.data[i + 3] = 255;
        } else if (inGamut(lch, "p3")) {
          const [r, g, b2] = oklchToSrgb(mapToGamut(lch, "srgb"));
          img.data[i] = Math.round(r * 255);
          img.data[i + 1] = Math.round(g * 255);
          img.data[i + 2] = Math.round(b2 * 255);
          img.data[i + 3] = 92;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [hue]);

  const edge = (g: "srgb" | "p3") =>
    Array.from({ length: 41 }, (_, i) => {
      const l = i / 40;
      return `${i ? "L" : "M"}${((maxChroma(l, hue, g) / PLANE_C) * PW_).toFixed(2)} ${((1 - l) * PH_).toFixed(2)}`;
    }).join(" ");
  const X = (c: number) => (Math.min(c, PLANE_C) / PLANE_C) * PW_;
  const Y = (l: number) => (1 - l) * PH_;
  const sel = scale.swatches[index];
  const pulled = scale.swatches.filter((w) => w.reduced).length;

  return (
    <figure className={s.plane}>
      <div className={s.planeBox}>
        <canvas ref={ref} width={PW_} height={PH_} className={s.planeCanvas} aria-hidden="true" />
        <svg viewBox={`0 0 ${PW_} ${PH_}`} className={s.planeSvg} role="img" aria-label={`Lightness against chroma at hue ${hue} degrees. The ${name} scale's eleven steps are plotted; ${pulled} had their chroma reduced to fit sRGB. The solid line is the edge of sRGB, the dashed line the edge of Display P3.`}>
          <path d={edge("p3")} className={s.edgeP3} />
          <path d={edge("srgb")} className={s.edgeSrgb} />
          <polyline points={scale.swatches.map((w) => `${X(w.srgb.c).toFixed(2)},${Y(w.srgb.l).toFixed(2)}`).join(" ")} className={s.planeLine} />
          {scale.swatches.map((w) =>
            w.reduced ? <line key={`r${w.step}`} x1={X(w.target.c)} y1={Y(w.target.l)} x2={X(w.srgb.c)} y2={Y(w.srgb.l)} className={s.pull} /> : null,
          )}
          {scale.swatches.map((w) => (w.reduced ? <circle key={`t${w.step}`} cx={X(w.target.c)} cy={Y(w.target.l)} r="2" className={s.target} /> : null))}
          {scale.swatches.map((w) => (
            <circle key={w.step} cx={X(w.srgb.c)} cy={Y(w.srgb.l)} r={w === sel ? 5 : 3} className={w === sel ? s.dotOn : s.dot} style={{ fill: w.hex }} />
          ))}
        </svg>
      </div>
      <figcaption className={s.planeCap}>
        <span>L against C at h {hue}</span>
        <span className={s.planeKey}>
          <i className={s.keySolid} /> sRGB <i className={s.keyDash} /> P3
        </span>
      </figcaption>
    </figure>
  );
}

/* ---------------- Seed editor ---------------- */

function SeedEditor({ seed, canRemove, onPatch, onRemove }: { seed: Seed; canRemove: boolean; onPatch: (p: Partial<Seed>) => void; onRemove: () => void }) {
  const mapped = mapToGamut(seed, "srgb");
  const hex = toHex(oklchToSrgb(mapped));
  const [nameText, setNameText] = useState<string | null>(null);
  const gamut = gamutOf(seed);
  const cS = maxChroma(seed.l, seed.h, "srgb");
  const cP = maxChroma(seed.l, seed.h, "p3");
  const fromHex = (v: string) => {
    const o = hexToOklch(v);
    if (o) onPatch({ l: +o.l.toFixed(4), c: +o.c.toFixed(4), h: +(o.c < 1e-4 ? seed.h : o.h).toFixed(2) });
  };
  const steps = (f: (t: number) => Oklch) => Array.from({ length: 13 }, (_, i) => f(i / 12));
  const hexField = useHexDraft({ value: hex, valid: (t) => /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(t), commit: fromHex });

  return (
    <fieldset className={s.group}>
      <legend className={s.legend}>Selected seed</legend>
      <div className={s.twoCol}>
        <label className={s.field}>
          <span>Name</span>
          <input
            className={s.text}
            type="text"
            value={nameText ?? seed.name}
            maxLength={10}
            onChange={(e) => {
              setNameText(e.target.value);
              if (e.target.value.trim()) onPatch({ name: sanitiseName(e.target.value) });
            }}
            onBlur={() => setNameText(null)}
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <label className={s.field}>
          <span>Role in the preview</span>
          <select className={s.text} value={seed.role} onChange={(e) => onPatch({ role: e.target.value as RoleKey })}>
            {(Object.keys(ROLES) as RoleKey[]).map((k) => (
              <option key={k} value={k}>
                {ROLES[k]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className={s.hexRow}>
        <label className={s.field}>
          <span>sRGB hex</span>
          <input
            className={`${s.text} ${s.mono}`}
            type="text"
            value={hexField.text}
            onFocus={(e) => {
              hexField.onFocus();
              e.currentTarget.select();
            }}
            onBlur={hexField.onBlur}
            onChange={(e) => hexField.onChange(e.target.value)}
            onKeyDown={hexField.onKeyDown}
            maxLength={7}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={hexField.invalid || undefined}
            aria-describedby={hexField.invalid ? "seed-hex-error seed-gamut" : "seed-gamut"}
          />
        </label>
        <label className={s.picker} style={{ "--seed": hex } as CSSProperties}>
          <span className={b.sr}>Pick a colour (sRGB)</span>
          <input type="color" value={hex} onChange={(e) => fromHex(e.target.value)} />
        </label>
      </div>
      <p id="seed-hex-error" className={s.fieldError} aria-live="polite">
        {hexField.invalid ? `Not a colour. Enter 3 or 6 hex digits, such as #1965d8. Still using ${hex}.` : ""}
      </p>
      <Slider label="Lightness, L" value={seed.l} min={0} max={1} step={0.001} digits={4} thumb={hex} onChange={(v) => onPatch({ l: v })} track={trackOf(steps((t) => ({ l: t, c: seed.c, h: seed.h })))} />
      <Slider label="Chroma, C" value={seed.c} min={0} max={0.37} step={0.001} digits={4} thumb={hex} onChange={(v) => onPatch({ c: v })} track={trackOf(steps((t) => ({ l: seed.l, c: t * 0.37, h: seed.h })))} />
      <Slider label="Hue, h" value={seed.h} min={0} max={359.99} step={0.1} digits={2} unit="deg" thumb={hex} onChange={(v) => onPatch({ h: v })} track={trackOf(steps((t) => ({ l: seed.l, c: seed.c, h: t * 360 })))} />
      <p id="seed-gamut" className={s.gamut} data-gamut={gamut === "sRGB" ? "in" : "out"}>
        {gamut === "sRGB"
          ? `In sRGB. Largest chroma at this L and h: ${cS.toFixed(3)} in sRGB, ${cP.toFixed(3)} in Display P3.`
          : gamut === "Display P3"
            ? `Outside sRGB, inside Display P3. Hex and default values use chroma ${cS.toFixed(3)}; the P3 block keeps ${seed.c.toFixed(3)}.`
            : `Outside Display P3 too. Mapped to chroma ${cS.toFixed(3)} (sRGB) and ${cP.toFixed(3)} (P3), L and h unchanged.`}
      </p>
      <div className={s.row}>
        <button type="button" className={b.btnQuiet} disabled={!canRemove} onClick={onRemove}>
          Remove this seed
        </button>
        {inGamut(seed, "srgb") ? null : <span className={s.hint}>Swatch and hex show the sRGB-mapped seed</span>}
      </div>
    </fieldset>
  );
}

/* ---------------- Preview on an interface fragment ---------------- */

type RoleScales = { primary: Scale; neutral: Scale; success: Scale; warning: Scale; danger: Scale; fallbacks: string[] };

const FALLBACK: Record<"n" | "s" | "w" | "d", Seed> = {
  n: { name: "neutral", role: "n", l: 0.55, c: 0.012, h: 260 },
  s: { name: "success", role: "s", l: 0.5874, c: 0.1385, h: 152.2 },
  w: { name: "warning", role: "w", l: 0.7642, c: 0.1563, h: 72.4 },
  d: { name: "danger", role: "d", l: 0.5702, c: 0.2085, h: 27.1 },
};

function rolesOf(scales: Scale[]): RoleScales {
  const by = (r: RoleKey) => scales.find((x) => x.seed.role === r);
  const primary = by("p") ?? by("a") ?? scales[0];
  const settings = { light: 0.975, dark: 0.27, endChroma: 0.3, hueShift: 0, pin: true };
  const fallbacks: string[] = [];
  const pick = (r: "n" | "s" | "w" | "d", label: string) => {
    const f = by(r);
    if (f) return f;
    fallbacks.push(label);
    return buildScale(r === "n" ? { ...FALLBACK.n, h: primary.seed.h } : FALLBACK[r], settings);
  };
  return { primary, neutral: pick("n", "Neutral"), success: pick("s", "Success"), warning: pick("w", "Warning"), danger: pick("d", "Danger"), fallbacks };
}

type Mode = "light" | "dark";

function themeOf(r: RoleScales, mode: Mode) {
  const p = r.primary.swatches.map((w) => w.hex);
  const n = r.neutral.swatches.map((w) => w.hex);
  const hx = (sc: Scale) => sc.swatches.map((w) => w.hex);
  const L = mode === "light";
  const btn = L ? p[6] : p[4];
  const onBtn = contrastRatio(btn, "#ffffff") >= contrastRatio(btn, n[10]) ? "#ffffff" : n[10];
  const alert = (sc: Scale) => {
    const x = hx(sc);
    return L ? { bg: x[0], border: x[2], text: x[8], icon: x[6] } : { bg: x[10], border: x[8], text: x[2], icon: x[4] };
  };
  return {
    page: L ? n[0] : n[10],
    panel: L ? "#ffffff" : n[9],
    text: L ? n[9] : n[0],
    muted: L ? n[7] : n[3],
    border: L ? n[2] : n[8],
    field: n[5],
    btn,
    onBtn,
    link: L ? p[7] : p[3],
    focus: L ? p[5] : p[4],
    navBg: L ? p[0] : p[10],
    navText: L ? p[8] : p[2],
    success: alert(r.success),
    warning: alert(r.warning),
    danger: alert(r.danger),
    names: { p: L ? ["600", "700", "500"] : ["400", "300", "400"], n: L ? ["50", "900", "700", "200", "500"] : ["950", "50", "300", "800", "500"] },
  };
}

function Preview({ scales }: { scales: Scale[] }) {
  const roles = useMemo(() => rolesOf(scales), [scales]);
  return (
    <section className={s.previewSec} aria-labelledby="preview-title">
      <div className={s.sectionHead}>
        <h2 id="preview-title" className={s.h2}>
          On an interface
        </h2>
        <p className={s.hint}>
          Example data: a settings panel drawn only with your scales.
          {roles.fallbacks.length ? ` No seed has the ${roles.fallbacks.join(", ")} role, so the built-in example scale stands in.` : ""}
        </p>
      </div>
      <div className={s.previews}>
        {(["light", "dark"] as Mode[]).map((m) => (
          <Panel key={m} mode={m} roles={roles} />
        ))}
      </div>
    </section>
  );
}

function Panel({ mode, roles }: { mode: Mode; roles: RoleScales }) {
  const t = themeOf(roles, mode);
  const vars = {
    "--pv-page": t.page,
    "--pv-panel": t.panel,
    "--pv-text": t.text,
    "--pv-muted": t.muted,
    "--pv-border": t.border,
    "--pv-field": t.field,
    "--pv-btn": t.btn,
    "--pv-on-btn": t.onBtn,
    "--pv-link": t.link,
    "--pv-focus": t.focus,
    "--pv-nav-bg": t.navBg,
    "--pv-nav-text": t.navText,
  } as CSSProperties;
  const alertVars = (a: { bg: string; border: string; text: string; icon: string }) => ({ "--a-bg": a.bg, "--a-border": a.border, "--a-text": a.text, "--a-icon": a.icon }) as CSSProperties;
  const pName = roles.primary.seed.name;
  const nName = roles.neutral.seed.name;
  const checks: [string, string, string, number][] = [
    ["Body text on page", `${nName}-${t.names.n[1]} on ${nName}-${t.names.n[0]}`, "text", contrastRatio(t.text, t.page)],
    ["Secondary text on panel", `${nName}-${t.names.n[2]} on panel`, "text", contrastRatio(t.muted, t.panel)],
    ["Secondary text on page", `${nName}-${t.names.n[2]} on ${nName}-${t.names.n[0]}`, "text", contrastRatio(t.muted, t.page)],
    ["Button label on button", `${t.onBtn === "#ffffff" ? "white" : `${nName}-950`} on ${pName}-${t.names.p[0]}`, "text", contrastRatio(t.onBtn, t.btn)],
    ["Link on panel", `${pName}-${t.names.p[1]} on panel`, "text", contrastRatio(t.link, t.panel)],
    ["Success message", `${roles.success.seed.name} text on its background`, "text", contrastRatio(t.success.text, t.success.bg)],
    ["Warning message", `${roles.warning.seed.name} text on its background`, "text", contrastRatio(t.warning.text, t.warning.bg)],
    ["Danger message", `${roles.danger.seed.name} text on its background`, "text", contrastRatio(t.danger.text, t.danger.bg)],
    ["Field border on panel", `${nName}-${t.names.n[4]}, a component boundary`, "ui", contrastRatio(t.field, t.panel)],
    ["Focus ring on panel", `${pName}-${t.names.p[2]}, a non-text indicator`, "ui", contrastRatio(t.focus, t.panel)],
  ];
  return (
    <figure className={s.fragmentFig}>
      <div className={s.fragment} style={vars}>
        <div className={s.fBar}>
          <span className={s.fCrumb}>Workspace / Settings</span>
          <span className={s.fBadge}>{mode === "light" ? "Light" : "Dark"}</span>
        </div>
        <div className={s.fBody}>
          <div className={s.fNav}>
            <span>General</span>
            <span className={s.fNavOn}>Notifications</span>
            <span>Members</span>
            <span>Billing</span>
          </div>
          <div className={s.fMain}>
            <p className={s.fH}>Notifications</p>
            <p className={s.fMuted}>Choose what the team hears about, and where.</p>
            <p className={s.fAlert} style={alertVars(t.success)}>
              <span className={s.fIcon} aria-hidden="true" />
              Changes saved. New rules apply from the next message.
            </p>
            <div className={s.fToggles}>
              {[
                ["Weekly summary", true],
                ["Mentions and replies", true],
                ["Billing receipts", false],
              ].map(([label, on]) => (
                <span key={String(label)} className={s.fToggleRow}>
                  <span>{label}</span>
                  <span className={s.fToggle} data-on={on ? "1" : "0"}>
                    <span className={b.sr}>{on ? "on" : "off"}</span>
                  </span>
                </span>
              ))}
            </div>
            <span className={s.fFieldLabel}>Reply-to address</span>
            <span className={s.fField}>support@example.com</span>
            <p className={s.fAlert} style={alertVars(t.warning)}>
              <span className={s.fIcon} aria-hidden="true" />
              Two members have not confirmed their email address yet.
            </p>
            <p className={s.fAlert} style={alertVars(t.danger)}>
              <span className={s.fIcon} aria-hidden="true" />
              The chat connection failed. Reconnect it to resume alerts.
            </p>
            <div className={s.fActions}>
              <span className={s.fBtn}>Save changes</span>
              <span className={s.fBtnQuiet}>Cancel</span>
              <span className={s.fLink}>View the audit log</span>
            </div>
          </div>
        </div>
      </div>
      <figcaption className={s.fCap}>
        <table className={s.checks}>
          <caption className={s.checksCap}>{mode === "light" ? "Light" : "Dark"} theme: the pairs this panel uses (WCAG 2.2)</caption>
          <thead>
            <tr>
              <th scope="col">Pair</th>
              <th scope="col">Ratio</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody>
            {checks.map(([label, detail, kind, r]) => {
              const ok = kind === "ui" ? r >= 3 : r >= 4.5;
              return (
                <tr key={label}>
                  <th scope="row">
                    {label}
                    <span className={s.checkDetail}>{detail}</span>
                  </th>
                  <td className={s.mono}>{formatRatio(r)}:1</td>
                  <td>
                    <span className={s.verdict} data-pass={ok ? "1" : "0"}>
                      {kind === "ui" ? (ok ? "Passes 3:1 (1.4.11)" : "Below 3:1 (1.4.11)") : ok ? `Passes ${verdict(r).label}` : r >= 3 ? "Large text only" : "Fails"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </figcaption>
    </figure>
  );
}

/* ---------------- Contrast matrix ---------------- */

function Matrix({
  scales,
  names,
  fg,
  bg,
  min,
  onFg,
  onBg,
  onMin,
}: {
  scales: Scale[];
  names: string[];
  fg: number;
  bg: number;
  min: number;
  onFg: (v: number) => void;
  onBg: (v: number) => void;
  onMin: (v: number) => void;
}) {
  const rows = scales[Math.min(fg, scales.length - 1)].swatches.map((w) => ({ label: `${names[Math.min(fg, scales.length - 1)]}-${w.step}`, hex: w.hex }));
  const cols =
    bg < 0
      ? []
      : scales[Math.min(bg, scales.length - 1)].swatches.map((w) => ({ label: `${names[Math.min(bg, scales.length - 1)]}-${w.step}`, short: String(w.step), hex: w.hex }));
  const allCols = [...cols, { label: "white", short: "white", hex: "#ffffff" }, { label: "black", short: "black", hex: "#000000" }];
  let pass = 0;
  for (const r of rows) for (const c of allCols) if (contrastRatio(r.hex, c.hex) >= (min || 4.5)) pass++;
  return (
    <section className={s.section} aria-labelledby="matrix-title">
      <div className={s.sectionHead}>
        <h2 id="matrix-title" className={s.h2}>
          Contrast matrix
        </h2>
        <div className={s.matrixControls}>
          <label className={s.field}>
            <span>Text (rows)</span>
            <select className={s.text} value={fg} onChange={(e) => onFg(Number(e.target.value))}>
              {names.map((n, i) => (
                <option key={i} value={i}>
                  {n}
                </option>
              ))}
            </select>
          </label>
          <label className={s.field}>
            <span>Background (columns)</span>
            <select className={s.text} value={bg} onChange={(e) => onBg(Number(e.target.value))}>
              {names.map((n, i) => (
                <option key={i} value={i}>
                  {n}
                </option>
              ))}
              <option value={-1}>White and black only</option>
            </select>
          </label>
          <label className={s.field}>
            <span>Emphasise pairs that reach</span>
            <select className={s.text} value={min} onChange={(e) => onMin(Number(e.target.value))}>
              <option value={0}>Show all equally</option>
              <option value={3}>3:1, AA large text</option>
              <option value={4.5}>4.5:1, AA</option>
              <option value={7}>7:1, AAA</option>
            </select>
          </label>
        </div>
      </div>
      <p className={s.hint} aria-live="polite">
        {pass} of {rows.length * allCols.length} pairs reach {min || 4.5}:1. Ratios are WCAG 2.2 contrast ratios of the hex values, truncated to two decimals, never rounded up.
      </p>
      <div className={s.matrixWrap} role="region" aria-label="Contrast table, scrolls sideways on small screens" tabIndex={0}>
        <table className={s.matrix}>
          <caption className={b.sr}>
            WCAG 2.2 contrast of {rows[0]?.label.replace(/-\d+$/, "")} text against {bg < 0 ? "white and black" : allCols[0]?.label.replace(/-\d+$/, "")} backgrounds. Each cell gives the ratio and the highest level reached: AAA (7:1), AA (4.5:1, which is also AAA for large text), AA large (3:1) or Fail.
          </caption>
          <thead>
            <tr>
              <th scope="col" className={s.corner}>
                text ↓ · background →
              </th>
              {allCols.map((c) => (
                <th key={c.label} scope="col" abbr={c.label}>
                  <span className={s.colChip} style={{ background: c.hex }} aria-hidden="true" />
                  {c.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">
                  <span className={s.colChip} style={{ background: r.hex }} aria-hidden="true" />
                  {r.label}
                </th>
                {allCols.map((c) => {
                  const ratio = contrastRatio(r.hex, c.hex);
                  const v = verdict(ratio);
                  const dim = min > 0 && ratio < min;
                  return (
                    <td key={c.label} data-dim={dim ? "1" : "0"}>
                      {/* The specimen is drawn by CSS (::before) on purpose: it shows failing pairs as they look. */}
                      <span className={s.sample} style={{ background: c.hex, color: r.hex }} aria-hidden="true" />
                      <span className={s.ratio}>{formatRatio(ratio)}</span>
                      <span className={s.level} data-pass={v.aaNormal ? "1" : "0"}>
                        {v.label}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
