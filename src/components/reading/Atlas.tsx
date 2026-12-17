"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LocalTime } from "@/components/markets/LocalTime";
import s from "./atlas.module.css";

export type AtlasMarket = { slug: string; city: string; code: string; area: string; tz: string; x: number; y: number; sectors: string[]; href: string };

/*
 * The markets index: a dot map of the US on a light card, and every market
 * by region with its local time. Pointing at a market in the list marks it
 * on the map, and the other way round. The list holds the links; the map
 * is a picture of the same places.
 */
export function Atlas({ dots, view, markets, areas }: { dots: string; view: { w: number; h: number }; markets: AtlasMarket[]; areas: string[] }) {
  const [active, setActive] = useState<string | null>(null);
  const router = useRouter();
  const on = markets.find((m) => m.slug === active);
  return (
    <div className={s.atlas}>
      <div className={s.card}>
        <div className={s.bar}>
          <span className={s.barTitle}>United States</span>
          <span className={s.barMeta}>{on ? `${on.city}, ${on.code}` : `${markets.length} markets`}</span>
        </div>
        <svg className={s.map} viewBox={`0 0 ${view.w} ${view.h}`} aria-hidden="true" onPointerLeave={() => setActive(null)}>
          <path d={dots} className={s.dots} />
          {markets.map((m) => (
            <g key={m.slug} className={s.marker} data-on={active === m.slug ? "" : undefined} onPointerEnter={() => setActive(m.slug)} onClick={() => router.push(m.href)}>
              <circle cx={m.x} cy={m.y} r={18} className={s.hit} />
              <circle cx={m.x} cy={m.y} r={6} className={s.pin} />
            </g>
          ))}
          {on && (
            <text x={on.x} y={on.y - 16} className={s.label} textAnchor={on.x > view.w - 120 ? "end" : on.x < 120 ? "start" : "middle"}>
              {on.city}
            </text>
          )}
        </svg>
      </div>

      <div className={s.areas}>
        {areas.map((a) => {
          const list = markets.filter((m) => m.area === a);
          if (!list.length) return null;
          const id = `area-${a.toLowerCase()}`;
          return (
            <section key={a} className={s.area} aria-labelledby={id}>
              <h2 id={id} className={s.areaTitle}>
                {a}
                <span>{list.length}</span>
              </h2>
              <ul className={s.rows} role="list">
                {list.map((m) => (
                  <li key={m.slug}>
                    <Link
                      href={m.href}
                      className={s.row}
                      data-on={active === m.slug ? "" : undefined}
                      onPointerEnter={() => setActive(m.slug)}
                      onPointerLeave={() => setActive(null)}
                      onFocus={() => setActive(m.slug)}
                      onBlur={() => setActive(null)}
                    >
                      <span className={s.city}>
                        {m.city}
                        <span className={s.code}>{m.code}</span>
                      </span>
                      <LocalTime tz={m.tz} className={s.time} />
                      <span className={s.sectors}>{m.sectors.join(", ")}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
