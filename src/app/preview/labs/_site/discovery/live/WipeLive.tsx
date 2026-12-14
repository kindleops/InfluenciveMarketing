"use client";

import type { CSSProperties } from "react";
import { WipeComparator } from "@/labs/ui/wipe-comparator/WipeComparator";
import { Hoarding } from "@/labs/kits/fenwright/applications";
import { DEFAULT_STATE, PRESETS, tokensFrom } from "@/labs/kits/fenwright/kit";
import { cssVars } from "@/labs/sites/fenwright/tokens";
import s from "./live.module.css";

/* U17 in place, comparing two credible states of one artefact: the Fenwright
   site hoarding (from the brand kit K3) in the kit's Survey palette (the
   identity as drawn, for print) and its Night sheet palette (ink as the
   ground, for screens and signs). Fictional brand. */

const FONTS = { "--fw-sans": "var(--l-archivo), Archivo, 'Arial Narrow', sans-serif", "--fw-serif": "var(--l-newsreader), Newsreader, Georgia, serif" };

function varsFor(id: string): CSSProperties {
  const preset = PRESETS.find((p) => p.id === id) ?? PRESETS[0];
  return { ...cssVars(tokensFrom({ ...DEFAULT_STATE, ...preset.state })), ...FONTS } as CSSProperties;
}

const SURVEY = varsFor("survey");
const NIGHT = varsFor("night");

export default function WipeLive() {
  return (
    <div className={s.wipeStage}>
      <WipeComparator
        className={s.wipe}
        aspectRatio="2 / 1"
        label="Compare the Fenwright hoarding on paper and on a night sheet"
        beforeLabel="Survey"
        afterLabel="Night sheet"
        defaultValue={52}
        before={
          <div className={s.wipeSide} style={SURVEY}>
            <Hoarding wdth={DEFAULT_STATE.w} pen={DEFAULT_STATE.pen} id="gal-wipe-survey" />
          </div>
        }
        after={
          <div className={s.wipeSide} style={NIGHT}>
            <Hoarding wdth={DEFAULT_STATE.w} pen={DEFAULT_STATE.pen} id="gal-wipe-night" />
          </div>
        }
      />
    </div>
  );
}
