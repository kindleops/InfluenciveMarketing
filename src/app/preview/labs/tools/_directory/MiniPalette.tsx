"use client";

/* MIT licence · Copyright (c) 2026 Ascervon
   T1 in miniature: one seed, the real scale builder and contrast maths from
   src/labs/tools/oklch-palette, and the same hand-offs as the full tool. */

import { useMemo, useState } from "react";
import { contrastRatio, cssOklch, formatRatio, mapToGamut, oklchToSrgb, toHex, verdict, type Oklch } from "@/labs/tools/oklch-palette/color";
import { buildScale, encodeSeeds, type Seed } from "@/labs/tools/oklch-palette/palette";
import { KITS, brandRoles, kitImportHref } from "@/labs/tools/oklch-palette/handoff";
import { Slider } from "../../_site/tool-bench/fields";
import d from "./directory.module.css";

const SETTINGS = { light: 0.975, dark: 0.27, endChroma: 0.3, hueShift: 0, pin: true };
const track = (f: (t: number) => Oklch) => `linear-gradient(90deg, ${Array.from({ length: 13 }, (_, i) => toHex(oklchToSrgb(mapToGamut(f(i / 12), "srgb")))).join(", ")})`;
const ink = (hex: string) => (contrastRatio(hex, "#ffffff") >= contrastRatio(hex, "#000000") ? "#ffffff" : "#000000");

export function MiniPalette() {
  const [h, setH] = useState(266.2);
  const [c, setC] = useState(0.2378);
  const [l, setL] = useState(0.5302);
  const seed: Seed = useMemo(() => ({ name: "brand", role: "p", l, c, h }), [l, c, h]);
  const scale = useMemo(() => buildScale(seed, SETTINGS), [seed]);
  const roles = useMemo(() => brandRoles([scale], ["brand"], SETTINGS), [scale]);
  const sw = scale.swatches;
  const seedSw = sw[scale.seedIndex];
  const reduced = sw.filter((w) => w.reduced).length;
  const body = contrastRatio(sw[9].hex, sw[0].hex);
  const onWhite = contrastRatio(seedSw.hex, "#ffffff");
  const toolHref = `/preview/labs/tools/oklch-palette?seeds=${encodeURIComponent(encodeSeeds([seed]))}`;

  return (
    <div className={d.mini}>
      <ol className={d.strip} aria-label={`Scale from seed ${cssOklch(seedSw.srgb)}`}>
        {sw.map((w) => (
          <li key={w.step} className={d.stripStep} style={{ background: w.hex, color: ink(w.hex) }} data-seed={w.isSeed ? "" : undefined}>
            <span className={d.stripNum}>{w.step}</span>
            <span className={d.stripHex}>{w.hex}</span>
            {w.isSeed ? <span className={d.stripMark}>seed</span> : null}
          </li>
        ))}
      </ol>
      <div className={d.miniControls}>
        <Slider label="Hue" value={h} min={0} max={359.9} step={0.1} digits={1} unit="deg" onChange={setH} track={track((t) => ({ l, c, h: t * 360 }))} />
        <Slider label="Chroma" value={c} min={0} max={0.37} step={0.001} digits={3} onChange={setC} track={track((t) => ({ l, c: t * 0.37, h }))} />
        <Slider label="Lightness of the seed" value={l} min={0.3} max={0.85} step={0.001} digits={3} onChange={setL} track={track((t) => ({ l: 0.3 + t * 0.55, c, h }))} />
      </div>
      <dl className={d.readout}>
        <div>
          <dt>Seed, step {seedSw.step}</dt>
          <dd>
            <code>{seedSw.hex}</code>
          </dd>
        </div>
        <div>
          <dt>900 on 50, body text</dt>
          <dd>
            {formatRatio(body)}:1 <Verdict ratio={body} />
          </dd>
        </div>
        <div>
          <dt>Seed on white</dt>
          <dd>
            {formatRatio(onWhite)}:1 <Verdict ratio={onWhite} />
          </dd>
        </div>
        <div>
          <dt>sRGB gamut</dt>
          <dd>{reduced ? `${reduced} of 11 steps mapped in` : "all 11 steps fit"}</dd>
        </div>
      </dl>
      <div className={d.miniActions}>
        <a className={d.btn} href={toolHref}>
          Open the tool with this seed
        </a>
        {KITS.map((k) => (
          <a key={k.id} className={d.btnQuiet} href={kitImportHref(k.id, roles)}>
            Try it on {k.title}
          </a>
        ))}
      </div>
    </div>
  );
}

function Verdict({ ratio }: { ratio: number }) {
  const v = verdict(ratio);
  return (
    <span className={d.verdict} data-pass={v.label === "Fail" ? undefined : ""}>
      {v.label}
    </span>
  );
}
