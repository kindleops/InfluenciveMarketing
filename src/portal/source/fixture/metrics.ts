/* DEVELOPER FIXTURE — deterministic synthetic analytics for the demo world. */
import type { AnalyticsReport, Campaign, CreativeAsset, DateRange, KpiReading, MetricKey, MetricSummary } from "../../model";
import { DAY, dayKey, rng } from "./kit";

export interface ChannelSpec {
  id: string;
  label: string;
  sessions: number;
  cr: number;
  aov: number;
  spend: number;
  /** Qualified lead rate per session (trade inquiries). */
  leads?: number;
  /** Fractional lift in conversion rate reached by the end of the engagement so far. */
  lift: number;
  /** Fractional lift in sessions. */
  reach: number;
}

/**
 * How a campaign's results are carved out of the channels it runs on. Every
 * campaign figure on every portal page (Campaigns, a campaign's room,
 * Analytics, Billing, the copy that quotes them) is read from these slices
 * of the same daily channel results, so they always agree.
 */
export interface CampaignShare {
  /** Channel spec ids the campaign draws from; "*" means every channel. */
  channels: string[];
  /** Share of each channel's daily spend credited to the campaign. */
  spend?: number;
  /** Share of each channel's daily orders (and their revenue). */
  orders?: number;
  sessions?: number;
  leads?: number;
  /**
   * Measures traffic other campaigns also claim (a site-wide experiment):
   * not netted against them, and not listed in revenue by campaign.
   */
  overlay?: boolean;
}

interface Cell {
  sessions: number;
  orders: number;
  revenue: number;
  spend: number;
  leads: number;
}
export interface Day {
  date: string;
  t: number;
  ch: Record<string, Cell>;
  subscribers: number;
}

export function buildDaily(specs: ChannelSpec[], now: number, engagedDaysAgo: number, seed: number, subs0: number): Day[] {
  const r = rng(seed);
  const today = Date.UTC(new Date(now).getUTCFullYear(), new Date(now).getUTCMonth(), new Date(now).getUTCDate());
  const start = today - 760 * DAY;
  const engaged = today - engagedDaysAgo * DAY;
  const days: Day[] = [];
  let subs = subs0;
  for (let t = start; t < today; t += DAY) {
    const dow = new Date(t).getUTCDay();
    const weekly = dow === 0 || dow === 6 ? 0.9 : dow === 1 ? 1.06 : 1;
    // Seasonal swell toward late autumn.
    const doy = (t - Date.UTC(new Date(t).getUTCFullYear(), 0, 1)) / DAY;
    const season = 1 + 0.12 * Math.sin(((doy - 220) / 365) * Math.PI * 2);
    const p = t < engaged ? 0 : Math.min(1, (t - engaged) / (today - engaged));
    const ease = p * p * (3 - 2 * p);
    const ch: Record<string, Cell> = {};
    for (const s of specs) {
      const noise = 0.9 + r() * 0.2;
      const sessions = Math.round(s.sessions * weekly * season * noise * (1 + s.reach * ease));
      const cr = s.cr * (1 + s.lift * ease) * (0.88 + r() * 0.24);
      const orders = Math.round(sessions * cr);
      const revenue = Math.round(orders * s.aov * (0.92 + r() * 0.16));
      const spend = s.spend ? Math.round(s.spend * weekly * (0.94 + r() * 0.12) * (1 + 0.1 * ease)) : 0;
      const leads = s.leads ? Math.round(sessions * s.leads * (1 + s.lift * ease) * (0.7 + r() * 0.6)) : 0;
      ch[s.id] = { sessions, orders, revenue, spend, leads };
    }
    subs += Math.round((22 + 30 * ease) * (0.7 + r() * 0.6));
    days.push({ date: dayKey(t), t, ch, subscribers: subs });
  }
  return days;
}

interface Agg {
  leads: number;
  sessions: number;
  orders: number;
  revenue: number;
  spend: number;
  paidRevenue: number;
  subscribers: number;
}
const empty = (): Agg => ({ leads: 0, sessions: 0, orders: 0, revenue: 0, spend: 0, paidRevenue: 0, subscribers: 0 });

function aggregate(rows: Day[], paid: Set<string>): Agg {
  const a = empty();
  for (const d of rows) {
    for (const [id, c] of Object.entries(d.ch)) {
      a.sessions += c.sessions;
      a.orders += c.orders;
      a.revenue += c.revenue;
      a.spend += c.spend;
      a.leads += c.leads;
      if (paid.has(id)) a.paidRevenue += c.revenue;
    }
    a.subscribers = d.subscribers;
  }
  return a;
}

function metric(key: MetricKey, a: Agg): number {
  switch (key) {
    case "revenue":
      return a.revenue;
    case "conversions":
      return a.orders;
    case "sessions":
      return a.sessions;
    case "spend":
      return a.spend;
    case "roas":
      return a.spend ? a.paidRevenue / a.spend : 0;
    case "cac":
      return a.orders ? a.spend / (a.orders * 0.64) : 0;
    case "conversion_rate":
      return a.sessions ? a.orders / a.sessions : 0;
    case "aov":
      return a.orders ? a.revenue / a.orders : 0;
    case "email_subscribers":
      return a.subscribers;
    case "qualified_leads":
      return a.leads;
    default:
      return 0;
  }
}

const within = (rows: Day[], from: string, to: string) => rows.filter((d) => d.date >= from && d.date <= to);

/** Whole-number totals, so every page that shows them rounds the same way. */
function rounded(a: Agg): Agg {
  return {
    leads: Math.round(a.leads),
    sessions: Math.round(a.sessions),
    orders: Math.round(a.orders),
    revenue: Math.round(a.revenue),
    spend: Math.round(a.spend),
    paidRevenue: Math.round(a.paidRevenue),
    subscribers: a.subscribers,
  };
}

/** Account-wide totals for any window, by the same rules as the analytics report. */
export function windowValue(days: Day[], paid: string[], from: string, to: string, key: MetricKey): number {
  return metric(key, aggregate(within(days, from, to), new Set(paid)));
}

const ran = (c: Campaign) => c.status !== "draft" && c.status !== "preparing";
const ymd = (iso: string) => iso.slice(0, 10);
const activeOn = (c: Campaign, date: string) => date >= ymd(c.start) && (!c.end || date <= ymd(c.end));
const draws = (s: CampaignShare, channel: string) => s.channels.includes("*") || s.channels.includes(channel);

/**
 * One campaign's slice of the daily results between two dates (clipped to
 * the campaign's own flight). Where campaigns on the same channel together
 * claim more than all of it, each one's claim is scaled down that day.
 */
function campaignRows(days: Day[], campaigns: Campaign[], shares: Record<string, CampaignShare>, id: string, from: string, to: string): Day[] {
  const c = campaigns.find((x) => x.id === id);
  const s = shares[id];
  if (!c || !s || !ran(c)) return [];
  const lo = from > ymd(c.start) ? from : ymd(c.start);
  const hi = c.end && ymd(c.end) < to ? ymd(c.end) : to;
  const rivals = campaigns.filter((x) => x.id !== id && ran(x) && shares[x.id] && !shares[x.id].overlay);
  return within(days, lo, hi).map((d) => {
    const ch: Record<string, Cell> = {};
    for (const [chId, cell] of Object.entries(d.ch)) {
      if (!draws(s, chId)) continue;
      const others = s.overlay ? [] : rivals.filter((x) => activeOn(x, d.date) && draws(shares[x.id], chId)).map((x) => shares[x.id]);
      const part = (k: "spend" | "orders" | "sessions" | "leads") => {
        const mine = s[k] ?? 0;
        const all = others.reduce((n, o) => n + (o[k] ?? 0), mine);
        return all > 1 ? mine / all : mine;
      };
      const o = part("orders");
      ch[chId] = { sessions: cell.sessions * part("sessions"), orders: cell.orders * o, revenue: cell.revenue * o, spend: cell.spend * part("spend"), leads: cell.leads * part("leads") };
    }
    return { ...d, ch };
  });
}

/** A campaign's totals over a window; its return on spend is blended (all of its revenue over its spend). */
function campaignAgg(rows: Day[]): Agg {
  const a = rounded(aggregate(rows, new Set()));
  return { ...a, paidRevenue: a.revenue };
}

/** Readings are stored at the precision they are shown with, so a delta reads the same everywhere. */
function reading(key: MetricKey, a: Agg): number {
  const v = metric(key, a);
  if (key === "roas" || key === "cac" || key === "aov") return Math.round(v * 100) / 100;
  if (key === "conversion_rate") return Math.round(v * 10_000) / 10_000;
  return Math.round(v);
}

export interface CampaignFigures {
  /** Totals for the window (whole flight for a finished campaign). */
  totals: Agg;
  value(key: MetricKey): number;
  /** The same reading for the window before, if the campaign was running then. */
  previous(key: MetricKey): number | undefined;
}

/**
 * Fill every campaign's readings from the daily results, in place: KPI values
 * for the given window and the one before it, the daily series of its
 * primary measure, and budget spent (month to date, or across the flight).
 * Returns each campaign's figures for copy that quotes them.
 */
export function settleCampaigns(opts: {
  days: Day[];
  campaigns: Campaign[];
  shares: Record<string, CampaignShare>;
  range: DateRange;
  /** First day of the current calendar month (YYYY-MM-DD). */
  monthStart: string;
}): Record<string, CampaignFigures> {
  const { days, campaigns, shares, range } = opts;
  const out: Record<string, CampaignFigures> = {};
  for (const c of campaigns) {
    if (!shares[c.id]) continue;
    const finished = c.status === "complete" && !!c.end && ymd(c.end) < range.from;
    const from = finished ? ymd(c.start) : range.from;
    const to = finished ? ymd(c.end!) : range.to;
    const cur = campaignRows(days, campaigns, shares, c.id, from, to);
    const prev = finished ? [] : campaignRows(days, campaigns, shares, c.id, range.compareFrom, range.compareTo);
    const A = campaignAgg(cur);
    const P = prev.length ? campaignAgg(prev) : null;
    const fig: CampaignFigures = {
      totals: A,
      value: (k) => (cur.length ? reading(k, A) : 0),
      previous: (k) => (P ? reading(k, P) : undefined),
    };
    out[c.id] = fig;

    const fill = (k: KpiReading) => {
      k.value = fig.value(k.key);
      const p = fig.previous(k.key);
      if (p === undefined) delete k.previous;
      else k.previous = p;
    };
    if (c.primary) fill(c.primary);
    c.secondary.forEach(fill);

    if (c.primary && cur.length > 1 && !finished) {
      const key = c.primary.key;
      const offset = Math.round((Date.parse(cur[0].date) - Date.parse(range.from)) / DAY);
      const before = within(days, range.compareFrom, range.compareTo);
      c.series = cur.map((d, i) => {
        const p = before[offset + i];
        const pRows = p ? campaignRows(days, campaigns, shares, c.id, p.date, p.date) : [];
        return { date: d.date, value: reading(key, campaignAgg([d])), previous: pRows.length ? reading(key, campaignAgg(pRows)) : undefined };
      });
    } else {
      delete c.series;
    }

    if (c.budget) {
      const spentFrom = c.budget.period === "monthly" ? opts.monthStart : ymd(c.start);
      const rows = spentFrom <= range.to ? campaignRows(days, campaigns, shares, c.id, spentFrom, range.to) : [];
      c.budget.spent = campaignAgg(rows).spend;
    }
  }
  return out;
}

function buckets(rows: Day[], size: number): Day[][] {
  const out: Day[][] = [];
  for (let i = 0; i < rows.length; i += size) out.push(rows.slice(i, i + size));
  return out;
}

/** Share of sessions and of orders by device (the report and the copy quoting it both read this). */
export const DEVICES = [
  { label: "Mobile", sessions: 0.68, orders: 0.55 },
  { label: "Desktop", sessions: 0.28, orders: 0.41 },
  { label: "Tablet", sessions: 0.04, orders: 0.04 },
] as const;

export function buildReport(opts: {
  days: Day[];
  range: DateRange;
  specs: ChannelSpec[];
  paid: string[];
  metrics: MetricKey[];
  targets: Partial<Record<MetricKey, number>>;
  campaigns: Campaign[];
  shares: Record<string, CampaignShare>;
  creatives: CreativeAsset[];
  seed: number;
}): AnalyticsReport {
  const { days, range, specs, metrics } = opts;
  const paid = new Set(opts.paid);
  const cur = within(days, range.from, range.to);
  const prev = within(days, range.compareFrom, range.compareTo);
  const granularity = cur.length > 92 ? "week" : "day";
  const size = granularity === "week" ? 7 : 1;
  const cb = buckets(cur, size);
  const pb = buckets(prev, size);
  const A = aggregate(cur, paid);
  const P = aggregate(prev, paid);

  const outcomes: MetricSummary[] = metrics.map((key) => ({
    key,
    value: metric(key, A),
    previous: metric(key, P),
    target: opts.targets[key],
    series: cb.map((b, i) => ({
      date: b[0].date,
      value: metric(key, aggregate(b, paid)),
      previous: pb[i] ? metric(key, aggregate(pb[i], paid)) : 0,
    })),
  }));

  const channels = specs.map((s) => {
    const sum = (rows: Day[], k: keyof Cell) => rows.reduce((n, d) => n + d.ch[s.id][k], 0);
    return {
      id: s.id,
      label: s.label,
      sessions: sum(cur, "sessions"),
      conversions: sum(cur, "orders"),
      revenue: sum(cur, "revenue"),
      spend: sum(cur, "spend"),
      leads: sum(cur, "leads"),
      previousConversions: sum(prev, "orders"),
    };
  });

  // Campaign contribution: each campaign's own slice of its channels' results
  // (the same slices its campaign room reports).
  const r = rng(opts.seed + cur.length);
  const slices = new Map<string, { campaign: Campaign; a: Agg }>();
  for (const c of opts.campaigns) {
    const share = opts.shares[c.id];
    if (!share) continue;
    const rows = campaignRows(days, opts.campaigns, opts.shares, c.id, range.from, range.to);
    if (rows.length) slices.set(c.id, { campaign: c, a: campaignAgg(rows) });
  }
  const campaigns: AnalyticsReport["campaigns"] = [...slices.values()]
    .filter(({ campaign }) => !opts.shares[campaign.id].overlay)
    .map(({ campaign: c, a }) => ({ id: c.id, name: c.name, channel: c.channel, conversions: a.orders, revenue: a.revenue, spend: a.spend, leads: a.leads }))
    .filter((c) => c.revenue > 0 || c.leads > 0);
  campaigns.sort((a, b) => b.revenue - a.revenue);

  // Paid creative from campaigns that ran in this period; each piece is
  // credited with part of its own campaign's orders and spend.
  const live = opts.creatives
    .filter((c) => c.kind === "ad" || c.kind === "social" || c.kind === "video")
    .filter((c) => c.status === "approved" || c.status === "final")
    .filter((c) => !!c.campaignId && slices.has(c.campaignId) && slices.get(c.campaignId)!.a.spend > 0)
    .map((c) => ({ c, weight: 0.5 + r(), impressions: Math.round((40_000 + r() * 160_000) * (cur.length / 30)), ctr: 0.006 + r() * 0.014 }));
  const weightOf = new Map<string, number>();
  for (const x of live) weightOf.set(x.c.campaignId!, (weightOf.get(x.c.campaignId!) ?? 0) + x.weight);
  const creatives = live
    .map(({ c, weight, impressions, ctr }) => {
      const slice = slices.get(c.campaignId!)!;
      const part = (weight / weightOf.get(c.campaignId!)!) * 0.9;
      return {
        id: c.id,
        title: c.title,
        campaign: slice.campaign.name,
        impressions,
        ctr,
        conversions: Math.round(slice.a.orders * part),
        spend: Math.round(slice.a.spend * part),
      };
    })
    .sort((a, b) => b.conversions - a.conversions);

  const orders = A.orders;
  return {
    range,
    granularity,
    outcomes,
    channels: channels.sort((a, b) => b.revenue - a.revenue),
    campaigns,
    creatives,
    attribution: {
      model: "Position-based (40/20/40)",
      note: "Share of attributed orders credited to each channel as the first and the last touch.",
      rows: [
        { channel: "Paid social", firstTouch: 0.34, lastTouch: 0.17 },
        { channel: "Organic search", firstTouch: 0.27, lastTouch: 0.22 },
        { channel: "Paid search", firstTouch: 0.16, lastTouch: 0.24 },
        { channel: "Email", firstTouch: 0.04, lastTouch: 0.19 },
        { channel: "Direct", firstTouch: 0.12, lastTouch: 0.13 },
        { channel: "Referral & social", firstTouch: 0.07, lastTouch: 0.05 },
      ],
    },
    journey: [
      { step: "Sessions", count: A.sessions },
      { step: "Product views", count: Math.round(A.sessions * 0.58) },
      { step: "Added to cart", count: Math.round(A.sessions * 0.086) },
      { step: "Checkout started", count: Math.round(A.sessions * 0.041) },
      { step: "Orders", count: orders },
    ],
    devices: DEVICES.map((dv) => ({ label: dv.label, sessions: Math.round(A.sessions * dv.sessions), conversionRate: (orders * dv.orders) / (A.sessions * dv.sessions) })),
    regions: [
      { label: "California", share: 0.16 },
      { label: "New York", share: 0.11 },
      { label: "Colorado", share: 0.09 },
      { label: "Washington", share: 0.08 },
      { label: "Texas", share: 0.07 },
      { label: "Other states", share: 0.49 },
    ].map((g) => ({ ...g, conversions: Math.round(orders * g.share) })),
  };
}
