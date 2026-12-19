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
import { LiquidGlass } from "./LiquidGlass";
import s from "./chapters.module.css";

/*
 * The chapters' visuals, one per type (content/commercial/chapters/types.ts).
 * Server components: every word is in the HTML. Each sits in a liquid glass
 * panel (./LiquidGlass); its parts are lighter glass tiles, tokens and
 * beads. InView (./InView) marks the frame data-in and
 * chapters.module.css plays the entrance once. `--d` is an element's place
 * in its visual's sequence, `--n` the sequence's length.
 */

const v = (d: number, n?: number) => ({ "--d": d, ...(n !== undefined ? { "--n": n } : {}) }) as CSSProperties;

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

/** A small line icon for each visual type, shown in the panel's bar. */
const ICON: Record<Visual["type"], ReactNode> = {
  journey: <path d="M4 2.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM4 10.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM4 5.5v5M8 4h5M8 12h3.5" />,
  compare: <path d="M2.5 3.5h11v9h-11zM8 3.5v9M4.5 6.5h1.5M10 6.5h1.5M10 9h1.5" />,
  rulebook: <path d="M3 4.5l1.2 1.2L6.5 3.5M3 10.5l1.2 1.2 2.3-2.2M8.5 5h5M8.5 11h5" />,
  annotate: <path d="M3.5 2.5h6l3 3v8h-9zM9.5 2.5v3h3M5.5 8h5M5.5 10.5h3" />,
  route: <path d="M3 4h2.5M3 12h2.5M5.5 4L8 8l-2.5 4M8 8h2.5M10.5 8l2.5-3.5M10.5 8l2.5 3.5" />,
  map: <path d="M8 14s4.5-4 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 10 8 14 8 14zM8 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />,
  thread: <path d="M2.5 4a1.5 1.5 0 0 1 1.5-1.5h8A1.5 1.5 0 0 1 13.5 4v5.5A1.5 1.5 0 0 1 12 11H7l-3 2.5V11a1.5 1.5 0 0 1-1.5-1.5zM5.5 6h5M5.5 8.2h3" />,
  query: <path d="M7 11.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM10.3 10.3L13.5 13.5" />,
  ledger: <path d="M2.5 3.5h11v9h-11zM2.5 6.5h11M2.5 9.5h11M7 3.5v9" />,
  layers: <path d="M8 2.5l5.5 3-5.5 3-5.5-3zM2.5 8.2L8 11.2l5.5-3M2.5 10.8L8 13.8l5.5-3" />,
};

/** A small figure that overlaps the card's corner: a value from the visual's own data, and a line under it. */
type ChipData = { value: string; label?: string; tone?: Tone };

/**
 * The liquid glass card every visual sits in, floating on its gradient
 * canvas (Chapters.tsx): a bar with the visual's icon and title, then the
 * content. The canvas draws the card's glass (data-pane), so the card asks
 * for no refraction of its own. `chip` repeats one value from the visual
 * as a small glass figure on the card's corner; it is decoration (the card
 * says the same), so it is hidden from assistive tech.
 */
function Panel({ type, title, meta, chip, children }: { type: Visual["type"]; title: ReactNode; meta?: ReactNode; chip?: ChipData; children: ReactNode }) {
  return (
    <div className={s.card}>
      <LiquidGlass className={s.panel} contentClassName={s.pc} data-type={type} data-pane="" refraction={false}>
        <div className={s.bar}>
          <span className={s.barTitle}>
            <span className={s.barIcon} aria-hidden="true">
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
                {ICON[type]}
              </svg>
            </span>
            <span>{title}</span>
          </span>
          <span className={s.barMeta}>
            {meta && <span>{meta}</span>}
            <span className={s.example}>Example</span>
          </span>
        </div>
        {children}
      </LiquidGlass>
      {chip && (
        <span className={s.chip} data-tone={chip.tone ?? "info"} aria-hidden="true">
          <b className={s.chipValue}>{chip.value}</b>
          {chip.label && <span className={s.chipLabel}>{chip.label}</span>}
        </span>
      )}
    </div>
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
            {r.n !== undefined && <sup className={s.hiN}>{r.n}</sup>}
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

/* ---- journey: the steps on a rail a light travels along ----------------- */
function Journey({ actor, span, steps }: JourneyVisual) {
  const n = steps.length;
  const last = steps[n - 1];
  return (
    <Panel
      type="journey"
      title={actor}
      meta={span}
      chip={
        last && {
          value: last.tag ?? last.label,
          label: last.tag ? last.label : undefined,
          tone: "good",
        }
      }
    >
      <div className={s.jBody}>
        <ol className={s.jSteps} role="list">
          {steps.map((st, i) => (
            <li key={st.label} className={s.jStep} style={v(i, n)} data-last={i === n - 1 ? "" : undefined}>
              <span aria-hidden="true" className={s.jNode} />
              <span className={s.jText}>
                <b>{st.label}</b>
                <span>{st.line}</span>
              </span>
              {st.tag && <span className={s.jTag}>{st.tag}</span>}
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}

/* ---- compare: before and after, the after swept in ---------------------- */
function Compare({ artifact, before, after, note }: CompareVisual) {
  return (
    <Panel
      type="compare"
      title={artifact}
      chip={{
        value: after.label ?? "After",
        label: after.title,
        tone: "good",
      }}
    >
      <div className={s.cPanes}>
        <div className={s.cPane} data-side="before">
          <p className={s.cLabel}>{before.label ?? "Before"}</p>
          {before.title && <p className={s.cTitle}>{before.title}</p>}
          <p className={s.cText}>
            <Runs runs={before.runs} />
          </p>
        </div>
        <div className={s.cPane} data-side="after">
          <span aria-hidden="true" className={s.cSweep} />
          <div className={s.cAfter}>
            <p className={s.cLabel}>{after.label ?? "After"}</p>
            {after.title && <p className={s.cTitle}>{after.title}</p>}
            <p className={s.cText}>
              <Runs runs={after.runs} />
            </p>
          </div>
        </div>
      </div>
      {note && <p className={s.cNote}>{note}</p>}
    </Panel>
  );
}

/* ---- rulebook: each rule checked off with a stamp ----------------------- */
const STAMP: Record<RulebookVisual["rules"][number]["stamp"], string> = {
  passes: "Passes",
  fixed: "Fixed",
  held: "Held",
  "not-allowed": "Not allowed",
};
function Rulebook({ title, source, rules }: RulebookVisual) {
  const n = rules.length;
  const held = rules.filter((r) => r.stamp === "held").length;
  return (
    <Panel
      type="rulebook"
      title={title}
      chip={{
        value: `${n} reviewed`,
        label: held ? `${held} held` : undefined,
        tone: held ? "hold" : "good",
      }}
    >
      {source && <p className={s.rSource}>Checked against {source}</p>}
      <ul className={s.rList} role="list">
        {rules.map((r, i) => (
          <li key={r.rule} className={s.rRow} style={v(i, n)}>
            <span className={s.rText}>
              <b>{r.rule}</b>
              {r.detail && <span>{r.detail}</span>}
            </span>
            <span className={s.stamp} data-stamp={r.stamp}>
              {STAMP[r.stamp]}
            </span>
          </li>
        ))}
      </ul>
      <p className={s.rFoot} style={v(n, n)}>
        <span>
          {n} reviewed{held ? ` · ${held} held` : ""}
        </span>
        <span className={s.rMeter} aria-hidden="true">
          <span />
        </span>
      </p>
    </Panel>
  );
}

/* ---- annotate: a document excerpt, highlights and margin notes ---------- */
function Annotate({ doc, meta, excerpt, notes }: AnnotateVisual) {
  return (
    <Panel
      type="annotate"
      title={doc}
      meta={meta}
      chip={{
        value: `${notes.length} notes`,
        label: notes[0]?.who,
        tone: "info",
      }}
    >
      <div className={s.aBody}>
        <div className={s.aDoc}>
          {excerpt.map((b, i) =>
            b.kind === "h" ? (
              <p key={i} className={s.aH}>
                <Runs runs={b.runs} />
              </p>
            ) : (
              <p key={i} className={s.aP}>
                <Runs runs={b.runs} />
              </p>
            ),
          )}
        </div>
        <ol className={s.aNotes} role="list" aria-label="Margin notes">
          {notes.map((nt, i) => (
            <li key={nt.n} className={s.aNote} style={v(i, notes.length)}>
              <span className={s.aNum} aria-hidden="true">
                {nt.n}
              </span>
              <span>
                <b>{nt.who}</b>
                <span>{nt.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}

/* ---- route: sources, a decision, destinations; pulses on the edges ------ */
function Route({ title, labels, sources, decision, outcomes }: RouteVisual) {
  return (
    <Panel type="route" title={title ?? decision.label} chip={{ value: decision.label, label: decision.line, tone: "good" }}>
      <div className={s.gWrap}>
        <div className={s.graph}>
          <p className={s.gHead} data-col="in" aria-hidden="true">
            {labels?.[0] ?? "From"}
          </p>
          <p className={s.gHead} data-col="hub" aria-hidden="true">
            {labels?.[1] ?? "Through"}
          </p>
          <p className={s.gHead} data-col="out" aria-hidden="true">
            {labels?.[2] ?? "Result"}
          </p>
          <ul className={s.gSources} role="list" aria-label={labels?.[0] ?? "From"}>
            {sources.map((x, i) => (
              <li key={x} className={s.gSrc} style={v(i, sources.length)}>
                {x}
              </li>
            ))}
          </ul>
          <div className={s.gHub}>
            <b>{decision.label}</b>
            {decision.line && <span>{decision.line}</span>}
          </div>
          <ul className={s.gOuts} role="list" aria-label={labels?.[2] ?? "Result"}>
            {outcomes.map((o, i) => (
              <li key={o.label} className={s.gOut} style={v(i, outcomes.length)} data-tone={o.tone ?? "info"}>
                <span className={s.gOutHead}>
                  <b>{o.label}</b>
                  <span className={s.gTone}>{o.tag ?? TONE_WORD[o.tone ?? "info"]}</span>
                </span>
                {o.line && <span className={s.gOutLine}>{o.line}</span>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}

/* ---- map: an abstract street grid, pins inside a service ring ----------- */
function MapView({ area, center, radius, pins }: MapVisual) {
  const H = 64;
  const inside = pins.filter((p) => !p.outside).length;
  return (
    <Panel
      type="map"
      title={area}
      chip={{
        value: center.label,
        label: `${inside} of ${pins.length} places inside the ring`,
        tone: "good",
      }}
    >
      <div className={s.mapWrap}>
        <div
          className={s.mMap}
          style={
            {
              "--mcx": `${center.x}%`,
              "--mcy": `${center.y}%`,
            } as CSSProperties
          }
        >
          <svg className={s.mStreets} viewBox={`0 0 100 ${H}`} aria-hidden="true">
            <rect x="58" y="6" width="16" height="12" rx="1.5" className={s.mPark} />
            <path d="M-2 46 C 18 40, 30 56, 52 50 S 86 38, 102 44" className={s.mRiver} />
            {[8, 19, 30, 41, 52, 60].map((y) => (
              <line key={`h${y}`} x1="0" x2="100" y1={y} y2={y} className={s.mStreet} />
            ))}
            {[9, 22, 36, 50, 64, 78, 91].map((x) => (
              <line key={`v${x}`} x1={x} x2={x} y1="0" y2={H} className={s.mStreet} />
            ))}
            <line x1="0" y1={H} x2="100" y2="4" className={s.mAvenue} />
            <circle cx={center.x} cy={(center.y / 100) * H} r={radius} className={s.mRingFill} />
            <circle cx={center.x} cy={(center.y / 100) * H} r={radius} className={s.mRing} pathLength={100} />
          </svg>
          <span className={s.mCenter} style={{ left: `${center.x}%`, top: `${center.y}%` }}>
            <span className={s.mCenterDot} aria-hidden="true" />
            <span className={s.mCenterLabel}>{center.label}</span>
          </span>
          {pins.map((p, i) => (
            <span key={p.label} className={s.mPin} data-out={p.outside ? "" : undefined} aria-hidden="true" style={{ ...v(i, pins.length), left: `${p.x}%`, top: `${p.y}%` }}>
              {i + 1}
            </span>
          ))}
        </div>
        <ol className={s.mLegend} role="list">
          {pins.map((p, i) => (
            <li key={p.label} style={v(i, pins.length)} data-out={p.outside ? "" : undefined}>
              <span className={s.mNum} aria-hidden="true">
                {i + 1}
              </span>
              <span>
                <b>{p.label}</b>
                {p.line && <span>{p.line}</span>}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}

/* ---- thread: messages arriving as cards --------------------------------- */
const initials = (role: string) =>
  role
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
function Thread({ channel, items }: ThreadVisual) {
  const last = items[items.length - 1];
  return (
    <Panel
      type="thread"
      title={channel}
      meta={`${items.length} new`}
      chip={
        last && {
          value: last.tag ?? `${items.length} new`,
          label: last.from,
          tone: last.tone ?? "good",
        }
      }
    >
      <ol className={s.tList} role="list">
        {items.map((it, i) => (
          <li key={i} className={s.tCard} style={v(i, items.length)} data-tone={it.tone ?? "info"}>
            <span className={s.tAvatar} aria-hidden="true">
              {initials(it.from)}
            </span>
            <span className={s.tMain}>
              <span className={s.tHead}>
                <b>{it.from}</b>
                {it.when && <span className={s.tWhen}>{it.when}</span>}
              </span>
              <span className={s.tText}>{it.text}</span>
            </span>
            {it.tag && <span className={s.tTag}>{it.tag}</span>}
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/* ---- query: a query typed, then answer cards with sources ---------------- */
function Query({ surface, query, answer, cards }: QueryVisual) {
  const own = cards.find((c) => c.own) ?? cards[0];
  return (
    <Panel type="query" title={surface === "assistant" ? "AI answer" : "Search"} chip={own && { value: own.source, label: own.title, tone: "good" }}>
      <div className={s.qBox} data-surface={surface}>
        <span className={s.qIcon} aria-hidden="true">
          {surface === "assistant" ? (
            <svg viewBox="0 0 16 16" width="16" height="16">
              <path d="M8 1.5l1.6 4.2 4.4 1.3-4.4 1.3L8 12.5 6.4 8.3 2 7l4.4-1.3z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="16" height="16">
              <circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
              <path d="M10.4 10.4L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          )}
        </span>
        <span className={s.qType} style={{ "--chars": query.length } as CSSProperties}>
          <span className={s.qText}>{query}</span>
          <span className={s.qCaret} aria-hidden="true" />
        </span>
      </div>
      {answer && <p className={s.qAnswer}>{answer}</p>}
      <ol className={s.qCards} role="list">
        {cards.map((c, i) => (
          <li key={c.title} className={s.qCard} style={v(i, cards.length)} data-own={c.own ? "" : undefined}>
            <b>{c.title}</b>
            <span>{c.text}</span>
            <span className={s.qSource}>{c.source}</span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/* ---- ledger: two columns that reconcile, one flagged -------------------- */
function Ledger({ title, columns, rows, result }: LedgerVisual) {
  const n = rows.length;
  const [head, ...rest] = result.split(" · ");
  return (
    <Panel
      type="ledger"
      title={title}
      chip={{
        value: head,
        label: rest.join(" · ") || undefined,
        tone: rows.some((r) => r.flag) ? "hold" : "good",
      }}
    >
      <table className={s.lTable}>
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
            <tr key={r.item} className={s.lRow} style={v(i, n)} data-flag={r.flag ? "" : undefined}>
              <th scope="row">
                {r.item}
                {r.flag && <span className={s.lFlag}>{r.flag}</span>}
              </th>
              <td data-col={columns[0]}>{r.left}</td>
              <td data-col={columns[1]}>{r.right}</td>
              <td className={s.lMark}>
                {r.flag ? (
                  <span className={s.lBad}>
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                      <path d="M8 3v6M8 12.2v.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
                    </svg>
                    <span className={s.srOnly}>Flagged</span>
                  </span>
                ) : (
                  <span className={s.lOk}>
                    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                      <path d="M3.5 8.5l3 3 6-7" pathLength={10} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                    </svg>
                    <span className={s.srOnly}>Matched</span>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.lResult} style={v(n, n)}>
        {result}
      </p>
    </Panel>
  );
}

/* ---- layers: a system's stack, lit in order ----------------------------- */
function Layers({ title, layers }: LayersVisual) {
  const n = layers.length;
  return (
    <Panel type="layers" title={title ?? "The stack"} meta={`${n} layers`} chip={{ value: `${n} layers`, label: layers[n - 1]?.name, tone: "info" }}>
      <div className={s.yStack} style={v(0, n)}>
        <span aria-hidden="true" className={s.yScan} />
        <ol className={s.yList} role="list">
          {layers.map((l, i) => (
            <li key={l.name} className={s.yLayer} style={v(i, n)}>
              <span className={s.yIdx} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={s.yText}>
                <b>{l.name}</b>
                <span>{l.line}</span>
              </span>
              {l.tag && <span className={s.yTag}>{l.tag}</span>}
            </li>
          ))}
        </ol>
      </div>
    </Panel>
  );
}
