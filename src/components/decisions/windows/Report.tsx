import type { CSSProperties, ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { AppBar, Icon, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./report.module.css";

/*
 * A reporting view as an analytics product draws it: the figures that
 * decide (counting to their values), the period with the comparison under
 * it and the change that moved it marked, and the table that breaks it
 * down. The words come from what the page says is measured.
 *
 * The same parts stand in one of three layouts, because reports differ from
 * product to product and many pages end on one: `lines`, figures over a line
 * chart and its table; `bars`, the figures as the tabs of one wide column
 * chart with the table under it; `ledger`, the breakdown first, its rows
 * measured by bars, with the figures down the side and the line below.
 */

export interface Kpi {
  label: string;
  value: number;
  from?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  delta?: string;
  tone?: Tone;
}

export function Report({
  scene,
  app,
  title,
  range,
  kpis,
  chart,
  table,
  filters,
  view = "lines",
}: {
  scene: string;
  app: { name: string; mark: ReactNode; nav?: string[] };
  title: string;
  range: string;
  kpis: Kpi[];
  /** `mark` notes a moment; `low` puts its words under the lines, just before that moment, where the lines run along the top. */
  chart: { label: string; series: number[]; compare?: number[]; compareLabel?: string; xs: string[]; mark?: { i: number; text: string; low?: boolean } };
  table: { head: [string, string, string]; rows: { label: string; value: string; delta?: string; tone?: Tone }[] };
  filters?: string[];
  /** The layout. `ledger` needs rows whose values are amounts of one kind. */
  view?: "lines" | "bars" | "ledger";
}) {
  const W = 520;
  const H = 150;
  const all = [...chart.series, ...(chart.compare ?? [])];
  const max = Math.max(...all) * 1.08;
  const min = Math.min(0, Math.min(...all));
  const x = (i: number) => (i / (chart.series.length - 1)) * W;
  const y = (v: number) => H - ((v - min) / (max - min)) * (H - 8) - 4;
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = `${path(chart.series)} L${W} ${H} L0 ${H} Z`;
  const mk = chart.mark;
  const most = Math.max(1, ...table.rows.map((r) => amount(r.value)));
  // A comparison that never moves is a level: columns are read against one line, not beside twelve equal ones.
  const level = view === "bars" && chart.compare?.every((v) => v === chart.compare?.[0]) ? chart.compare[0] : undefined;
  const line = (
    <svg className={s.svg} viewBox={`0 0 ${W} ${H + 18}`} preserveAspectRatio="none" aria-hidden="true">
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="#ecebe7" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
      {chart.compare && <path d={path(chart.compare)} fill="none" stroke="#a7abb3" strokeWidth="1.5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />}
      <path className={m.fade} style={at(900, 700)} d={area} fill="var(--accent)" opacity="0.08" />
      <path className={s.wipe} style={at(400, 1400)} d={path(chart.series)} fill="none" stroke="var(--accent)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      {mk && <line className={m.fade} style={at(1500, 300)} x1={x(mk.i)} x2={x(mk.i)} y1="0" y2={H} stroke="#17191d" strokeWidth="1" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
  const figures = (
    <div className={s.kpis}>
      {kpis.map((k, i) => (
        <div key={k.label} className={`${view === "lines" ? w.card : ""} ${s.kpi} ${m.rise}`} style={at(80 + i * 60, 380)}>
          <p className={s.kLabel}>{k.label}</p>
          <p className={s.kValue}>
            <Tally scene={scene} value={k.value} from={k.from ?? 0} at={500 + i * 80} length={1100} decimals={k.decimals} prefix={k.prefix} suffix={k.suffix} />
          </p>
          {k.delta && (
            <Status tone={k.tone ?? "good"} className={m.fade} style={at(1500 + i * 80, 300)}>
              {k.delta}
            </Status>
          )}
        </div>
      ))}
    </div>
  );
  const plot = (
    <div className={`${view === "bars" ? "" : w.card} ${s.chart}`} data-marked={mk && !mk.low && level !== undefined ? "" : undefined}>
      <div className={s.legend}>
        <span>
          <i className={s.keyA} />
          {chart.label}
        </span>
        {chart.compare && (
          <span>
            <i className={s.keyB} data-level={level === undefined ? undefined : ""} />
            {chart.compareLabel}
          </span>
        )}
      </div>
      {view === "bars" ? <Bars series={chart.series} beside={level === undefined ? chart.compare : undefined} level={level} mark={mk?.i} /> : line}
      {mk && (
        <span className={s.noteRow} data-low={mk.low ? "" : undefined} style={{ "--x": view === "bars" ? mk.i / chart.series.length : mk.i / (chart.series.length - 1) } as CSSProperties}>
          <span className={`${s.note} ${m.pop}`} style={at(1600, 320)} {...cue(1600)}>
            {mk.text}
          </span>
        </span>
      )}
      <div className={s.xs} aria-hidden="true">
        {chart.xs.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  );
  const rows = (
    <div className={`${w.card} ${s.table}`}>
      <table className={w.table}>
        <thead>
          <tr>
            <th>{table.head[0]}</th>
            <th className={w.num}>{table.head[1]}</th>
            <th className={w.num}>{table.head[2]}</th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map((r, i) => (
            <tr key={r.label} className={m.rise} style={at(700 + i * 70, 340)}>
              <td className={s.rowLabel}>
                {r.label}
                {view === "ledger" && (
                  <span className={s.share} aria-hidden="true">
                    <i className={m.grow} style={{ width: `${Math.round((amount(r.value) / most) * 100)}%`, ...at(900 + i * 120, 900) }} />
                  </span>
                )}
              </td>
              <td className={w.num}>{r.value}</td>
              <td className={w.num}>{r.delta && <Status tone={r.tone ?? "good"}>{r.delta}</Status>}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={<span className={s.range}><Icon name="calendar" size={13} />{range}</span>} />
      <div className={s.body} data-view={view}>
        <div className={s.head}>
          <p className={s.title}>{title}</p>
          {filters && (
            <span className={s.filters}>
              {filters.map((f, i) => (
                <span key={f} className={s.filter} {...(i === filters.length - 1 ? cue(300) : {})}>
                  <Icon name="filter" size={11} />
                  {f}
                </span>
              ))}
            </span>
          )}
        </div>
        {view === "lines" && (
          <>
            {figures}
            <div className={s.lower}>
              {plot}
              {rows}
            </div>
          </>
        )}
        {view === "bars" && (
          <>
            <div className={`${w.card} ${s.joined}`}>
              {figures}
              {plot}
            </div>
            {rows}
          </>
        )}
        {view === "ledger" && (
          <div className={s.sides}>
            <div className={`${w.card} ${s.stack}`}>{figures}</div>
            {rows}
            {plot}
          </div>
        )}
      </div>
    </div>
  );
}

/** A row's value as a number, for the length of its bar: "$78.4K", "1,240". */
function amount(v: string) {
  const n = parseFloat(v.replace(/[^\d.]/g, "")) || 0;
  return n * (/M$/.test(v) ? 1e6 : /K$/.test(v) ? 1e3 : 1);
}

/** The period as columns, each beside the one it is compared with, or all against one level. */
function Bars({ series, beside, level, mark }: { series: number[]; beside?: number[]; level?: number; mark?: number }) {
  const max = Math.max(...series, ...(beside ?? []), level ?? 0) * 1.06;
  const share = (v: number) => `${((v / max) * 100).toFixed(1)}%`;
  return (
    <div className={s.bars} aria-hidden="true">
      {series.map((v, i) => (
        <span key={i} className={s.slot}>
          {i === mark && <i className={`${s.moment} ${m.fade}`} style={at(1500, 300)} />}
          {beside && <i className={s.was} style={{ height: share(beside[i]) }} />}
          <i className={`${s.now} ${m.growY}`} style={{ height: share(v), ...at(400 + i * 80, 700) }} />
        </span>
      ))}
      {level !== undefined && <i className={s.level} style={{ bottom: share(level) }} />}
    </div>
  );
}
