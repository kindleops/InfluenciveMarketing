import env from "../../material/environments.module.css";
import { type Month, type Outcome } from "./types";
import s from "./twice.module.css";

/** The change, written down: what is different, who owns it, where it starts and how to take it back. */
export function Note({ month, choice, was, now }: { month: Month; choice: readonly number[]; was: readonly Outcome[]; now: readonly Outcome[] }) {
  const diff = month.rules.map((r, i) => ({ r, to: choice[i]! })).filter(({ r, to }) => to !== r.today);
  const moved = now.filter((o, i) => o.kind !== was[i]!.kind || o.to !== was[i]!.to).length;
  return (
    <div className={`${env.porcelain} ${s.note}`}>
      <div className={s.noteIn}>
        <div className={s.noteHead}>
          <h3>Before it goes live</h3>
          <p>The change is written down first, in words the whole office can read. It starts in one place, and it can be taken back.</p>
        </div>
        <div className={s.paper} aria-live="off">
          {diff.length ? (
            <ul role="list" className={s.diff}>
              {diff.map(({ r, to }) => (
                <li key={r.key}>
                  <span>{r.name.replace(/\?$/, "")}</span>
                  <p>
                    <del>
                      <span className={s.hush}>was </span>
                      {r.options[r.today]}
                    </del>{" "}
                    <ins>
                      <span className={s.hush}>now </span>
                      {r.options[to]}
                    </ins>
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className={s.none}>No change yet. The draft is the same as today.</p>
          )}
          <p className={s.moved}>
            {moved ? `${moved} of last month’s ${month.rows.length} ${month.noun[1]} would have ended differently.` : `Every one of last month’s ${month.rows.length} ${month.noun[1]} would have ended the same way.`}
          </p>
          <dl>
            <div>
              <dt>Owner</dt>
              <dd>{month.owner}</dd>
            </div>
            <div>
              <dt>Starts with</dt>
              <dd>{month.first}</dd>
            </div>
            <div>
              <dt>Watched daily</dt>
              <dd>{month.watch}</dd>
            </div>
            <div>
              <dt>To undo it</dt>
              <dd>{month.undo}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
