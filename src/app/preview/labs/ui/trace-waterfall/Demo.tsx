"use client";

import { useId, useMemo, useState, type KeyboardEvent } from "react";
import { TraceWaterfall } from "@/labs/ui/trace-waterfall/TraceWaterfall";
import { useUrlState } from "../../_site/url-state";
import { PreviewStage, StageAction } from "../../_site/stage/PreviewStage";
import { installed, literal } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import { ROUTE, buildTrace, services } from "./trace";
import s from "./demo.module.css";

/* Developer mode: the same archive search as the Experience (Halden Press,
   a fictional publisher; example data). With "fail" a shard times out at
   800 ms and is retried on a replica; without it, the typical trace. The
   Light toggle sets scheme="light" and the light service colours. Settings
   live in the URL (keys fail, layout, rm). */

const DEFAULTS = { fail: true, layout: "auto", rm: false };
type Settings = typeof DEFAULTS;
const accept = (n: Settings): Settings => ({ fail: n.fail, layout: ["auto", "waterfall", "list"].includes(n.layout) ? n.layout : "auto", rm: n.rm });

function Segmented({ label, options, value, onChange }: { label: string; options: { v: string; label: string }[]; value: string; onChange: (v: string) => void }) {
  const id = useId();
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = options.findIndex((o) => o.v === value);
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (i + 1) % options.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (i - 1 + options.length) % options.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = options.length - 1;
    if (n < 0) return;
    e.preventDefault();
    onChange(options[n].v);
    e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"]')[n]?.focus();
  };
  return (
    <div className={s.field}>
      <span id={id}>{label}</span>
      <div role="radiogroup" aria-labelledby={id} className={s.segments} onKeyDown={onKey} style={{ gridTemplateColumns: `repeat(${options.length}, 1fr)` }}>
        {options.map((o) => (
          <button key={o.v} type="button" role="radio" aria-checked={value === o.v} tabIndex={value === o.v ? 0 : -1} className={s.segment} onClick={() => onChange(o.v)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Demo() {
  const stage = useStage();
  const [st, set, resetSettings] = useUrlState(DEFAULTS, accept);
  const spans = useMemo(() => buildTrace(st.fail ? "slow" : "typical"), [st.fail]);
  const scheme = stage.env === "light" ? "light" : "dark";
  const svc = useMemo(() => services(scheme), [scheme]);
  const first = (fail: boolean) => (fail ? "shard-c" : "rerank");
  const [selected, setSelected] = useState<string | null>(first(st.fail));
  const [replay, setReplay] = useState(0);
  const layout = st.layout as "auto" | "waterfall" | "list";

  const jsx = `<TraceWaterfall\n  title="${ROUTE}"\n  spans={spans} // { id, parentId, name, service, start, duration, status, attributes }\n  services={{ index: { label: "index shards", color: "${svc.index.color}" } }}\n  selectedId={selected}\n  onSelect={setSelected}${layout === "auto" ? "" : `\n  layout="${layout}"`}${scheme === "light" ? `\n  scheme="light"` : ""}\n/>`;

  const controls = (
    <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the trace">
      <label className={s.check}>
        <input
          type="checkbox"
          checked={st.fail}
          onChange={(e) => {
            set("fail", e.target.checked);
            setSelected(first(e.target.checked));
          }}
        />
        Time out one shard, then retry it on a replica
      </label>
      <Segmented
        label="Composition"
        value={layout}
        onChange={(v) => set("layout", v)}
        options={[
          { v: "auto", label: "Auto" },
          { v: "waterfall", label: "Waterfall" },
          { v: "list", label: "Phone list" },
        ]}
      />
      <label className={s.check}>
        <input type="checkbox" checked={st.rm} onChange={(e) => set("rm", e.target.checked)} />
        Preview reduced motion
      </label>
      <p className={s.hint}>
        {st.rm
          ? "Reduced motion: spans are always complete. Nothing draws in."
          : "Tab into the waterfall, then use the arrow keys: Up and Down move, Right opens a span's children, Left closes them or goes to the parent. Enter shows the details."}
      </p>
    </form>
  );

  return (
    <div className={s.demo}>
      <PreviewStage
        stage={stage}
        label="Trace waterfall, live preview"
        slug="trace-waterfall"
        component="TraceWaterfall"
        themes
        code={jsx}
        controls={controls}
        align="start"
        onReset={() => {
          resetSettings();
          setSelected(first(true));
        }}
        actions={
          <StageAction onClick={() => setReplay((n) => n + 1)} disabled={st.rm}>
            Draw the spans in
          </StageAction>
        }
        phoneNote="Under 640 px of its own width the waterfall becomes an expanding span list with a full-width time track. Close Controls for the widest waterfall."
        example={() => ({
          title: "Trace waterfall",
          slug: "trace-waterfall",
          component: "TraceWaterfall",
          imports: [`import { useState } from "react";`, `import { TraceWaterfall, type TraceSpan } from "${installed("trace-waterfall", "TraceWaterfall")}";`],
          before: `/* Example data: a fictional publisher's archive search. Services, timings and attributes are made up. */\nconst SPANS: TraceSpan[] = ${literal(spans)};\n\nconst SERVICES = ${literal(svc)};`,
          hooks: `const [selected, setSelected] = useState<string | null>(${JSON.stringify(selected)});`,
          jsx: [
            "<TraceWaterfall",
            `  title="${ROUTE}"`,
            "  spans={SPANS}",
            "  services={SERVICES}",
            "  selectedId={selected}",
            "  onSelect={setSelected}",
            ...(layout === "auto" ? [] : [`  layout="${layout}"`]),
            ...(scheme === "light" ? ['  scheme="light"'] : []),
            ...(st.rm ? ["  forceReducedMotion"] : []),
            "/>",
          ].join("\n"),
        })}
      >
        <div className={s.stage} data-scheme={scheme}>
          <header className={s.brief}>
            <p className={s.label}>Example data · the archive search of Halden Press, a fictional publisher. Services, timings and attributes are made up.</p>
            <p className={s.lede}>
              {st.fail ? "One shard did not answer within 800 ms; the request waited, then retried it on a replica." : "A typical request: four shards answer in parallel, then the results are reranked."}
            </p>
          </header>
          <TraceWaterfall
            className={s.trace}
            title={ROUTE}
            spans={spans}
            services={svc}
            selectedId={selected}
            onSelect={setSelected}
            layout={layout}
            replayKey={replay}
            headingLevel={2}
            scheme={scheme}
            forceReducedMotion={st.rm}
          />
        </div>
      </PreviewStage>
    </div>
  );
}
