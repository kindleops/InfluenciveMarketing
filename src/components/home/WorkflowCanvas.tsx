"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { SlackMark } from "@/components/flows/SlackMark";
import { LOGOS, type LogoSlug } from "@/content/logos";
import { useReducedMotion } from "@/lib/useReducedMotion";
import s from "./canvas.module.css";

/*
 * An automation as its owner sees it in a workflow builder: one trigger, a
 * few steps on real tools, and a fork where the model's classification
 * decides whether a person gets involved. A test run walks the graph node by
 * node; switching the sample request re-runs it down the other branch. The
 * people, companies and records are an example, labeled as such in the
 * toolbar.
 */

const OWNER = "Jonah Pryce";

type Route = "high" | "routine";
type Id = "trigger" | "enrich" | "classify" | "review" | "deal" | "draft" | "send";
type Row = [string, string];
type Node = {
  id: Id;
  title: string;
  app: string;
  op: string;
  icons: (LogoSlug | "slack")[];
  route?: Route;
  ms: string;
  io: Record<Route, Row[]>;
};

const NODES: Node[] = [
  {
    id: "trigger",
    title: "Request received",
    app: "Intercom",
    op: "New conversation",
    icons: ["intercom"],
    ms: "0.1 s",
    io: {
      high: [
        ["company", "Elderfen Nursery"],
        ["ask", "Phone orders, 9 stores"],
        ["size", "200–500"],
      ],
      routine: [
        ["company", "Kettleby Supply"],
        ["ask", "Do you sync with QuickBooks?"],
        ["size", "10–50"],
      ],
    },
  },
  {
    id: "enrich",
    title: "Enrich & dedupe",
    app: "HubSpot",
    op: "Find or create contact",
    icons: ["hubspot"],
    ms: "0.6 s",
    io: {
      high: [
        ["contact", "Colette Amory"],
        ["stage", "Lead"],
        ["match", "New record"],
      ],
      routine: [
        ["contact", "Imani Brooks"],
        ["stage", "Customer"],
        ["match", "1 existing"],
      ],
    },
  },
  {
    id: "classify",
    title: "Classify intent",
    app: "Model",
    op: "Structured output",
    icons: ["anthropic"],
    ms: "1.2 s",
    io: {
      high: [
        ["intent", "high_value"],
        ["why", "9 stores, wants a call"],
        ["schema", "Valid"],
      ],
      routine: [
        ["intent", "question"],
        ["why", "Integration FAQ"],
        ["schema", "Valid"],
      ],
    },
  },
  {
    id: "review",
    title: "Owner reviews",
    app: "Slack",
    op: "Send and wait for approval",
    icons: ["slack"],
    route: "high",
    ms: "42 s",
    io: { high: [], routine: [] },
  },
  {
    id: "deal",
    title: "Create deal, book call",
    app: "HubSpot · Calendar",
    op: "Create deal · Create event",
    icons: ["hubspot", "googlecalendar"],
    route: "high",
    ms: "0.9 s",
    io: {
      high: [
        ["deal", "Elderfen · Discovery"],
        ["owner", OWNER],
        ["event", "Tue 22 · 2:00"],
      ],
      routine: [],
    },
  },
  {
    id: "draft",
    title: "Draft answer",
    app: "Model · Notion",
    op: "Answer from your docs",
    icons: ["anthropic", "notion"],
    route: "routine",
    ms: "2.1 s",
    io: {
      routine: [
        ["source", "Integrations FAQ"],
        ["draft", "Yes. QuickBooks Online…"],
        ["cites", "2 pages"],
      ],
      high: [],
    },
  },
  {
    id: "send",
    title: "Send and log",
    app: "Intercom · HubSpot",
    op: "Reply · Log activity",
    icons: ["intercom", "hubspot"],
    route: "routine",
    ms: "0.7 s",
    io: {
      routine: [
        ["to", "Imani Brooks"],
        ["chat", "Answered, closed"],
        ["logged", "Contact timeline"],
      ],
      high: [],
    },
  },
];

const PATH: Record<Route, Id[]> = {
  high: ["trigger", "enrich", "classify", "review", "deal"],
  routine: ["trigger", "enrich", "classify", "draft", "send"],
};

const EDGES: [Id, Id, Route?][] = [
  ["trigger", "enrich"],
  ["enrich", "classify"],
  ["classify", "review", "high"],
  ["review", "deal", "high"],
  ["classify", "draft", "routine"],
  ["draft", "send", "routine"],
];

/* One test run as a timeline: a node runs, then a token carries its output
   down the edge to the next. The Slack step waits on a person first. */
type Beat = { at: number; kind: "run" | "edge" | "wait" | "approve" | "hold"; ms: number };
const RUN_MS: Record<Id, number> = { trigger: 700, enrich: 1000, classify: 1300, review: 900, deal: 1000, draft: 1400, send: 900 };
function beats(route: Route): Beat[] {
  const out: Beat[] = [];
  PATH[route].forEach((id, i) => {
    if (id === "review") {
      out.push({ at: i, kind: "wait", ms: 3200 });
      out.push({ at: i, kind: "approve", ms: 900 });
    } else out.push({ at: i, kind: "run", ms: RUN_MS[id] });
    if (i < PATH[route].length - 1) out.push({ at: i, kind: "edge", ms: 560 });
  });
  out.push({ at: PATH[route].length - 1, kind: "hold", ms: 3600 });
  return out;
}
const BEATS: Record<Route, Beat[]> = { high: beats("high"), routine: beats("routine") };
const REST: Record<Route, number> = { high: BEATS.high.length - 1, routine: BEATS.routine.length - 1 };

type Status = "queued" | "running" | "waiting" | "done" | "skipped";

/** A mark in its owner's color, or in dark ink where that color would not show on a white tile. */
function ink(hex: string) {
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.72 ? "#1d1d26" : `#${hex}`;
}

function Tile({ icon }: { icon: LogoSlug | "slack" }) {
  if (icon === "slack")
    return (
      <span className={s.tile}>
        <SlackMark size={14} />
      </span>
    );
  return (
    <span className={s.tile} style={{ color: ink(LOGOS[icon].hex) }}>
      <BrandLogo slug={icon} size={14} />
    </span>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  );
}

function StatusMark({ st, ms }: { st: Status; ms: string }) {
  if (st === "done")
    return (
      <span className={s.st} data-st="done">
        <Check />
        {ms}
      </span>
    );
  if (st === "running")
    return (
      <span className={s.st} data-st="running">
        <i aria-hidden="true" />
        Running
      </span>
    );
  if (st === "waiting")
    return (
      <span className={s.st} data-st="waiting">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M6 4.5v7M10 4.5v7" />
        </svg>
        Waiting
      </span>
    );
  if (st === "skipped")
    return (
      <span className={s.st} data-st="skipped">
        Skipped
      </span>
    );
  return (
    <span className={s.st} data-st="queued">
      Queued
    </span>
  );
}

function Approval({ st, you, onApprove }: { st: Status; you: boolean; onApprove: () => void }) {
  const decided = st === "done";
  return (
    <div className={s.slack} data-decided={decided || undefined}>
      <div className={s.slackHead}>
        <b className={s.slackAv} aria-hidden="true">
          <svg viewBox="0 0 16 16">
            <path d="M9 1.5 3.5 9H8l-1 5.5L12.5 7H8z" />
          </svg>
        </b>
        <span>
          <b>Automations</b>
          <em>App</em>
          <small>9:13 AM</small>
        </span>
      </div>
      <p>
        <b>High-value lead:</b> Elderfen Nursery has 9 stores and wants its phone orders handled. Create the deal and book a discovery call?
      </p>
      {decided ? (
        <p className={s.slackDone}>
          <Check />
          Approved by {you ? "you" : OWNER}
        </p>
      ) : (
        <div className={s.slackBtns}>
          <button type="button" disabled={st !== "waiting"} onClick={onApprove}>
            Approve
          </button>
          <small>or reply in thread to change it</small>
        </div>
      )}
    </div>
  );
}

/* Where each node sits on the board, for the minimap: left and width as a
   share of the board, top and height in board pixels. */
const MAP: Record<Id, [number, number]> = {
  trigger: [1.4, 214],
  enrich: [21, 214],
  classify: [40.6, 214],
  review: [60.2, 26],
  deal: [79.8, 26],
  draft: [60.2, 364],
  send: [79.8, 364],
};
const BOARD_H = 592;
const ZOOMS = [0.8, 0.9, 1, 1.1, 1.2];

type Past = { id: number; route: Route; res: "ok" | "retry" | "stop"; t: string };
const SAMPLE: Record<Route, string> = { high: "High-value lead", routine: "Routine question" };
const took = (route: Route, you: boolean) => (route === "routine" ? "4.7 s" : you ? "5.8 s" : "45 s");

export function WorkflowCanvas() {
  const reduced = useReducedMotion();
  const [route, setRoute] = useState<Route>("high");
  const [pos, setPos] = useState(REST.high);
  const [run, setRun] = useState(4812);
  const [you, setYou] = useState(false);
  const [past, setPast] = useState<Past[]>([
    { id: 4811, route: "routine", res: "ok", t: "4.7 s" },
    { id: 4810, route: "high", res: "ok", t: "1m 52s" },
    { id: 4809, route: "routine", res: "retry", t: "6.9 s" },
  ]);
  const [zoom, setZoom] = useState(2);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);
  const begun = useRef(false);
  const wrap = useRef<HTMLDivElement>(null);
  const samples = useRef<Partial<Record<Route, HTMLButtonElement | null>>>({});
  const board = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<Record<string, string>>({});

  // Edges follow the nodes: measured from the laid-out cards, so the graph
  // stays wired at every width the canvas renders at.
  const measure = useCallback(() => {
    const c = board.current;
    if (!c) return;
    const box = (id: string) => c.querySelector<HTMLElement>(`[data-node="${id}"]`);
    const next: Record<string, string> = {};
    for (const [a, b] of EDGES) {
      const A = box(a);
      const B = box(b);
      if (!A || !B || A.offsetParent !== c) continue;
      const x1 = A.offsetLeft + A.offsetWidth;
      // A fork leaves from the output port for its branch.
      const port = A.querySelector<HTMLElement>(`[data-port="${b}"]`);
      const y1 = A.offsetTop + (port ? port.offsetTop + port.offsetHeight / 2 : 26);
      const x2 = B.offsetLeft;
      const y2 = B.offsetTop + 26;
      const dx = Math.max(24, (x2 - x1) / 2);
      next[a + b] = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    }
    setPaths(next);
  }, []);
  useLayoutEffect(() => {
    measure();
    const c = board.current;
    if (!c || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(c);
    return () => ro.disconnect();
  }, [measure, route]);

  useEffect(() => {
    const el = wrap.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setLive(e.isIntersecting);
        // Seen for the first time, the run on the board plays through once.
        if (e.isIntersecting && !begun.current) {
          begun.current = true;
          setPos(0);
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // The clock: one beat at a time to the finished run, which stays on the board.
  const over = pos >= REST[route];
  useEffect(() => {
    if (!live || reduced || paused || over) return;
    const t = window.setTimeout(() => setPos(pos + 1), BEATS[route][pos].ms);
    return () => window.clearTimeout(t);
  }, [live, reduced, paused, over, route, pos]);

  // A new test run, with the sample chosen. The run before it goes to the
  // executions tray; one still in flight is stopped for it, and says so.
  const restart = (r: Route) => {
    const doneRun = BEATS[route][pos].kind === "hold";
    setPast((p) => [{ id: run, route, res: doneRun ? ("ok" as const) : ("stop" as const), t: took(route, you) }, ...p].slice(0, 3));
    setRoute(r);
    setRun((n) => n + 1);
    setYou(false);
    setPaused(false);
    setPos(live && !reduced ? 0 : REST[r]);
  };
  const pick = (r: Route) => {
    if (r !== route) restart(r);
  };
  // Two samples: any arrow key moves to the other one, as in any set of radios.
  const onSample = (e: KeyboardEvent) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const other: Route = route === "high" ? "routine" : "high";
    pick(other);
    samples.current[other]?.focus();
  };

  const beat = BEATS[route][pos];
  const path = PATH[route];
  // The owner's approval continues the run; a visitor can give it too.
  const approve = () => {
    if (beat.kind !== "wait") return;
    setYou(true);
    setPaused(false);
    setPos(pos + 1);
  };
  const status = (id: Id): Status => {
    const i = path.indexOf(id);
    if (i < 0) return "skipped";
    if (beat.kind === "hold" || i < beat.at) return "done";
    if (i > beat.at) return "queued";
    if (beat.kind === "run") return "running";
    if (beat.kind === "wait") return "waiting";
    return "done";
  };
  const edgeOn = (a: Id, b: Id) => {
    const i = path.indexOf(a);
    const j = path.indexOf(b);
    if (i < 0 || j !== i + 1) return "off";
    if (beat.kind === "hold" || beat.at > i) return "done";
    if (beat.at === i && beat.kind === "edge") return "moving";
    return "idle";
  };
  const current = NODES.find((n) => n.id === path[beat.at])!;
  const summary =
    beat.kind === "hold"
      ? `Succeeded · ${took(route, you)}`
      : beat.kind === "wait"
        ? `Waiting on ${OWNER} in Slack`
        : `Running · ${current.title}`;
  const stKey = beat.kind === "hold" ? "done" : beat.kind === "wait" ? "waiting" : "running";

  let tokenPath: string | undefined;
  if (beat.kind === "edge") tokenPath = paths[path[beat.at] + path[beat.at + 1]];

  // On a phone the graph is a list of steps, with the step in focus opened
  // below it; at rest that is the decision the run turned on.
  const focus: Id = beat.kind === "hold" ? (route === "high" ? "review" : "draft") : path[beat.at];

  const ms = (n: Node) => (n.id === "review" && you ? "3 s" : n.ms);

  const body = (n: Node) => {
    const st = status(n.id);
    return (
      <>
        {n.id === "review" ? (
          <Approval st={st} you={you} onApprove={approve} />
        ) : (
          <dl className={s.io}>
            {(n.io[route].length ? n.io[route] : n.io[n.route ?? route]).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {n.id === "classify" && (
          <div className={s.ports} aria-hidden="true">
            <span data-port="review" data-on={route === "high" || undefined}>
              <code>high_value</code>
              <i>→</i> Slack approval
            </span>
            <span data-port="draft" data-on={route === "routine" || undefined}>
              <code>question</code>
              <i>→</i> Answer from docs
            </span>
          </div>
        )}
      </>
    );
  };

  const head = (n: Node) => (
    <div className={s.nHead}>
      <span className={s.tiles}>
        {n.icons.map((ic) => (
          <Tile key={ic} icon={ic} />
        ))}
      </span>
      <span className={s.nTitle}>
        <b>{n.title}</b>
        <small>
          {n.app} · {n.op}
        </small>
      </span>
    </div>
  );

  const focused = NODES.find((n) => n.id === focus)!;

  return (
    <div ref={wrap} className={s.wrap}>
      <div className={s.toolbar}>
        <div className={s.crumbs}>
          <span>Workflows</span>
          <i aria-hidden="true">/</i>
          <b>Inbound requests</b>
          <span className={s.tag}>Test mode</span>
        </div>
        <div className={s.tools}>
          <span className={s.toolLabel} aria-hidden="true">
            Test with
          </span>
          <div className={s.switch} role="radiogroup" aria-label="Run the workflow with" onKeyDown={onSample}>
            {(["high", "routine"] as const).map((v) => (
              <button
                key={v}
                ref={(el) => {
                  samples.current[v] = el;
                }}
                type="button"
                role="radio"
                aria-checked={route === v}
                tabIndex={route === v ? 0 : -1}
                onClick={() => pick(v)}
              >
                {SAMPLE[v]}
              </button>
            ))}
          </div>
          <button type="button" className={s.runTest} onClick={() => (over ? restart(route) : setPaused(!paused))}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d={over || paused ? "M5 3.5v9l7-4.5z" : "M4.5 3.5h2.6v9H4.5zM8.9 3.5h2.6v9H8.9z"} />
            </svg>
            <span>{over ? "Run test" : paused ? "Resume" : "Pause"}</span>
          </button>
        </div>
      </div>

      <div className={s.scroller}>
        <div className={s.canvas} data-route={route}>
          <div ref={board} className={s.board} style={{ "--z": ZOOMS[zoom] } as CSSProperties}>
            <p className={s.note} aria-hidden="true">
              Runs on every new Intercom conversation. Leads worth a call wait for their owner.
            </p>
            <svg className={s.edges} aria-hidden="true">
              {EDGES.map(([a, b, r]) => {
                const d = paths[a + b];
                if (!d) return null;
                return <path key={a + b} d={d} className={s.edge} data-e={edgeOn(a, b)} data-route={r} />;
              })}
            </svg>
            {tokenPath && <i key={`${run}-${pos}`} className={s.token} style={{ offsetPath: `path("${tokenPath}")` } as CSSProperties} aria-hidden="true" />}
            <ol className={s.nodes} aria-label={`Workflow steps for a ${route === "high" ? "high-value lead" : "routine question"}`}>
              {NODES.map((n) => {
                const st = status(n.id);
                const on = st !== "skipped";
                return (
                  <li
                    key={n.id}
                    className={s.node}
                    data-node={n.id}
                    data-on={on || undefined}
                    data-st={st}
                    data-focus={n.id === focus || undefined}
                    data-human={n.id === "review" || undefined}
                    aria-hidden={!on || undefined}
                  >
                    {head(n)}
                    {on && body(n)}
                    <div className={s.nFoot}>
                      <span>{n.id === "trigger" ? "Trigger" : n.id === "review" ? "Human step" : "1 item"}</span>
                      <StatusMark st={st} ms={ms(n)} />
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          <div className={s.zoom} role="group" aria-label="Zoom">
            <button type="button" aria-label="Zoom out" disabled={zoom === 0} onClick={() => setZoom((z) => Math.max(0, z - 1))}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 8h9" />
              </svg>
            </button>
            <button type="button" aria-label="Fit to view" disabled={zoom === 2} onClick={() => setZoom(2)}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
              </svg>
            </button>
            <button type="button" aria-label="Zoom in" disabled={zoom === ZOOMS.length - 1} onClick={() => setZoom((z) => Math.min(ZOOMS.length - 1, z + 1))}>
              <svg viewBox="0 0 16 16" aria-hidden="true">
                <path d="M3.5 8h9M8 3.5v9" />
              </svg>
            </button>
          </div>
          <div className={s.minimap} aria-hidden="true">
            {NODES.map((n) => (
              <i
                key={n.id}
                data-st={status(n.id)}
                style={{ left: `${MAP[n.id][0]}%`, top: `${(MAP[n.id][1] / BOARD_H) * 100}%` } as CSSProperties}
              />
            ))}
            <b style={{ "--z": ZOOMS[zoom] } as CSSProperties} />
          </div>

          <p className={s.skipNote} aria-hidden="true">
            {route === "high" ? "Answer from docs" : "Slack approval"} skipped on this run
          </p>
          <div className={s.inspect} data-st={status(focus)}>
            <div className={s.iHead}>
              {head(focused)}
              <StatusMark st={status(focus)} ms={ms(focused)} />
            </div>
            {body(focused)}
          </div>
        </div>
      </div>

      <div className={s.tray} aria-hidden="true">
        <div className={s.trayHead}>
          <b>Executions</b>
          <span>Failed steps retry 3 times, then go to the owner</span>
        </div>
        <ol className={s.runs}>
          <li data-st={stKey}>
            <b>Run {run}</b>
            <span>{SAMPLE[route]}</span>
            <em>{summary}</em>
          </li>
          {past.map((r) => (
            <li key={r.id} data-st={r.res}>
              <b>Run {r.id}</b>
              <span>{SAMPLE[r.route]}</span>
              <em>
                {r.res === "stop" ? "Stopped for a new test" : r.res === "retry" ? `Retried once · ${r.t}` : <><Check />{r.t}</>}
              </em>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
