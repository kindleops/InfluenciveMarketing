import s from "./ambient.module.css";

/*
 * The hero's light for the industry hubs that draw their own (the
 * definition's `ambient`). Each is a real source in a real room, at that
 * industry's temperature, thrown across the wall behind the stage and
 * drifting very slowly; nothing glows for its own sake. Reduced motion
 * holds it still.
 *
 *  - glass:    a curtain wall's mullions at dusk, long vertical bars (an office floor).
 *  - blinds:   late sun through venetian blinds, low across the wall (a partner's office).
 *  - dusk:     a wide picture window at blue hour, its panes on the far wall (a house for sale).
 *  - hall:     a natatorium's high row of windows, tall and cool (a swim school).
 *  - daylight: north light through a frosted clerestory (a treatment room).
 */
export type AmbientKind = "glass" | "blinds" | "dusk" | "hall" | "daylight";

const COUNT: Record<AmbientKind, number> = { glass: 7, blinds: 11, dusk: 6, hall: 5, daylight: 3 };

export function Ambient({ kind }: { kind: AmbientKind }) {
  return (
    <div className={s.room} data-kind={kind}>
      <div className={s.panes}>
        {Array.from({ length: COUNT[kind] }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    </div>
  );
}
