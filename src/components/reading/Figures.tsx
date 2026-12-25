import type { CSSProperties, ReactNode } from "react";
import o from "@/components/optic/optic.module.css";
import type { Figure as FigureSpec } from "@/content/library/types";
import { curly, heading } from "./typeset";
import s from "./figure.module.css";

/*
 * The figures inside a report, each on its own ground across the whole page:
 * a sequence on black, a budget and a map of four fields on white. The
 * formula, the bars and the calculator belong to the paid search report,
 * which draws them on its own page (optic/research).
 */

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const amount = (t: string) => Number(t.replace(/[^0-9.]/g, "")) * (/k/i.test(t) ? 1000 : 1);

export function Figure({ title, caption, figure }: { title: string; caption: string; figure: FigureSpec }) {
  const body = draw(figure);
  if (!body) return null;
  return (
    <figure className={`${o.room} ${s.figure}`} data-ground={figure.kind === "flow" ? "void" : "porcelain"} data-kind={figure.kind} data-wide="">
      <div className={o.wrap}>
        <p className={`${o.headline} ${s.title}`}>{heading(title)}</p>
        {body}
        <figcaption>{curly(caption)}</figcaption>
      </div>
    </figure>
  );
}

function draw(f: FigureSpec): ReactNode {
  switch (f.kind) {
    case "flow":
      return (
        <ol className={s.flow} role="list">
          {f.steps.map((st) => (
            <li key={st.label}>
              <b>{curly(st.label)}</b>
              <span>{curly(st.detail)}</span>
            </li>
          ))}
        </ol>
      );

    case "stack": {
      const total = amount(f.total);
      const most = Math.max(...f.parts.map((p) => p.value));
      return (
        <table className={s.stack}>
          <caption className="sr-only">
            <span>Allocation of {f.total}, illustrative</span>
          </caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">
                <span>Line</span>
              </th>
              <th scope="col">
                <span>Amount</span>
              </th>
              <th scope="col">
                <span>What it pays for</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {f.parts.map((p) => (
              <tr key={p.label} style={{ "--w": p.value / most } as CSSProperties}>
                <th scope="row">{curly(p.label)}</th>
                <td className={s.amount}>{money((total * p.value) / 100)}</td>
                <td>{curly(p.detail)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );
    }

    case "matrix": {
      const [tl, tr, bl, br] = f.quadrants;
      return (
        <div className={s.matrix}>
          {/* On a phone the four names keep their places between the axes, and what each means follows below. */}
          <div className={s.map} aria-hidden="true">
            <p>{curly(f.y[1])}</p>
            <div>
              {[tl, tr, bl, br].map((q) => {
                const [name, plan] = curly(q.label).split(": ");
                return (
                  <span key={q.label}>
                    <b>{name}</b>
                    {plan && <i>{plan}</i>}
                  </span>
                );
              })}
            </div>
            <p>{curly(f.y[0])}</p>
            <p className={s.across}>
              <span>{curly(f.x[0])}</span>
              <span>{curly(f.x[1])}</span>
            </p>
          </div>
          <p className={s.heads} aria-hidden="true">
            <span>{curly(f.x[0])}</span>
            <span>{curly(f.x[1])}</span>
          </p>
          <ul role="list">
            {[
              { q: tl, y: 1, x: 0 },
              { q: tr, y: 1, x: 1 },
              { q: bl, y: 0, x: 0 },
              { q: br, y: 0, x: 1 },
            ].map(({ q, y, x }) => (
              <li key={q.label}>
                <small>
                  {curly(f.y[y])}
                  <span>, {curly(f.x[x])}</span>
                </small>
                <b>{curly(q.label)}</b>
                <span>{curly(q.detail)}</span>
              </li>
            ))}
          </ul>
        </div>
      );
    }

    default:
      return null;
  }
}
