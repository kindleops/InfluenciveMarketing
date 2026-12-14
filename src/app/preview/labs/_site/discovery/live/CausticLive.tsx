"use client";

import { useState } from "react";
import { CausticField } from "@/labs/ui/caustic-field/CausticField";
import s from "./live.module.css";

/* U3 in place: the shipped WebGL caustic field behind type. The gallery only
   mounts it while the plate is on screen (and never under reduced motion, where
   the plate shows its capture), so it holds no GPU context when scrolled away.
   "Another surface" draws a new water surface (a new seed). */

const SURFACES = [
  { seed: 7, light: "#f2e7cf" },
  { seed: 311, light: "#bfe3ff" },
  { seed: 42, light: "#ffcf9a" },
];

export default function CausticLive() {
  const [i, setI] = useState(0);
  const sf = SURFACES[i % SURFACES.length];
  return (
    <div className={s.causticStage}>
      <CausticField className={s.causticField} ink="#07090b" light={sf.light} scale={300} speed={0.35} intensity={1} focus={2.4} dispersion={0.12} seed={sf.seed} fps={30} />
      <div className={s.causticCopy} aria-hidden="true">
        <p className={s.causticKicker}>Brinehall Baths · fictional brand · example composition</p>
        <p className={s.causticHead}>The pools open at six</p>
      </div>
      <div className={s.liveBar}>
        <span className={s.liveHint}>Surface {i % SURFACES.length + 1} of {SURFACES.length}</span>
        <button type="button" className={s.liveBtn} onClick={() => setI((n) => n + 1)}>
          Another surface
        </button>
      </div>
    </div>
  );
}
