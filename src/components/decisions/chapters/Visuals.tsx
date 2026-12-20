import type { CSSProperties, ReactNode } from "react";
import type {
  AnnotateVisual,
  CompareVisual,
  JourneyVisual,
  LayersVisual,
  LedgerVisual,
  MapVisual,
  QueryVisual,
  RouteVisual,
  RulebookVisual,
  Run,
  ThreadVisual,
  Tone,
  Visual,
} from "@/content/commercial/chapters/types";
import { Icon, StatusGlyph, type IconName, type Status } from "./icons";
import { LiquidGlass } from "./LiquidGlass";
import s from "./visuals.module.css";

/*
 * The chapters' visuals, one per type (content/commercial/chapters/types.ts),
 * each drawn as a screen from a well-made app: a window of liquid glass
 * (drawn by the gradient canvas under it, ../gradient) with real chrome,
 * and on it one floating element of its own, a popover, toast or inspector
 * that holds a fact the window does not repeat. Server components: every
 * word is in the HTML. InView (./InView) marks the visual data-in and
 * visuals.module.css plays the entrance once; `--d` is an element's place
 * in its visual's sequence.
 */

const v = (d: number) => ({ "--d": d }) as CSSProperties;

export function VisualView({ visual }: { visual: Visual }) {
  switch (visual.type) {
    case "journey":
      return <Journey {...visual} />;
    case "compare":
      return <Compare {...visual} />;
    case "rulebook":
      return <Rulebook {...visual} />;
    case "annotate":
      return <Annotate {...visual} />;
    case "route":
      return <Route {...visual} />;
    case "map":
      return <MapView {...visual} />;
    case "thread":
      return <Thread {...visual} />;
    case "query":
      return <Query {...visual} />;
    case "ledger":
      return <Ledger {...visual} />;
    case "layers":
      return <Layers {...visual} />;
  }
}

/* ---- The window ------------------------------------------------------------ */

/**
 * A window of liquid glass: a toolbar (the app's mark, the title, then the
 * "Example" token and a quiet button) and the content. `float` is the one
 * element that floats over the window's edge; `peek` lays a second window
 * behind this one, for depth. `layout` places the float: over a corner
 * (the default) or beside the window, as an inspector.
 */
function Window({
  type,
  icon,
  title,
  meta,
  tools,
  bar,
  float,
  peek,
  layout = "corner",
  children,
}: {
  type: Visual["type"];
  icon: IconName;
  title: ReactNode;
  meta?: ReactNode;
  tools?: ReactNode;
  bar?: ReactNode;
  float?: ReactNode;
  peek?: boolean;
  layout?: "corner" | "side" | "under";
  children: ReactNode;
}) {
  return (
    <div className={s.stack} data-type={type} data-layout={layout}>
      {peek && <div aria-hidden="true" className={s.peek} data-pane="0" />}
      <LiquidGlass className={s.win} contentClassName={s.winIn} data-pane="" refraction={false}>
        {bar ?? (
          <div className={s.tb}>
            <span className={s.app} aria-hidden="true">
              <Icon name={icon} size={14} />
            </span>
            <span className={s.tbText}>
              <span className={s.tbTitle}>{title}</span>
              {meta && <span className={s.tbMeta}>{meta}</span>}
            </span>
            <span className={s.tbEnd}>
              {tools}
              <span className={s.example}>Example</span>
              <span className={s.btn} aria-hidden="true">
                <Icon name="more" />
              </span>
            </span>
          </div>
        )}
        {children}
      </LiquidGlass>
      {float}
    </div>
  );
}

/** A floating element: smoked glass of its own, over the window's edge. */
function Float({ className, children, label, hidden }: { className?: string; children: ReactNode; label?: string; hidden?: boolean }) {
  return (
    <div className={`${s.float} ${className ?? ""}`} aria-label={label} role={label ? "note" : undefined} aria-hidden={hidden ? "true" : undefined}>
      {children}
    </div>
  );
}

/** The pointer, resting where the window's story ends. Decorative. */
function Cursor({ className }: { className?: string }) {
  return (
    <span className={`${s.cursor} ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 20 20" width="20" height="20">
        <path d="M4.5 2.8l10.6 8.1-4.7.6 2.6 5.2-2 .9-2.6-5.2-3.4 3.1z" fill="#fff" stroke="#0b0c10" strokeWidth="1.1" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

function Keys({ keys }: { keys: ReactNode[] }) {
  return (
    <span className={s.keys} aria-hidden="true">
      {keys.map((k, i) => (
        <kbd key={i} className={s.kbd}>
          {k}
        </kbd>
      ))}
    </span>
  );
}

/** Inline runs: struck, inserted and highlighted phrases. */
export function Runs({ runs }: { runs: Run[] }) {
  return (
    <>
      {runs.map((r, i) => {
        if (typeof r === "string") return <span key={i}>{r}</span>;
        if ("del" in r)
          return (
            <del key={i} className={s.del}>
              {r.del}
            </del>
          );
        if ("ins" in r)
          return (
            <ins key={i} className={s.ins}>
              {r.ins}
            </ins>
          );
        return (
          <mark key={i} className={s.hi} style={v(r.n ?? 0)}>
            {r.hi}
            {r.n !== undefined && (
              <sup className={s.anchor} aria-label={`note ${r.n}`}>
                {r.n}
              </sup>
            )}
          </mark>
        );
      })}
    </>
  );
}

const TONE_WORD: Record<Tone, string> = {
  good: "Clear",
  hold: "Held",
  stop: "Stopped",
  info: "Note",
};
const TONE_STATUS: Record<Tone, Status> = {
  good: "done",
  hold: "held",
  stop: "stopped",
  info: "todo",
};

const initials = (role: string) =>
  role
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

/* ---- journey: an activity timeline, landing on the event ------------------ */
function Journey({ actor, span, steps }: JourneyVisual) {
  const n = steps.length;
  return (
    <Window
      type="journey"
      icon="activity"
      title={actor}
      float={
        <>
          {span && (
            <Float className={s.jSpan}>
              <span className={s.fIcon} aria-hidden="true">
                <Icon name="clock" size={14} />
              </span>
              <span className={s.fText}>{span}</span>
            </Float>
          )}
          <Cursor className={s.jCursor} />
        </>
      }
    >
      <div className={s.jHead} aria-hidden="true">
        <span className={s.label}>Steps</span>
        <span className={s.segs} style={{ "--n": n } as CSSProperties}>
          {steps.map((st, i) => (
            <span key={st.label} style={v(i)} />
          ))}
        </span>
        <span className={s.count}>
          {n} of {n}
        </span>
      </div>
      <ol className={s.jList} role="list">
        {steps.map((st, i) => {
          const last = i === n - 1;
          return (
            <li key={st.label} className={s.jRow} style={v(i)} data-r="" data-sel={last ? "" : undefined}>
              <span className={s.jRail} aria-hidden="true">
                <StatusGlyph status={last ? "event" : "done"} className={s.glyph} />
              </span>
              <span className={s.jText}>
                <span className={s.primary}>{st.label}</span>
                <span className={s.secondary}>{st.line}</span>
              </span>
              {st.tag && <span className={s.tag}>{st.tag}</span>}
            </li>
          );
        })}
      </ol>
    </Window>
  );
}

/* ---- compare: an editor's diff, with the reviewer's sign-off ------------- */
type DiffLine = { k: "ctx" | "del" | "add"; old?: number; now?: number; body: ReactNode };
function Compare({ artifact, before, after, note }: CompareVisual) {
  const dels = before.runs.filter((r) => typeof r !== "string" && "del" in r).length;
  const ins = after.runs.filter((r) => typeof r !== "string" && "ins" in r).length;
  const crumbs = artifact.split(" · ");
  // A title both versions share is context: shown once, numbered on both sides.
  const shared = !!before.title && before.title === after.title;
  const lines: DiffLine[] = [];
  let o = 0;
  let n = 0;
  if (shared) lines.push({ k: "ctx", old: ++o, now: ++n, body: <b className={s.dTitle}>{before.title}</b> });
  if (before.title && !shared) lines.push({ k: "del", old: ++o, body: <b className={s.dTitle}>{before.title}</b> });
  lines.push({ k: "del", old: ++o, body: <Runs runs={before.runs} /> });
  if (after.title && !shared) lines.push({ k: "add", now: ++n, body: <b className={s.dTitle}>{after.title}</b> });
  lines.push({ k: "add", now: ++n, body: <Runs runs={after.runs} /> });
  return (
    <Window
      type="compare"
      icon="file"
      title={artifact}
      bar={
        <div className={s.tabs}>
          <span className={s.tab} data-on="" aria-hidden="true">
            <Icon name="file" size={14} />
            <span className={s.tabName}>{crumbs[0]}</span>
            <Icon name="x" size={12} className={s.tabX} />
          </span>
          <span className={s.tbEnd}>
            <span className={s.delta} aria-hidden="true">
              <span data-k="add">+{ins}</span>
              <span data-k="del">−{dels}</span>
            </span>
            <span className={s.example}>Example</span>
            <span className={s.btn} aria-hidden="true">
              <Icon name="more" />
            </span>
          </span>
        </div>
      }
      float={
        note && (
          <Float className={s.cNote}>
            <span className={s.avatar} data-tone="good" aria-hidden="true">
              <Icon name="check" size={13} />
            </span>
            <span className={s.fText}>{note}</span>
          </Float>
        )
      }
    >
      <div className={s.crumbBar}>
        <span className={s.crumbs}>
          {crumbs.map((c, i) => (
            <span key={i} className={s.crumb}>
              {i > 0 && (
                <>
                  <span className={s.srOnly}> · </span>
                  <Icon name="chevronRight" size={12} className={s.crumbSep} />
                </>
              )}
              <span>{c}</span>
            </span>
          ))}
        </span>
        <span className={s.flow}>
          <span className={s.flowFrom}>{before.label ?? "Before"}</span>
          <span className={s.srOnly}> → </span>
          <Icon name="chevronRight" size={12} className={s.crumbSep} />
          <span className={s.flowTo}>{after.label ?? "After"}</span>
        </span>
      </div>
      <div className={s.diff}>
        <div className={s.hunk} aria-hidden="true">
          @@ −1,{o} +1,{n} @@
        </div>
        {lines.map((l, i) => (
          <div key={i} className={s.dLine} data-k={l.k} style={v(i)} data-r="">
            <span className={s.gut} aria-hidden="true">
              {l.old}
            </span>
            <span className={s.gut} aria-hidden="true">
              {l.now}
            </span>
            <span className={s.sign} aria-hidden="true">
              {l.k === "del" ? "−" : l.k === "add" ? "+" : ""}
            </span>
            <span className={s.code}>{l.body}</span>
          </div>
        ))}
        <span className={s.ruler} aria-hidden="true">
          {lines.map((l, i) => (
            <i key={i} data-k={l.k} style={{ top: `${(100 * i) / lines.length}%`, height: `${100 / lines.length}%` }} />
          ))}
        </span>
      </div>
    </Window>
  );
}

/* ---- rulebook: a settings panel, each rule allowed or not ------------------- */
const STAMP: Record<RulebookVisual["rules"][number]["stamp"], string> = {
  passes: "Passes",
  fixed: "Fixed",
  held: "Held",
  "not-allowed": "Not allowed",
};
const STAMP_ICON: Record<RulebookVisual["rules"][number]["stamp"], IconName> = {
  passes: "check",
  fixed: "compose",
  held: "clock",
  "not-allowed": "x",
};
const STAMP_ORDER = ["fixed", "passes", "held", "not-allowed"] as const;
function Rulebook({ title, source, rules }: RulebookVisual) {
  const n = rules.length;
  const counts = STAMP_ORDER.map((k) => [k, rules.filter((r) => r.stamp === k).length] as const).filter(([, c]) => c > 0);
  // The ring: one arc per rule, grouped by stamp.
  const C = 2 * Math.PI * 15;
  const gap = n > 1 ? 2.2 : 0;
  const arcs = counts.map(([k, c], i) => {
    const before = counts.slice(0, i).reduce((sum, [, m]) => sum + m, 0);
    return { k, dash: Math.max(0.1, (C * c) / n - gap), off: -(C * before) / n };
  });
  return (
    <Window
      type="rulebook"
      icon="shield"
      title={title}
      float={
        <Float className={s.rSum} label="Summary">
          <svg className={s.ring} viewBox="0 0 36 36" width="44" height="44" aria-hidden="true">
            <circle cx="18" cy="18" r="15" className={s.ringTrack} />
            {arcs.map((a, i) => (
              <circle key={a.k} cx="18" cy="18" r="15" className={s.ringArc} data-stamp={a.k} strokeDasharray={`${a.dash} ${C}`} strokeDashoffset={a.off} style={v(i)} />
            ))}
          </svg>
          <ul className={s.rLegend} role="list">
            {counts.map(([k, c]) => (
              <li key={k} data-stamp={k}>
                <span className={s.num}>{c}</span> {STAMP[k]}
              </li>
            ))}
          </ul>
        </Float>
      }
    >
      <div className={s.rBody}>
        <ul className={s.group} role="list">
          {rules.map((r, i) => (
            <li key={r.rule} className={s.rRow} style={v(i)} data-r="" data-stamp={r.stamp}>
              <span className={s.rIcon} aria-hidden="true">
                <Icon name={STAMP_ICON[r.stamp]} size={13} />
              </span>
              <span className={s.rText}>
                <span className={s.primary}>{r.rule}</span>
                {r.detail && <span className={s.secondary}>{r.detail}</span>}
              </span>
              <span className={s.rState}>
                <span className={s.rWord}>{STAMP[r.stamp]}</span>
                <span className={s.toggle} aria-hidden="true" data-on={r.stamp === "passes" || r.stamp === "fixed" ? "" : undefined} />
              </span>
            </li>
          ))}
        </ul>
        {source && <p className={s.footnote}>Checked against {source}</p>}
      </div>
    </Window>
  );
}

/* ---- annotate: a document, and its comments beside it ---------------------- */
function Annotate({ doc, meta, excerpt, notes }: AnnotateVisual) {
  return (
    <Window
      type="annotate"
      icon="doc"
      title={doc}
      meta={meta}
      layout="side"
      float={
        <Float className={s.aSide} label="Comments">
          <p className={s.fHead}>
            <Icon name="comment" size={14} />
            <span className={s.label}>Comments</span>
            <span className={s.fCount} aria-hidden="true">
              {notes.length}
            </span>
          </p>
          <ol className={s.aNotes} role="list">
            {notes.map((nt, i) => (
              <li key={nt.n} className={s.aNote} style={v(i)} data-r="">
                <span className={s.avatar} aria-hidden="true">
                  {initials(nt.who)}
                </span>
                <span className={s.aMain}>
                  <span className={s.aWho}>
                    <span className={s.primary}>{nt.who}</span>
                    <span className={s.anchor} aria-label={`on note ${nt.n}`}>
                      {nt.n}
                    </span>
                  </span>
                  <span className={s.secondary}>{nt.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </Float>
      }
    >
      <div className={s.page}>
        {excerpt.map((b, i) =>
          b.kind === "h" ? (
            <p key={i} className={s.pH}>
              <Runs runs={b.runs} />
            </p>
          ) : (
            <p key={i} className={s.pP}>
              <Runs runs={b.runs} />
            </p>
          ),
        )}
      </div>
    </Window>
  );
}

/* ---- route: a workflow graph, a token travelling through it ---------------- */
/* The wires, in a 240 × 100 box laid over the graph's columns (28 / 8 / 20 /
   8 / 36 of 100, visuals.module.css): from a source's right edge to the
   hub's left, and from the hub's right to an outcome's left. */
const X = (pct: number) => (pct / 100) * 240;
const inWire = (y: number) => `M${X(28)} ${y} C ${X(32)} ${y}, ${X(32)} 50, ${X(36)} 50`;
const outWire = (y: number) => `M${X(56)} 50 C ${X(60)} 50, ${X(60)} ${y}, ${X(64)} ${y}`;
function Route({ title, labels, sources, decision, outcomes }: RouteVisual) {
  const ns = sources.length;
  const no = outcomes.length;
  const y = (i: number, n: number) => ((i + 0.5) / n) * 100;
  return (
    <Window
      type="route"
      icon="flow"
      title={title ?? decision.label}
      float={
        decision.line && (
          <Float className={s.gTip}>
            <span className={s.fIcon} aria-hidden="true">
              <Icon name="shield" size={14} />
            </span>
            <span className={s.fText}>{decision.line}</span>
          </Float>
        )
      }
    >
      <div className={s.graph} style={{ "--rows": Math.max(ns, no) } as CSSProperties}>
        <p className={s.gHead} data-col="in" aria-hidden="true">
          {labels?.[0] ?? "From"}
        </p>
        <p className={s.gHead} data-col="hub" aria-hidden="true">
          {labels?.[1] ?? "Through"}
        </p>
        <p className={s.gHead} data-col="out" aria-hidden="true">
          {labels?.[2] ?? "Result"}
        </p>
        <svg className={s.wires} viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden="true">
          {sources.map((x, i) => (
            <path key={x} className={s.wire} d={inWire(y(i, ns))} pathLength={1} style={v(i)} />
          ))}
          {outcomes.map((o, i) => (
            <path key={o.label} className={s.wire} data-tone={o.tone ?? "info"} d={outWire(y(i, no))} pathLength={1} style={v(ns + i)} />
          ))}
          {sources.map((x, i) => (
            <path key={`t${x}`} className={s.token} d={inWire(y(i, ns))} pathLength={1} style={v(i)} />
          ))}
          {outcomes.map((o, i) => (
            <path key={`t${o.label}`} className={s.token} data-out="" data-tone={o.tone ?? "info"} d={outWire(y(i, no))} pathLength={1} style={v(i)} />
          ))}
        </svg>
        <ul className={s.gCol} data-col="in" role="list" aria-label={labels?.[0] ?? "From"} style={{ "--n": ns } as CSSProperties}>
          {sources.map((x, i) => (
            <li key={x} className={s.node} style={v(i)} data-r="">
              <Icon name="file" size={14} />
              <span>{x}</span>
            </li>
          ))}
        </ul>
        <div className={s.gHubCol}>
          <div className={s.hub}>
            <span className={s.hubIcon} aria-hidden="true">
              <Icon name="shield" size={15} />
            </span>
            <span className={s.primary}>{decision.label}</span>
          </div>
        </div>
        <ul className={s.gCol} data-col="out" role="list" aria-label={labels?.[2] ?? "Result"} style={{ "--n": no } as CSSProperties}>
          {outcomes.map((o, i) => (
            <li key={o.label} className={s.node} data-out="" data-tone={o.tone ?? "info"} style={v(ns + i)} data-r="">
              <StatusGlyph status={TONE_STATUS[o.tone ?? "info"]} className={s.glyph} />
              <span className={s.oText}>
                <span className={s.oHead}>
                  <span className={s.primary}>{o.label}</span>
                  <span className={s.oTag}>{o.tag ?? TONE_WORD[o.tone ?? "info"]}</span>
                </span>
                {o.line && <span className={s.secondary}>{o.line}</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Window>
  );
}

/* ---- map: a map tile, a service ring, and the places in a legend ---------- */
/* City blocks, as a dark map draws them: an uneven grid of soft plots, the
   streets the gaps between them. */
const BLOCK_X = [0, 7, 15, 22, 31, 38, 46, 53, 60, 68, 76, 84, 92, 100];
const BLOCK_Y = [0, 8, 15, 23, 31, 38, 46, 54, 60, 66];
const BLOCKS: [number, number, number, number][] = [];
for (let i = 0; i < BLOCK_X.length - 1; i++) {
  for (let j = 0; j < BLOCK_Y.length - 1; j++) {
    if ((i * 7 + j * 3) % 5 === 0) continue;
    const g = (i + j) % 3 === 0 ? 1.4 : 0.9;
    const [x, y, w, h] = [BLOCK_X[i] + g / 2, BLOCK_Y[j] + g / 2, BLOCK_X[i + 1] - BLOCK_X[i] - g, BLOCK_Y[j + 1] - BLOCK_Y[j] - g];
    // Every other plot is split by an alley.
    if ((i + 2 * j) % 3 === 1) {
      const a = w * (0.38 + ((i * j) % 3) * 0.1);
      BLOCKS.push([x, y, a - 0.25, h], [x + a + 0.25, y, w - a - 0.25, h]);
    } else BLOCKS.push([x, y, w, h]);
  }
}

function MapView({ area, center, radius, pins }: MapVisual) {
  const H = 66;
  const inside = pins.filter((p) => !p.outside).length;
  const cy = (center.y / 100) * H;
  return (
    <Window
      type="map"
      icon="pin"
      title={area}
      layout="under"
      float={
        <Float className={s.mLegend} label="Places">
          <p className={s.fHead}>
            <Icon name="pin" size={14} />
            <span className={s.label}>Places</span>
            <span className={s.fCount} aria-hidden="true">
              {inside} in ring
            </span>
          </p>
          <ol className={s.mList} role="list">
            {pins.map((p, i) => (
              <li key={p.label} style={v(i)} data-r="" data-out={p.outside ? "" : undefined}>
                <span className={s.mNum} aria-hidden="true">
                  {i + 1}
                </span>
                <span className={s.mText}>
                  <span className={s.primary}>{p.label}</span>
                  {p.line && <span className={s.secondary}>{p.line}</span>}
                </span>
                <span className={s.srOnly}>{p.outside ? "Outside the ring" : "Inside the ring"}</span>
              </li>
            ))}
          </ol>
        </Float>
      }
    >
      <div className={s.map} style={{ "--mcx": `${center.x}%`, "--mcy": `${center.y}%` } as CSSProperties}>
        <svg className={s.tile} viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {BLOCKS.map(([x, y, w, h], i) => (
            <rect key={i} x={x} y={y} width={w} height={h} rx="0.7" className={s.block} />
          ))}
          <path d={`M0 ${H * 0.2} C 20 ${H * 0.24}, 34 ${H * 0.14}, 52 ${H * 0.22} S 84 ${H * 0.36}, 100 ${H * 0.3}`} className={s.road} />
          <rect x="57" y="5.5" width="17" height="12.5" rx="1.6" className={s.park} />
          <path d={`M-2 ${H * 0.74} C 18 ${H * 0.64}, 30 ${H * 0.86}, 52 ${H * 0.77} S 86 ${H * 0.6}, 102 ${H * 0.68}`} className={s.water} />
          <path d={`M0 ${H * 0.96} L100 ${H * 0.08}`} className={s.avenue} />
          <path d={`M0 ${H * 0.36} L100 ${H * 0.42}`} className={s.road} />
          <path d={`M${30} 0 L${36} ${H}`} className={s.road} />
          <circle cx={center.x} cy={cy} r={radius} className={s.ringFill} />
          <circle cx={center.x} cy={cy} r={radius} className={s.ringLine} pathLength={100} />
        </svg>
        <span className={s.biz} style={{ left: `${center.x}%`, top: `${center.y}%` }}>
          <span className={s.bizDot} aria-hidden="true" />
          <span className={s.bizLabel}>{center.label}</span>
        </span>
        {pins.map((p, i) => (
          <span key={p.label} className={s.pin} data-out={p.outside ? "" : undefined} aria-hidden="true" style={{ ...v(i), left: `${p.x}%`, top: `${p.y}%` }}>
            {i + 1}
          </span>
        ))}
        <span className={s.zoom} aria-hidden="true">
          <Icon name="plus" size={13} />
          <Icon name="minus" size={13} />
        </span>
        <span className={s.scale} aria-hidden="true">
          <span />
        </span>
      </div>
    </Window>
  );
}

/* ---- thread: an inbox, a reply composer, and a toast ------------------------ */
function Thread({ channel, items }: ThreadVisual) {
  const last = items[items.length - 1];
  return (
    <Window
      type="thread"
      icon="inbox"
      title={channel}
      tools={
        <span className={s.btn} aria-hidden="true">
          <Icon name="filter" />
        </span>
      }
      float={
        last?.tag && (
          <Float className={s.toast}>
            <StatusGlyph status={TONE_STATUS[last.tone ?? "good"]} className={s.glyph} />
            <span className={s.fText} data-tone={last.tone ?? "good"}>
              {last.tag}
            </span>
          </Float>
        )
      }
    >
      <ol className={s.tList} role="list">
        {items.map((it, i) => {
          const isLast = i === items.length - 1;
          const unread = it.tone === "hold" || it.tone === "stop";
          return (
            <li key={i} className={s.tRow} style={v(i)} data-r="" data-sel={isLast ? "" : undefined} data-tone={it.tone ?? "info"}>
              <span className={s.unread} aria-hidden="true" data-on={unread ? "" : undefined} />
              <span className={s.avatar} aria-hidden="true">
                {initials(it.from)}
              </span>
              <span className={s.tMain}>
                <span className={s.tHead}>
                  <span className={s.primary}>{it.from}</span>
                  {it.when && <span className={s.when}>{it.when}</span>}
                </span>
                <span className={s.secondary}>{it.text}</span>
                {it.tag && !isLast && (
                  <span className={s.label2} data-tone={it.tone ?? "info"}>
                    <span className={s.dot} aria-hidden="true" />
                    {it.tag}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
      <div className={s.composer} aria-hidden="true">
        <Icon name="paperclip" size={15} />
        <span className={s.composerField}>Reply</span>
        <span className={s.sendBtn}>
          <Icon name="send" size={14} />
        </span>
      </div>
    </Window>
  );
}

/* ---- query: a search palette, or an assistant's answer, and a preview ------- */
function Query({ surface, query, answer, cards }: QueryVisual) {
  const own = cards.find((c) => c.own) ?? cards[0];
  const favicon = (src: string) => src.replace(/^www\./, "")[0]?.toUpperCase() ?? "";
  const float = own && (
    <Float className={s.qPreview}>
      <span className={s.fText}>{own.text}</span>
      <span className={s.qOpen} aria-hidden="true">
        <kbd className={s.kbd}>
          <Icon name="enter" size={12} />
        </kbd>
        Open
      </span>
    </Float>
  );
  if (surface === "assistant") {
    return (
      <Window type="query" icon="sparkle" title="AI answer" float={float}>
        <div className={s.chat}>
          <p className={s.bubble}>
            <span className={s.qText}>{query}</span>
          </p>
          <div className={s.reply}>
            <span className={s.bot} aria-hidden="true">
              <Icon name="sparkle" size={14} />
            </span>
            <div className={s.replyBody}>
              {answer && <p className={s.answer}>{answer}</p>}
              <ol className={s.sources} role="list">
                {cards.map((c, i) => (
                  <li key={c.title} className={s.source} style={v(i)} data-r="" data-own={c === own ? "" : undefined}>
                    <span className={s.fav} aria-hidden="true">
                      {favicon(c.source)}
                    </span>
                    <span className={s.qRowText}>
                      <span className={s.primary}>{c.title}</span>
                      {c !== own && <span className={s.secondary}>{c.text}</span>}
                      <span className={s.domain}>{c.source}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </Window>
    );
  }
  return (
    <Window
      type="query"
      icon="search"
      title="Search"
      float={float}
      bar={
        <div className={s.field}>
          <Icon name="search" className={s.fieldIcon} />
          <span className={s.qType} style={{ "--chars": query.length } as CSSProperties}>
            <span className={s.qText}>{query}</span>
            <span className={s.caret} aria-hidden="true" />
          </span>
          <span className={s.tbEnd}>
            <span className={s.example}>Example</span>
            <Keys keys={["⌘", "K"]} />
          </span>
        </div>
      }
    >
      <ol className={s.results} role="list">
        {cards.map((c, i) => (
          <li key={c.title} className={s.result} style={v(i)} data-r="" data-sel={c === own ? "" : undefined}>
            <span className={s.fav} aria-hidden="true">
              {favicon(c.source)}
            </span>
            <span className={s.qRowText}>
              <span className={s.primary}>{c.title}</span>
              {c !== own && <span className={s.secondary}>{c.text}</span>}
              <span className={s.domain}>{c.source}</span>
            </span>
            {c === own && (
              <kbd className={s.kbd} aria-hidden="true">
                <Icon name="enter" size={12} />
              </kbd>
            )}
          </li>
        ))}
      </ol>
      <div className={s.paletteFoot} aria-hidden="true">
        <span>
          <Keys keys={[<Icon key="u" name="up" size={12} />, <Icon key="d" name="down" size={12} />]} /> Move
        </span>
        <span>
          <Keys keys={[<Icon key="e" name="enter" size={12} />]} /> Open
        </span>
      </div>
    </Window>
  );
}

/* ---- ledger: one wide table, a result that floats over it ------------------- */
function Ledger({ title, columns, rows, result }: LedgerVisual) {
  const flagged = rows.filter((r) => r.flag).length;
  return (
    <Window
      type="ledger"
      icon="bank"
      title={title}
      tools={
        <span className={s.seg} aria-hidden="true">
          <span data-on="">All</span>
          <span>Flagged</span>
        </span>
      }
      float={
        <Float className={s.lSum}>
          <span className={s.bar} aria-hidden="true">
            {rows.map((r, i) => (
              <span key={r.item} data-flag={r.flag ? "" : undefined} style={v(i)} />
            ))}
          </span>
          <span className={s.fText} data-flagged={flagged ? "" : undefined}>
            {result}
          </span>
        </Float>
      }
    >
      <table className={s.table}>
        <thead>
          <tr>
            <th scope="col">Item</th>
            <th scope="col">{columns[0]}</th>
            <th scope="col">{columns[1]}</th>
            <th scope="col">
              <span className={s.srOnly}>Status</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.item} className={s.lRow} style={v(i)} data-r="" data-flag={r.flag ? "" : undefined}>
              <th scope="row">
                <span className={s.primary}>{r.item}</span>
                {r.flag && <span className={s.flag}>{r.flag}</span>}
              </th>
              <td data-col={columns[0]}>{r.left}</td>
              <td data-col={columns[1]}>{r.right}</td>
              <td className={s.lMark}>
                <StatusGlyph status={r.flag ? "held" : "done"} className={s.glyph} />
                <span className={s.srOnly}>{r.flag ? "Flagged" : "Matched"}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Window>
  );
}

/* ---- layers: an exploded stack of plates, each labelled ----------------------- */
function Layers({ title, layers }: LayersVisual) {
  const n = layers.length;
  return (
    <Window type="layers" icon="layers" title={title ?? "The stack"} peek float={<Cursor className={s.yCursor} />}>
      <ol className={s.yList} role="list" style={{ "--n": n } as CSSProperties}>
        {layers.map((l, i) => (
          <li key={l.name} className={s.yRow} style={{ ...v(i), zIndex: n - i }} data-r="" data-sel={i === n - 1 ? "" : undefined}>
            <span className={s.plateCell} aria-hidden="true">
              <span className={s.plate} />
            </span>
            <span className={s.yText}>
              <span className={s.yHead}>
                <span className={s.primary}>{l.name}</span>
                {l.tag && <span className={s.tag}>{l.tag}</span>}
              </span>
              <span className={s.secondary}>{l.line}</span>
            </span>
          </li>
        ))}
      </ol>
    </Window>
  );
}
