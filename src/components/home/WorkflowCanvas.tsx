"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { SlackMark } from "@/components/flows/SlackMark";
import { LOGOS, type LogoSlug } from "@/content/logos";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { brand } from "@/config/brand";
import s from "./canvas.module.css";

/*
 * An automation as its owner sees it in a workflow builder: one trigger, a
 * few steps on real tools, and a fork where the model's classification
 * decides whether a person gets involved. A test run walks the graph node by
 * node; switching the sample request re-runs it down the other branch. The
 * people, companies and records are an example, labeled as such in the
 * toolbar.
 */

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
        ["company", "Bellweir Logistics"],
        ["size", "50–200"],
        ["ask", "Book a demo"],
      ],
      routine: [
        ["company", "Kettleby Supply"],
        ["size", "10–50"],
        ["ask", "Do you sync with QuickBooks?"],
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
        ["contact", "Dana Ortiz"],
        ["stage", "Lead"],
        ["match", "New record"],
      ],
      routine: [
        ["contact", "Priya Shah"],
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
        ["why", "Demo ask, 50–200 staff"],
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
        ["deal", "Bellweir · Discovery"],
        ["owner", "Marcus Reed"],
        ["event", "Thu 17 · 10:30"],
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
        ["to", "Priya Shah"],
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
      out.push({ at: i, kind: "wait", ms: 1900 });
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

function Tile({ icon }: { icon: LogoSlug | "slack" }) {
  if (icon === "slack")
    return (
      <span className={s.tile}>
        <SlackMark size={14} />
      </span>
    );
  return (
    <span className={s.tile} style={{ color: `#${LOGOS[icon].hex}` }}>
      <BrandLogo slug={icon} size={14} />
    </span>
  );
}

function StatusMark({ st, ms }: { st: Status; ms: string }) {
  if (st === "done")
    return (
      <span className={s.st} data-st="done">
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
        </svg>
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

function Approval({ st }: { st: Status }) {
  const decided = st === "done";
  return (
    <div className={s.slack} data-decided={decided || undefined}>
      <div className={s.slackHead}>
        <b className={s.slackAv} aria-hidden="true">
          {brand.name.slice(0, 1)}
        </b>
        <span>
          <b>{brand.name}</b>
          <em>App</em>
          <small>10:42 AM</small>
        </span>
      </div>
      <p>
        <b>High-value lead:</b> Bellweir Logistics, 50–200 staff, wants a demo. Create the deal and book a discovery call?
      </p>
      <div className={s.slackBtns}>
        <span data-primary="" data-pressed={st === "done" || undefined}>
          Approve
        </span>
        <span>Edit first</span>
      </div>
      <p className={s.slackDone}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
        </svg>
        Approved by Marcus Reed
      </p>
    </div>
  );
}

export function WorkflowCanvas() {
  const reduced = useReducedMotion();
  const [route, setRoute] = useState<Route>("high");
  const [pos, setPos] = useState(REST.high);
  const [run, setRun] = useState(4811);
  const [live, setLive] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);
  const [paths, setPaths] = useState<Record<string, string>>({});

  // Edges follow the nodes: measured from the laid-out cards, so the graph
  // stays wired at every width the canvas renders at.
  const measure = useCallback(() => {
    const c = canvas.current;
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
      const y1 = A.offsetTop + (port ? port.offsetTop + port.offsetHeight / 2 : 22);
      const x2 = B.offsetLeft;
      const y2 = B.offsetTop + 22;
      const dx = Math.max(24, (x2 - x1) / 2);
      next[a + b] = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
    }
    setPaths(next);
  }, []);
  useLayoutEffect(() => {
    measure();
    const c = canvas.current;
    if (!c || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(c);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    const el = wrap.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // The clock: one beat at a time, looping into a fresh run after the hold.
  useEffect(() => {
    if (!live || reduced) return;
    const beat = BEATS[route][pos];
    const t = window.setTimeout(() => {
      if (pos >= REST[route]) {
        setRun((r) => r + 1);
        setPos(0);
      } else setPos(pos + 1);
    }, beat.ms);
    return () => window.clearTimeout(t);
  }, [live, reduced, route, pos]);

  const pick = (r: Route) => {
    if (r === route) return;
    setRoute(r);
    setRun((n) => n + 1);
    setPos(live && !reduced ? 0 : REST[r]);
  };

  const beat = BEATS[route][pos];
  const path = PATH[route];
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
      ? `Succeeded · 5 of 5 steps`
      : beat.kind === "wait"
        ? "Waiting on Marcus Reed in Slack"
        : `Running · ${current.title}`;

  let tokenPath: string | undefined;
  if (beat.kind === "edge") tokenPath = paths[path[beat.at] + path[beat.at + 1]];

  const nodeEl = (n: Node): ReactNode => {
    const st = status(n.id);
    const on = st !== "skipped";
    return (
      <li
        key={n.id}
        className={s.node}
        data-node={n.id}
        data-on={on || undefined}
        data-st={st}
        data-human={n.id === "review" || undefined}
        aria-hidden={!on || undefined}
      >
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
        {n.id === "review" ? (
          <Approval st={st} />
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
        <div className={s.nFoot}>
          <span>{n.id === "trigger" ? "Trigger" : n.id === "review" ? "Human step" : "1 item"}</span>
          <StatusMark st={st} ms={n.ms} />
        </div>
      </li>
    );
  };

  return (
    <div ref={wrap} className={s.wrap}>
      <div className={s.toolbar}>
        <div className={s.crumbs}>
          <span>Workflows</span>
          <i aria-hidden="true">/</i>
          <b>Inbound requests</b>
          <span className={s.tag}>Example</span>
        </div>
        <div className={s.tools}>
          <span className={s.toolLabel} aria-hidden="true">
            Test with
          </span>
          <div className={s.switch} role="radiogroup" aria-label="Run the workflow with">
            {(
              [
                ["high", "High-value lead"],
                ["routine", "Routine question"],
              ] as const
            ).map(([v, label]) => (
              <button key={v} type="button" role="radio" aria-checked={route === v} onClick={() => pick(v)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className={s.scroller}>
        <div ref={canvas} className={s.canvas} data-route={route}>
          <svg className={s.edges} aria-hidden="true">
            {EDGES.map(([a, b, r]) => {
              const d = paths[a + b];
              if (!d) return null;
              return <path key={a + b} d={d} className={s.edge} data-e={edgeOn(a, b)} data-route={r} />;
            })}
          </svg>
          {tokenPath && <i key={`${run}-${pos}`} className={s.token} style={{ offsetPath: `path("${tokenPath}")` } as CSSProperties} aria-hidden="true" />}
          <ol className={s.nodes} aria-label={`Workflow steps for a ${route === "high" ? "high-value lead" : "routine question"}`}>
            {NODES.map(nodeEl)}
          </ol>
          <p className={s.skipNote} aria-hidden="true">
            Other branch skipped on this run
          </p>
        </div>
      </div>

      <div className={s.foot} aria-hidden="true">
        <span className={s.exec}>
          <b>Run {run}</b>
          <span data-st={beat.kind === "hold" ? "done" : beat.kind === "wait" ? "waiting" : "running"}>{summary}</span>
        </span>
        <span>Errors retry up to 3 times, then go to the owner</span>
        <span>Every run logged with the model&apos;s reasoning</span>
      </div>
    </div>
  );
}
