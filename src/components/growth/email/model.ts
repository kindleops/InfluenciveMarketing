/*
 * /services/email-marketing: a tea company's email, followed through the
 * three places the work happens. A replenishment flow in Klaviyo, timed to
 * how long a tin lasts; a segment built condition by condition, its count
 * recalculated at each step; and the sending domain made to pass Gmail's
 * and Yahoo's rules, with the complaint rate watched in Postmaster Tools.
 *
 * Every figure is a working figure inside the client's own tools, never a
 * result claimed for the studio. The business and its domain are coined
 * names on the reserved .example ending.
 */

export const ACCOUNT = { name: "Halvorne Tea Co.", host: "halvorne.example", initial: "H", tint: "#4d5e3c" };

/* ---- Flow ----------------------------------------------------------------- */

export const FLOW = {
  name: "Replenishment: Earl Grey, 100 g tin",
  trigger: "Placed Order",
  filter: "Item is Earl Grey, 100 g tin",
  wait: "24 days",
  why: "Half of repeat buyers reorder this tin within 26 days.",
  split: "Placed Order since starting this flow?",
  email: { name: "Running low", subject: "Your Earl Grey is nearly gone", preview: "Same tin, same blend, two taps to reorder." },
};

/* ---- Segment -------------------------------------------------------------- */

export const ALL = 48210;
export const CONDITIONS = [
  { kind: "What someone has done", text: ["Placed Order", "at least", "2", "times", "over all time"], count: 12904 },
  { kind: "What someone has done", text: ["Opened Email", "at least", "1", "time", "in the last 90 days"], count: 9318 },
  { kind: "Properties about someone", text: ["Location", "is in", "the United States"], count: 8975 },
  { kind: "If someone can or cannot receive", text: ["Can receive email marketing"], count: 8862 },
];

/* ---- Deliverability ------------------------------------------------------- */

export const DOMAIN = "send.halvorne.example";
export const RECORDS = [
  { name: "SPF", host: "send.halvorne.example", value: "v=spf1 include:_spf.klaviyo.example ~all" },
  { name: "DKIM", host: "kl._domainkey.send.halvorne.example", value: "k=rsa; p=MIGfMA0GCSqGSIb3…" },
  { name: "DMARC", host: "_dmarc.halvorne.example", before: "None found", value: "v=DMARC1; p=quarantine; rua=mailto:dmarc@halvorne.example" },
];
/** Complaints per 1,000 delivered to Gmail, day by day over 30 days. */
export const COMPLAINTS = [1.9, 2.2, 1.7, 2.4, 2.0, 1.8, 2.1, 1.6, 1.4, 1.5, 1.2, 1.1, 0.9, 1.0, 0.8, 0.7, 0.8, 0.6, 0.7, 0.5, 0.6, 0.5, 0.4, 0.5, 0.4, 0.3, 0.4, 0.3, 0.3, 0.3];
export const GMAIL_LIMIT = 3;
