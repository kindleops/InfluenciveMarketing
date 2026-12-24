import type { CSSProperties } from "react";
import type { Figure as FigureSpec } from "@/content/library/types";
import { InView } from "./InView";
import { Model } from "./Model";
import { curly } from "./typeset";
import s from "./figure.module.css";

/*
 * Figures inside the text, drawn in ink on the paper. Every number is either
 * a worked example (the report says so once, in what it rests on, and the
 * captions give the assumptions) or the reader's own input. Magnitudes are one ink; the row a figure is about
 * is set darker and named in words, never by colour alone. Each figure
 * draws itself once as it comes into view.
 */

const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: n < 100 ? 2 : 0, minimumFractionDigits: n < 100 && n % 1 ? 2 : 0 }).format(n);
const parseTotal = (t: string) => {
  const m = t.replace(/,/g, "").match(/\$?(\d+(?:\.\d+)?)\s*(k|K)?/);
  return m ? Number(m[1]) * (m[2] ? 1000 : 1) : null;
};

export function Figure({ n, title, caption, figure }: { n: number; title: string; caption: string; figure: FigureSpec }) {
  const id = `figure-${n}`;
  return (
    <figure className={s.figure} data-kind={figure.kind} aria-labelledby={`${id}-title`} id={id}>
      <header className={s.head}>
        <span className={s.num}>Figure {n}</span>
        {figure.kind === "calculator" && <span className={s.flag}>Your numbers</span>}
      </header>
      <p id={`${id}-title`} className={s.title}>
        {curly(title)}
      </p>
      <InView className={s.body}>
        <Body figure={figure} />
      </InView>
      <figcaption className={s.caption}>{curly(caption)}</figcaption>
    </figure>
  );
}

function Body({ figure: f }: { figure: FigureSpec }) {
  switch (f.kind) {
    case "flow":
      return (
        <ol className={s.flow} role="list">
          {f.steps.map((st, i) => (
            <li key={st.label} style={{ "--i": i } as CSSProperties}>
              <span className={s.node} aria-hidden="true" />
              <b>{curly(st.label)}</b>
              <span>{curly(st.detail)}</span>
            </li>
          ))}
        </ol>
      );

    case "stack": {
      const total = parseTotal(f.total);
      return (
        <div className={s.stack}>
          <p className={s.total}>
            <span>Total</span>
            <b>{f.total}</b>
          </p>
          <div className={s.whole} aria-hidden="true">
            {f.parts.map((p, i) => (
              <span key={p.label} style={{ flexGrow: p.value, "--i": i } as CSSProperties}>
                <i>{p.value}</i>
              </span>
            ))}
          </div>
          <table className={s.rows}>
            <caption className="sr-only">Allocation of {f.total}, illustrative</caption>
            <thead>
              <tr>
                <th scope="col">Line</th>
                <th scope="col">Share of 100</th>
                <th scope="col">Amount</th>
              </tr>
            </thead>
            <tbody>
              {f.parts.map((p, i) => (
                <tr key={p.label} style={{ "--i": i } as CSSProperties}>
                  <th scope="row">
                    <span className={s.key} aria-hidden="true" />
                    {curly(p.label)}
                    <small>{curly(p.detail)}</small>
                  </th>
                  <td className={s.share}>{p.value}</td>
                  <td className={s.amt}>{total ? money((total * p.value) / 100) : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case "bars": {
      const max = Math.max(...f.rows.map((r) => r.value));
      const fmt = (v: number) =>
        f.unit === "$" ? money(v) : /^dollars?\b/.test(f.unit) ? `${money(v)}${f.unit.replace(/^dollars?/, "")}` : `${v.toLocaleString("en-US")} ${f.unit}`;
      return (
        <table className={s.bars}>
          <caption className="sr-only">Values, illustrative</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">Case</th>
              <th scope="col">Value</th>
            </tr>
          </thead>
          <tbody>
            {f.rows.map((r, i) => (
              <tr key={r.label} data-mark={r.note ? "" : undefined} style={{ "--i": i } as CSSProperties}>
                <th scope="row">
                  {curly(r.label)}
                  {r.note && <small>{curly(r.note)}</small>}
                </th>
                <td>
                  <span className={s.bar}>
                    <span className={s.track} aria-hidden="true">
                      <span style={{ "--w": r.value / max } as CSSProperties} />
                    </span>
                    <span className={s.val}>{fmt(r.value)}</span>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }

    case "formula":
      return (
        <ol className={s.formula} role="list">
          {f.lines.map((l, i) => (
            <li key={l.label} style={{ "--i": i } as CSSProperties}>
              <b>{curly(l.label)}</b>
              <span className={s.expr}>
                <span className="sr-only">equals </span>
                {curly(l.expr)}
              </span>
              <span className={s.means}>{curly(l.means)}</span>
            </li>
          ))}
        </ol>
      );

    case "matrix": {
      const [tl, tr, bl, br] = f.quadrants;
      const quads: [typeof tl, string][] = [
        [tl, `${f.y[1]}, ${f.x[0]}`],
        [tr, `${f.y[1]}, ${f.x[1]}`],
        [bl, `${f.y[0]}, ${f.x[0]}`],
        [br, `${f.y[0]}, ${f.x[1]}`],
      ];
      return (
        <div className={s.matrix}>
          <span className={s.yAxis} aria-hidden="true">
            <span>{curly(f.y[1])}</span>
            <span>{curly(f.y[0])}</span>
          </span>
          <ul className={s.quads} role="list">
            {quads.map(([q, where], i) => (
              <li key={q.label} style={{ "--i": i } as CSSProperties}>
                <span className={s.where}>{curly(where)}</span>
                <b>{curly(q.label)}</b>
                <span>{curly(q.detail)}</span>
              </li>
            ))}
          </ul>
          <span className={s.xAxis} aria-hidden="true">
            <span>{curly(f.x[0])}</span>
            <span>{curly(f.x[1])}</span>
          </span>
        </div>
      );
    }

    case "calculator":
      return <Model />;
  }
}
