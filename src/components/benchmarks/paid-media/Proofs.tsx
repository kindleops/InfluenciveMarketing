import { HESPER } from "./artwork";
import t from "./table.module.css";

/*
 * Next round's printed proofs, lying under the board: a contact sheet of
 * Hesper story and feed cuts. Only its top edge and right-hand column show
 * past the board, so it is drawn as flat printed blocks, not full artwork.
 */
const FRAMES: { ground: string; sun?: string; band: string }[] = [
  { ground: HESPER.orange, sun: HESPER.yuzu, band: HESPER.orangeDeep },
  { ground: HESPER.dusk, sun: HESPER.orange, band: "#1f0f22" },
  { ground: HESPER.pinkPale, sun: HESPER.pink, band: HESPER.dusk },
  { ground: HESPER.yuzuPale, band: HESPER.dusk },
  { ground: HESPER.dusk, sun: HESPER.yuzu, band: "#1f0f22" },
  { ground: HESPER.orange, sun: HESPER.pinkPale, band: HESPER.orangeDeep },
  { ground: HESPER.yuzu, sun: HESPER.orange, band: HESPER.dusk },
  { ground: HESPER.pink, sun: HESPER.cream, band: HESPER.dusk },
];

export function Proofs() {
  return (
    <div className={t.sheet}>
      <p className={t.sheetHead}>
        <span className={t.sheetMark}>HESPER</span>
        <span>Proofs, week 7</span>
      </p>
      <div className={t.frames}>
        {[...FRAMES, ...FRAMES.slice(3), ...FRAMES.slice(0, 5)].map((f, i) => (
          <span key={i} className={t.print} style={{ background: f.ground }}>
            {f.sun && <i style={{ background: f.sun }} />}
            <b style={{ background: f.band }} />
          </span>
        ))}
      </div>
    </div>
  );
}
