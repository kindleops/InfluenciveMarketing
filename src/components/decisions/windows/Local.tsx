import type { CSSProperties, ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Tally } from "../stage/Stage";
import { AppBar, Icon, Status } from "./ui";
import w from "./win.module.css";
import s from "./local.module.css";

/*
 * Local search, in the two places it is worked: the business profile (its
 * categories, hours and the replies to its reviews), and the rank grid that
 * reads the map results from points across the area the business serves.
 */

/** The street plan under a rank grid: drawn, not a real place. */
function Streets({ river = true }: { river?: boolean }) {
  return (
    <svg className={s.streets} viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="260" fill="#eef0ea" />
      <path d="M0 70 C80 60 120 90 210 80 S330 50 400 64" stroke="#fff" strokeWidth="9" fill="none" />
      <path d="M0 180 C90 170 160 196 250 186 S350 170 400 176" stroke="#fff" strokeWidth="7" fill="none" />
      <path d="M120 0 C116 60 130 130 118 260" stroke="#fff" strokeWidth="8" fill="none" />
      <path d="M270 0 C276 90 262 170 280 260" stroke="#fff" strokeWidth="6" fill="none" />
      <path d="M0 125 H400" stroke="#f7d68b" strokeWidth="5" fill="none" opacity="0.8" />
      {river && <path d="M0 236 C70 220 120 250 200 230 S330 214 400 226" stroke="#c8dcec" strokeWidth="14" fill="none" />}
      <rect x="300" y="88" width="64" height="40" rx="6" fill="#dfe8d6" />
      <rect x="28" y="96" width="54" height="22" rx="5" fill="#dfe8d6" />
    </svg>
  );
}

/** The office: a pin standing on its own point, clear of the number in it. */
function Pin() {
  return (
    <svg className={s.pin} viewBox="0 0 16 20" aria-hidden="true">
      <path d="M8 19.2C8 19.2 14.6 12.6 14.6 7.4A6.6 6.6 0 0 0 1.4 7.4C1.4 12.6 8 19.2 8 19.2Z" />
      <circle cx="8" cy="7.4" r="2.3" />
    </svg>
  );
}

export interface GridProps {
  scene: string;
  app: { name: string; mark: ReactNode; nav?: string[] };
  keyword: string;
  area: string;
  /** Ranks before and after, row by row (a 7 x 5 grid). 21 reads as not in the top 20. */
  before: number[];
  after: number[];
  /** The point the business stands at: the middle its ranks were drawn from. */
  office?: number;
  at: number;
  keywords: string[];
}

/** The figure beside the map is counted from the points drawn on it. */
const inTopThree = (ranks: number[]) => ranks.filter((r) => band(r) === "top").length;

export function RankGrid({ scene, app, keyword, area, before, after, office = 17, at: when, keywords }: GridProps) {
  const cols = 7;
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={<span className={w.small}>{area}</span>} />
      <div className={s.gridBody}>
        <div className={s.map}>
          <Streets />
          <div className={s.dots} style={{ "--cols": cols } as CSSProperties}>
            {after.map((r, i) => {
              const b = before[i];
              const d = when + (Math.abs((i % cols) - 3) + Math.abs(Math.floor(i / cols) - 2)) * 70;
              return (
                <span key={i} className={s.cell}>
                  <span className={`${s.dot} ${m.out}`} data-r={band(b)} style={at(d, 200)}>
                    {b > 20 ? "20+" : b}
                  </span>
                  <span className={`${s.dot} ${m.pop}`} data-r={band(r)} style={at(d + 80, 300)}>
                    {r > 20 ? "20+" : r}
                  </span>
                  {i === office && <Pin />}
                </span>
              );
            })}
          </div>
        </div>
        <div className={s.gridSide}>
          <div className={`${w.card} ${s.kw}`}>
            <p className={s.kwHead}>Keyword</p>
            <ul role="list">
              {keywords.map((k) => (
                <li key={k} data-on={k === keyword ? "" : undefined} {...(k === keyword ? cue(when - 300) : {})}>
                  {k}
                </li>
              ))}
            </ul>
          </div>
          <div className={`${w.card} ${s.sum}`}>
            <p className={s.kwHead}>Grid points in the top three</p>
            <p className={s.sumNum}>
              <Tally scene={scene} value={inTopThree(after)} from={inTopThree(before)} at={when} length={1000} />
              <span> of {after.length} points</span>
            </p>
            <p className={s.legend}>
              <span data-r="top">1 to 3</span>
              <span data-r="mid">4 to 10</span>
              <span data-r="low">11 and below</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function band(r: number) {
  return r <= 3 ? "top" : r <= 10 ? "mid" : "low";
}

export interface ListingProps {
  app: { name: string; mark: ReactNode; nav?: string[] };
  business: { name: string; rating: string; reviews: string; address: string; hours: string; phone: string };
  categories: string[];
  add?: { label: string; at: number };
  fields?: { k: string; v: string; at?: number; was?: string }[];
  review: { who: string; stars: number; text: string; reply: string; checks: string[]; at: number };
}

/** The business profile editor, with a review and its reply being drafted beside it. */
export function Listing({ app, business, categories, add, fields = [], review }: ListingProps) {
  return (
    <div className={w.app}>
      <AppBar mark={app.mark} name={app.name} nav={app.nav} right={<Status tone="good">Verified</Status>} />
      <div className={s.listBody}>
        <div className={`${w.card} ${s.profile}`}>
          <div className={s.pHead}>
            <p className={s.pName}>{business.name}</p>
            <p className={s.pMeta}>
              <span className={s.stars}>★ {business.rating}</span> · {business.reviews} reviews
            </p>
          </div>
          <div className={s.pRow}>
            <span className={s.pKey}>Categories</span>
            <span className={s.chips}>
              {categories.map((c, i) => (
                <span key={c} className={s.chip} data-primary={i === 0 ? "" : undefined}>
                  {c}
                  {i === 0 && <small>Primary</small>}
                </span>
              ))}
              {add && (
                <span className={`${s.chip} ${s.added} ${m.pop}`} style={at(add.at, 320)} {...cue(add.at - 80)}>
                  {add.label}
                </span>
              )}
            </span>
          </div>
          {fields.map((f) => (
            <div key={f.k} className={s.pRow}>
              <span className={s.pKey}>{f.k}</span>
              {f.at ? (
                <span className={s.pSwap} {...cue(f.at - 60)}>
                  <span className={m.out} style={at(f.at, 200)}>
                    {f.was}
                  </span>
                  <span className={`${s.pNew} ${m.swap}`} style={at(f.at + 100)}>
                    {f.v}
                  </span>
                </span>
              ) : (
                <span className={s.pVal}>{f.v}</span>
              )}
            </div>
          ))}
          <div className={s.pRow}>
            <span className={s.pKey}>Address</span>
            <span className={s.pVal}>{business.address}</span>
          </div>
          <div className={`${s.pRow} ${w.wide}`}>
            <span className={s.pKey}>Hours</span>
            <span className={s.pVal}>{business.hours}</span>
          </div>
        </div>
        <div className={`${w.card} ${s.review}`}>
          <p className={s.rHead}>
            <span className={s.rWho}>{review.who}</span>
            <span className={s.stars}>{"★".repeat(review.stars)}</span>
          </p>
          <p className={s.rText}>{review.text}</p>
          <div className={`${s.reply} ${m.rise}`} style={at(review.at, 420)}>
            <p className={s.replyHead}>Reply draft</p>
            <p className={s.replyText}>{review.reply}</p>
            <ul role="list" className={s.checks}>
              {review.checks.map((c, i) => (
                <li key={c} className={m.rise} style={at(review.at + 400 + i * 160, 300)}>
                  <Icon name="check" size={12} stroke={2.2} />
                  {c}
                </li>
              ))}
            </ul>
            <span className={`${w.btn} ${w.primary} ${s.post}`} {...cue(review.at + 500 + review.checks.length * 160)}>
              <span className={m.out} style={at(review.at + 650 + review.checks.length * 160, 160)}>
                Post reply
              </span>
              <span className={m.swap} style={at(review.at + 700 + review.checks.length * 160)}>
                Posted
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
