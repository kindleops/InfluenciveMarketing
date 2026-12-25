import type { ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { AppBar, Face, Status, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./board.module.css";

/*
 * A planning board as teams run one (in a project tracker or a CRM's deal
 * view): columns of cards, each with an owner and a state. A card can
 * arrive in a column (it moved there), leave one, or change state, each at
 * its moment. Used for launch plans, rollouts, pipelines and for showing
 * who does which work under different arrangements.
 */

export interface BoardCard {
  title: string;
  /** A short line under the title. */
  note?: string;
  /** Who owns it: a role or team, shown as a face and a name. */
  owner?: string;
  ownerColor?: string;
  status?: { text: string; tone?: Tone };
  /** Its state changes at this time. */
  change?: { at: number; text: string; tone?: Tone };
  /** It arrives in this column at this time. */
  arrive?: number;
  /** It leaves this column at this time. */
  leave?: number;
  /** One of the further cards a board carries: a phone shows it while its column has fewer than two, or not at all ("desk"). */
  more?: boolean | "desk";
}

/** The cards of a column that a phone shows: its own, then further ones up to two. A card on its way out gives its place to one of those. */
function near(cards: BoardCard[]) {
  let free = 2 - cards.filter((x) => !x.more && !x.leave).length;
  const added = cards.filter((x) => x.more === true && free-- > 0);
  return cards.filter((x) => added.includes(x) || (!x.more && !(x.leave && added.length)));
}

/** How many cards a column holds: the number turns when the last of them has come or gone. */
function Held({ cards, className }: { cards: BoardCard[]; className?: string }) {
  const before = cards.filter((x) => !x.arrive).length;
  const after = cards.filter((x) => !x.leave).length;
  const turn = Math.max(0, ...cards.map((x) => x.arrive ?? x.leave ?? 0));
  return (
    <span className={`${s.held} ${className ?? ""}`}>
      {before !== after && (
        <span className={m.out} style={at(turn, 200)}>
          {before}
        </span>
      )}
      <span className={before !== after ? m.swap : undefined} style={before !== after ? at(turn + 80, 300) : undefined}>
        {after}
      </span>
    </span>
  );
}

export function Board({
  app,
  title,
  meta,
  columns,
  side,
}: {
  app: { name: string; mark: ReactNode; nav?: string[] };
  title: string;
  meta?: string;
  columns: { name: string; note?: string; cards: BoardCard[] }[];
  side?: { title: string; items: { k: string; v: ReactNode }[] };
}) {
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={meta ? <span className={w.small}>{meta}</span> : undefined} />
      <div className={s.body} data-side={side ? "" : undefined}>
        <div className={s.board}>
          <p className={s.title}>{title}</p>
          <div className={s.cols} style={{ ["--n" as string]: columns.length }}>
            {columns.map((c, ci) => {
              const few = near(c.cards);
              const all = few.length === c.cards.length;
              return (
                <div key={c.name} className={s.col}>
                  <p className={s.colHead}>
                    {c.name}
                    {c.note ? <span>{c.note}</span> : <Held cards={c.cards} className={all ? undefined : s.wide} />}
                    {!c.note && !all && <Held cards={few} className={s.narrow} />}
                  </p>
                  <ul className={s.cards} data-many={few.length > 3 ? "" : undefined}>
                    {c.cards.map((x, i) => {
                      const motion = x.arrive ? m.drop : x.leave ? m.out : m.rise;
                      const when = x.arrive ?? x.leave ?? 80 + ci * 90 + i * 60;
                      return (
                        <li key={x.title} className={`${w.card} ${s.card} ${motion} ${few.includes(x) ? "" : s.wide}`} data-place={x.leave ? "leaves" : x.more ? "more" : undefined} style={at(when, x.arrive ? 420 : 340)} {...(x.arrive ? cue(x.arrive - 80) : {})}>
                          <p className={s.cTitle}>{x.title}</p>
                          {x.note && <p className={s.cNote}>{x.note}</p>}
                          {(x.owner || x.status || x.change) && (
                            <p className={s.cFoot}>
                              {x.owner && (
                                <span className={s.owner}>
                                  <Face who={x.owner} color={x.ownerColor} />
                                  {x.owner}
                                </span>
                              )}
                              {(x.status || x.change) && (
                                <span className={s.state}>
                                  {x.change ? (
                                    // A state that changes is a field updating, not a pill that flips color.
                                    <span className={s.field}>
                                      {x.status && (
                                        <span className={m.out} style={at(x.change.at, 200)}>
                                          {x.status.text}
                                        </span>
                                      )}
                                      <span className={m.swap} data-tone={x.change.tone ?? "good"} style={at(x.change.at + 80, 300)} {...cue(x.change.at - 60)}>
                                        {x.change.text}
                                      </span>
                                    </span>
                                  ) : (
                                    x.status && <Status tone={x.status.tone ?? "plain"}>{x.status.text}</Status>
                                  )}
                                </span>
                              )}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
        {side && (
          <div className={`${w.card} ${s.side}`}>
            <p className={s.sideHead}>{side.title}</p>
            <dl>
              {side.items.map((x) => (
                <div key={x.k}>
                  <dt>{x.k}</dt>
                  <dd>{x.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
