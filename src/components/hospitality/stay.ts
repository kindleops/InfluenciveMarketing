/*
 * The stay a visitor can choose at Wrenmoor House, a fictional hotel. Example
 * data: one room, a fixed window of dates in May 2027 and one nightly rate.
 * Plain UTC arithmetic, so the server and the browser print the same dates.
 */

const DAY = 86_400_000;
/** Day 0 is Monday 10 May 2027. */
const START = Date.UTC(2027, 4, 10);
const DOW = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DOW_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Arrival can be any of these days; a stay is one to seven nights. */
export const ARRIVAL_DAYS = 21;
export const MAX_NIGHTS = 7;
export const RATE = 385;

export const DEFAULT_STAY = { arrive: 4, nights: 2, guests: 2 } as const;

const at = (day: number) => new Date(START + day * DAY);

/** "Fri 14 May" */
export function shortDate(day: number) {
  const d = at(day);
  return `${DOW[d.getUTCDay()]} ${d.getUTCDate()} ${MONTH[d.getUTCMonth()]}`;
}

/** "Friday 14 May" */
export function longDate(day: number) {
  const d = at(day);
  return `${DOW_LONG[d.getUTCDay()]} ${d.getUTCDate()} ${MONTH_LONG[d.getUTCMonth()]}`;
}

export function money(pounds: number) {
  return `£${String(pounds).replace(/\B(?=(\d{3})+$)/g, ",")}`;
}

export function nightsLabel(n: number) {
  return n === 1 ? "1 night" : `${n} nights`;
}

/** A stable booking reference for a stay. */
export function reference(arrive: number, nights: number) {
  return `WH ${27000 + arrive * 41 + nights * 7 + 113}`;
}
