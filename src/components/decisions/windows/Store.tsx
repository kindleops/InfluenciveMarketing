import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { Icon, type IconName, Mark } from "./ui";
import w from "./win.module.css";
import s from "./store.module.css";

/*
 * A store's admin as its owner opens it in the morning: the dark top bar,
 * the sidebar, and the analytics overview, with the figures for the period,
 * one breakdown with its bars, and one list. The page's change shows up in
 * the breakdown row it belongs to.
 */

export function Store({
  scene,
  store,
  title = "Analytics",
  range,
  kpis,
  breakdown,
  list,
  side = "Analytics",
}: {
  scene: string;
  store: string;
  title?: string;
  range: string;
  kpis: { label: string; value: number; from?: number; prefix?: string; decimals?: number; note?: string }[];
  breakdown: { title: string; rows: { label: string; value: string; share: number; from?: number; at?: number; hot?: boolean }[] };
  list: { title: string; head: [string, string]; rows: { label: string; sub?: string; value: string; at?: number }[] };
  side?: string;
}) {
  const nav: [IconName, string][] = [
    ["home", "Home"],
    ["inbox", "Orders"],
    ["tag", "Products"],
    ["user", "Customers"],
    ["doc", "Content"],
    ["chart", "Analytics"],
    ["spark", "Marketing"],
  ];
  return (
    <div className={w.app}>
      <div className={s.top}>
        <span className={s.brand}>
          <span className={s.markBox} aria-hidden="true">
            <Mark slug="shopify" size={16} />
          </span>
          {store}
        </span>
        <span className={s.search}>
          <Icon name="search" size={13} />
          Search
        </span>
      </div>
      <div className={s.body}>
        <nav className={s.side} aria-hidden="true">
          {nav.map(([icon, label]) => (
            <span key={label} data-on={label === side ? "" : undefined}>
              <Icon name={icon} size={14} />
              {label}
            </span>
          ))}
        </nav>
        <div className={s.main}>
          <div className={s.head}>
            <h3 className={s.title}>{title}</h3>
            <span className={s.range}>
              <Icon name="calendar" size={13} />
              {range}
            </span>
          </div>
          <div className={s.kpis}>
            {kpis.map((k) => (
              <div key={k.label} className={s.kpi}>
                <span className={s.kLabel}>{k.label}</span>
                <span className={s.kValue}>
                  <Tally scene={scene} value={k.value} from={k.from ?? k.value} prefix={k.prefix} decimals={k.decimals} at={600} length={1600} />
                </span>
                {k.note && <span className={s.kNote}>{k.note}</span>}
              </div>
            ))}
          </div>
          <div className={s.cards}>
            <div className={s.card}>
              <span className={s.cardTitle}>{breakdown.title}</span>
              {breakdown.rows.map((r) => (
                <div key={r.label} className={s.bRow} data-hot={r.hot ? "" : undefined}>
                  <span className={s.bLabel}>{r.label}</span>
                  <span className={s.bVal}>{r.value}</span>
                  <span className={s.track} aria-hidden="true">
                    <span className={r.at !== undefined ? m.grow : undefined} style={{ width: `${Math.round(r.share * 100)}%`, ...(r.at !== undefined ? at(r.at, 1200) : {}) }} {...(r.hot && r.at !== undefined ? cue(r.at + 200) : {})} />
                  </span>
                </div>
              ))}
            </div>
            <div className={s.card} data-list="">
              <span className={s.cardTitle}>{list.title}</span>
              <div className={s.lHead}>
                <span>{list.head[0]}</span>
                <span>{list.head[1]}</span>
              </div>
              {list.rows.map((r) => (
                <div key={r.label} className={`${s.lRow} ${r.at !== undefined ? m.rise : ""}`} style={r.at !== undefined ? at(r.at) : undefined}>
                  <span className={s.lText}>
                    <span className={s.lLabel}>{r.label}</span>
                    {r.sub && <span className={s.lSub}>{r.sub}</span>}
                  </span>
                  <span className={s.lVal}>{r.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
