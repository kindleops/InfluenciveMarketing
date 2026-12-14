"use client";

import Link from "next/link";
import { useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { MarkG, SocialSquare, WordG } from "@/labs/kits/fenwright/applications";
import { DEFAULT_STATE as FW_DEFAULT, PRESETS as FW_PRESETS, tokensFrom } from "@/labs/kits/fenwright/kit";
import { cssVars } from "@/labs/sites/fenwright/tokens";
import { DEFAULTS as HV_DEFAULTS, FICTIONAL_LINE, PRESETS as HV_PRESETS, derivePalette, fonts, type KitConfig } from "@/labs/kits/halvarre/brand";
import { cartonFront, ctx, frame, lightStudy } from "@/labs/kits/halvarre/art";
import { lockupSvg } from "@/labs/kits/halvarre/marks";
import { rovingIndex } from "@/labs/lib/ascervon-motion";
import s from "./brand.module.css";

/* An interactive brand preview built from the kits' own code: the real marks,
   palettes, presets and applications of Fenwright (K3) and Halvarre (K5),
   not screenshots. Switch brand and palette; the link opens the full kit with
   the same palette applied. Both brands are fictional, and say so. */

type BrandId = "fenwright" | "halvarre";

const FW_FONTS = { "--fw-sans": "var(--l-archivo), Archivo, 'Arial Narrow', sans-serif", "--fw-serif": "var(--l-newsreader), Newsreader, Georgia, serif" };

function Fenwright({ preset, compact }: { preset: string; compact?: boolean }) {
  const p = FW_PRESETS.find((x) => x.id === preset) ?? FW_PRESETS[0];
  const state = { ...FW_DEFAULT, ...p.state };
  const t = tokensFrom(state);
  const style = { ...cssVars(t), ...FW_FONTS, "--b-paper": t.paper, "--b-ink": t.ink, "--b-accent": t.accent, "--b-line": `${t.ink}40` } as CSSProperties;
  const swatches = [
    { name: "Paper", hex: t.paper },
    { name: "Ink", hex: t.ink },
    { name: "Survey red", hex: t.accent },
    { name: "Concrete", hex: t.concrete },
    { name: "Graphite", hex: t.graphite },
  ];
  return (
    <div className={s.sheet} style={style} data-brand="fenwright" data-compact={compact ? "" : undefined}>
      <div className={s.identity}>
        <svg viewBox="0 0 400 96" className={s.lockup} role="img" aria-label="Fenwright mark and wordmark">
          <MarkG x={0} y={8} size={80} pen={2.6} />
          <WordG x={104} y={28} cap={40} wdth={state.w} pen={state.pen} />
        </svg>
        <p className={s.fwLine}>Drawn to be built.</p>
        {compact ? null : <Swatches list={swatches} />}
      </div>
      {compact ? null : (
        <div className={s.application}>
          <SocialSquare wdth={state.w} pen={state.pen} id="home-fw-social" />
          <p className={s.appCaption}>Social post, 1080 square: the Four Yards plan. From the kit&rsquo;s applications.</p>
        </div>
      )}
    </div>
  );
}

function Halvarre({ preset, compact }: { preset: string; compact?: boolean }) {
  const p = HV_PRESETS.find((x) => x.id === preset) ?? HV_PRESETS[0];
  const cfg: KitConfig = { ...HV_DEFAULTS, ink: p.ink, paper: p.paper, accent: p.accent, board: p.board };
  const pal = derivePalette(cfg);
  const c = ctx(cfg, pal, fonts(cfg, "page"));
  const lockup = lockupSvg(pal.ink, pal.accent);
  const art = compact ? "" : frame(240, 200, lightStudy(c, `home-hv-${p.id}`, -0.55, p.id === "polar" ? "blue" : "morning"), `Halvarre light study, ${p.name}`);
  const carton = compact ? "" : frame(40, 120, `<rect width="40" height="120" fill="${pal.board}"/>${cartonFront(c)}`, `Halvarre carton front, ${p.name}`);
  const style = { "--b-paper": pal.paper, "--b-ink": pal.ink, "--b-accent": pal.accent, "--b-line": `${pal.ink}40` } as CSSProperties;
  return (
    <div className={s.sheet} style={style} data-brand="halvarre" data-compact={compact ? "" : undefined}>
      <div className={s.identity}>
        <div className={s.hvLockup} dangerouslySetInnerHTML={{ __html: lockup }} />
        <p className={s.hvLine}>Cold light, few ingredients.</p>
        {compact ? null : <Swatches list={pal.roles.slice(0, 5).map((r) => ({ name: r.name, hex: r.hex }))} />}
      </div>
      {compact ? null : (
        <div className={s.hvApps}>
          <div className={s.hvStudy} dangerouslySetInnerHTML={{ __html: art }} />
          <div className={s.hvCarton} dangerouslySetInnerHTML={{ __html: carton }} />
          <p className={s.appCaption}>A light study and the carton front, drawn by the kit from this palette.</p>
        </div>
      )}
    </div>
  );
}

function Swatches({ list }: { list: { name: string; hex: string }[] }) {
  return (
    <ul className={s.swatches}>
      {list.map((w) => (
        <li key={w.name}>
          <span className={s.chip} style={{ background: w.hex }} />
          <span className={s.swName}>{w.name}</span>
          <code className={s.swHex}>{w.hex.toLowerCase()}</code>
        </li>
      ))}
    </ul>
  );
}

function kitHref(brand: BrandId, preset: string): string {
  if (brand === "fenwright") {
    const p = FW_PRESETS.find((x) => x.id === preset);
    if (!p || p.id === FW_PRESETS[0].id) return "/preview/labs/kits/fenwright";
    return `/preview/labs/kits/fenwright?${new URLSearchParams({ p: p.state.p, i: p.state.i, a: p.state.a, c: p.state.c })}`;
  }
  const p = HV_PRESETS.find((x) => x.id === preset);
  if (!p || p.id === HV_PRESETS[0].id) return "/preview/labs/kits/halvarre";
  return `/preview/labs/kits/halvarre?${new URLSearchParams({ ink: p.ink, paper: p.paper, accent: p.accent, board: p.board })}`;
}

/** A radio group of palette presets (arrow keys move, as for native radios). */
function Presets({ brand, value, onChange }: { brand: BrandId; value: string; onChange: (v: string) => void }) {
  const list = brand === "fenwright" ? FW_PRESETS.map((p) => ({ id: p.id, name: p.name, note: p.note, dots: [p.state.p, p.state.i, p.state.a] })) : HV_PRESETS.map((p) => ({ id: p.id, name: p.name, note: p.note, dots: [p.paper, p.ink, p.accent] }));
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const key = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = list.findIndex((p) => p.id === value);
    const n = rovingIndex(e.key, i, list.length);
    if (n < 0) return;
    e.preventDefault();
    onChange(list[n].id);
    box.current?.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };
  return (
    <div className={s.presets}>
      <p id={id} className={s.presetsLabel}>
        Palette
      </p>
      <div ref={box} role="radiogroup" aria-labelledby={id} className={s.presetList} onKeyDown={key}>
        {list.map((p) => (
          <button key={p.id} type="button" role="radio" aria-checked={value === p.id} tabIndex={value === p.id ? 0 : -1} className={s.preset} onClick={() => onChange(p.id)}>
            <span className={s.dots} aria-hidden="true">
              {p.dots.map((d, i) => (
                <span key={i} style={{ background: `#${d.replace(/^#/, "")}` }} />
              ))}
            </span>
            <span className={s.presetName}>{p.name}</span>
            <span className={s.presetNote}>{p.note}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/** The gallery's brand plate: the live identity of one kit, with its palette presets. */
export function BrandPlate({ brand }: { brand: BrandId }) {
  const [preset, setPreset] = useState(brand === "fenwright" ? FW_PRESETS[0].id : HV_PRESETS[0].id);
  return (
    <div className={s.plate}>
      {brand === "fenwright" ? <Fenwright preset={preset} compact /> : <Halvarre preset={preset} compact />}
      <div className={s.plateBar}>
        <Presets brand={brand} value={preset} onChange={setPreset} />
      </div>
    </div>
  );
}

export default function BrandPreview() {
  const [brand, setBrand] = useState<BrandId>("fenwright");
  const [fw, setFw] = useState(FW_PRESETS[0].id);
  const [hv, setHv] = useState(HV_PRESETS[0].id);
  const [dir, setDir] = useState<"l" | "r">("r");
  const tabs: { id: BrandId; label: string; line: string }[] = [
    { id: "fenwright", label: "Fenwright", line: "Architecture practice · K3" },
    { id: "halvarre", label: "Halvarre", line: "Skincare from the north · K5" },
  ];
  const base = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pick = (b: BrandId) => {
    if (b === brand) return;
    setDir(b === "halvarre" ? "r" : "l");
    setBrand(b);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.findIndex((t) => t.id === brand);
    const n = rovingIndex(e.key, i, tabs.length, "horizontal");
    if (n < 0) return;
    e.preventDefault();
    pick(tabs[n].id);
    tabRefs.current[n]?.focus();
  };
  const preset = brand === "fenwright" ? fw : hv;
  const presetName = brand === "fenwright" ? FW_PRESETS.find((p) => p.id === fw)?.name : HV_PRESETS.find((p) => p.id === hv)?.name;

  return (
    <div className={s.preview}>
      <div className={s.head}>
        <div role="tablist" aria-label="Brand" className={s.tabs} onKeyDown={onKey}>
          {tabs.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${base}-tab-${t.id}`}
              aria-selected={brand === t.id}
              aria-controls={`${base}-panel`}
              tabIndex={brand === t.id ? 0 : -1}
              className={s.tab}
              onClick={() => pick(t.id)}
            >
              <span className={s.tabName} data-brand={t.id}>
                {t.label}
              </span>
              <span className={s.tabLine}>{t.line}</span>
            </button>
          ))}
        </div>
        <Presets brand={brand} value={preset} onChange={brand === "fenwright" ? setFw : setHv} />
      </div>
      <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${brand}`} className={s.panel}>
        <div key={brand} className={s.reveal} data-dir={dir}>
          {brand === "fenwright" ? <Fenwright preset={fw} /> : <Halvarre preset={hv} />}
        </div>
      </div>
      <div className={s.foot}>
        <p className={s.notice}>{FICTIONAL_LINE}. Marks, palettes and applications are drawn live by each kit&rsquo;s own code.</p>
        <Link href={kitHref(brand, preset)} className={s.open}>
          Open the {brand === "fenwright" ? "Fenwright" : "Halvarre"} kit{presetName && preset !== (brand === "fenwright" ? FW_PRESETS[0].id : HV_PRESETS[0].id) ? ` in ${presetName}` : ""}
        </Link>
      </div>
    </div>
  );
}
