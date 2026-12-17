/*
 * /services/email-marketing: a tea company's email, followed through the
 * three places the work happens. A replenishment flow in Klaviyo, live, its
 * wait moved to when the tin runs out; a segment built condition by condition, its count
 * recalculated at each step; and the sending domain brought into line with
 * Gmail's sender rules, as Postmaster Tools' compliance status reports them.
 *
 * Every figure is a working figure inside the client's own tools, never a
 * result claimed for the studio. The business and its domain are coined
 * names on the reserved .example ending.
 */

export const ACCOUNT = { name: "Halvorne Tea Co.", host: "halvorne.example", initial: "H", tint: "#4d5e3c" };

/* ---- Flow ----------------------------------------------------------------- */

export const FLOW = {
  name: "Replenishment: Earl Grey, 3.5 oz tin",
  trigger: "Placed Order",
  filter: "Item is Earl Grey, 3.5 oz tin",
  /** The wait before the reminder, before and after it is moved. */
  wait: [24, 21],
  split: "Placed Order zero times since starting this flow",
  email: { name: "Running low", subject: "Your Earl Grey is nearly gone", preview: "Same tin, same blend, two taps to reorder." },
  /** Last 90 days, as the builder shows them on each step. */
  entered: 3175,
  yes: 2148,
  no: 1027,
  delivered: 2131,
  clicked: 412,
  ordered: 318,
  revenue: "$9,204",
};
/** Repeat buyers of the tin by days from one order to the next (days 12 to 40, in 2-day bins). */
export const REORDER = [14, 22, 41, 66, 98, 131, 152, 160, 141, 112, 80, 53, 34, 20, 11];
export const REORDER_FROM = 12;
/** Half of repeat buyers have reordered by this day. */
export const MEDIAN_DAY = 26;

/* ---- Segment -------------------------------------------------------------- */

export const ALL = 48210;
export const CONDITIONS = [
  { kind: "What someone has done", text: ["Placed Order", "at least", "2", "times", "over all time"], count: 12904 },
  { kind: "What someone has done", text: ["Clicked Email", "at least", "1", "time", "in the last 90 days"], count: 7406 },
  { kind: "Properties about someone", text: ["Location", "is in", "the United States"], count: 7141 },
  { kind: "If someone can or cannot receive", text: ["Can receive email marketing"], count: 7052 },
];

/* ---- Deliverability ------------------------------------------------------- */

export const DOMAIN = "send.halvorne.example";
export const RECORDS = [
  { name: "SPF", host: "send.halvorne.example", value: "v=spf1 include:_spf.klaviyo.example ~all" },
  { name: "DKIM", host: "kl._domainkey.send.halvorne.example", value: "k=rsa; p=MIGfMA0GCSqGSIb3…" },
  { name: "DMARC", host: "_dmarc.halvorne.example", before: "None found", value: "v=DMARC1; p=none; rua=mailto:dmarc@halvorne.example" },
];
/** Complaints per 1,000 delivered to Gmail, as Postmaster Tools reports it. */
export const SPAM_RATE = 0.6;
export const GMAIL_LIMIT = 3;
