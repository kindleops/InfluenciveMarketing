import type { TraceSpan } from "@/labs/ui/trace-waterfall/TraceWaterfall";

/* The trace waterfall's one story, shared by the Experience and the
   Developer demo. Example data: the archive search of Halden Press (a
   fictional publisher). Services, timings, attributes and the latency
   heatmap are made up; the heatmap counts are generated from a fixed seed,
   so every visit draws the same picture. Deterministic throughout. */

export const ROUTE = "GET /search?q=lime+mortar";

/** One colour per service, in a fixed order, for dark and light surfaces (validated as a categorical set). */
const DARK = ["#338ced", "#e76624", "#00a888", "#d28e05", "#9887ef", "#e24d8b"];
const LIGHT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#6a4ce2", "#ee7fac"];
const NAMES = [
  ["edge", "edge"],
  ["search", "search-api"],
  ["redis", "redis"],
  ["index", "index shards"],
  ["ranker", "ranker"],
  ["snippets", "snippets"],
] as const;

export function services(scheme: "dark" | "light") {
  const set = scheme === "light" ? LIGHT : DARK;
  return Object.fromEntries(NAMES.map(([id, label], i) => [id, { label, color: set[i] }])) as Record<string, { label: string; color: string }>;
}

/** Default labels only, for code samples. */
export const SERVICES = Object.fromEntries(NAMES.map(([id, label]) => [id, { label }]));

export type Exemplar = "typical" | "slow" | "cached";

export const EXEMPLARS: { id: Exemplar; label: string; traceId: string; at: string; focus: string }[] = [
  { id: "slow", label: "Slow", traceId: "7d3e91c0a4", at: "14:41:52", focus: "shard-c" },
  { id: "typical", label: "Typical", traceId: "2b88f01e6c", at: "14:38:09", focus: "rerank" },
  { id: "cached", label: "Cache hit", traceId: "c05a7b2e19", at: "14:39:30", focus: "cache-get" },
];

/** A shard query. */
const shard = (k: string, start: number, duration: number, extra: Partial<TraceSpan> = {}): TraceSpan => ({
  id: `shard-${k}`,
  parentId: "fanout",
  name: `query shard ${k}`,
  service: "index",
  start,
  duration,
  attributes: { "index.shard": k, "index.replica": 1, "db.system": "example search index", "hits.returned": 10 },
  ...extra,
});

export function buildTrace(kind: Exemplar): TraceSpan[] {
  if (kind === "cached") {
    return [
      { id: "root", name: ROUTE, service: "edge", start: 0, duration: 31, attributes: { "http.method": "GET", "http.route": "/search", "http.status_code": 200, "trace.example": true } },
      { id: "api", parentId: "root", name: "search request", service: "search", start: 2, duration: 27, attributes: { "search.query": "lime mortar", "search.page": 1 } },
      { id: "parse", parentId: "api", name: "parse query", service: "search", start: 3, duration: 2 },
      { id: "cache-get", parentId: "api", name: "GET cache:q:lime-mortar:1", service: "redis", start: 6, duration: 2, attributes: { "db.system": "redis", "cache.hit": true, "cache.age_s": 94 } },
      { id: "snip", parentId: "api", name: "render snippets", service: "snippets", start: 10, duration: 17, attributes: { "snippets.count": 10, "snippets.cached": 10 } },
    ];
  }
  const slow = kind === "slow";
  const fanEnd = slow ? 1046 : 96;
  const shards: TraceSpan[] = slow
    ? [
        shard("a", 22, 58),
        shard("b", 22, 64),
        shard("c", 22, 800, {
          status: "error",
          attributes: { "index.shard": "c", "index.replica": 1, "db.system": "example search index", "error.type": "timeout", "error.message": "no response within 800 ms" },
          events: [{ at: 822, name: "timeout, retry on replica 2" }],
        }),
        shard("d", 22, 71),
        {
          id: "shard-c2",
          parentId: "fanout",
          name: "query shard c, replica 2",
          service: "index",
          start: 838,
          duration: 206,
          retryOf: "shard-c",
          attributes: { "index.shard": "c", "index.replica": 2, "db.system": "example search index", "hits.returned": 10, "retry.attempt": 2 },
        },
      ]
    : [shard("a", 22, 58), shard("b", 22, 64), shard("c", 22, 73), shard("d", 22, 71)];
  const rr = fanEnd + 3;
  const sn = rr + 46;
  const set = sn + 22;
  const end = set + 4;
  return [
    { id: "root", name: ROUTE, service: "edge", start: 0, duration: end + 3, attributes: { "http.method": "GET", "http.route": "/search", "http.status_code": 200, "trace.example": true } },
    { id: "api", parentId: "root", name: "search request", service: "search", start: 2, duration: end - 1, attributes: { "search.query": "lime mortar", "search.page": 1 } },
    { id: "parse", parentId: "api", name: "parse query", service: "search", start: 3, duration: 4 },
    { id: "cache-get", parentId: "api", name: "GET cache:q:lime-mortar:1", service: "redis", start: 9, duration: 3, attributes: { "db.system": "redis", "cache.hit": false } },
    { id: "fanout", parentId: "api", name: "fan out to 4 shards", service: "search", start: 18, duration: fanEnd - 18, attributes: { "fanout.shards": 4, "fanout.timeout_ms": 800 } },
    ...shards,
    { id: "rerank", parentId: "api", name: "rerank 40 results", service: "ranker", start: rr, duration: 44, attributes: { "ranker.model": "example ranker", "ranker.candidates": 40, "ranker.kept": 10 } },
    { id: "snip", parentId: "api", name: "render snippets", service: "snippets", start: sn, duration: 21, attributes: { "snippets.count": 10, "snippets.cached": 3 } },
    { id: "cache-set", parentId: "api", name: "SET cache:q:lime-mortar:1", service: "redis", start: set, duration: 2, attributes: { "db.system": "redis", "cache.ttl_s": 600 } },
  ];
}

/* ---- the latency heatmap (generated example data) ---- */

/** Latency bands, in ms. */
export const BANDS = [
  { lo: 0, hi: 25, label: "under 25 ms" },
  { lo: 25, hi: 50, label: "25 to 50 ms" },
  { lo: 50, hi: 100, label: "50 to 100 ms" },
  { lo: 100, hi: 200, label: "100 to 200 ms" },
  { lo: 200, hi: 400, label: "200 to 400 ms" },
  { lo: 400, hi: 800, label: "400 to 800 ms" },
  { lo: 800, hi: 1600, label: "800 ms to 1.6 s" },
];
export const COLUMNS = 30; // two-minute columns over the last hour
export const START = 14 * 60 - 18; // 13:42, example clock (minutes)

/** Counts[column][band]. A fixed seed, a usual shape, and a short slow spell from 14:34 to 14:42. */
export const HEAT: number[][] = (() => {
  let x = 20261214;
  const rnd = () => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x / 2147483648;
  };
  const base = [9, 14, 22, 30, 9, 2, 0];
  return Array.from({ length: COLUMNS }, (_, c) => {
    const incident = c >= 26 && c <= 29;
    return base.map((b, i) => {
      let v = b * (0.75 + rnd() * 0.5);
      if (incident && i >= 5) v += (i === 6 ? 7 : 5) * (0.7 + rnd() * 0.6);
      if (incident && i === 3) v *= 0.8;
      return Math.round(v);
    });
  });
})();

/** Where each exemplar sits on the heatmap: [column, band]. */
export const EXEMPLAR_CELLS: Record<Exemplar, [number, number]> = { slow: [29, 6], typical: [28, 3], cached: [28, 1] };

export const clockAt = (col: number) => {
  const m = START + col * 2;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
