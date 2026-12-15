/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * A drawing plate: the drawing on its sheet, with a strip title block
 * underneath (number, title, scale, revision). On narrow screens a detailed
 * drawing keeps a legible scale and pans sideways inside its frame, the way
 * you would slide a sheet across a table, instead of shrinking to nothing. */

import { Drawing, type Palette } from "../drawing/svg";
import type { View } from "../drawing/views";
import s from "../site.module.css";

export type PlateProps = {
  view: View;
  id: string;
  no: string;
  title: string;
  label: string;
  rev?: string;
  /** Minimum drawing width in px before it pans (0 = always fit). */
  minWidth?: number;
  motion?: "assemble";
  palette?: Palette;
  className?: string;
};

export function Plate({ view, id, no, title, label, rev = "A", minWidth = 0, motion, palette, className }: PlateProps) {
  return (
    <figure className={`${s.plate} ${className ?? ""}`}>
      <div className={minWidth ? s.platePan : undefined} tabIndex={minWidth ? 0 : undefined} role={minWidth ? "group" : undefined} aria-label={minWidth ? `${title}: scrolls sideways on small screens` : undefined}>
        <div className={`${s.plateSheet} ${s.plateDrawing}`} style={minWidth ? ({ "--plate-min": `${minWidth}px` } as React.CSSProperties) : undefined}>
          <Drawing view={view} id={id} label={label} motion={motion} palette={palette} />
        </div>
      </div>
      <figcaption>
        <dl className={s.plateCaption}>
          <div>
            <dt>Drawing</dt>
            <dd className={s.plateTitle}>{title}</dd>
          </div>
          <div>
            <dt>No.</dt>
            <dd>{no}</dd>
          </div>
          <div>
            <dt>Scale</dt>
            <dd>{view.scaleNote === "NTS" ? "Not to scale" : `${view.scaleNote} at A1`}</dd>
          </div>
          <div>
            <dt>Rev</dt>
            <dd>{rev}</dd>
          </div>
        </dl>
        {minWidth ? (
          <p className={`${s.label} ${s.panHint}`} aria-hidden="true">
            Slide sideways to see the whole sheet
          </p>
        ) : null}
      </figcaption>
    </figure>
  );
}
