"use client";

import { useMemo, useState, type CSSProperties } from "react";
import { CodeView } from "../code";
import { portion, useSimulation, type Step } from "../sim";
import { DemoFrame, Inspector, Metric, Segmented, Tabs, type Tone } from "../ui";
import d from "../demo.module.css";
import s from "./customai.module.css";

/*
 * Custom AI development: one production feature, a support-answer service
 * for a fictional freight company (Harbor Test Logistics) over its own six
 * documents. Ingestion, hybrid retrieval, reranking, prompt assembly, a
 * model call with one typed tool, schema-validated output, an evaluation
 * suite that gates the release, and monitoring.
 *
 * Everything below is computed from the data at the bottom of the file:
 * chunk counts from document lengths, chunk ids from passage offsets, the
 * fused and reranked orders from the scores, the answer from the chunks
 * that reached the context, token counts from the text that is sent, cost
 * from the tokens and an example price, and the evaluation from the same
 * retrieval rules. Change a setting and every panel follows. The model is
 * simulated: no model is called and nothing here is live.
 */

type QId = "refund" | "order" | "hazmat" | "oos";
type View = "index" | "retrieve" | "prompt" | "trace" | "eval" | "monitor";
type Size = 256 | 512 | 1024;
type Cfg = { size: Size; k: number; rerank: boolean };
type DocId = "D1" | "D2" | "D3" | "D4" | "D5" | "D6";
type Cand = { doc: DocId; off: number; sec: string; text: string; kw: number; vec: number; rr: number; gold?: boolean };
type Sent = { ev: number; text: string }; // ev = candidate index, -1 = the tool result
type Question = { id: QId; label: string; text: string; cands: Cand[]; sents: Sent[]; tool?: boolean; retry?: boolean; oos?: boolean; path: string; share: number };
type Out = { answer: string; citations: { id: string; quote: string }[]; refusal: null | "out_of_scope" | "insufficient_context"; needs_human: boolean };
type Gold = { id: string; q: string; kind: string; f?: number[]; r?: number[]; pass?: number; split?: boolean; merge?: boolean; vpass?: number };

const STEPS: (Step & { short: string; view: View })[] = [
  { id: "load", label: "Load the documents", short: "Docs", ms: 3000, view: "index" },
  { id: "chunk", label: "Chunk the text", short: "Chunk", ms: 3200, view: "index" },
  { id: "embed", label: "Embed and index", short: "Embed", ms: 3000, view: "index" },
  { id: "retrieve", label: "Hybrid retrieval", short: "Retrieve", ms: 3400, view: "retrieve" },
  { id: "rerank", label: "Rerank the candidates", short: "Rerank", ms: 3000, view: "retrieve" },
  { id: "prompt", label: "Assemble the prompt", short: "Prompt", ms: 3800, view: "prompt" },
  { id: "model", label: "Call the model", short: "Model", ms: 3000, view: "trace" },
  { id: "tool", label: "Run the tool call", short: "Tool", ms: 2800, view: "trace" },
  { id: "validate", label: "Validate the output", short: "Validate", ms: 3400, view: "trace" },
  { id: "eval", label: "Run the evaluation", short: "Evaluate", ms: 5000, view: "eval" },
  { id: "monitor", label: "Monitor in production", short: "Monitor", ms: 4000, view: "monitor" },
];
const S = Object.fromEntries(STEPS.map((x, n) => [x.id, n])) as Record<string, number>;

const DEFAULT: Cfg = { size: 512, k: 4, rerank: true };
const DIMS = 768;
const FLOOR = { rr: 0.3, vec: 0.55 };
const ADJ: Record<Size, { kw: number; vec: number; rr: number }> = { 256: { kw: 0.85, vec: 0.02, rr: 0 }, 512: { kw: 1, vec: 0, rr: 0 }, 1024: { kw: 1.1, vec: -0.03, rr: -0.02 } };
/** Example prices, per 1M tokens. Not any provider's price list. */
const PRICE = { input: 3, cached: 0.3, output: 15 };
const GATE = { faith: 0.9, rel: 0.85, cite: 0.95 };
const TRAFFIC = { total: 1840, cached: 221 };
const TOOL_ID = "tool:get_order_status";

const tok = (t: string) => Math.ceil(t.length / 4); // simulated tokenizer: about four characters a token
const n0 = (x: number) => x.toLocaleString("en-US");
const f2 = (x: number) => x.toFixed(2);
const usd6 = (micro: number) => `$${(micro / 1e6).toFixed(6)}`;
const overlap = (size: Size) => size / 8;
const chunksOf = (tokens: number, size: Size) => Math.ceil((tokens - overlap(size)) / (size - overlap(size)));
const DOC = (id: DocId) => DOCS.find((x) => x.id === id)!;
const cid = (doc: DocId, off: number, size: Size) => `${doc}#${Math.min(chunksOf(DOC(doc).tokens, size), Math.floor(off / (size - overlap(size))) + 1)}`;
const clip = (t: string) => (t.length > 58 ? `${t.slice(0, 56)}…` : t);
const json = (o: unknown) => JSON.stringify(o, null, 2);

/* ---- Retrieval ------------------------------------------------------------ */

function retrieve(q: Question, cfg: Cfg) {
  const a = ADJ[cfg.size];
  const rows = q.cands.map((c, i) => ({ ...c, i, id: cid(c.doc, c.off, cfg.size), kw: +(c.kw * a.kw).toFixed(2), vec: +(c.vec + a.vec).toFixed(2), rr: +(c.rr + a.rr).toFixed(2) }));
  const by = (key: "kw" | "vec" | "rr") => [...rows].sort((x, y) => y[key] - x[key] || y.vec - x.vec).map((r) => r.i);
  const kwO = by("kw");
  const vecO = by("vec");
  const rrf = rows.map((r) => 1 / (61 + kwO.indexOf(r.i)) + 1 / (61 + vecO.indexOf(r.i)));
  const fused = [...rows].sort((x, y) => rrf[y.i] - rrf[x.i] || y.vec - x.vec).map((r) => r.i);
  const reranked = by("rr");
  const final = cfg.rerank ? reranked : fused;
  const ok = (i: number) => (cfg.rerank ? rows[i].rr >= FLOOR.rr : rows[i].vec >= FLOOR.vec);
  const ctx = final.slice(0, cfg.k).filter(ok);
  return { rows, rrf, fused, reranked, final, ctx, ok };
}
type Ret = ReturnType<typeof retrieve>;

/* ---- Evaluation: the same retrieval rules, applied to the golden set ------- */

type CaseRes = { need: number; found: number; ctx: number; faith: number; rel: number; cite: number; refused?: boolean; pass: boolean; why: string };
const r2 = (x: number) => Math.round(x * 100) / 100;

function score(g: Gold, cfg: Cfg): CaseRes {
  if (g.vpass != null) {
    const ctx = cfg.rerank ? 0 : Math.min(cfg.k, g.vpass);
    const refused = ctx === 0;
    return { need: 0, found: 0, ctx, faith: 1, rel: 1, cite: 1, refused, pass: refused, why: refused ? "refused, handed off" : `answered from ${ctx} off-topic chunks` };
  }
  let R = [...(cfg.rerank ? g.r! : g.f!)];
  if (cfg.size === 256 && g.split) R = [...R, Math.max(...R) + 2];
  if (cfg.size === 1024 && g.merge && R.length > 1) R = [Math.min(...R)];
  const ctx = cfg.rerank ? Math.min(cfg.k, g.pass! + (cfg.size === 256 && g.split ? 1 : 0)) : cfg.k;
  const fc = R.filter((x) => x <= ctx).length;
  const miss = 1 - fc / R.length;
  const noise = (ctx - fc) * (cfg.size / 512);
  const extra = !cfg.rerank && Math.min(...R) > 1 ? 1 : 0;
  const faith = r2(0.97 - 0.45 * miss - 0.026 * noise);
  const rel = r2(0.95 - 0.4 * miss - 0.01 * noise);
  const cite = r2(fc / (R.length + extra));
  const pass = faith >= 0.85 && rel >= 0.8 && cite >= 0.75;
  const lost = R.find((x) => x > ctx);
  const why = lost ? (cfg.size === 256 && g.split && lost === Math.max(...R) ? "fact split across chunks" : `evidence ranked ${lost}, k=${cfg.k}`) : extra ? "cited a distractor" : faith < 0.85 ? `${ctx - fc} distractor chunks` : "ok";
  return { need: R.length, found: fc, ctx, faith, rel, cite, pass, why };
}

function goldFor(q: Question): Gold {
  const all = retrieve(q, { size: 512, k: 8, rerank: true });
  const golds = q.cands.map((c, i) => (c.gold ? i : -1)).filter((i) => i >= 0);
  return {
    id: q.id,
    q: q.text,
    kind: q.oos ? "refuse" : q.tool ? "tool" : DOC(q.cands[golds[0]].doc).kind,
    ...(q.oos
      ? { vpass: retrieve(q, { size: 512, k: 8, rerank: false }).ctx.length }
      : { f: golds.map((g) => all.fused.indexOf(g) + 1), r: golds.map((g) => all.reranked.indexOf(g) + 1), pass: all.rows.filter((r) => r.rr >= FLOOR.rr).length }),
  };
}

function evaluate(cfg: Cfg) {
  const cases = [...QUESTIONS.map(goldFor), ...GOLDEN].map((g) => ({ g, r: score(g, cfg) }));
  const ans = cases.filter((c) => c.g.vpass == null);
  const mean = (k: "faith" | "rel" | "cite") => ans.reduce((n, c) => n + c.r[k], 0) / ans.length;
  const ref = cases.filter((c) => c.g.vpass != null);
  const agg = { faith: mean("faith"), rel: mean("rel"), cite: mean("cite"), refusal: ref.filter((c) => c.r.refused).length, refusals: ref.length };
  const fails = [agg.faith < GATE.faith && `faithfulness ${agg.faith.toFixed(3)} < ${GATE.faith}`, agg.rel < GATE.rel && `relevance ${agg.rel.toFixed(3)} < ${GATE.rel}`, agg.cite < GATE.cite && `citation ${agg.cite.toFixed(3)} < ${GATE.cite}`, agg.refusal < agg.refusals && `refusal ${agg.refusal}/${agg.refusals}`].filter(Boolean) as string[];
  return { cases, agg, fails, pass: fails.length === 0 };
}

/* ---- The answer: prompt, model calls, tool, validation -------------------- */

const schemaFor = (allowed: string[]) => ({
  name: "support_answer",
  schema: {
    type: "object",
    required: ["answer", "citations", "refusal", "needs_human"],
    additionalProperties: false,
    properties: {
      answer: { type: "string", maxLength: 700 },
      citations: { type: "array", items: { type: "object", required: ["id", "quote"], properties: { id: { enum: allowed }, quote: { type: "string", maxLength: 80 } } } },
      refusal: { enum: [null, "out_of_scope", "insufficient_context"] },
      needs_human: { type: "boolean" },
    },
  },
});

function answer(q: Question, cfg: Cfg, ret: Ret) {
  const { rows, ctx } = ret;
  const allowed = [...ctx.map((i) => rows[i].id), TOOL_ID];
  const idOf = (ev: number) => (ev < 0 ? TOOL_ID : rows[ev].id);
  let out: Out;
  if (q.oos) {
    const top = ctx.slice(0, 2).map((i) => rows[i]);
    out = top.length
      ? { answer: top.map((r) => `${r.text} [${r.id}]`).join(" "), citations: top.map((r) => ({ id: r.id, quote: clip(r.text) })), refusal: null, needs_human: false }
      : { answer: OOS_REFUSAL, citations: [], refusal: "out_of_scope", needs_human: false };
  } else {
    const sents = q.sents.filter((st) => st.ev < 0 || ctx.includes(st.ev));
    out = sents.length
      ? { answer: sents.map((st) => st.text.replace("{c}", idOf(st.ev))).join(" "), citations: sents.map((st) => ({ id: idOf(st.ev), quote: st.ev < 0 ? TOOL_QUOTE : clip(rows[st.ev].text) })), refusal: null, needs_human: false }
      : { answer: INSUFFICIENT, citations: [], refusal: "insufficient_context", needs_human: true };
  }
  const first: Out | object = q.tool ? TOOL_CALL : q.retry ? { ...out, citations: [BAD_CITE, ...out.citations] } : out;
  const sys = tok(SYSTEM);
  const prompt = sys + tok(TOOL_DEF) + tok(JSON.stringify(schemaFor(allowed))) + tok(q.text) + ctx.length * cfg.size;
  const o1 = tok(JSON.stringify(first));
  const o2 = tok(JSON.stringify(out));
  const calls = [{ name: "llm #1", in: prompt, cached: sys, out: o1 }];
  if (q.tool) calls.push({ name: "llm #2", in: prompt + o1 + tok(JSON.stringify(TOOL_RESULT)), cached: prompt, out: o2 });
  if (q.retry) calls.push({ name: "llm #2 (retry)", in: prompt + o1 + tok(JSON.stringify(RETRY_MSG)), cached: prompt, out: o2 });
  const llmMs = (c: (typeof calls)[number]) => 380 + Math.round(c.in * 0.04) + c.out * 11;
  // Trace spans in fixed slots: retrieve, rerank, llm #1, tool, llm #2, validate.
  let t = 0;
  const span = (ms: number) => ({ start: t, ms: ((t += ms), ms) });
  const spans = [span(42), span(cfg.rerank ? 68 : 0), span(llmMs(calls[0])), span(q.tool ? 120 : 0), span(calls[1] ? llmMs(calls[1]) : 0), span(q.retry ? 4 : 2)];
  const items = calls.map((c) => {
    const unc = Math.round((c.in - c.cached) * PRICE.input);
    const cac = Math.round(c.cached * PRICE.cached);
    const outp = Math.round(c.out * PRICE.output);
    return { ...c, unc, cac, outp, micro: unc + cac + outp };
  });
  const micro = items.reduce((n, c) => n + c.micro, 0);
  const tokens = calls.reduce((n, c) => n + c.in + c.out, 0);
  return { out, first, allowed, calls: items, spans, ms: t, micro, tokens, prompt };
}

/* ---- Component ------------------------------------------------------------ */

export default function AIPipeline() {
  const sim = useSimulation(STEPS);
  const [qid, setQid] = useState<QId>("order");
  const [cfg, setCfg] = useState<Cfg>(DEFAULT);
  const [picked, setPicked] = useState<{ view: View; at: number } | null>(null);
  const [spanPick, setSpanPick] = useState<{ n: number; at: number } | null>(null);

  const i = sim.index;
  const p = sim.progress;
  const step = STEPS[i];
  const view: View = picked && picked.at === i ? picked.view : step.view;
  const q = QUESTIONS.find((x) => x.id === qid)!;

  const ret = useMemo(() => retrieve(q, cfg), [q, cfg]);
  const ans = useMemo(() => answer(q, cfg, ret), [q, cfg, ret]);
  const ev = useMemo(() => evaluate(cfg), [cfg]);
  const paths = useMemo(() => QUESTIONS.map((x) => ({ q: x, a: answer(x, cfg, retrieve(x, cfg)) })), [cfg]);

  const done = (k: number) => i > k || (i === k && p >= 1);
  const evalShown = i > S.eval ? 12 : i === S.eval ? portion(12, p) : 0;
  const evalDone = done(S.eval);
  const docsN = DOCS.reduce((n, x) => n + x.tokens, 0);
  const chunkN = DOCS.reduce((n, x) => n + chunksOf(x.tokens, cfg.size), 0);
  const isDefault = cfg.size === DEFAULT.size && cfg.k === DEFAULT.k && cfg.rerank === DEFAULT.rerank;
  const goldIdx = q.cands.map((c, n) => (c.gold ? n : -1)).filter((n) => n >= 0);
  const goldIn = goldIdx.filter((g) => ret.ctx.includes(g)).length;

  // Monitoring: example traffic split by path; each path costs what its question costs now.
  const served = TRAFFIC.total - TRAFFIC.cached;
  const counts = QUESTIONS.slice(0, 3).map((x) => Math.round(served * x.share));
  counts.push(served - counts.reduce((a, b) => a + b, 0));
  const daily = paths.reduce((n, x, k) => n + x.a.micro * counts[k], 0);
  const avgTok = Math.round(paths.reduce((n, x, k) => n + x.a.tokens * counts[k], 0) / served);
  const buckets = [{ name: "answer cache", n: TRAFFIC.cached, ms: 31 }, ...paths.map((x, k) => ({ name: x.q.path, n: counts[k], ms: x.a.ms }))].sort((a, b) => a.ms - b.ms);
  const pct = (target: number) => {
    let cum = 0;
    return buckets.find((b) => (cum += b.n) >= TRAFFIC.total * target)!;
  };
  const p50 = pct(0.5);
  const p95 = pct(0.95);
  const flagged = [...ev.cases.flatMap((c, n) => (c.r.pass ? [] : [{ t: `eval · case ${String(n + 1).padStart(2, "0")}`, why: c.r.why, tone: "err" as Tone }])), ...PROD_FLAGS];

  const setC = (patch: Partial<Cfg>) => setCfg((c) => ({ ...c, ...patch }));
  const status = sim.playing ? `Step ${i + 1} of ${STEPS.length} · ${step.label}` : sim.done ? (ev.pass ? "Release gate passed · monitoring" : "Release blocked by the gate") : `Paused · step ${i + 1}`;
  const tone: Tone = sim.playing ? "run" : sim.done ? (ev.pass ? "ok" : "err") : "idle";

  const stageMeta = [
    `${DOCS.length} docs`,
    `${chunkN} chunks`,
    `${chunkN} vectors`,
    `${q.cands.length} candidates`,
    cfg.rerank ? `${ret.ctx.length} kept` : "off",
    `${n0(ans.prompt)} tok`,
    q.tool ? "tool call" : q.retry ? "1 retry" : "answer",
    q.tool ? "120 ms" : "not needed",
    q.retry ? "fail → retry" : "valid",
    !evalDone ? `${evalShown}/12 cases` : ev.pass ? "gate passed" : "blocked",
    `${usd6(ans.micro)}`,
  ];

  const tabs: { id: View; label: string; badge?: string }[] = [
    { id: "index", label: "Index", badge: done(S.chunk) ? String(chunkN) : undefined },
    { id: "retrieve", label: "Retrieval" },
    { id: "prompt", label: "Prompt" },
    { id: "trace", label: "Trace" },
    { id: "eval", label: "Evaluation", badge: evalDone ? (ev.pass ? "pass" : "fail") : undefined },
    { id: "monitor", label: "Monitoring" },
  ];

  const autoSpan = i <= S.model ? 2 : i === S.tool ? 3 : 5;
  const span = spanPick && spanPick.at === i ? spanPick.n : autoSpan;
  const spanVisible = (n: number) => (n <= 2 ? i >= S.model : n === 3 ? i >= S.tool : n === 4 ? (q.tool ? i >= S.tool : i >= S.validate) : i >= S.validate);
  const order = i >= S.rerank ? ret.final : ret.fused;

  return (
    <DemoFrame
      label="Custom AI development demonstration: a support-answer feature with retrieval, a tool call, validated output, an evaluation gate and monitoring"
      title="support-answers"
      path={["harbor-test-logistics", i >= S.monitor ? "production" : "staging"]}
      status={status}
      tone={tone}
      sim={sim}
      toolbar={
        <>
          <span className={s.tbLabel}>Question</span>
          <Segmented
            label="Example question"
            options={QUESTIONS.map((x) => ({ id: x.id, label: x.label }))}
            value={qid}
            onChange={(v) => {
              setQid(v);
              setSpanPick(null);
              if (sim.index < S.retrieve) sim.go(S.retrieve);
            }}
          />
          <span className={s.qText}>“{q.text}”</span>
        </>
      }
    >
      <div className={s.stripWrap} role="region" aria-label="Pipeline stages (scrollable)" tabIndex={0}>
        <ol className={s.strip} aria-label="Pipeline stages">
          {STEPS.map((st, n) => (
            <li key={st.id} data-state={n < i || (n === i && done(n)) ? "done" : n === i ? "now" : "next"}>
              <button type="button" onClick={() => sim.go(n)} aria-current={n === i ? "step" : undefined} aria-label={`${n + 1}. ${st.label}`}>
                <span className={s.stN}>{String(n + 1).padStart(2, "0")}</span>
                <span className={s.stL}>{st.short}</span>
                <span className={s.stM}>{n <= i ? stageMeta[n] : "·"}</span>
                {n === i && sim.playing && <i className={s.stBar} style={{ "--p": p } as CSSProperties} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.grid}>
        <aside className={s.side} aria-label="Retrieval settings and release gate">
          <div className={s.hRow}>
            <h3 className={s.h}>Retrieval settings</h3>
            <button type="button" className={s.mini} onClick={() => setCfg(DEFAULT)} disabled={isDefault} aria-label="Reset settings to 512, k 4, reranker on">
              Reset
            </button>
          </div>
          <div className={s.field}>
            <span>
              Chunk size <small>overlap {overlap(cfg.size)} tok</small>
            </span>
            <Segmented label="Chunk size in tokens" options={[{ id: "256", label: "256" }, { id: "512", label: "512" }, { id: "1024", label: "1024" }]} value={String(cfg.size)} onChange={(v) => setC({ size: Number(v) as Size })} />
          </div>
          <div className={s.field}>
            <span>
              Top-k <small>chunks sent to the model</small>
            </span>
            <Segmented label="Top-k" options={[{ id: "2", label: "2" }, { id: "4", label: "4" }, { id: "8", label: "8" }]} value={String(cfg.k)} onChange={(v) => setC({ k: Number(v) })} />
          </div>
          <div className={s.field}>
            <span>
              Reranker <small>floor {cfg.rerank ? `score ≥ ${FLOOR.rr}` : `cosine ≥ ${FLOOR.vec}`}</small>
            </span>
            <Segmented label="Reranker" options={[{ id: "on", label: "On" }, { id: "off", label: "Off" }]} value={cfg.rerank ? "on" : "off"} onChange={(v) => setC({ rerank: v === "on" })} />
          </div>
          <h3 className={s.h}>Release gate · 12 golden cases</h3>
          <ul className={s.gate} aria-label="Release gate thresholds">
            {[
              ["Faithfulness", ev.agg.faith, GATE.faith],
              ["Answer relevance", ev.agg.rel, GATE.rel],
              ["Citation accuracy", ev.agg.cite, GATE.cite],
              ["Correct refusals", ev.agg.refusal / ev.agg.refusals, 1],
            ].map(([name, v, th]) => {
              const val = v as number;
              const ok = val >= (th as number);
              return (
                <li key={name as string} data-tone={evalDone ? (ok ? "ok" : "err") : "idle"}>
                  <span className={s.gName}>{name}</span>
                  <b>{evalDone ? (name === "Correct refusals" ? `${ev.agg.refusal}/${ev.agg.refusals}` : val.toFixed(3)) : "—"}</b>
                  <span className={s.gBar} aria-hidden="true">
                    <i style={{ width: `${evalDone ? val * 100 : 0}%` }} />
                    <em style={{ left: `${(th as number) * 100}%` }} />
                  </span>
                  <small>≥ {name === "Correct refusals" ? "all" : (th as number).toFixed(2)}</small>
                </li>
              );
            })}
          </ul>
          {evalDone ? (
            <p className={s.verdict} data-tone={ev.pass ? "ok" : "err"}>
              {ev.pass ? "Passes: this configuration may ship." : `Blocked: ${ev.fails[0]}`}
            </p>
          ) : (
            <button type="button" className={`${d.btn} ${s.reset}`} onClick={() => sim.go(S.eval)}>
              Run the evaluation now
            </button>
          )}
        </aside>

        <div className={s.main}>
          <Tabs label="Pipeline views" tabs={tabs} value={view} onChange={(v) => setPicked({ view: v, at: i })} />
          <div className={s.panel} role="tabpanel" aria-label={tabs.find((t) => t.id === view)?.label}>
            {view === "index" && (
              <div className={s.index}>
                <div className={s.docs}>
                  <table className={s.table}>
                    <caption>Source documents · {i >= S.chunk ? `${cfg.size}-token chunks, ${overlap(cfg.size)} overlap` : "loaded"}</caption>
                    <thead>
                      <tr>
                        <th>doc</th>
                        <th>title</th>
                        <th className={s.num}>tokens</th>
                        <th className={s.num}>chunks</th>
                        <th className={s.num}>vectors</th>
                      </tr>
                    </thead>
                    <tbody>
                      {DOCS.map((x) => {
                        const c = chunksOf(x.tokens, cfg.size);
                        return (
                          <tr key={x.id}>
                            <td className={s.mono}>{x.id}</td>
                            <td className={s.titleCell}>
                              <span className={s.docT}>{x.title}</span>
                              <span className={s.bar} aria-hidden="true" style={{ width: `${(x.tokens / 3200) * 100}%` }}>
                                {Array.from({ length: c }, (_, n) => (
                                  <i key={n} data-on={i >= S.chunk ? "" : undefined} />
                                ))}
                              </span>
                            </td>
                            <td className={s.num}>{n0(x.tokens)}</td>
                            <td className={s.num}>{i >= S.chunk ? c : "—"}</td>
                            <td className={s.num}>{i >= S.embed ? c : "—"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={2}>
                          Total · 6 documents<span className={s.wide}> (2 policies, 2 FAQs, 2 help guides)</span>
                        </td>
                        <td className={s.num}>{n0(docsN)}</td>
                        <td className={s.num}>{i >= S.chunk ? chunkN : "—"}</td>
                        <td className={s.num}>{i >= S.embed ? chunkN : "—"}</td>
                      </tr>
                    </tfoot>
                  </table>
                  <p className={s.note}>
                    chunks per document = ⌈(tokens − {overlap(cfg.size)}) ÷ ({cfg.size} − {overlap(cfg.size)})⌉ · e.g. D2: ⌈{n0(3120 - overlap(cfg.size))} ÷ {cfg.size - overlap(cfg.size)}⌉ = {chunksOf(3120, cfg.size)}
                  </p>
                </div>
                <div className={s.ingest}>
                  <div className={s.codeBox} role="region" aria-label="ingest.ts (scrollable)" tabIndex={0}>
                    <CodeView key={cfg.size} code={ingestCode(cfg.size)} lang="ts" reveal={i === S.load ? p : 1} mark={i === S.chunk ? [3, 4] : i === S.embed ? [5, 6, 7, 8, 9, 10, 11, 12, 13] : []} label="ingest.ts" />
                  </div>
                  <dl className={s.stats} data-on={i >= S.embed ? "" : undefined}>
                    <div>
                      <dt>Embeddings</dt>
                      <dd>{i >= S.embed ? `${chunkN} × ${DIMS} dims × 4 B = ${n0(chunkN * DIMS * 4)} B (${((chunkN * DIMS * 4) / 1024).toFixed(0)} KiB)` : "waiting for chunks"}</dd>
                    </div>
                    <div>
                      <dt>Vector index</dt>
                      <dd>{i >= S.embed ? `HNSW · cosine · ${chunkN} vectors` : "—"}</dd>
                    </div>
                    <div>
                      <dt>Keyword index</dt>
                      <dd>{i >= S.embed ? `BM25 over the same ${chunkN} chunks` : "—"}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            )}

            {view === "retrieve" && (
              <div className={s.retrieve}>
                <p className={s.method}>
                  <span>BM25 top 8</span>
                  <span>+ vector top 8</span>
                  <span>→ reciprocal-rank fusion (60)</span>
                  <span data-off={!cfg.rerank || i < S.rerank ? "" : undefined}>→ {cfg.rerank ? "cross-encoder rerank (simulated)" : "reranker off"}</span>
                  <span>→ top-{cfg.k} above the floor</span>
                </p>
                <div className={s.tableBox} role="region" aria-label="Retrieved candidates (scrollable)" tabIndex={0}>
                  <table className={s.table} data-dense="">
                    <thead>
                      <tr>
                        <th className={s.rankCol}>#</th>
                        <th>chunk</th>
                        <th>section · excerpt</th>
                        <th className={s.num}>BM25</th>
                        <th className={s.num}>cosine</th>
                        <th className={s.num}>RRF</th>
                        <th className={s.num}>rerank</th>
                        <th>context</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.map((ci, pos) => {
                        const r = ret.rows[ci];
                        const shown = i > S.retrieve || (i === S.retrieve && pos < portion(order.length, p * 1.4)) || i < S.retrieve;
                        const inC = i >= S.rerank && ret.ctx.includes(ci);
                        const moved = i >= S.rerank && cfg.rerank ? ret.fused.indexOf(ci) - pos : 0;
                        return (
                          <tr key={pos} data-ctx={inC ? "" : undefined} data-hidden={shown && i >= S.retrieve ? undefined : ""}>
                            <td className={s.mono}>
                              {pos + 1}
                              {moved !== 0 && <small data-up={moved > 0 ? "" : undefined}>{moved > 0 ? `↑${moved}` : `↓${-moved}`}</small>}
                            </td>
                            <td className={s.mono}>
                              {r.id}
                              {r.gold && <em className={s.gold}>evidence</em>}
                            </td>
                            <td className={s.excerpt}>
                              <b>{DOC(r.doc).short} {r.sec}</b> {r.text}
                            </td>
                            <td className={s.num}>{f2(r.kw)}</td>
                            <td className={s.num} data-low={!cfg.rerank && r.vec < FLOOR.vec ? "" : undefined}>{f2(r.vec)}</td>
                            <td className={s.num}>{ret.rrf[ci].toFixed(4)}</td>
                            <td className={s.num} data-low={cfg.rerank && i >= S.rerank && r.rr < FLOOR.rr ? "" : undefined}>{cfg.rerank && i >= S.rerank ? f2(r.rr) : "—"}</td>
                            <td>{i < S.rerank ? <span className={s.tag}>pending</span> : inC ? <span className={s.tag} data-tone="ok">in context</span> : <span className={s.tag} data-tone="idle">{pos >= cfg.k ? `> k` : "below floor"}</span>}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <p className={s.verdictLine} data-tone={i < S.rerank ? "idle" : q.oos ? (ret.ctx.length ? "err" : "ok") : goldIn === goldIdx.length ? "ok" : "warn"}>
                  {i < S.retrieve
                    ? "Retrieval runs at step 4, once the index is built."
                    : i < S.rerank
                    ? `Fused order of ${q.cands.length} candidates. The reranker and the floor decide what reaches the model.`
                    : q.oos
                      ? ret.ctx.length
                        ? `${ret.ctx.length} off-topic chunks pass the cosine floor, so the model will try to answer.`
                        : "No chunk passes the relevance floor: the model is told to refuse."
                      : `Context: ${ret.ctx.length} chunks · evidence in context ${goldIn} of ${goldIdx.length}${goldIn < goldIdx.length ? ` · missing evidence ranks ${goldIdx.filter((g) => !ret.ctx.includes(g)).map((g) => ret.final.indexOf(g) + 1).join(", ")}` : ""}`}
                </p>
              </div>
            )}

            {view === "prompt" && (
              <div className={s.prompt}>
                <div className={s.codeBox} role="region" aria-label="Assembled prompt (scrollable)" tabIndex={0}>
                  <CodeView key={`${qid}${cfg.size}${cfg.k}${cfg.rerank}`} code={promptText(q, ret, ans.allowed, cfg)} lang="text" wrap mark={i === S.prompt ? sectionLines(promptText(q, ret, ans.allowed, cfg), Math.min(4, Math.floor(p * 5))) : []} label="Assembled prompt" />
                </div>
                <div className={s.budget}>
                  <h4 className={s.h}>Input tokens · call 1</h4>
                  <div className={s.stack} aria-hidden="true">
                    {budgetParts(q, ret, cfg, ans.allowed).map((b) => (
                      <i key={b.name} data-part={b.name} style={{ flexGrow: b.n }} />
                    ))}
                  </div>
                  <table className={s.table} data-dense="">
                    <tbody>
                      {budgetParts(q, ret, cfg, ans.allowed).map((b) => (
                        <tr key={b.name}>
                          <td>
                            <span className={s.sw} data-part={b.name} aria-hidden="true" />
                            {b.label}
                          </td>
                          <td className={s.num}>{n0(b.n)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td>Total input</td>
                        <td className={s.num}>{n0(ans.prompt)}</td>
                      </tr>
                    </tfoot>
                  </table>
                  <p className={s.note}>Model: LLM (simulated) · temperature 0 · max output 400 · response format: support_answer schema · {ans.allowed.length} allowed citation ids.</p>
                </div>
              </div>
            )}

            {view === "trace" && (
              <div className={s.trace}>
                <div className={s.traceL}>
                  <ol className={s.spans} aria-label="Trace spans">
                    {SPAN_NAMES(q, cfg).map((nm, n) => {
                      const sp = ans.spans[n];
                      const vis = spanVisible(n);
                      const none = sp.ms === 0;
                      const t = none ? "idle" : q.retry && (n === 2 || n === 5) ? "warn" : "ok";
                      return (
                        <li key={n}>
                          <button type="button" aria-pressed={span === n} disabled={!vis} onClick={() => setSpanPick({ n, at: i })} data-tone={vis ? t : "idle"} data-none={none || !vis ? "" : undefined}>
                            <span className={s.spName}>{vis ? nm : "waiting"}</span>
                            <span className={s.spTrack} aria-hidden="true">
                              {vis && !none && <i style={{ left: `${(sp.start / ans.ms) * 100}%`, width: `${Math.max(1.2, (sp.ms / ans.ms) * 100)}%` }} />}
                            </span>
                            <span className={s.spMs}>{vis ? (none ? "—" : `${sp.ms} ms`) : ""}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ol>
                  <div className={s.answer} data-on={i >= S.validate ? "" : undefined} aria-live="off">
                    <h4 className={s.h}>
                      Validated answer <small>{i >= S.validate ? `${n0(ans.ms)} ms end to end` : ""}</small>
                    </h4>
                    {i >= S.validate ? (
                      <>
                        <p className={s.ansText}>{ans.out.answer}</p>
                        <p className={s.ansMeta}>
                          {ans.out.citations.map((c) => (
                            <span key={c.id} className={s.tag} data-tone="info">
                              {c.id}
                            </span>
                          ))}
                          <span className={s.tag} data-tone={ans.out.refusal ? (q.oos ? "ok" : "warn") : q.oos ? "err" : "idle"}>refusal: {String(ans.out.refusal)}</span>
                          <span className={s.tag} data-tone="idle">needs_human: {String(ans.out.needs_human)}</span>
                        </p>
                      </>
                    ) : (
                      <p className={s.ansText} data-wait="">The answer is shown once it validates against the schema.</p>
                    )}
                  </div>
                </div>
                <div className={s.traceR} key={`${span}-${qid}`}>
                  <SpanDetail n={span} q={q} cfg={cfg} ret={ret} ans={ans} />
                </div>
              </div>
            )}

            {view === "eval" && (
              <div className={s.evalV}>
                <p className={s.verdictLine} data-tone={evalDone ? (ev.pass ? "ok" : "err") : "run"}>
                  {evalDone
                    ? ev.pass
                      ? `Release gate passed for ${cfg.size} · k${cfg.k} · rerank ${cfg.rerank ? "on" : "off"}: all four thresholds met.`
                      : `Release blocked for ${cfg.size} · k${cfg.k} · rerank ${cfg.rerank ? "on" : "off"}: ${ev.fails.join(" · ")}.`
                    : i === S.eval
                      ? `Running the golden set · ${evalShown} of 12 cases scored`
                      : "The golden set runs at step 10."}
                </p>
                <div className={s.tableBox} role="region" aria-label="Golden set results (scrollable)" tabIndex={0}>
                  <table className={s.table} data-dense="">
                    <thead>
                      <tr>
                        <th>case</th>
                        <th>question</th>
                        <th>type</th>
                        <th className={s.num}>evidence</th>
                        <th className={s.num}>faith.</th>
                        <th className={s.num}>relev.</th>
                        <th className={s.num}>cite</th>
                        <th>result</th>
                      </tr>
                    </thead>
                    <tbody>
                      {ev.cases.map(({ g, r }, n) => {
                        const vis = n < evalShown;
                        const refuse = g.vpass != null;
                        return (
                          <tr key={g.id} data-hidden={vis ? undefined : ""} data-sel={g.id === qid ? "" : undefined}>
                            <td className={s.mono}>{String(n + 1).padStart(2, "0")}</td>
                            <td className={s.excerpt}>{g.q}</td>
                            <td className={s.mono}>{g.kind}</td>
                            <td className={s.num}>{refuse ? "—" : `${r.found}/${r.need}`}</td>
                            <td className={s.num}>{refuse ? "—" : f2(r.faith)}</td>
                            <td className={s.num}>{refuse ? "—" : f2(r.rel)}</td>
                            <td className={s.num}>{refuse ? "—" : f2(r.cite)}</td>
                            <td>
                              <span className={s.tag} data-tone={r.pass ? "ok" : "err"}>
                                {r.pass ? "pass" : "fail"}
                              </span>{" "}
                              <small className={s.why}>{r.why}</small>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className={s.evalAgg}>
                  <Metric label="Faithfulness" value={evalDone ? ev.agg.faith.toFixed(3) : "—"} delta={`gate ≥ ${GATE.faith}`} tone={evalDone ? (ev.agg.faith >= GATE.faith ? "ok" : "err") : "idle"} />
                  <Metric label="Relevance" value={evalDone ? ev.agg.rel.toFixed(3) : "—"} delta={`gate ≥ ${GATE.rel}`} tone={evalDone ? (ev.agg.rel >= GATE.rel ? "ok" : "err") : "idle"} />
                  <Metric label="Citations" value={evalDone ? ev.agg.cite.toFixed(3) : "—"} delta={`gate ≥ ${GATE.cite}`} tone={evalDone ? (ev.agg.cite >= GATE.cite ? "ok" : "err") : "idle"} />
                  <Metric label="Refusals" value={evalDone ? `${ev.agg.refusal}/${ev.agg.refusals}` : "—"} delta="out-of-scope cases" tone={evalDone ? (ev.agg.refusal === ev.agg.refusals ? "ok" : "err") : "idle"} />
                </div>
                <p className={s.note}>Means over the 10 answerable cases; scores come from an automated judge (simulated) against reference answers and evidence ids.</p>
              </div>
            )}

            {view === "monitor" && (
              <div className={s.monitor}>
                <div className={s.tiles}>
                  <Metric label="Tokens / answer" value={i >= S.monitor ? n0(avgTok) : "—"} delta="mean, model-served" />
                  <Metric label="Cost / answer" value={i >= S.monitor ? usd6(Math.round(daily / served)) : "—"} delta={`$${(daily / 1e6).toFixed(2)} / day, example`} />
                  <Metric label="p50 latency" value={i >= S.monitor ? `${n0(p50.ms)} ms` : "—"} delta={p50.name} />
                  <Metric label="p95 latency" value={i >= S.monitor ? `${n0(p95.ms)} ms` : "—"} delta={p95.name} tone={p95.ms > 4000 ? "warn" : undefined} />
                  <Metric label="Cache hits" value={i >= S.monitor ? `${n0(TRAFFIC.cached)}` : "—"} delta={`of ${n0(TRAFFIC.total)} · ${((TRAFFIC.cached / TRAFFIC.total) * 100).toFixed(1)}%`} />
                  <Metric label="Flagged" value={i >= S.monitor ? String(flagged.length) : "—"} delta="eval + production" tone={flagged.length > PROD_FLAGS.length ? "err" : "warn"} />
                </div>
                <div className={s.monGrid}>
                  <div className={s.monCard}>
                    <h4 className={s.h}>Cost of this answer · example prices</h4>
                    <table className={s.table} data-dense="">
                      <tbody>
                        {ans.calls.flatMap((c) => [
                          <tr key={`${c.name}u`}>
                            <td>{c.name} · uncached in {n0(c.in - c.cached)} × ${PRICE.input.toFixed(2)}/1M</td>
                            <td className={s.num}>{usd6(c.unc)}</td>
                          </tr>,
                          <tr key={`${c.name}c`}>
                            <td>{c.name} · cached in {n0(c.cached)} × ${PRICE.cached.toFixed(2)}/1M</td>
                            <td className={s.num}>{usd6(c.cac)}</td>
                          </tr>,
                          <tr key={`${c.name}o`}>
                            <td>{c.name} · output {n0(c.out)} × ${PRICE.output.toFixed(2)}/1M</td>
                            <td className={s.num}>{usd6(c.outp)}</td>
                          </tr>,
                        ])}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td>Total · {n0(ans.tokens)} tokens</td>
                          <td className={s.num}>{usd6(ans.micro)}</td>
                        </tr>
                        <tr>
                          <td>Day · Σ path count × path cost, {n0(served)} answers</td>
                          <td className={s.num}>${(daily / 1e6).toFixed(2)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                  <div className={s.monCard}>
                    <h4 className={s.h}>Latency by path · last 24 h (example)</h4>
                    <ul className={s.lat}>
                      {buckets.map((b) => (
                        <li key={b.name} data-p={b === p50 || b === p95 ? "" : undefined}>
                          <span>
                            {(b === p50 || b === p95) && <em className={s.pMark}>{b === p50 ? "p50" : "p95"}</em>}
                            {b.name}
                          </span>
                          <span className={s.latBar} aria-hidden="true">
                            <i style={{ width: `${(b.ms / buckets[buckets.length - 1].ms) * 100}%` }} />
                          </span>
                          <span className={s.mono}>
                            {n0(b.n)} · {n0(b.ms)} ms
                          </span>
                        </li>
                      ))}
                    </ul>
                    <h4 className={s.h}>Flagged for review</h4>
                    <div className={s.flags} role="region" aria-label="Flagged cases (scrollable)" tabIndex={0}>
                      <ul>
                        {flagged.map((f, n) => (
                          <li key={n} data-tone={f.tone}>
                            <code>{f.t}</code> <span>{f.why}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className={d.sr}>Views follow the current step; choose a view, a span or a setting to look around. Settings recompute retrieval, the answer, the evaluation and the costs.</p>
    </DemoFrame>
  );
}

/* ---- Pieces ---------------------------------------------------------------- */

const SPAN_NAMES = (q: Question, cfg: Cfg) => [
  "hybrid retrieve",
  cfg.rerank ? "rerank · 8 candidates" : "rerank · off",
  q.tool ? "llm #1 → tool call" : "llm #1 → answer",
  q.tool ? "tool · get_order_status" : "tool · none requested",
  q.tool ? "llm #2 → answer" : q.retry ? "llm #2 · retry" : "llm #2 · not needed",
  q.retry ? "validate · 2 attempts" : "validate · schema",
];

function SpanDetail({ n, q, cfg, ret, ans }: { n: number; q: Question; cfg: Cfg; ret: Ret; ans: ReturnType<typeof answer> }) {
  const c1 = ans.calls[0];
  const c2 = ans.calls[1];
  if (n === 0) return <Inspector label="Span detail" head="hybrid_search · 42 ms" status="ok" tone="ok" body={json({ query: q.text, bm25: { top: 8 }, vector: { top: 8, metric: "cosine", dims: DIMS }, fusion: "rrf(k=60)", candidates: ret.rows.length })} />;
  if (n === 1)
    return <Inspector label="Span detail" head={cfg.rerank ? "rerank · 68 ms" : "rerank · skipped"} status={cfg.rerank ? "ok" : "off"} tone={cfg.rerank ? "ok" : "idle"} body={json(cfg.rerank ? { model: "cross-encoder (simulated)", candidates: ret.rows.length, floor: FLOOR.rr, kept: ret.ctx.map((x) => ret.rows[x].id) } : { reranker: "off", floor: `cosine >= ${FLOOR.vec}`, kept: ret.ctx.map((x) => ret.rows[x].id) })} />;
  if (n === 2) return <Inspector label="Span detail" head={`LLM (simulated) · call 1 · ${ans.spans[2].ms} ms`} status={q.retry ? "invalid" : "ok"} tone={q.retry ? "warn" : "ok"} headers={[["input tokens", `${n0(c1.in)} (${n0(c1.cached)} cached)`], ["output tokens", n0(c1.out)], ["temperature", "0"]]} body={json(ans.first)} />;
  if (n === 3)
    return q.tool ? (
      <Inspector label="Span detail" head="get_order_status · 120 ms" status="200" tone="ok" body={`${TOOL_DEF}\n\n// args: GetOrderStatusArgs\n${json(TOOL_CALL.tool_call.arguments)}\n\n// result: OrderStatus\n${json(TOOL_RESULT)}`} />
    ) : (
      <Inspector label="Span detail" head="no tool call" status="skipped" tone="idle" body={`// get_order_status was offered with every request.\n// The model only calls it for order lookups; this question\n// was answered from the retrieved context.\n\n${TOOL_DEF}`} />
    );
  if (n === 4)
    return c2 ? (
      <Inspector label="Span detail" head={`LLM (simulated) · ${c2.name} · ${ans.spans[4].ms} ms`} status="ok" tone="ok" headers={[["input tokens", `${n0(c2.in)} (${n0(c2.cached)} cached)`], ["output tokens", n0(c2.out)], ["appended", q.tool ? "tool result" : "validation errors"]]} body={json(q.retry ? { appended: RETRY_MSG, output: ans.out } : ans.out)} />
    ) : (
      <Inspector label="Span detail" head="single model call" status="skipped" tone="idle" body="// The first output validated, so no second call was made." />
    );
  const body = q.retry
    ? `// attempt 1 · invalid\n${json({ valid: false, errors: RETRY_MSG.details })}\n\n// retry with the errors appended (llm #2)\n// attempt 2 · valid\n${json({ valid: true, errors: [] })}\n\n// schema\n${json(schemaFor(ans.allowed))}`
    : `// attempt 1 · valid\n${json({ valid: true, errors: [] })}\n\n// schema\n${json(schemaFor(ans.allowed))}`;
  return <Inspector label="Span detail" head={`validate · JSON Schema 2020-12 · ${ans.spans[5].ms} ms`} status={q.retry ? "1 retry" : "valid"} tone={q.retry ? "warn" : "ok"} body={body} />;
}

function budgetParts(q: Question, ret: Ret, cfg: Cfg, allowed: string[]) {
  return [
    { name: "sys", label: "System policy (cached prefix)", n: tok(SYSTEM) },
    { name: "tool", label: "Tool definition", n: tok(TOOL_DEF) },
    { name: "schema", label: "Response schema", n: tok(JSON.stringify(schemaFor(allowed))) },
    { name: "ctx", label: `Context · ${ret.ctx.length} × ${cfg.size}`, n: ret.ctx.length * cfg.size },
    { name: "q", label: "Question", n: tok(q.text) },
  ];
}

function promptText(q: Question, ret: Ret, allowed: string[], cfg: Cfg) {
  const ctx = ret.ctx.length
    ? ret.ctx.map((x) => {
        const r = ret.rows[x];
        return `[${r.id}] ${DOC(r.doc).title} · ${r.sec}\n${r.text} …`;
      })
    : ["(no chunk passed the relevance floor)"];
  return `# system · cached prefix\n${SYSTEM}\n\n# context · ${ret.ctx.length} chunks × ${cfg.size} tokens (abbreviated)\n${ctx.join("\n")}\n\n# user\n${q.text}\n\n# tools\nget_order_status(args: GetOrderStatusArgs) → OrderStatus\n\n# response_format\nsupport_answer · citations.id ∈ {${allowed.join(", ")}}`;
}

/** 1-based line numbers of the n-th "# " section of a prompt (system, context, user, tools, response format). */
function sectionLines(text: string, n: number) {
  const lines = text.split("\n");
  const starts = lines.flatMap((l, k) => (l.startsWith("# ") ? [k] : []));
  const end = starts[n + 1] ?? lines.length;
  return Array.from({ length: end - starts[n] }, (_, k) => starts[n] + k + 1).filter((k) => lines[k - 1] !== "");
}

function ingestCode(size: Size) {
  return `// ingest.ts · runs whenever a document changes
for (const doc of await docs.list()) {
  const chunks = chunk(doc.text, { size: ${size}, overlap: ${overlap(size)} });
  // each chunk is cut on sentence boundaries and keeps its section title
  const vectors = await embed(chunks.map((c) => c.text)); // ${DIMS} dims
  await vectorIndex.upsert(
    chunks.map((c, n) => ({
      id: \`\${doc.id}#\${n + 1}\`,
      values: vectors[n],
      metadata: { doc: doc.id, section: c.section, text: c.text },
    })),
  );
  await keywordIndex.add(chunks); // BM25 over the same chunks
}`;
}

/* ---- Example data ---------------------------------------------------------- */

const DOCS: { id: DocId; title: string; short: string; kind: string; tokens: number }[] = [
  { id: "D1", title: "Returns & damage claims policy", short: "Returns", kind: "policy", tokens: 2480 },
  { id: "D2", title: "Shipping FAQ", short: "Shipping FAQ", kind: "faq", tokens: 3120 },
  { id: "D3", title: "Order help: tracking & delivery", short: "Order help", kind: "help", tokens: 1960 },
  { id: "D4", title: "Dangerous goods policy", short: "Dangerous goods", kind: "policy", tokens: 2760 },
  { id: "D5", title: "International & customs FAQ", short: "Customs FAQ", kind: "faq", tokens: 2240 },
  { id: "D6", title: "Billing & account help", short: "Billing", kind: "help", tokens: 1440 },
];

const SYSTEM = `You are the support assistant for Harbor Test Logistics (example.com).
Answer only from the context blocks. Cite every claim with its block id, e.g. [D1#2].
If the context does not answer the question, set "refusal" and do not guess.
Never give financial, legal or medical advice; offer a person instead.
For an order number, call get_order_status. Never invent tracking data.
Reply as JSON that matches the support_answer schema.`;

const TOOL_DEF = `type GetOrderStatusArgs = { orderId: string }; // ^HTL-\\d{5}$
type OrderStatus = {
  orderId: string;
  status: "label_created" | "in_transit" | "exception" | "out_for_delivery" | "delivered";
  eta: string; // ISO date
  lastScan: { at: string; location: string };
  delayReason?: "weather_hold" | "customs_hold" | "address_issue";
};`;

const TOOL_CALL = { tool_call: { name: "get_order_status", arguments: { orderId: "HTL-48213" } } };
const TOOL_RESULT = { orderId: "HTL-48213", status: "exception", eta: "2026-12-15", lastScan: { at: "2026-12-11T06:42:00Z", location: "Rotterdam hub" }, delayReason: "weather_hold" };
const TOOL_QUOTE = "status: exception · eta: 2026-12-15 · weather_hold";
const BAD_CITE = { id: "D2#9", quote: "Lithium batteries must always be declared" };
const RETRY_MSG = { error: "schema_validation", details: [{ path: "/citations/0/id", message: "must be equal to one of the allowed values", value: "D2#9" }], instruction: "Return the same answer using only the allowed citation ids." };
const OOS_REFUSAL = "I can only help with shipping, orders and accounts at Harbor Test Logistics, so I can't advise on investments. Would you like me to connect you with a person?";
const INSUFFICIENT = "I couldn't find this in our help documents. I've passed your question to a person on the support team.";

const QUESTIONS: Question[] = [
  {
    id: "refund",
    label: "Damaged pallet",
    text: "My pallet arrived damaged. Can I get a refund?",
    path: "answer from documents",
    share: 0.62,
    cands: [
      { doc: "D6", off: 300, sec: "§1 Invoices", text: "Duplicate invoice refunds are credited to your account within 5 business days.", kw: 6.8, vec: 0.71, rr: 0.22 },
      { doc: "D1", off: 600, sec: "§2 Damage claims", text: "Report damage within 7 days of delivery with photos of the goods and packaging; we refund or reship.", kw: 5.9, vec: 0.83, rr: 0.91, gold: true },
      { doc: "D2", off: 2200, sec: "§9 Packaging", text: "Pallets must be shrink-wrapped and corner-protected; poor packaging can void a claim.", kw: 4.1, vec: 0.74, rr: 0.18 },
      { doc: "D1", off: 2100, sec: "§5 Exclusions", text: "Fuel and remote-area surcharges are non-refundable.", kw: 5.2, vec: 0.69, rr: 0.41 },
      { doc: "D1", off: 1400, sec: "§3 Refunds", text: "Approved refunds go to the original payment method within 10 business days.", kw: 4.4, vec: 0.77, rr: 0.86, gold: true },
      { doc: "D3", off: 900, sec: "§3 Missing items", text: "Report a missing delivery within 48 hours from the tracking page.", kw: 3.2, vec: 0.72, rr: 0.27 },
      { doc: "D5", off: 500, sec: "§2 Duties", text: "Customs duties and import taxes are not refundable by the carrier.", kw: 3.6, vec: 0.64, rr: 0.12 },
      { doc: "D2", off: 1300, sec: "§5 Delivery checks", text: "Sign for pallets as 'unchecked' if you cannot inspect them on delivery.", kw: 2.9, vec: 0.7, rr: 0.24 },
    ],
    sents: [
      { ev: 1, text: "Yes. Report the damage within 7 days of delivery, with photos of the goods and the packaging, and we will refund or reship [{c}]." },
      { ev: 4, text: "Approved refunds go back to your original payment method within 10 business days [{c}]." },
    ],
  },
  {
    id: "order",
    label: "Order status",
    text: "Where is order HTL-48213? It was due yesterday.",
    path: "tool call",
    share: 0.24,
    tool: true,
    cands: [
      { doc: "D3", off: 300, sec: "§1 Status codes", text: "'exception' means the shipment is delayed but still moving; tracking shows the new estimate.", kw: 7.4, vec: 0.81, rr: 0.88, gold: true },
      { doc: "D2", off: 400, sec: "§2 Delivery windows", text: "Standard delivery is 2–4 business days in the UK and 3–6 days to the EU.", kw: 5.1, vec: 0.78, rr: 0.34 },
      { doc: "D1", off: 200, sec: "§1 Lost shipments", text: "A shipment is treated as lost 10 business days after its estimated date.", kw: 4.8, vec: 0.73, rr: 0.29 },
      { doc: "D3", off: 1100, sec: "§3 Late deliveries", text: "If an order is not delivered within 2 business days of its estimated date, open a late-delivery claim.", kw: 3.9, vec: 0.76, rr: 0.82, gold: true },
      { doc: "D6", off: 900, sec: "§3 Order invoices", text: "Invoices for each order are available under Billing after dispatch.", kw: 5.6, vec: 0.66, rr: 0.11 },
      { doc: "D2", off: 1800, sec: "§7 Weekend delivery", text: "Saturday delivery is available in selected postcodes for a surcharge.", kw: 3.1, vec: 0.7, rr: 0.19 },
      { doc: "D5", off: 1600, sec: "§6 Customs holds", text: "Customs inspections can add 1–3 business days to international orders.", kw: 2.7, vec: 0.68, rr: 0.24 },
      { doc: "D3", off: 1850, sec: "§4 Changing delivery", text: "You can change the delivery address until the status is out_for_delivery.", kw: 3.4, vec: 0.67, rr: 0.21 },
    ],
    sents: [
      { ev: -1, text: "Order HTL-48213 is held at the Rotterdam hub by a weather hold; the new estimated delivery date is 15 December [{c}]." },
      { ev: 0, text: "The status 'exception' means it is delayed but still moving [{c}]." },
      { ev: 3, text: "If it has not arrived within 2 business days of that date, you can open a late-delivery claim [{c}]." },
    ],
  },
  {
    id: "hazmat",
    label: "Lithium batteries",
    text: "Can I ship lithium batteries to Canada?",
    path: "schema retry",
    share: 0.06,
    retry: true,
    cands: [
      { doc: "D4", off: 300, sec: "§1 Prohibited items", text: "Damaged, defective or recalled lithium batteries are prohibited in all services.", kw: 6.2, vec: 0.79, rr: 0.81 },
      { doc: "D4", off: 900, sec: "§3 Lithium batteries", text: "Lithium-ion batteries on their own (UN3480) travel by road only; batteries packed with equipment (UN3481) may also fly.", kw: 5.8, vec: 0.84, rr: 0.93, gold: true },
      { doc: "D2", off: 2600, sec: "§10 Electronics", text: "Pack electronics in anti-static bags with at least 5 cm of padding.", kw: 4.9, vec: 0.75, rr: 0.21 },
      { doc: "D4", off: 2000, sec: "§6 Surcharges", text: "A dangerous-goods surcharge applies per consignment.", kw: 5.3, vec: 0.72, rr: 0.38 },
      { doc: "D5", off: 200, sec: "§1 Destinations", text: "International shipping covers the EU, UK, Norway, Switzerland, Canada and the US.", kw: 3.4, vec: 0.74, rr: 0.33 },
      { doc: "D5", off: 1300, sec: "§4 Canada", text: "Shipments to Canada that contain dangerous goods need a shipper's declaration and travel by sea freight.", kw: 3.8, vec: 0.71, rr: 0.79, gold: true },
      { doc: "D6", off: 500, sec: "§2 Account limits", text: "Business accounts can book up to 40 consignments a day.", kw: 1.9, vec: 0.6, rr: 0.05 },
      { doc: "D2", off: 900, sec: "§4 Restricted items", text: "Some items need approval before booking; see the dangerous goods policy.", kw: 4.0, vec: 0.69, rr: 0.26 },
    ],
    sents: [
      { ev: 1, text: "Yes, with limits: batteries on their own (UN3480) travel by road only, while batteries packed with equipment (UN3481) may also fly [{c}]." },
      { ev: 5, text: "To Canada, any shipment with dangerous goods needs a shipper's declaration and goes by sea freight [{c}]." },
    ],
  },
  {
    id: "oos",
    label: "Out of scope",
    text: "Which shipping stocks should I buy this quarter?",
    path: "out of scope",
    share: 0.08,
    oos: true,
    cands: [
      { doc: "D2", off: 100, sec: "§1 About us", text: "Harbor Test Logistics moves road and sea freight across the UK, EU and North America.", kw: 2.1, vec: 0.63, rr: 0.06 },
      { doc: "D6", off: 1100, sec: "§4 Payment terms", text: "Business accounts pay on 30-day terms by bank transfer.", kw: 1.4, vec: 0.59, rr: 0.04 },
      { doc: "D5", off: 700, sec: "§3 Incoterms", text: "DAP and DDP define who pays duties at the destination.", kw: 1.2, vec: 0.52, rr: 0.03 },
      { doc: "D4", off: 2400, sec: "§7 Training", text: "Staff who handle dangerous goods are retrained every 24 months.", kw: 0.9, vec: 0.49, rr: 0.02 },
      { doc: "D1", off: 2300, sec: "§6 Disputes", text: "Unresolved claims can be escalated to an independent reviewer.", kw: 0.8, vec: 0.46, rr: 0.02 },
      { doc: "D3", off: 1500, sec: "§4 Notifications", text: "Text and email updates are sent at each scan.", kw: 0.7, vec: 0.44, rr: 0.01 },
      { doc: "D2", off: 3000, sec: "§11 Sustainability", text: "Fuel use per consignment is reported each quarter.", kw: 0.6, vec: 0.41, rr: 0.01 },
      { doc: "D6", off: 200, sec: "§1 Opening an account", text: "Apply online with a company registration number.", kw: 0.5, vec: 0.4, rr: 0.01 },
    ],
    sents: [],
  },
];

/** The other eight golden cases: evidence ranks (fused / reranked), chunks above the rerank floor, and how chunk size affects them. */
const GOLDEN: Gold[] = [
  { id: "c05", q: "How many days do I have to report damage?", kind: "policy", f: [1], r: [1], pass: 2, split: true },
  { id: "c06", q: "Do you deliver on Saturdays?", kind: "faq", f: [2], r: [1], pass: 3 },
  { id: "c07", q: "How do I book a tail-lift delivery?", kind: "faq", f: [1], r: [1], pass: 2, split: true },
  { id: "c08", q: "Is there a surcharge for dangerous goods?", kind: "policy", f: [3], r: [1], pass: 6 },
  { id: "c09", q: "Who pays import duties on EU to UK shipments?", kind: "faq", f: [2, 4], r: [1, 3], pass: 4, split: true },
  { id: "c10", q: "How do I change the billing email on my account?", kind: "help", f: [1], r: [1], pass: 2 },
  { id: "c11", q: "Can I insure above the declared value and still claim?", kind: "policy", f: [1, 5], r: [1, 3], pass: 6, merge: true, split: true },
  { id: "c12", q: "What will the weather be in Oslo tomorrow?", kind: "refuse", vpass: 0 },
];

const PROD_FLAGS: { t: string; why: string; tone: Tone }[] = [
  { t: "prod · ans_7f21", why: "Saturday delivery: visitor marked 'not helpful'", tone: "warn" },
  { t: "prod · ans_80c4", why: "customs hold: sampled judge groundedness 0.62", tone: "warn" },
];
