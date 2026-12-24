import { Fragment, type CSSProperties } from "react";
import { MARKET_GEO } from "@/content/geo";
import { MARKET_WINDOWS } from "./marketWindows";
import { ZoneClock } from "./ZoneClock";
import { curly } from "./typeset";
import s from "./market.module.css";

const coord = (v: number, p: string, n: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? p : n}`;
const at = ([x, y]: [number, number]) => ({ left: `${x}%`, top: `${y}%` }) as CSSProperties;

/*
 * A market page's masthead figure: the market on a light card. A window of
 * the map framed for this metro (land as a dot grid, state lines, the
 * coast), the city marked and three of the places the page covers named.
 * Server-rendered and complete as sent; only the clock is live.
 */
export function MarketPlate({ slug, city, code, timeZone, covers }: { slug: string; city: string; code: string; timeZone: string; covers: string[] }) {
  const g = MARKET_GEO[slug];
  const w = MARKET_WINDOWS[slug];
  // "Washington, D.C." already names its district.
  const title = city.includes(code) || city.endsWith("D.C.") ? city : `${city}, ${code}`;
  const [x0, y0, W, H] = w?.view ?? [0, 0, 1, 1];
  return (
    <figure className={s.card} aria-label={`${city} and the area this page covers`}>
      <div className={s.bar}>
        <span className={s.barTitle}>{title}</span>
      </div>
      {w && (
        <div className={s.map}>
          <svg viewBox={w.view.join(" ")} aria-hidden="true">
            <path d={w.coast} className={s.coast} />
            <g transform={`translate(${x0} ${y0}) scale(${w.step})`}>
              <path d={w.dots} className={s.dots} />
            </g>
            <path d={w.borders} className={s.borders} />
            {w.places.map((p) => (
              <circle key={p.name} cx={x0 + (p.at[0] / 100) * W} cy={y0 + (p.at[1] / 100) * H} r={W * 0.011} className={s.place} />
            ))}
            <circle cx={x0 + (w.pin.at[0] / 100) * W} cy={y0 + (w.pin.at[1] / 100) * H} r={W * 0.034} className={s.ring} />
            <circle cx={x0 + (w.pin.at[0] / 100) * W} cy={y0 + (w.pin.at[1] / 100) * H} r={W * 0.013} className={s.pin} />
          </svg>
          <span className={`${s.label} ${s.pinLabel}`} data-side={w.pin.side} style={at(w.pin.at)}>
            {w.pin.name}
          </span>
          {w.places.map((p) => (
            <span key={p.name} className={s.label} data-side={p.side} style={at(p.at)}>
              {p.name}
            </span>
          ))}
        </div>
      )}
      <dl className={s.facts}>
        <div>
          <dt>Local time</dt>
          <dd>{g ? <ZoneClock tz={g.tz} zone={timeZone} className={s.time} /> : timeZone}</dd>
        </div>
        {w && (
          <div>
            <dt>{w.pin.name}</dt>
            <dd className={s.coords}>
              {coord(w.pin.lat, "N", "S")}, {coord(w.pin.lon, "E", "W")}
            </dd>
          </div>
        )}
        <div className={s.wide}>
          <dt>This page covers</dt>
          <dd>
            {covers.map((c, i) => (
              <Fragment key={c}>
                {i > 0 && " "}
                <span className={s.covers}>
                  {curly(c)}
                  {i < covers.length - 1 ? " ·" : ""}
                </span>
              </Fragment>
            ))}
          </dd>
        </div>
      </dl>
    </figure>
  );
}
