"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-backend-development.module.css";

/*
 * Back-end development: section A–A through one request, drawn like a
 * building section. Each floor is a real layer the request passes through;
 * the amber packet only ever sits on the layer that is running, the trace
 * bars are that layer's span on a shared 60 ms axis, and the terminal
 * prints the log line that layer writes. The response leaves at the
 * database commit; the queue and the webhook run after it, off the request
 * path, which is why their bars are dashed. Every value is an example.
 */

type Floor = {
  name: string;
  role: string;
  does: string;
  result: string;
  at: number;
  ms: number;
  async?: boolean;
  what: string;
  code: string;
  test: string;
  log: string;
};

const AXIS = 60;
const FLOORS: Floor[] = [
  {
    name: "Edge",
    role: "edge worker",
    does: "POST /v1/service-requests · TLS 1.3",
    result: "rate 18 of 60 per minute · routed to region 2",
    at: 0,
    ms: 3,
    what: "Terminates TLS, applies the rate limit and routes to the nearest region before any application code runs.",
    code: "export default {\n  fetch: (req) => limit(req) ?? route(req),\n};",
    test: "returns 429 after the 61st call in a minute",
    log: "edge    POST /v1/service-requests rid=req_7Kq2",
  },
  {
    name: "Authentication",
    role: "middleware",
    does: "Bearer token verified · tenant t_204",
    result: "scope requests:write granted",
    at: 3,
    ms: 4,
    what: "Verifies the token and the tenant, so a handler never sees a call nobody is accountable for.",
    code: "const session = await verify(req.headers.authorization);\nif (!session.can(\"requests:write\")) return deny(403);",
    test: "rejects an expired token with 401",
    log: "auth    ok tenant=t_204 scope=requests:write",
  },
  {
    name: "API handler",
    role: "route handler",
    does: "Body parsed against schema v3",
    result: "idempotency key new · rules applied",
    at: 7,
    ms: 6,
    what: "Validates the body and checks the idempotency key, so a retried call can never create a duplicate.",
    code: "const body = RequestSchema.parse(await req.json());\nif (await seen(key)) return replay(key);",
    test: "returns 422 when the address is missing",
    log: "api     valid schema=v3 idem=new",
  },
  {
    name: "Database",
    role: "Postgres transaction",
    does: "BEGIN · INSERT request · INSERT outbox · COMMIT",
    result: "201 Created returned to the caller at 29 ms",
    at: 13,
    ms: 16,
    what: "Writes the request and its outbox event in one transaction: both commit, or neither does.",
    code: "await db.transaction(async (tx) => {\n  const r = await tx.insert(requests).values(body);\n  await tx.insert(outbox).values(created(r));\n});",
    test: "rolls back when the outbox insert fails",
    log: "db      commit 2 rows 16ms → 201 Created",
  },
  {
    name: "Event queue",
    role: "outbox relay",
    does: "request.created published · partition 3",
    result: "after the response, off the request path",
    at: 31,
    ms: 8,
    async: true,
    what: "A relay publishes committed outbox rows to the queue, at least once, after the caller already has its answer.",
    code: "for (const e of await outbox.claim(100)) {\n  await queue.send(e.topic, e, { id: e.id });\n}",
    test: "publishes each event once per id",
    log: "queue   request.created id=evt_19c4 p=3",
  },
  {
    name: "Webhook",
    role: "delivery worker",
    does: "POST hooks.example.com/dispatch · signed",
    result: "200 on attempt 1 · retries with backoff if not",
    at: 40,
    ms: 18,
    async: true,
    what: "Delivers a signed POST to the receiving system and retries with backoff until it gets a 2xx.",
    code: "await deliver(endpoint, event, {\n  sign: hmac(signingKey),\n  retry: backoff({ attempts: 6 }),\n});",
    test: "retries a 503 and succeeds on the next attempt",
    log: "hook    200 hooks.example.com attempt=1 18ms",
  },
];

function useLive<T extends Element>() {
  const ref = useRef<T>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.2 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, live] as const;
}

export default function Hero({ data }: { data: HeroData }) {
  const [ref, live] = useLive<HTMLElement>();
  const [pos, setPos] = useState(3);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    if (!live || paused) return;
    const last = pos === FLOORS.length - 1;
    const id = window.setTimeout(
      () => {
        if (last) setCycle((c) => c + 1);
        setPos(last ? 0 : pos + 1);
      },
      last ? 2600 : 1500,
    );
    return () => window.clearTimeout(id);
  }, [live, paused, pos]);

  const f = FLOORS[pos];
  const stamp = `12:04:31.${String(204 + f.at).padStart(3, "0")}`;

  return (
    <section ref={ref} aria-labelledby="page-title" className={s.hero}>
      <div className={s.sheet}>
        <div className={s.head}>
          <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
          <span className={s.dwg}>Section A–A · one request, edge to webhook</span>
          <span className={s.sim}>Simulation · example values</span>
          <button type="button" className={s.play} aria-pressed={!paused} onClick={() => setPaused((p) => !p)}>
            <i data-paused={paused || undefined} aria-hidden="true" />
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> the request animation</span>
          </button>
        </div>

        <div className={s.body}>
          <div className={s.section}>
            <div className={s.axis} aria-hidden="true">
              <span>Layer</span>
              <span />
              <span>What happens</span>
              <span className={s.ticks}>
                <span>0</span>
                <span>20</span>
                <span>40</span>
                <span>60 ms</span>
              </span>
            </div>
            <ul className={s.floors} aria-label="The request path, layer by layer. Select a layer to inspect it.">
              {FLOORS.map((fl, i) => (
                <li key={fl.name}>
                  <button
                    type="button"
                    className={s.floor}
                    data-state={i === pos ? "on" : i < pos ? "done" : "next"}
                    aria-pressed={pinned && i === pos}
                    onClick={() => {
                      setPaused(true);
                      setPinned(true);
                      setPos(i);
                    }}
                  >
                    <span className={s.name}>
                      <b>{String(i + 1).padStart(2, "0")}</b>
                      <strong>{fl.name}</strong>
                      <small>{fl.role}</small>
                    </span>
                    <i className={s.node} aria-hidden="true" />
                    <span className={s.detail}>
                      <span>{fl.does}</span>
                      <span>{fl.result}</span>
                    </span>
                    <span className={s.trace} aria-hidden="true" style={{ "--x": `${(fl.at / AXIS) * 100}%`, "--w": `${(fl.ms / AXIS) * 100}%` } as CSSProperties}>
                      <i className={s.bar} data-async={fl.async || undefined} />
                      <span className={s.ms}>
                        {fl.async ? "async " : ""}
                        {fl.ms} ms
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <div className={s.shaft} aria-hidden="true">
              <i key={cycle} className={s.packet} style={{ "--pos": pos } as CSSProperties} />
            </div>
          </div>

          <div className={s.side}>
            <div className={s.inspector} aria-live={pinned ? "polite" : "off"}>
              <span className={s.label}>
                Inspect · <b>{String(pos + 1).padStart(2, "0")}</b> {f.name}
              </span>
              <p className={s.what}>{f.what}</p>
              <pre className={s.snippet}>{f.code}</pre>
              <p className={s.test}>
                <span>✓</span> test: {f.test}
              </p>
            </div>

            <div className={s.block}>
              <div className={s.cell}>
                <span className={s.label}>Project</span>
                <span className={s.value}>{data.name}</span>
              </div>
              <div className={s.cell}>
                <span className={s.label}>Drawing</span>
                <span className={s.value}>BE-01 · rev C</span>
              </div>
              <div className={s.cell}>
                <span className={s.label}>Scale</span>
                <span className={s.value}>1 request</span>
              </div>
              <div className={`${s.cell} ${s.wide} ${s.titleCell}`}>
                <span className={s.label}>Title</span>
                <h1 id="page-title" className={s.h1}>
                  <span>{data.title[0]}</span> <span>{data.title[1]}</span>
                </h1>
              </div>
              <div className={`${s.cell} ${s.wide} ${s.leadCell}`}>
                <span className={s.label}>Notes</span>
                <p className={s.lead}>{data.lead}</p>
              </div>
              <div className={s.ctas}>
                <Button href={data.primary.href} arrow>
                  {data.primary.label}
                </Button>
                {data.secondary && (
                  <Button href={data.secondary.href} variant="secondary">
                    {data.secondary.label}
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className={s.term} aria-hidden="true">
          <span>
            $ pnpm test api · <b>✓ 6 suites, 48 tests passed</b>
          </span>
          <span className={s.log}>
            {stamp} INFO <span>{f.log}</span>
          </span>
        </div>
      </div>
    </section>
  );
}
