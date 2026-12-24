"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Tokens } from "@/components/optic/Code";
import { Transport } from "@/components/optic/film";
import o from "@/components/optic/optic.module.css";
import { NODES, SCRIPT, SCRIPT_END, TICK, act, clock, fresh, nextCompany, step, told, type Act, type Node, type Sim } from "./requests";
import s from "./sides.module.css";

/*
 * Front end and back end as two halves of one sheet. The left half is an
 * app in daylight, the right half is what runs behind it, and both read the
 * same request: press Send and it appears in the list here and in the log
 * there; take the CRM down and the log fills with retries while the person
 * at the screen is only told that their request is saved.
 *
 * The story is told once when the section arrives, then rests. Any control
 * takes over from it. On a phone one half shows at a time.
 */

const FILES = [
  {
    name: "route.ts",
    lang: "ts" as const,
    code: `// POST /api/requests
export async function POST(req: Request) {
  const key = req.headers.get("Idempotency-Key");
  const seen = await db.requests.findByKey(key);
  if (seen) return Response.json(seen, { status: 200 });
  const input = RequestInput.parse(await req.json());
  const row = await db.requests.insert({ ...input, key });
  await queue.enqueue("qualify", { id: row.id });
  return Response.json({ id: row.id }, { status: 202 });
}`,
  },
  {
    name: "qualify.worker.ts",
    lang: "ts" as const,
    code: `export const qualify = worker("qualify", {
  retries: 5,
  backoff: "exponential", // 1 s, 2 s, 4 s, 8 s
  deadLetter: "qualify.failed",
}, async ({ id }) => {
  const request = await db.requests.get(id);
  const fit = await models.score(request);
  await crm.deals.upsert({ externalId: id, fit });
  await db.requests.update(id, { fit, status: "routed" });
});`,
  },
  {
    name: "schema.sql",
    lang: "sql" as const,
    code: `create table requests (
  id         bigint generated always as identity primary key,
  key        text unique not null,
  company    text not null,
  fit        numeric,
  status     text not null default 'new',
  created_at timestamptz not null default now()
);

create index on requests (status, created_at);`,
  },
];

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

/** What the keyboard reaches, in order; Enter on the button sends. */
const WALK = ["who", "send", "row-0", "row-1", "row-2"] as const;

export function BothSides() {
  const root = useRef<HTMLDivElement>(null);
  const sim = useRef<Sim | null>(null);
  const seen = useRef(false);
  const taken = useRef(false);
  const get = useCallback(() => (sim.current ??= fresh()), []);
  const [v, setV] = useState<Sim>(fresh);
  const [side, setSide] = useState<"front" | "back">("front");
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [running, setRunning] = useState(false);
  const [file, setFile] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const [large, setLarge] = useState(false);
  const [ring, setRing] = useState<number | null>(null);
  const [load, setLoad] = useState<number | null>(null);
  const [resting, setResting] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const first = requestAnimationFrame(() => setResting(still()));
    const io = new IntersectionObserver(
      ([e]) => {
        seen.current = e.isIntersecting;
        if (e.intersectionRatio < 0.45 || taken.current || still()) return;
        taken.current = true;
        setPlaying(true);
        setRunning(true);
      },
      { threshold: [0, 0.45] },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(first);
      io.disconnect();
    };
  }, []);

  /* The clock: it ticks while the story plays or a job is still on its way. */
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      if (!seen.current) return;
      const m = get();
      if (playing) {
        const to = m.script + TICK;
        for (const [at, a] of SCRIPT) if (at >= m.script && at < to) act(m, a);
        m.script = to;
        if (to >= SCRIPT_END) {
          setPlaying(false);
          setEnded(true);
        }
      }
      step(m);
      setV({ ...m });
      if (!playing && !m.jobs.length && !m.rows.some((r) => r.again > m.now)) setRunning(false);
    }, TICK);
    return () => clearInterval(t);
  }, [get, playing, running]);

  const take = (a: Act, words: string) => {
    taken.current = true;
    const m = get();
    act(m, a);
    setPlaying(false);
    setRunning(true);
    setSaid(words);
    setV({ ...m });
  };
  const toggle = () => {
    taken.current = true;
    if (playing) return setPlaying(false);
    if (ended || sim.current === null) {
      sim.current = fresh();
      setEnded(false);
      setFile(null);
      setV({ ...sim.current });
    }
    setPlaying(true);
    setRunning(true);
  };

  /* Keyboard only: the ring goes where Tab goes, and Enter on Send sends. */
  useEffect(() => {
    if (ring === null) return;
    const t = setTimeout(
      () => {
        if (WALK[ring] === "send") {
          const m = get();
          act(m, "send");
          setPlaying(false);
          setRunning(true);
          setV({ ...m });
        }
        setRing(ring + 1 < WALK.length ? ring + 1 : null);
      },
      WALK[ring] === "send" ? 1100 : 760,
    );
    return () => clearTimeout(t);
  }, [ring, get]);

  /* Slow connection: the page's own order, nothing moving as it fills. */
  useEffect(() => {
    if (load === null) return;
    const t = setTimeout(() => setLoad(load < 3 ? load + 1 : null), load === 0 ? 900 : 800);
    return () => clearTimeout(t);
  }, [load]);

  const ringed = (k: (typeof WALK)[number]) => (ring !== null && WALK[ring] === k ? "" : undefined);
  const shown = file ?? v.hot?.file ?? 0;
  const hot = v.hot && v.hot.file === shown ? v.hot.line : -1;
  const waiting = v.jobs.filter((j) => j.stage < 2).length;
  const held = v.jobs.filter((j) => j.stage === 3 && j.attempt > 1).length;
  const state: Record<Node, string> = {
    API: "ready",
    Queue: `${waiting} waiting`,
    Workers: held ? `${held} retrying` : `${v.jobs.filter((j) => j.stage >= 2).length} running`,
    Models: "ok",
    CRM: v.crmDown ? "503" : "ok",
    Postgres: "ok",
  };
  const [who] = nextCompany(v);

  return (
    <div ref={root} className={s.sides} data-side={side}>
      <h2 id="eng-title" className={o.headline}>
        <span>Front end and</span> <span>back end, one team</span>
      </h2>
      <div className={s.choose} role="group" aria-label="Show the engineering for">
        <button type="button" aria-pressed={side === "front"} onClick={() => setSide("front")}>
          Front end
        </button>
        <button type="button" aria-pressed={side === "back"} onClick={() => setSide("back")}>
          Back end
        </button>
      </div>

      <div className={`${s.half} ${s.front}`}>
        <div className={s.words}>
          <h3 className={o.title}>Fast, accessible interfaces your team can extend</h3>
          <p className={o.small}>React and Next.js on a design system, with performance and accessibility budgets agreed before the first screen ships.</p>
        </div>

        <div className={s.app} data-large={large || undefined} data-load={load ?? undefined} role="group" aria-label="Example app: requests">
          <div className={s.bar}>
            <b>Requests</b>
            <div className={s.compose}>
              <span data-ring={ringed("who")}>{who}</span>
              <button type="button" data-ring={ringed("send")} onClick={() => take("send", `Request from ${who} sent. It is in the list, and on its way through the back end.`)}>
                Send
              </button>
            </div>
          </div>
          <ul role="list" tabIndex={large ? 0 : undefined} aria-label="Requests received">
            {v.rows.map((r, i) => {
              const t = told(r, v);
              return (
                <li key={r.id} data-ring={ring !== null && WALK[ring] === `row-${i}` ? "" : undefined}>
                  <i aria-hidden="true">{initials(r.company)}</i>
                  <span className={s.who}>
                    <b>{r.company}</b>
                    <small>{r.city}</small>
                  </span>
                  <span className={s.state} data-state={t.state}>
                    {t.text}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={s.keys} role="group" aria-label="Try the front end">
          <button
            type="button"
            aria-pressed={ring !== null}
            onClick={() => {
              setLarge(false);
              setLoad(null);
              setSaid("Tab reaches the field, the button and each request, in that order, and Enter sends.");
              setRing(0);
            }}
          >
            Keyboard only
          </button>
          <button
            type="button"
            aria-pressed={large}
            onClick={() => {
              setRing(null);
              setLoad(null);
              setSaid(large ? "Text back to its usual size." : "Text at twice its size. Nothing is cut and nothing overlaps.");
              setLarge(!large);
            }}
          >
            Largest text
          </button>
          <button
            type="button"
            aria-pressed={load !== null}
            onClick={() => {
              setRing(null);
              setLarge(false);
              setSaid("The page loads in order: layout, names, then live status. Nothing moves as it fills.");
              setLoad(0);
            }}
          >
            Slow connection
          </button>
        </div>
        <p className={`${o.fine} ${s.note}`}>Our budgets: largest paint under 2.5 seconds, layout shift under 0.1, interaction under 200 ms, WCAG 2.2 AA.</p>
      </div>

      <div className={`${s.half} ${s.back}`}>
        <div className={s.words}>
          <h3 className={o.title}>APIs, data and jobs that stay up when things go wrong</h3>
          <p className={o.small}>Typed APIs, Postgres, queues and background workers, with retries, idempotency and tracing built in from the first endpoint.</p>
        </div>

        <div className={s.source}>
          <div className={s.files} role="tablist" aria-label="Example files">
            {FILES.map((f, i) => (
              <button
                key={f.name}
                type="button"
                role="tab"
                id={`eng-file-${i}`}
                aria-controls="eng-file"
                aria-selected={i === shown}
                tabIndex={i === shown ? 0 : -1}
                onClick={() => setFile(i)}
                onKeyDown={(e) => {
                  const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: FILES.length - 1 }[e.key];
                  if (to === undefined) return;
                  e.preventDefault();
                  const n = (to + FILES.length) % FILES.length;
                  setFile(n);
                  document.getElementById(`eng-file-${n}`)?.focus();
                }}
              >
                {f.name}
              </button>
            ))}
          </div>
          <pre id="eng-file" role="tabpanel" aria-labelledby={`eng-file-${shown}`} tabIndex={0} className={o.code}>
            <code key={shown}>
              {FILES[shown].code.split("\n").map((l, i) => (
                <span key={i} data-hot={i === hot || undefined}>
                  <Tokens text={l} lang={FILES[shown].lang} />
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>
        </div>

        <div className={s.run} aria-hidden="true">
          <p className={s.path}>
            {NODES.map((x) => (
              <span key={x} data-lit={v.lit === x || undefined} data-down={(x === "CRM" && v.crmDown) || undefined}>
                {x}
                <small>{state[x]}</small>
              </span>
            ))}
          </p>
          <ol className={`${s.trace} ${o.code}`}>
            {v.lines.map((l, i) => (
              <li key={l.id} data-kind={l.kind} style={{ "--k": v.lines.length - 1 - i } as CSSProperties}>
                <time>{clock(l.t)}</time>
                <b>{l.tag}</b>
                <span>{l.text}</span>
                <em>{l.end}</em>
              </li>
            ))}
          </ol>
        </div>

        <div className={s.keys} role="group" aria-label="Try the back end">
          <button type="button" onClick={() => take("send", "Request sent. It is queued and will be routed.")}>
            Send a request
          </button>
          <button type="button" onClick={() => take("dup", "Same request sent again. Replayed from the first response, no new row.")}>
            Send it twice
          </button>
          <button
            type="button"
            aria-pressed={v.crmDown}
            onClick={() => take(v.crmDown ? "up" : "down", v.crmDown ? "CRM is back. Waiting jobs retry and drain." : "CRM is down. Jobs that reach it retry with backoff.")}
          >
            {v.crmDown ? "Bring the CRM back" : "Take the CRM down"}
          </button>
          <Transport film={{ playing, ended, still: resting, toggle }} />
        </div>
        <p className={`${o.fine} ${s.note}`}>Every change is linted, typed, tested and previewed before it reaches production.</p>
      </div>
      <p className="sr-only" aria-live="polite">
        {said}
      </p>
    </div>
  );
}
