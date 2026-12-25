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
import { Plate, PlateDefs } from "./Plate";
import { townPlan } from "./plan";
import s from "./drawings.module.css";

/*
 * The chapters' drawings, one per kind (content/commercial/chapters/types.ts).
 * Each is one piece of printed matter: a timetable, a proof, a house rule, a
 * page with notes in its margin, a line plan, a town plan, a scene from a
 * play, a question and its answers, a page of an account book, a stack of
 * glass. Server components: every word is in the HTML and always visible.
 * What plays once, when InView marks the drawing data-in, is only the hand:
 * the line that is traveled, the pencil, the tick, the ring. `--i` is an
 * element's place in that order.
 */

const at = (i: number, more?: Record<string, string | number>) => ({ "--i": i, ...more }) as CSSProperties;

export function Drawing({ visual, id }: { visual: Visual; id: string }) {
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
      return <TownPlan {...visual} />;
    case "thread":
      return <Thread {...visual} />;
    case "query":
      return <Query {...visual} />;
    case "ledger":
      return <Ledger {...visual} />;
    case "layers":
      return <Layers {...visual} id={id} />;
  }
}

/** For assistive technology only. */
const Said = ({ children }: { children: ReactNode }) => (
  <span className="sr-only">
    <span>{children}</span>
  </span>
);

/** A telephone number keeps its area code on its line. */
const kept = (t: string) => t.replace(/(\(\d{3}\)) (?=\d)/g, "$1\u00a0");

/** Inline runs: struck, inserted and marked phrases. */
function Runs({ runs }: { runs: Run[] }) {
  return runs.map((r, i) => {
    if (typeof r === "string") return <span key={i}>{kept(r)}</span>;
    if ("del" in r)
      return (
        <del key={i} className={s.struck}>
          {r.del}
        </del>
      );
    if ("ins" in r)
      return (
        <ins key={i} className={s.set}>
          {kept(r.ins)}
        </ins>
      );
    return (
      <mark key={i} className={s.marked} style={at(r.n ?? 0)}>
        {r.hi}
        <i className={s.lead} aria-hidden="true" />
      </mark>
    );
  });
}

/* ---- journey: a timetable, one line traveled to its last stop -------------- */
function Journey({ actor, span, steps }: JourneyVisual) {
  return (
    <div className={s.journey}>
      <p className={s.of}>{actor}</p>
      <ol role="list" style={at(0, { "--n": steps.length })}>
        {steps.map((st, i) => (
          <li key={st.label} style={at(i)}>
            <p className={s.stop}>{st.label}</p>
            <p className={s.remark}>{st.line}</p>
            {st.tag && <p className={s.word}>{st.tag}</p>}
          </li>
        ))}
      </ol>
      {span && <p className={s.foot}>{span}</p>}
    </div>
  );
}

/* ---- compare: a proof, the old paragraph struck and the new one set -------- */
function Compare({ artifact, before, after, note }: CompareVisual) {
  const same = before.title === after.title;
  return (
    <div className={`${s.sheet} ${s.compare}`}>
      <p className={s.of}>{artifact}</p>
      <div className={s.old}>
        <p className={s.version}>{before.label ?? "Before"}</p>
        {before.title && <p className={s.oldTitle}>{same ? before.title : <del className={s.struck}>{before.title}</del>}</p>}
        <p className={s.oldText}>
          <Runs runs={before.runs} />
        </p>
      </div>
      <div className={s.now}>
        <p className={s.version}>{after.label ?? "After"}</p>
        {after.title && <p className={s.nowTitle}>{after.title}</p>}
        <p className={s.nowText}>
          <Runs runs={after.runs} />
        </p>
      </div>
      {note && <p className={s.editor}>{note}</p>}
    </div>
  );
}

/* ---- rulebook: a posted list of clauses, each with its verdict ------------- */
const VERDICT: Record<RulebookVisual["rules"][number]["stamp"], string> = {
  passes: "Passes",
  fixed: "Fixed",
  held: "Held",
  "not-allowed": "Not allowed",
};
function Rulebook({ title, source, rules }: RulebookVisual) {
  return (
    <div className={`${s.sheet} ${s.rulebook}`}>
      <p className={s.of}>{title}</p>
      <ul role="list">
        {rules.map((r, i) => (
          <li key={r.rule} data-verdict={r.stamp} style={at(i)}>
            <p className={s.claim}>{r.stamp === "not-allowed" ? <s className={s.struck}>{r.rule}</s> : r.rule}</p>
            {r.detail && <p className={s.remark}>{r.detail}</p>}
            <p className={s.verdict}>{VERDICT[r.stamp]}</p>
          </li>
        ))}
      </ul>
      {source && <p className={s.foot}>Checked against {source}</p>}
    </div>
  );
}

/* ---- annotate: a page of a document and the notes in its margin ------------ */
function Annotate({ doc, meta, excerpt, notes }: AnnotateVisual) {
  const marks = (runs: Run[]) => runs.flatMap((r) => (typeof r === "object" && "hi" in r && r.n !== undefined ? [r.n] : []));
  return (
    <div className={s.annotate}>
      <p className={s.running}>
        <span>{doc}</span>
        {meta && <span>{meta}</span>}
      </p>
      {excerpt.map((b, i) => {
        const here = marks(b.runs);
        const beside = notes.filter((x) => here.includes(x.n));
        return (
          <div key={i} className={s.passage}>
            <p className={b.kind === "h" ? s.docTitle : s.docText}>
              <Runs runs={b.runs} />
            </p>
            {beside.length > 0 && (
              <div className={s.margin}>
                {beside.map((x) => (
                  <p key={x.n} className={s.note} style={at(x.n)}>
                    <b>{x.who}</b> <span>{x.text}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ---- route: names standing on lines that meet at one word and part --------- */
const TONE_WORD: Record<Tone, string> = { good: "Clear", hold: "Held", stop: "Stopped", info: "Note" };
/* Where the lines bend, in hundredths of the width (drawings.module.css, .route). */
const BEND = { in: 25, hub: 38, off: 62, out: 71 };
const row = (i: number, n: number) => +(((i + 0.5) / n) * 100).toFixed(2);
function Route({ title, labels, sources, decision, outcomes }: RouteVisual) {
  const meet = (BEND.in + BEND.hub) / 2;
  const part = (BEND.off + BEND.out) / 2;
  const heads = labels ?? ["From", "Through", "Result"];
  return (
    <div className={s.route}>
      {title && <p className={s.of}>{title}</p>}
      <div className={s.lines}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {sources.map((x, i) => (
            <path key={x} d={`M0 ${row(i, sources.length)}H${BEND.in}C${meet} ${row(i, sources.length)} ${meet} 50 ${BEND.hub} 50`} />
          ))}
          <path d={`M${BEND.hub} 50H${BEND.off}`} />
          {outcomes.map((o, i) => {
            const y = row(i, outcomes.length);
            const stops = o.tone === "stop" || o.tone === "hold";
            return <path key={o.label} data-tone={o.tone ?? "info"} d={`M${BEND.off} 50C${part} 50 ${part} ${y} ${BEND.out} ${y}${stops ? "" : "H100"}`} />;
          })}
        </svg>
        <div className={s.from}>
          <p className={s.head}>{heads[0]}</p>
          <ul role="list">
            {sources.map((x, i) => (
              <li key={x} style={at(i, { "--y": `${row(i, sources.length)}%` })}>
                <p className={s.name}>{x}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.through}>
          <p className={s.head}>{heads[1]}</p>
          <p className={s.hub}>{decision.label}</p>
          {decision.line && <p className={s.hubLine}>{decision.line}</p>}
        </div>
        <div className={s.to}>
          <p className={s.head}>{heads[2]}</p>
          <ul role="list">
            {outcomes.map((o, i) => (
              <li key={o.label} data-tone={o.tone ?? "info"} style={at(i, { "--y": `${row(i, outcomes.length)}%` })}>
                <p className={s.name}>{o.label}</p>
                <p className={s.fate}>
                  <b>{o.tag ?? TONE_WORD[o.tone ?? "info"]}</b> {o.line && <span>{o.line}</span>}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ---- map: a printed town plan, the reach drawn on it as one ring ----------- */
function TownPlan({ area, center, radius, pins }: MapVisual) {
  const t = townPlan({ center, radius, pins });
  const spot = (x: number, y: number, i: number) => at(i, { "--x": `${x}%`, "--y": `${y}%` });
  return (
    <div className={s.map}>
      <div className={s.plan}>
        <div className={s.town}>
          <div className={s.ground}>
            <svg viewBox="0 0 1000 660" aria-hidden="true">
              <path className={s.block} d={t.blocks} />
              <path className={s.houses} d={t.houses} />
              <path className={s.park} d={t.green} />
              <path className={s.bank} d={t.river} strokeWidth={t.width + 26} />
              <path className={s.water} d={t.river} strokeWidth={t.width} />
              {t.roads.map((d) => (
                <path key={d} className={s.kerb} d={d} />
              ))}
              {t.roads.map((d) => (
                <path key={d} className={s.road} d={d} />
              ))}
              <path className={s.rail} d={t.rail} />
              <path className={s.sleepers} d={t.rail} />
              <circle className={s.reach} cx={center.x * 10} cy={center.y * 6.6} r={radius * 10} />
            </svg>
            <p className={s.seat} style={spot(center.x, center.y, 0)}>
              {center.label}
            </p>
            <div className={s.printed} aria-hidden="true">
              {pins.map((p, i) => (
                <span key={p.label} data-outside={p.outside ? "" : undefined} style={spot(p.x, p.y, i)}>
                  {p.label}
                </span>
              ))}
            </div>
          </div>
          <ul className={s.places} role="list">
            {pins.map((p, i) => (
              <li key={p.label} data-outside={p.outside ? "" : undefined} style={spot(p.x, p.y, i)}>
                <p className={s.place}>{p.label}</p>
                {p.line && <p className={s.placeLine}>{p.line}</p>}
                <Said>{p.outside ? "Outside the ring" : "Inside the ring"}</Said>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className={s.area}>{area}</p>
    </div>
  );
}

/* ---- thread: a conversation, set like a play -------------------------------- */
function Thread({ channel, items }: ThreadVisual) {
  return (
    <div className={s.thread}>
      <p className={s.of}>{channel}</p>
      <ol role="list">
        {items.map((it, i) => (
          <li key={i} data-tone={it.tone ?? "info"} style={at(i)}>
            {it.when && <p className={s.when}>{it.when}</p>}
            <p className={s.who}>{it.from}</p>
            <p className={s.line}>{kept(it.text)}</p>
            {it.tag && <p className={s.word}>{it.tag}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---- query: the question as it was typed, and what comes back --------------- */
function Query({ surface, query, answer, cards }: QueryVisual) {
  return (
    <div className={s.query} data-long={query.length > 32 ? "" : undefined}>
      <p className={s.ask}>
        <Said>{surface === "assistant" ? "Asked of an assistant:" : "Searched:"}</Said> <span className={s.typed}>{query}</span>
        <i className={s.cursor} aria-hidden="true" />
      </p>
      {answer && <p className={s.answer}>{answer}</p>}
      <ol role="list">
        {cards.map((c, i) => (
          <li key={c.title} data-own={c.own ? "" : undefined} style={at(i)}>
            <p className={s.found}>{c.title}</p>
            <p className={s.remark}>{c.text}</p>
            <p className={s.source}>{c.source}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---- ledger: a page of an account book -------------------------------------- */
const FIGURE = /^[−-]?\$?[\d,]+(\.\d+)?$/;
function Ledger({ title, columns, rows, result }: LedgerVisual) {
  const sums = rows.filter((r) => FIGURE.test(r.left)).length > rows.length / 2 && rows.some((r) => FIGURE.test(r.right));
  return (
    <div className={`${s.sheet} ${s.ledger}`} data-sums={sums ? "" : undefined}>
      <table role="table">
        <caption className={s.of}>{title}</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col">
              <Said>Item</Said>
            </th>
            <th role="columnheader" scope="col">
              {columns[0]}
            </th>
            <th role="columnheader" scope="col">
              {columns[1]}
            </th>
            <th role="columnheader" scope="col">
              <Said>Checked</Said>
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((r, i) => (
            <tr key={`${r.item}${i}`} role="row" data-flag={r.flag ? "" : undefined} style={at(i)}>
              <th role="rowheader" scope="row">
                {r.item}
              </th>
              <td role="cell">{r.left}</td>
              <td role="cell">{r.right}</td>
              <td role="cell">
                {r.flag ? (
                  r.flag
                ) : (
                  <>
                    <svg className={s.tick} viewBox="0 0 24 20" aria-hidden="true">
                      <path pathLength={1} d="M2.5 11.2C4.6 12.4 6.6 14.6 8 17.6 10.8 11 15.4 5.4 21.6 1.8" />
                    </svg>
                    <Said>Matches</Said>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={s.result}>{result}</p>
    </div>
  );
}

/* ---- layers: plates of clear glass, one over the other ----------------------- */
function Layers({ title, layers, id }: LayersVisual & { id: string }) {
  return (
    <div className={s.layers}>
      {title && <p className={s.of}>{title}</p>}
      <PlateDefs id={id} />
      <ol role="list" style={at(0, { "--n": layers.length })}>
        {layers.map((l, i) => (
          <li key={l.name} style={at(i, { zIndex: layers.length - i })}>
            <Plate id={id} className={s.plate} light={s.light} />
            <div className={s.layer}>
              <p className={s.layerName}>
                {l.name}
                {l.tag && <span className={s.word}> {l.tag}</span>}
              </p>
              <p className={s.remark}>{l.line}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
