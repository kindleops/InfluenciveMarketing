"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { TraceWaterfall, formatDuration, type TraceSpan } from "@/labs/ui/trace-waterfall/TraceWaterfall";
import { BANDS, COLUMNS, EXEMPLARS, EXEMPLAR_CELLS, HEAT, ROUTE, buildTrace, clockAt, services, type Exemplar } from "./trace";
import { geistMono } from "./fonts";
import s from "./experience.module.css";

/* Experience mode: the trace waterfall in an observability console for the
   archive search of Halden Press (a fictional publisher). Example data; the
   heatmap is generated from a fixed seed.
   - A latency heatmap of the last hour leads to three exemplar traces; the
     slow one opens first, on the shard that timed out. Choosing an exemplar
     draws its spans in (not with `still` or reduced motion).
   - "Where the time went" is computed from the spans: self time per service.
   - The console has its own dark and light appearance, which switches the
     component's scheme and the service colours together.
   - Sizes to its container; under 640 px the waterfall becomes the span list
     and the console stacks for phones. */

type Scheme = "dark" | "light";

/** Self time per service: each span's duration minus the union of its children's time. */
function selfTime(spans: TraceSpan[]) {
  const kids = new Map<string, TraceSpan[]>();
  for (const x of spans) if (x.parentId) kids.set(x.parentId, [...(kids.get(x.parentId) ?? []), x]);
  const out = new Map<string, number>();
  for (const x of spans) {
    const ch = (kids.get(x.id) ?? []).sort((a, b) => a.start - b.start);
    let covered = 0;
    let edge = x.start;
    for (const c of ch) {
      const a = Math.max(edge, c.start);
      const b = Math.min(x.start + x.duration, c.start + c.duration);
      if (b > a) covered += b - a;
      edge = Math.max(edge, b);
    }
    out.set(x.service, (out.get(x.service) ?? 0) + Math.max(0, x.duration - covered));
  }
  return out;
}

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { v: T; label: string; note?: string }[]; onChange: (v: T) => void }) {
  const id = useId();
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = options.findIndex((o) => o.v === value);
    const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!k) return;
    e.preventDefault();
    const n = (i + k + options.length) % options.length;
    onChange(options[n].v);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };
  return (
    <div className={s.seg}>
      <span id={id} className={s.segLabel}>
        {label}
      </span>
      <div role="radiogroup" aria-labelledby={id} className={s.segGroup} onKeyDown={onKey}>
        {options.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={o.v === value} tabIndex={o.v === value ? 0 : -1} onClick={() => onChange(o.v)}>
            {o.label}
            {o.note ? <span className={s.segNote}>{o.note}</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Experience({ still = false }: { still?: boolean }) {
  const reduced = usePrefersReducedMotion() || still;
  const [scheme, setScheme] = useState<Scheme>("dark");
  const [ex, setEx] = useState<Exemplar>("slow");
  const [selected, setSelected] = useState<string | null>("shard-c");
  const [replay, setReplay] = useState(0);
  const [hover, setHover] = useState<[number, number] | null>(null);
  const uid = useId();

  const traces = useMemo(() => Object.fromEntries(EXEMPLARS.map((e) => [e.id, buildTrace(e.id)])) as Record<Exemplar, TraceSpan[]>, []);
  const spans = traces[ex];
  const meta = EXEMPLARS.find((e) => e.id === ex)!;
  const svc = useMemo(() => services(scheme), [scheme]);
  const total = Math.max(...spans.map((x) => x.start + x.duration)) - Math.min(...spans.map((x) => x.start));
  const errors = spans.filter((x) => x.status === "error").length;
  const shares = useMemo(() => [...selfTime(spans)].sort((a, b) => b[1] - a[1]), [spans]);
  const max = Math.max(...HEAT.flat());
  const totalRequests = HEAT.flat().reduce((a, b) => a + b, 0);

  const choose = (id: Exemplar) => {
    setEx(id);
    setSelected(EXEMPLARS.find((e) => e.id === id)!.focus);
    if (!reduced) setReplay((n) => n + 1);
  };

  const cellW = 100 / COLUMNS;
  const bandH = 100 / BANDS.length;
  const readout = hover
    ? `${clockAt(hover[0])} to ${clockAt(hover[0] + 1)} · ${BANDS[hover[1]].label} · ${HEAT[hover[0]][hover[1]]} requests`
    : `${totalRequests} requests in the hour · point at a cell for its count`;

  return (
    <div className={`${s.root} ${geistMono.variable}`} data-scheme={scheme}>
      <header className={s.bar}>
        <span className={s.brand}>
          <span className={s.glyph} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          Halden Press
          <span className={s.dim}>· archive</span>
        </span>
        <span className={s.tabs}>
          <span>Overview</span>
          <span aria-current="page">Traces</span>
          <span>Services</span>
          <span>Alerts</span>
        </span>
        <span className={s.right}>
          <span className={s.example}>Example data · fictional publisher</span>
          <Segmented
            label="Appearance"
            value={scheme}
            onChange={setScheme}
            options={[
              { v: "dark", label: "Dark" },
              { v: "light", label: "Light" },
            ]}
          />
        </span>
      </header>

      <div className={s.scope}>
        <span className={s.chip}>
          service <b>archive-search</b>
        </span>
        <span className={s.chip}>
          env <b>production</b>
        </span>
        <span className={s.chip}>
          route <b>GET /search</b>
        </span>
        <span className={s.chip}>
          window <b>13:42 to 14:42 UTC</b>
        </span>
      </div>

      <section className={s.heat} aria-labelledby={`${uid}-h`}>
        <div className={s.heatHead}>
          <h2 id={`${uid}-h`} className={s.h2}>
            Latency over the last hour
          </h2>
          <p className={s.readout} aria-hidden="true">
            {readout}
          </p>
        </div>
        <p className={s.sr}>
          A heatmap of request latency in two-minute columns, generated example data. Most requests take 100 to 200 ms. From 14:34 to 14:42 a cluster of requests
          takes 400 ms to 1.6 s.
        </p>
        <div className={s.heatBody}>
          <div className={s.yAxis} aria-hidden="true">
            {[
              [7, "1.6 s"],
              [6, "800 ms"],
              [4, "200 ms"],
              [2, "50 ms"],
              [0, "0"],
            ].map(([b, t]) => (
              <span key={t} style={{ bottom: `${(Number(b) / BANDS.length) * 100}%` }}>
                {t}
              </span>
            ))}
          </div>
          <div className={s.plot} aria-hidden="true" onPointerLeave={() => setHover(null)}>
            {HEAT.map((col, c) =>
              col.map((n, b) => (
                <span
                  key={`${c}-${b}`}
                  className={s.cell}
                  data-hot={hover && hover[0] === c && hover[1] === b ? "" : undefined}
                  style={{ left: `${c * cellW}%`, bottom: `${b * bandH}%`, width: `${cellW}%`, height: `${bandH}%`, ["--a" as string]: n ? (0.12 + (n / max) * 0.88).toFixed(3) : 0 }}
                  onPointerEnter={() => setHover([c, b])}
                />
              )),
            )}
            {EXEMPLARS.map((e) => {
              const [c, b] = EXEMPLAR_CELLS[e.id];
              return <span key={e.id} className={s.ex} data-on={e.id === ex ? "" : undefined} style={{ left: `${(c + 0.5) * cellW}%`, bottom: `${(b + 0.5) * bandH}%` }} />;
            })}
          </div>
          <div className={s.xAxis} aria-hidden="true">
            {[0, 5, 10, 15, 20, 25].map((c) => (
              <span key={c} style={{ left: `${c * cellW}%` }}>
                {clockAt(c)}
              </span>
            ))}
          </div>
        </div>
        <p className={s.heatNote}>Generated example data. Rings mark the three exemplar traces.</p>
      </section>

      <div className={s.traceHead}>
        <Segmented
          label="Exemplar trace"
          value={ex}
          onChange={choose}
          options={EXEMPLARS.map((e) => ({ v: e.id, label: e.label, note: formatDuration(Math.max(...traces[e.id].map((x) => x.start + x.duration))) }))}
        />
        <dl className={s.facts}>
          <div>
            <dt>Trace</dt>
            <dd className={s.mono}>{meta.traceId}</dd>
          </div>
          <div>
            <dt>Started</dt>
            <dd className={s.mono}>{meta.at} UTC</dd>
          </div>
          <div>
            <dt>Duration</dt>
            <dd className={s.mono}>{formatDuration(total)}</dd>
          </div>
          <div>
            <dt>Spans</dt>
            <dd className={s.mono}>{spans.length}</dd>
          </div>
          <div>
            <dt>Errors</dt>
            <dd className={errors ? s.bad : s.mono}>{errors}</dd>
          </div>
        </dl>
        <figure className={s.split}>
          <figcaption className={s.splitCap}>Where the time went, self time by service</figcaption>
          <div className={s.splitBar} aria-hidden="true">
            {shares.map(([k, v]) => (
              <span key={k} style={{ flexGrow: v, background: svc[k]?.color }} />
            ))}
          </div>
          <ul className={s.splitKey}>
            {shares.map(([k, v]) => (
              <li key={k}>
                <span className={s.sw} style={{ background: svc[k]?.color }} aria-hidden="true" />
                {svc[k]?.label ?? k} <span className={s.mono}>{formatDuration(v)}</span>
              </li>
            ))}
          </ul>
        </figure>
      </div>

      <TraceWaterfall
        className={s.trace}
        title={ROUTE}
        spans={spans}
        services={svc}
        selectedId={selected}
        onSelect={setSelected}
        replayKey={replay}
        headingLevel={2}
        scheme={scheme}
        forceReducedMotion={reduced}
      />
    </div>
  );
}
