import { LocalTime } from "@/components/markets/LocalTime";
import { MARKET_GEO } from "@/content/geo";
import { MARKET_REGIONS } from "@/content/geo-regions";
import s from "./market.module.css";

const coord = (v: number, p: string, n: string) => `${Math.abs(v).toFixed(2)}° ${v >= 0 ? p : n}`;

/*
 * A market page's masthead figure: the market on a light card. Its window
 * of the national dot map with the city marked, the time there now, and
 * the places the page covers. Server-rendered; only the clock is live.
 */
export function MarketPlate({ slug, city, code, timeZone, covers }: { slug: string; city: string; code: string; timeZone: string; covers: string[] }) {
  const g = MARKET_GEO[slug];
  const r = MARKET_REGIONS[slug];
  return (
    <figure className={s.card} aria-label={`${city} and the area this page covers`}>
      <div className={s.bar}>
        <span className={s.barTitle}>
          {city}, {code}
        </span>
        {g && (
          <span className={s.barMeta}>
            Local time <LocalTime tz={g.tz} className={s.time} />
          </span>
        )}
      </div>
      {g && r && (
        <svg className={s.map} viewBox={r.view.join(" ")} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d={r.d} className={s.dots} />
          <circle cx={g.x} cy={g.y} r={14} className={s.ring} />
          <circle cx={g.x} cy={g.y} r={5} className={s.pin} />
          <text x={g.x + 20} y={g.y + 5} className={s.label}>
            {city.split(/[–,]/)[0]}
          </text>
        </svg>
      )}
      <dl className={s.facts}>
        <div>
          <dt>Time zone</dt>
          <dd>{timeZone}</dd>
        </div>
        {g && (
          <div>
            <dt>Coordinates</dt>
            <dd>
              {coord(g.lat, "N", "S")}, {coord(g.lon, "E", "W")}
            </dd>
          </div>
        )}
        <div className={s.wide}>
          <dt>This page covers</dt>
          <dd>{covers.join(" · ")}</dd>
        </div>
      </dl>
    </figure>
  );
}
