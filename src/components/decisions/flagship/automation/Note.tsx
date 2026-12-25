import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { type Month, type Outcome } from "./types";
import s from "./twice.module.css";

/** The change, written down: what is different, who owns it, where it starts and how to take it back. */
export function Note({ month, choice, was, now }: { month: Month; choice: readonly number[]; was: readonly Outcome[]; now: readonly Outcome[] }) {
  const diff = month.rules.map((r, i) => ({ r, to: choice[i]! })).filter(({ r, to }) => to !== r.today);
  const moved = now.filter((x, i) => x.kind !== was[i]!.kind || x.to !== was[i]!.to).length;
  const facts = [
    ["Owner", month.owner],
    ["Starts with", month.first],
    ["Watched daily", month.watch],
    ["To undo it", month.undo],
  ] as const;
  return (
    <Room as="div" ground="porcelain" tight className={s.root}>
      <div className={o.wrap}>
        <div className={s.head}>
          <h3 className={o.headline}>Before it goes live</h3>
          <p className={o.lede}>The change is written down first, in words the whole office can read. It starts in one place, and it can be taken back.</p>
        </div>
        <div className={s.diff}>
          {diff.length ? (
            <ul role="list">
              {diff.map(({ r, to }) => (
                <li key={r.key}>
                  <span className={o.body}>{r.name.replace(/\?$/, "")}</span>
                  <p className={o.title}>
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
            <p className={`${o.title} ${s.none}`}>No change yet. The draft is the same as today.</p>
          )}
        </div>
        <p className={`${o.sub} ${s.moved}`}>
          {moved ? `${moved} of last month’s ${month.rows.length} ${month.noun[1]} would have ended differently.` : `Every one of last month’s ${month.rows.length} ${month.noun[1]} would have ended the same way.`}
        </p>
        <dl className={s.facts}>
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Room>
  );
}
