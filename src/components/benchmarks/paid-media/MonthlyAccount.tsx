import { brand } from "@/config/brand";
import { archivo } from "@/components/stage3/fonts";
import { AccountStage } from "./AccountStage";
import s from "./account.module.css";

/*
 * The lower page's one artefact: the monthly account a client receives, for
 * the same fictional brand as the board in the hero. Two lines that matter:
 * what the platforms claimed, and what the orders show. It is staged on
 * the previous month's sheet, and its bar settles from the claim to the
 * orders when first seen (AccountStage).
 *
 * The figures reconcile with the board's week 6 (an August at $1,800 a day):
 *   Meta: story $520 + feed $860 = $1,380 a day, $42,780 for the month
 *   Google Ads: search $420 a day, $13,020; total $55,800
 *   In orders, at the board's costs: Meta 1,642 at $26.05, Google 464 at $28.06,
 *   2,106 in all at $26.50 (the board's week 6 figure)
 *   Claimed: Meta 2,190 at $19.53, Google 600 at $21.70, 2,790 at $20.00
 *   2,790 - 2,106 = 684 purchases with no order behind them
 */

type Row = { label: string; purchases: number; spend: number };

const CLAIMED: Row[] = [
  { label: "Meta", purchases: 2190, spend: 42780 },
  { label: "Google Ads", purchases: 600, spend: 13020 },
];
const ORDERS: Row[] = [
  { label: "Meta", purchases: 1642, spend: 42780 },
  { label: "Google Ads", purchases: 464, spend: 13020 },
];

const n = (v: number) => v.toLocaleString("en-US");
const each = (spend: number, purchases: number) => `$${(spend / purchases).toFixed(2)}`;
const sum = (rows: Row[]) => rows.reduce((a, r) => ({ purchases: a.purchases + r.purchases, spend: a.spend + r.spend }), { purchases: 0, spend: 0 });

/** `title` is the head's first word and the rest; on a phone only the first word shows, and the rest is still read out. */
function Group({ title, rows, strong }: { title: [string, string]; rows: Row[]; strong?: boolean }) {
  const t = sum(rows);
  return (
    <tbody className={s.group} data-strong={strong ? "" : undefined}>
      <tr className={s.line}>
        <th scope="row">
          {title[0]}
          <span className={s.rest}>{title[1]}</span>
        </th>
        <td>{n(t.purchases)}</td>
        <td>{each(t.spend, t.purchases)}</td>
      </tr>
      {rows.map((r) => (
        <tr key={r.label} className={s.sub}>
          <th scope="row">{r.label}</th>
          <td>{n(r.purchases)}</td>
          <td>{each(r.spend, r.purchases)}</td>
        </tr>
      ))}
    </tbody>
  );
}

/** Last month's sheet, under this month's: only its top edge shows. */
function JulySheet() {
  return (
    <div className={`${s.sheet} ${s.sheetUnder}`}>
      <div className={s.head}>
        <p className={s.mark}>HESPER</p>
        <p className={s.meta}>
          <span>Paid media, July</span>
        </p>
      </div>
      <div className={s.ghost}>
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}

export function MonthlyAccount() {
  const spend = sum(ORDERS).spend;
  const claimed = sum(CLAIMED).purchases;
  const found = sum(ORDERS).purchases;
  const gap = claimed - found;
  return (
    <AccountStage under={<JulySheet />}>
      <article className={`${s.sheet} ${s.sheetTop} ${archivo.variable}`} aria-label="Hesper, paid media account for August">
        <header className={s.head}>
          <p className={s.mark}>HESPER</p>
          <p className={s.meta}>
            <span>Paid media, August</span>
            <span>Prepared by {brand.name}, 2 September</span>
          </p>
        </header>

        <p className={s.spend}>
          <span>Spent</span>
          <span>{`$${n(spend)}`}</span>
        </p>

        <div className={s.recon} aria-hidden="true">
          <div className={s.reconBar}>
            <span className={s.reconClaim} />
            <span className={s.reconFound} style={{ ["--found" as string]: (found / claimed).toFixed(4) }} />
          </div>
          <p className={s.reconLabels}>
            <span>{`${n(found)} in your orders`}</span>
            <span>{`${n(gap)} without an order`}</span>
          </p>
        </div>

        <table className={s.table}>
          <caption className="sr-only">Purchases in August as the ad platforms counted them, and as the order data shows them</caption>
          <thead>
            <tr>
              <td />
              <th scope="col">Purchases</th>
              <th scope="col">Cost each</th>
            </tr>
          </thead>
          <Group title={["Claimed", " by the platforms"]} rows={CLAIMED} />
          <Group title={["Found", " in your orders"]} rows={ORDERS} strong />
        </table>

        <p className={s.foot}>
          {`${n(gap)} claimed purchases were counted by both platforms or had no order behind them. September’s budget is set from your orders.`}
        </p>
      </article>
    </AccountStage>
  );
}
