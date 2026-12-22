import { at, clock, date, type Outcome, type Row } from "./types";

/*
 * A store's month: twenty-four customers whose filters run out, and what the
 * reminder did about it. A rib is how many days the reminder missed by.
 */
export type Refill = Row & {
  /** Days a filter lasts in this home, and days since they bought it when it runs out. */
  lasts: number;
  /** They have bought again since: the same filter, or something else. */
  bought?: "filter" | "other";
  complaint?: boolean;
  business?: boolean;
  text?: boolean;
  /** How far off the estimate is for this home, in days. */
  off?: number;
};

const RENAMED = at(14, "0:00");
const along = (d: number) => Math.round(1000 * Math.min(1, Math.max(0.02, d / 60))) / 1000;

export function remind(rows: readonly Refill[], choice: readonly number[]): Outcome[] {
  const [timing, again, hold, trade, text, alarm] = choice as [number, number, number, number, number, number];
  let told = false;
  return rows.map((r) => {
    const log: string[] = [];
    const sent = timing === 2 ? r.lasts + (r.off ?? 0) : timing === 1 ? 60 : 30;
    const miss = sent - r.lasts;
    const words = miss === 0 ? "on the day" : `${Math.abs(miss)} ${Math.abs(miss) === 1 ? "day" : "days"} ${miss < 0 ? "early" : "late"}`;
    const end = (kind: Outcome["kind"], to: string | null, days: number, wait: string): Outcome => ({ kind, to, size: days, len: along(days), wait, log });
    log.push(`Their filter runs out on ${date(r.t)}, ${r.lasts} days after they opened it.`);

    if (r.bought && (again === 2 || (again === 1 && r.bought === "filter"))) {
      if (r.bought === "filter") {
        log.push("They have already bought the next one. The reminder stopped itself.");
        return end("joined", "Q", 0, "left alone");
      }
      log.push("They bought something, so the reminder stopped. What they bought was no filter. Nobody told them this one is finished.");
      return end("lost", null, 60, "never reminded");
    }
    if (r.complaint && hold) {
      log.push("There is an open complaint. Nothing is sold to them until a person has settled it.");
      return end("joined", "S", 0, "on hold");
    }
    if (r.business) {
      if (trade) {
        log.push("They buy for a business. The trade desk called, confirmed the count and sent an invoice.");
        return end("ok", "T", 1, "a call");
      }
      log.push("They buy for a business, and got the same coupon as a household. Their invoice terms were never mentioned.");
      return end("wrong", "E", Math.abs(miss), words);
    }
    log.push(timing === 2 ? "Timed from the model and the number of people at home." : `Timed at ${sent} days for everyone.`);
    const byText = text === 0 || !!r.text;
    log.push(byText ? `Texted at ${clock(r.t)}.` : "No consent to text on file, so it went by email.");
    if (r.bought === "filter") {
      log.push("They had bought one last week.");
      return end("twice", "E", Math.abs(miss), words);
    }
    if (r.complaint) {
      log.push("They were waiting for an answer to a complaint. They got a sales message.");
      return end("passed", "E", Math.abs(miss), words);
    }
    if (r.t >= RENAMED && r.raw.some(([k, v]) => k === "size" && !v)) {
      if (!alarm) {
        log.push("“Size” arrived empty. The product feed now calls it “Fit”. The message linked to the wrong filter, and nobody was told.");
        return end("lost", "E", 60, "wrong filter");
      }
      if (!told) {
        told = true;
        log.push("“Size” arrived empty. An alert went to the store manager, who mapped it to “Fit” before this one was sent.");
      } else log.push("“Fit” has been mapped since the alert.");
    }
    if (text === 0 && !r.text) return end("refused", "E", Math.abs(miss), words);
    if (Math.abs(miss) > 5) return end(miss < 0 ? "early" : "slow", byText ? "X" : "E", Math.abs(miss), words);
    return end("ok", byText ? "X" : "E", Math.abs(miss), words);
  });
}
