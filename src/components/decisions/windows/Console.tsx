import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { Icon, type IconName, type Tone, Status } from "./ui";
import w from "./win.module.css";
import s from "./console.module.css";

/*
 * Search Console as a site owner reads it: the property in the rail, the
 * Performance report (clicks, impressions and position, the two lines and
 * the queries or pages under them) or the Page indexing report (what is in
 * the index, what is not and why). Drawn in code; the figures belong to
 * the page's fictional business.
 */

type Metric = { label: string; value: number; from?: number; decimals?: number; color: "clicks" | "impr" | "pos" | "pages" };

export function Console(
  props: {
    scene: string;
    site: string;
    range?: string;
    filter?: string;
  } & (
    | {
        mode: "performance";
        metrics: Metric[];
        chart: { a: number[]; b: number[]; /** A moment on the lines; `main`, where it is what the scene is about. */ mark?: { i: number; text: string; at: number; main?: boolean } };
        tab?: "Queries" | "Pages";
        rows: { label: string; clicks: string; impr: string; delta?: string; tone?: Tone; at?: number }[];
      }
    | {
        mode: "indexing";
        indexed: { from: number; to: number };
        excluded: { from: number; to: number };
        bars: { ok: number; no: number }[];
        reasons: { reason: string; source: string; from: number; to: number; tone?: Tone; at: number }[];
      }
  ),
) {
  const nav: [IconName, string][] = [
    ["home", "Overview"],
    ["chart", "Performance"],
    ["search", "URL inspection"],
    ["doc", "Pages"],
    ["layers", "Sitemaps"],
  ];
  const on = props.mode === "performance" ? 1 : 3;
  return (
    <div className={w.app}>
      <div className={s.top}>
        <span className={s.product}>
          <span className={s.glyph} aria-hidden="true">
            <Icon name="search" size={14} stroke={2} />
          </span>
          Search Console
        </span>
        <span className={s.search}>
          <Icon name="search" size={13} />
          Inspect any URL in {props.site}
        </span>
      </div>
      <div className={s.body}>
        <nav className={s.rail} aria-hidden="true">
          <span className={s.property}>
            <Icon name="globe" size={13} />
            {props.site}
          </span>
          {nav.map(([icon, label], i) => (
            <span key={label} className={s.navItem} data-on={i === on ? "" : undefined}>
              <Icon name={icon} size={14} />
              {label}
            </span>
          ))}
        </nav>
        {props.mode === "performance" ? <Performance {...props} /> : <Indexing {...props} />}
      </div>
    </div>
  );
}

function Performance(p: Extract<Parameters<typeof Console>[0], { mode: "performance" }>) {
  const W = 560;
  const H = 120;
  const n = p.chart.a.length;
  /* Each line has its own scale, as in the report itself, and clicks run under impressions. */
  const line = (vals: number[], air: number) => {
    const max = Math.max(...vals) * air;
    return vals.map((v, i) => `${i ? "L" : "M"}${((i / (n - 1)) * W).toFixed(1)} ${(H - (v / max) * (H - 10) - 4).toFixed(1)}`).join(" ");
  };
  const mk = p.chart.mark;
  return (
    <div className={s.main}>
      <div className={`${s.head} ${s.report}`}>
        <p className={s.title}>Performance on Search results</p>
        <div className={s.chips}>
          <span className={s.chip}>Search type: Web</span>
          <span className={s.chip}>{p.range ?? "Date: Last 3 months"}</span>
          {p.filter && (
            <span className={`${s.chip} ${m.pop}`} data-set="" style={at(500)} {...cue(420)}>
              {p.filter}
            </span>
          )}
        </div>
      </div>
      <div className={s.metrics}>
        {p.metrics.map((k) => (
          <div key={k.label} className={s.metric} data-c={k.color}>
            <span className={s.mLabel}>{k.label}</span>
            <span className={s.mValue}>
              <Tally scene={p.scene} value={k.value} from={k.from ?? k.value} decimals={k.decimals} at={700} length={1400} />
            </span>
          </div>
        ))}
      </div>
      <div className={s.chart} data-marked={mk ? (mk.main ? "main" : "") : undefined}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className={s.grid} />
          ))}
          <g className={s.wipe} style={at(600, 1600)}>
            <path d={line(p.chart.b, 1.06)} className={s.lineB} vectorEffect="non-scaling-stroke" />
            <path d={line(p.chart.a, 1.24)} className={s.lineA} vectorEffect="non-scaling-stroke" />
          </g>
          {mk && <line x1={(mk.i / (n - 1)) * W} x2={(mk.i / (n - 1)) * W} y1="0" y2={H} className={`${s.rule} ${m.fade}`} style={at(mk.at)} vectorEffect="non-scaling-stroke" />}
        </svg>
        {mk && (
          <span className={`${s.note} ${m.pop}`} style={{ ...at(mk.at + 100), left: `${(mk.i / (n - 1)) * 100}%` }}>
            {mk.text}
          </span>
        )}
      </div>
      <div className={s.table} role="table" aria-label={p.tab === "Pages" ? "Top pages" : "Top queries"}>
        <div className={s.tabs} aria-hidden="true">
          {["Queries", "Pages", "Countries"].map((t) => (
            <span key={t} data-on={(p.tab ?? "Queries") === t ? "" : undefined}>
              {t}
            </span>
          ))}
        </div>
        <div className={s.row} data-head="" role="row">
          <span role="columnheader">{p.tab === "Pages" ? "Top pages" : "Top queries"}</span>
          <span role="columnheader">Clicks</span>
          <span role="columnheader" className={s.impr}>
            Impressions
          </span>
        </div>
        {p.rows.map((r) => (
          <div key={r.label} className={`${s.row} ${r.at ? m.rise : ""}`} style={r.at ? at(r.at) : undefined} role="row">
            <span role="cell" className={s.what}>
              {r.label}
            </span>
            <span role="cell" className={s.num}>
              {r.clicks}
              {r.delta && (
                <Status tone={r.tone ?? "good"} className={s.delta}>
                  {r.delta}
                </Status>
              )}
            </span>
            <span role="cell" className={`${s.num} ${s.impr}`}>
              {r.impr}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Indexing(p: Extract<Parameters<typeof Console>[0], { mode: "indexing" }>) {
  const max = Math.max(...p.bars.map((b) => b.ok + b.no));
  return (
    <div className={s.main}>
      <div className={s.head}>
        <p className={s.title}>Page indexing</p>
        <span className={s.chip}>All known pages</span>
      </div>
      <div className={s.metrics} data-two="">
        <div className={s.metric} data-c="no">
          <span className={s.mLabel}>
            <Icon name="x" size={12} stroke={2.2} /> Not indexed
          </span>
          <span className={s.mValue}>
            <Tally scene={p.scene} value={p.excluded.to} from={p.excluded.from} at={900} length={2600} />
          </span>
        </div>
        <div className={s.metric} data-c="ok">
          <span className={s.mLabel}>
            <Icon name="check" size={12} stroke={2.2} /> Indexed
          </span>
          <span className={s.mValue}>
            <Tally scene={p.scene} value={p.indexed.to} from={p.indexed.from} at={900} length={2600} />
          </span>
        </div>
      </div>
      <div className={s.bars} aria-hidden="true">
        {p.bars.map((b, i) => (
          <span key={i} className={s.bar} style={{ height: `${((b.ok + b.no) / max) * 100}%` }}>
            <span className={`${s.barNo} ${m.growY}`} style={{ ...at(300 + i * 70), flexGrow: b.no }} />
            <span className={`${s.barOk} ${m.growY}`} style={{ ...at(300 + i * 70), flexGrow: b.ok }} />
          </span>
        ))}
      </div>
      <div className={s.table} role="table" aria-label="Why pages aren't indexed">
        <div className={s.row} data-head="" data-r="" role="row">
          <span role="columnheader">Why pages aren&rsquo;t indexed</span>
          <span role="columnheader" className={s.impr}>
            Source
          </span>
          <span role="columnheader">Pages</span>
        </div>
        {p.reasons.map((r) => (
          <div key={r.reason} className={s.row} data-r="" role="row">
            <span role="cell" className={s.what}>
              {r.reason}
            </span>
            <span role="cell" className={`${s.soft} ${s.impr}`}>
              {r.source}
            </span>
            <span role="cell" className={s.num}>
              <span className={`${s.count} ${m.mark}`} style={at(r.at, 500, { "--mark-from": "transparent" })} data-tone={r.tone ?? "plain"} {...cue(r.at - 300)}>
                <Tally scene={p.scene} value={r.to} from={r.from} at={r.at} length={900} />
              </span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
