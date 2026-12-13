"use client";

import { useState, useSyncExternalStore, type CSSProperties } from "react";
import { radioKeys } from "./radio-keys";
import s from "./routefork.module.css";

const RM = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia(RM);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const motionOk = () => !window.matchMedia(RM).matches;

/* The route fork, elevated: one inbound request, three ways it can go. The
   model's classification picks the branch; a failure retries with back-off and
   then waits for a named person. Every value is example data. */

type Scenario = "high" | "routine" | "failure";
type Node = { id: string; x: number; y: number; kind: "Trigger" | "Tool" | "Model" | "Person" | "Action" | "Queue"; title: string; meta: string };

const NODES: Node[] = [
  { id: "trigger", x: 80, y: 280, kind: "Trigger", title: "Request received", meta: "Form, email or chat" },
  { id: "enrich", x: 275, y: 280, kind: "Tool", title: "Enrich and dedupe", meta: "CRM + company data · 3 retries" },
  { id: "classify", x: 480, y: 280, kind: "Model", title: "Classify intent", meta: "Structured output, schema-checked" },
  { id: "review", x: 700, y: 110, kind: "Person", title: "Owner reviews", meta: "Approve or edit in the team chat" },
  { id: "deal", x: 905, y: 110, kind: "Action", title: "Create deal, book call", meta: "CRM · calendar" },
  { id: "draft", x: 700, y: 450, kind: "Model", title: "Draft the answer", meta: "Grounded in your documents" },
  { id: "send", x: 905, y: 450, kind: "Action", title: "Send and log", meta: "Email · help desk" },
  { id: "queue", x: 275, y: 470, kind: "Queue", title: "Held for a person", meta: "Ops queue · owner notified" },
];

const ROUTES: Record<Scenario, string[]> = {
  high: ["trigger", "enrich", "classify", "review", "deal"],
  routine: ["trigger", "enrich", "classify", "draft", "send"],
  failure: ["trigger", "enrich", "queue"],
};

const EDGES: [string, string][] = [
  ["trigger", "enrich"],
  ["enrich", "classify"],
  ["classify", "review"],
  ["review", "deal"],
  ["classify", "draft"],
  ["draft", "send"],
  ["enrich", "queue"],
];

const LOGS: Record<Scenario, [string, string, string][]> = {
  high: [
    ["09:41:02.118", "form.submitted", "REQ-2291 · “pricing for 40 seats”"],
    ["09:41:02.904", "enrich.company", "120–250 staff · no CRM match"],
    ["09:41:03.377", "classify.intent", "high_value · confidence 0.91"],
    ["09:41:03.380", "route", "owner_review → sales desk"],
    ["09:44:19.002", "approve", "owner edited the reply · approved"],
    ["09:44:19.640", "crm.deal.create", "DEAL-0418 · call booked Thu 10:30"],
  ],
  routine: [
    ["10:02:11.540", "email.received", "REQ-2304 · “where is my order?”"],
    ["10:02:12.031", "enrich.order", "ORD-55102 · shipped yesterday"],
    ["10:02:12.488", "classify.intent", "routine · confidence 0.97"],
    ["10:02:13.902", "draft.answer", "grounded · 2 sources cited"],
    ["10:02:14.120", "helpdesk.send", "reply sent · run logged"],
  ],
  failure: [
    ["11:15:40.010", "chat.message", "REQ-2311 · “update my billing address”"],
    ["11:15:48.700", "enrich.crm", "timeout after 8 s · retry 1 of 3"],
    ["11:15:57.120", "enrich.crm", "timeout · retry 2 of 3 · back-off 8 s"],
    ["11:16:13.400", "enrich.crm", "timeout · retry 3 of 3 · back-off 16 s"],
    ["11:16:13.402", "queue.ops", "held for a person · owner notified"],
  ],
};

const LABELS: Record<Scenario, string> = { high: "High-value lead", routine: "Routine question", failure: "CRM times out" };

const at = (id: string) => NODES.find((n) => n.id === id)!;
const edgePath = (a: Node, b: Node) => {
  if (a.y === b.y) return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  if (a.x === b.x) return `M ${a.x} ${a.y} L ${b.x} ${b.y}`;
  const mx = a.x + (b.x - a.x) * 0.5;
  return `M ${a.x} ${a.y} C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
};

export function RouteFork() {
  const [sc, setSc] = useState<Scenario>("high");
  const motion = useSyncExternalStore(subscribeMotion, motionOk, () => false);
  const route = ROUTES[sc];
  const onEdge = (a: string, b: string) => route.some((id, i) => id === a && route[i + 1] === b);
  const packetPath = route
    .slice(1)
    .map((id, i) => edgePath(at(route[i]), at(id)))
    .map((d, i) => (i === 0 ? d : d.replace(/^M [\d.]+ [\d.]+ /, "")))
    .join(" ");


  return (
    <div className={s.wrap} data-scenario={sc}>
      <div className={s.bar}>
        <p className={s.name}>
          <b>Inbound requests</b>
          <span>Example workflow · simulated run</span>
        </p>
        <div className={s.switch} role="radiogroup" aria-label="Run the workflow with" onKeyDown={(e) => radioKeys(e, (n) => setSc((Object.keys(LABELS) as Scenario[])[n]))}>
          {(Object.keys(LABELS) as Scenario[]).map((k) => (
            <button key={k} type="button" role="radio" aria-checked={sc === k} tabIndex={sc === k ? 0 : -1} data-k={k} onClick={() => setSc(k)}>
              {LABELS[k]}
            </button>
          ))}
        </div>
      </div>

      <div className={s.canvas}>
        <svg className={s.edges} viewBox="0 0 1000 560" aria-hidden="true">
          <defs>
            <pattern id="rf-grid" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.035)" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="1000" height="560" fill="url(#rf-grid)" />
          {EDGES.map(([a, b]) => {
            const on = onEdge(a, b);
            return (
              <g key={a + b} data-on={on || undefined} data-fail={(sc === "failure" && b === "queue") || undefined}>
                <path d={edgePath(at(a), at(b))} className={s.edge} />
                <path d={edgePath(at(a), at(b))} className={s.lit} />
              </g>
            );
          })}
          {motion && (
            <g key={sc} className={s.packet}>
              <circle r="9" className={s.packetHalo}>
                <animateMotion dur={`${route.length * 0.85}s`} repeatCount="indefinite" path={packetPath} />
              </circle>
              <circle r="3.5" className={s.packetCore}>
                <animateMotion dur={`${route.length * 0.85}s`} repeatCount="indefinite" path={packetPath} />
              </circle>
            </g>
          )}
        </svg>
        <ol className={s.nodes} aria-label={`Route for: ${LABELS[sc]}`}>
          {NODES.map((n) => {
            const on = route.includes(n.id);
            return (
              <li
                key={n.id}
                className={s.node}
                data-kind={n.kind}
                data-on={on || undefined}
                data-fail={(sc === "failure" && (n.id === "enrich" || n.id === "queue")) || undefined}
                aria-hidden={!on || undefined}
                style={{ "--x": `${n.x / 10}%`, "--y": `${(n.y / 560) * 100}%`, "--i": route.indexOf(n.id) } as CSSProperties}
              >
                <span className={s.kind}>{n.kind}</span>
                <b>{n.title}</b>
                <span className={s.meta}>{sc === "failure" && n.id === "enrich" ? "Timed out · retried 3 times" : n.meta}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className={s.log} aria-label="Run log (example data)">
        <ol key={sc}>
          {LOGS[sc].map(([t, ev, d], i) => (
            <li key={t + ev} style={{ "--i": i } as CSSProperties} data-fail={(sc === "failure" && ev === "enrich.crm") || undefined} data-wait={(ev === "queue.ops" || ev === "route") || undefined}>
              <time>{t}</time>
              <code>{ev}</code>
              <span>{d}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
