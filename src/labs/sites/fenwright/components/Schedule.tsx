/* MIT licence · Copyright (c) 2026 Ascervon
 *
 * A schedule of facts: a real table with row headers, labelled as example
 * data where the facts are invented or computed from example drawings. */

import s from "../site.module.css";

export function Schedule({ caption, rows, example = true }: { caption: string; rows: [string, string][]; example?: boolean }) {
  return (
    <div className={s.scheduleBox}>
      <table className={s.schedule}>
        <caption>{caption}</caption>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}>
              <th scope="row">{k}</th>
              <td>{v}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {example ? <p className={s.exampleData}>Example data</p> : null}
    </div>
  );
}
