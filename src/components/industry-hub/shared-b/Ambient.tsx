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
 *  - pool:     light off the water, its caustic net moving on the ceiling (a pool hall).
 *  - daylight: north light through a frosted clerestory (a treatment room).
 */
export type AmbientKind = "glass" | "blinds" | "dusk" | "pool" | "daylight";

const COUNT: Record<AmbientKind, number> = { glass: 7, blinds: 11, dusk: 6, pool: 0, daylight: 3 };

export function Ambient({ kind }: { kind: AmbientKind }) {
  return (
    <div className={s.room} data-kind={kind}>
      {kind === "pool" ? (
        <svg className={s.caustic} viewBox="0 0 800 400" preserveAspectRatio="none">
          <filter id="hub-caustic" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves="2" seed="7">
              <animate attributeName="baseFrequency" dur="24s" values="0.012 0.03;0.014 0.026;0.012 0.03" repeatCount="indefinite" />
            </feTurbulence>
            <feColorMatrix values="0 0 0 0 0.72  0 0 0 0 0.9  0 0 0 0 0.92  0 0 0 -9 5.2" />
          </filter>
          <rect width="800" height="400" filter="url(#hub-caustic)" />
        </svg>
      ) : (
        <div className={s.panes}>
          {Array.from({ length: COUNT[kind] }, (_, i) => (
            <span key={i} />
          ))}
        </div>
      )}
    </div>
  );
}
