"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Clock } from "./ZoneClock";
import s from "./atlas.module.css";

export type AtlasMarket = { slug: string; city: string; code: string; area: string; tz: string; x: number; y: number; sectors: string[]; href: string };

/*
 * The markets index: a dot map of the US on a light card, and every market
 * by region with its local time. On a wide card every city is named at
 * rest; pointing at one, or at its row in the list, marks it. On a touch
 * screen a tap marks the nearest city and puts a link to it in the card's
 * bar. The list holds the links; the map is a picture of the same places.
 */

// Which side of its dot each name sits on, so the northeast stays legible.
const SIDE: Record<string, "l" | "r"> = { austin: "l", atlanta: "l", miami: "l", "washington-dc": "r" };
const SHORT: Record<string, string> = { "new-york": "New York", "washington-dc": "Washington", "san-francisco": "San Francisco" };

export function Atlas({ dots, view, markets, areas }: { dots: string; view: { w: number; h: number }; markets: AtlasMarket[]; areas: string[] }) {
  const [active, setActive] = useState<string | null>(null);
  const router = useRouter();
  const on = markets.find((m) => m.slug === active);
  const short = (m: AtlasMarket) => SHORT[m.slug] ?? m.city.split(/[–,]/)[0];

  // The market nearest a point on the map, within a finger's reach.
  const nearest = (e: React.PointerEvent<HTMLElement> | React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * view.w;
    const y = ((e.clientY - r.top) / r.height) * view.h;
    const reach = (28 / r.width) * view.w;
    let best: AtlasMarket | undefined;
    let d = Infinity;
    for (const m of markets) {
      const k = Math.hypot(m.x - x, m.y - y);
      if (k < d) [best, d] = [m, k];
    }
    return best && d <= Math.max(reach, 24) ? best : undefined;
  };

  return (
    <div className={s.atlas}>
      <div className={s.card}>
        <div className={s.bar}>
          <span className={s.barTitle}>United States</span>
          {on ? (
            <Link href={on.href} className={s.barLink}>
              {on.city}, {on.code} <span aria-hidden="true">→</span>
            </Link>
          ) : (
            <span className={s.barMeta}>
              <span className={s.hintPoint}>Point at a city</span>
              <span className={s.hintTap}>Tap a city</span>
            </span>
          )}
        </div>
        <div className={s.map}>
          <div
            className={s.stage}
            aria-hidden="true"
            onPointerMove={(e) => e.pointerType === "mouse" && setActive(nearest(e)?.slug ?? null)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
            onClick={(e) => {
              const m = nearest(e);
              if (!m) return;
              // A mouse goes straight there; a tap marks the city first.
              if (window.matchMedia("(hover: hover)").matches || active === m.slug) router.push(m.href);
              else setActive(m.slug);
            }}
          >
            <svg viewBox={`0 0 ${view.w} ${view.h}`}>
              <path d={dots} className={s.dots} />
              {markets.map((m) => (
                <circle key={m.slug} cx={m.x} cy={m.y} r={6} className={s.pin} data-on={active === m.slug ? "" : undefined} />
              ))}
            </svg>
            {markets.map((m) => (
              <span
                key={m.slug}
                className={s.label}
                data-side={SIDE[m.slug] ?? "r"}
                data-on={active === m.slug ? "" : undefined}
                style={{ left: `${(m.x / view.w) * 100}%`, top: `${(m.y / view.h) * 100}%` }}
              >
                {short(m)}
              </span>
            ))}
          </div>
        </div>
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
                      <Clock tz={m.tz} className={s.time} />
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
