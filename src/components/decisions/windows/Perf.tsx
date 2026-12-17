import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { Icon, type IconName } from "./ui";
import w from "./win.module.css";
import s from "./perf.module.css";

/*
 * A Business Profile's Performance view, as an owner checks it: the
 * profile's interactions, split into calls, bookings, directions and
 * website clicks, the months as bars for the one selected, and the
 * searches that showed the profile. With several locations it lists them.
 */

export function Perf({
  scene,
  name,
  range,
  total,
  splits,
  bars,
  months,
  searches,
  locations,
}: {
  scene: string;
  name: string;
  range: string;
  total: { label: string; value: number; from: number };
  splits: { icon: IconName; label: string; value: number; from: number; on?: boolean }[];
  bars: { v: number; from?: number }[];
  months: string[];
  searches?: { term: string; count: string; at?: number }[];
  locations?: { head: [string, string, string]; rows: { name: string; a: string; b: string; at?: number; to?: string }[] };
}) {
  const max = Math.max(...bars.map((b) => b.v));
  return (
    <div className={w.app}>
      <div className={s.top}>
        <span className={s.glyph} aria-hidden="true">
          <Icon name="pin" size={14} stroke={2} />
        </span>
        <span className={s.brand}>
          <span className={s.name}>{name}</span>
          <span className={s.crumb}>Business Profile · Performance</span>
        </span>
        <span className={s.range}>
          <Icon name="calendar" size={13} />
          {range}
        </span>
      </div>
      <div className={s.body}>
        <div className={s.main}>
          <span className={s.totalLabel}>{total.label}</span>
          <span className={s.total}>
            <Tally scene={scene} value={total.value} from={total.from} at={500} length={2200} />
          </span>
          <div className={s.splits}>
            {splits.map((sp) => (
              <span key={sp.label} className={s.split} data-on={sp.on ? "" : undefined} {...(sp.on ? cue(380) : {})}>
                <span className={s.splitHead}>
                  <Icon name={sp.icon} size={13} />
                  {sp.label}
                </span>
                <strong>
                  <Tally scene={scene} value={sp.value} from={sp.from} at={500} length={2200} />
                </strong>
              </span>
            ))}
          </div>
          <div className={s.chart} aria-hidden="true">
            {bars.map((b, i) => (
              <span key={i} className={s.col}>
                <span className={s.barBox}>
                  <span className={`${s.bar} ${m.growY}`} data-last={i === bars.length - 1 ? "" : undefined} style={{ height: `${(b.v / max) * 100}%`, ...at(400 + i * 90, 800) }} />
                </span>
                <span className={s.month}>{months[i]}</span>
              </span>
            ))}
          </div>
        </div>
        {searches && (
          <div className={s.side}>
            <span className={s.sideTitle}>Searches that showed the profile</span>
            {searches.map((q, i) => (
              <div key={q.term} className={`${s.q} ${q.at !== undefined ? m.rise : ""}`} style={q.at !== undefined ? at(q.at) : undefined}>
                <span className={s.qn}>{i + 1}</span>
                <span className={s.qt}>{q.term}</span>
                <span className={s.qc}>{q.count}</span>
              </div>
            ))}
          </div>
        )}
        {locations && (
          <div className={s.side} data-wide="">
            <div className={s.lRow} data-head="">
              <span>{locations.head[0]}</span>
              <span>{locations.head[1]}</span>
              <span>{locations.head[2]}</span>
            </div>
            {locations.rows.map((r) => (
              <div key={r.name} className={s.lRow}>
                <span className={s.qt}>{r.name}</span>
                <span className={s.num}>{r.a}</span>
                <span className={s.num}>
                  {r.to !== undefined && r.at !== undefined ? (
                    <span className={s.swapBox}>
                      <span className={m.out} style={at(r.at)}>
                        {r.b}
                      </span>
                      <span className={`${s.up} ${m.swap}`} style={at(r.at + 60)}>
                        {r.to}
                      </span>
                    </span>
                  ) : (
                    r.b
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
