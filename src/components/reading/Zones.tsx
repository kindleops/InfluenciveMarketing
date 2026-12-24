import { Clock } from "./ZoneClock";
import s from "./zones.module.css";

/*
 * The markets index's masthead figure: the time now in each of the zones
 * the markets sit in, east to west, with the markets in each. Live after
 * the page loads; a fixed placeholder before, so nothing shifts.
 */
export function Zones({ zones }: { zones: { label: string; tz: string; cities: string[] }[] }) {
  return (
    <aside className={s.card} aria-label="Local time in each market’s zone" data-spot="">
      <p className={s.title}>Local time, east to west</p>
      <ol className={s.list} role="list">
        {zones.map((z) => (
          <li key={z.label} className={s.zone}>
            <span className={s.label}>{z.label}</span>
            <Clock tz={z.tz} className={s.time} />
            <span className={s.cities}>{z.cities.join(" · ")}</span>
          </li>
        ))}
      </ol>
    </aside>
  );
}
