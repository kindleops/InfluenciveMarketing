import type { CSSProperties, ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { AppBar, Icon, Status } from "./ui";
import w from "./win.module.css";
import s from "./ads.module.css";

/*
 * An ad platform's campaign table as a media buyer works it: campaigns with
 * their status switches, budgets and what each one optimizes for. One
 * setting is changed in place (an edit that lands with the cursor), a
 * campaign may be switched off, and the ad or audience the change is about
 * sits beside the table.
 */

export interface Campaign {
  name: string;
  type: string;
  on: boolean;
  budget: string;
  goal: string;
  result: string;
  cost: string;
  /** Switched at this time. */
  flip?: number;
  /** One cell changed at a time: which, what it becomes. */
  edit?: { at: number; field: "goal" | "budget"; to: string };
  note?: string;
}

export function Ads({
  scene,
  app,
  account,
  columns = ["Optimizes for", "Results", "Cost / result"],
  campaigns,
  side,
  total,
}: {
  scene: string;
  app: { name: string; mark: ReactNode; nav?: string[]; accent?: string };
  account: string;
  columns?: [string, string, string];
  campaigns: Campaign[];
  side: ReactNode;
  total?: { label: string; value: number; from: number; prefix?: string; suffix?: string; at: number };
}) {
  return (
    <div className={w.app} style={app.accent ? ({ "--accent": app.accent } as CSSProperties) : undefined}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={<span className={w.small}>{account}</span>} />
      <div className={s.body}>
        <div className={`${w.card} ${s.main}`}>
          <div className={s.tools}>
            <span className={`${w.btn} ${w.primary}`}>
              <Icon name="plus" size={13} stroke={2} />
              New campaign
            </span>
            <span className={s.filter}>
              <Icon name="filter" size={12} />
              Status: All but removed
            </span>
            {total && (
              <span className={s.total}>
                {total.label}
                <b>
                  <Tally scene={scene} value={total.value} from={total.from} at={total.at} prefix={total.prefix} suffix={total.suffix} />
                </b>
              </span>
            )}
          </div>
          <table className={`${w.table} ${s.table}`}>
            <thead>
              <tr>
                <th><span className="sr-only">On or off</span></th>
                <th>Campaign</th>
                <th className={w.wide}>Budget</th>
                <th>{columns[0]}</th>
                <th className={`${w.num} ${w.wide}`}>{columns[1]}</th>
                <th className={`${w.num} ${w.wide}`}>{columns[2]}</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((c, i) => (
                <tr key={c.name} className={m.rise} style={at(60 + i * 50, 340)} data-off={!c.on && !c.flip ? "" : undefined}>
                  <td>
                    <span className={c.flip ? `${s.switch} ${s.flipOff}` : s.switch} data-on={c.on && !c.flip ? "" : undefined} style={c.flip ? at(c.flip, 260) : undefined} {...(c.flip ? cue(c.flip - 40) : {})} aria-hidden="true">
                      <i />
                    </span>
                  </td>
                  <td>
                    <span className={s.name}>{c.name}</span>
                    <span className={s.type}>
                      {c.type}
                      {c.flip && (
                        <span className={m.swap} style={at(c.flip + 100)}>
                          {" "}
                          · Paused
                        </span>
                      )}
                    </span>
                  </td>
                  <td className={w.wide}>{c.edit?.field === "budget" ? <Edit e={c.edit} from={c.budget} /> : c.budget}</td>
                  <td className={s.goalCell}>{c.edit?.field === "goal" ? <Edit e={c.edit} from={c.goal} /> : <span className={s.goal}>{c.goal}</span>}</td>
                  <td className={`${w.num} ${w.wide}`}>{c.result}</td>
                  <td className={`${w.num} ${w.wide}`}>{c.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {campaigns.some((c) => c.note) && (
            <p className={`${s.note} ${m.rise}`} style={at(Math.max(...campaigns.map((c) => (c.edit?.at ?? c.flip ?? 0))) + 500)}>
              <Icon name="check" size={13} stroke={2} />
              {campaigns.find((c) => c.note)!.note}
            </p>
          )}
        </div>
        <div className={s.side}>{side}</div>
      </div>
    </div>
  );
}

function Edit({ e, from }: { e: NonNullable<Campaign["edit"]>; from: string }) {
  return (
    <span className={s.edit} {...cue(e.at - 60)}>
      <span className={`${s.editFrom} ${m.out}`} style={at(e.at, 200)}>
        {from}
      </span>
      <span className={`${s.editTo} ${m.swap}`} style={at(e.at + 120, 320)}>
        {e.to}
      </span>
      <span className={`${s.editRing} ${m.fade}`} style={at(e.at - 120, 200)} aria-hidden="true" />
    </span>
  );
}

/** A search ad as the results page shows it. */
export function SearchAd({ host, headline, lines, sitelinks }: { host: string; headline: string; lines: string; sitelinks?: string[] }) {
  return (
    <div className={`${w.card} ${s.preview}`}>
      <p className={s.pvHead}>Ad preview</p>
      <div className={s.sAd}>
        <p className={s.sHost}>
          <b>Sponsored</b>
          <span>{host}</span>
        </p>
        <p className={s.sTitle}>{headline}</p>
        <p className={s.sText}>{lines}</p>
        {sitelinks && (
          <p className={s.sLinks}>
            {sitelinks.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}

/** A feed ad: the account, the creative (drawn), the line and the button. */
export function FeedAd({ account, color, line, art, cta, caption, swap }: { account: string; color: string; line: string; art: ReactNode; cta: string; caption: string; swap?: { at: number; line: string; art: ReactNode } }) {
  return (
    <div className={`${w.card} ${s.preview}`}>
      <p className={s.pvHead}>Ad preview</p>
      <div className={s.fAd}>
        <p className={s.fHead}>
          <span className={s.fMono} style={{ background: color }} aria-hidden="true">
            {account[0]}
          </span>
          <span>
            <b>{account}</b>
            <small>Sponsored</small>
          </span>
        </p>
        <p className={s.fLine}>
          {swap ? (
            <>
              <span className={m.out} style={at(swap.at, 200)}>
                {line}
              </span>
              <span className={m.swap} style={at(swap.at + 100)}>
                {swap.line}
              </span>
            </>
          ) : (
            line
          )}
        </p>
        <div className={s.fArt}>
          {art}
          {swap && (
            <div className={`${s.fArtSwap} ${m.fade}`} style={at(swap.at, 420)}>
              {swap.art}
            </div>
          )}
        </div>
        <p className={s.fFoot}>
          <span>{caption}</span>
          <span className={s.fCta}>{cta}</span>
        </p>
      </div>
    </div>
  );
}

/** A short list of checks or facts beside the table. */
export function SideList({ title, items }: { title: string; items: { k: string; v: ReactNode; tone?: "good" | "warn" | "bad" | "info"; at?: number }[] }) {
  return (
    <div className={`${w.card} ${s.list}`}>
      <p className={s.pvHead}>{title}</p>
      <ul role="list">
        {items.map((it) => (
          <li key={it.k}>
            <span>{it.k}</span>
            {it.tone ? (
              <Status tone={it.tone} className={it.at ? m.pop : undefined} style={it.at ? at(it.at, 300) : undefined}>
                {it.v}
              </Status>
            ) : (
              <b>{it.v}</b>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
