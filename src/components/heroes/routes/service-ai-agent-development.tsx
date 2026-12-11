"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/Landing";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-ai-agent-development.module.css";

/*
 * A simulated agent run inside a drawn environment. Every visual event is a
 * step of the run: a handoff moves a packet along the bus, a tool call types
 * into the role that made it, the out-of-scope call stops at the boundary,
 * and the run waits at the one door in that boundary until a person presses it.
 * Coordinates are in container-width units (cqw): desktop space is 100 x 30,
 * the stacked mobile space is 100 x 146.
 */

type P = [number, number];
type Move = "orchRes" | "resDraft" | "draftWall" | "draftVer" | "verGate";
type Role = "res" | "draft" | "ver";
type Step = {
  hub: string;
  log: string;
  active?: Role | "hub";
  move?: Move;
  pkt?: string;
  call?: [Role, string, string];
  tone?: "block" | "wait" | "ok";
};

const ROUTES: Record<"d" | "m", Record<Move, P[]>> = {
  d: {
    orchRes: [
      [27, 15],
      [25, 15],
      [25, 7.5],
      [23, 7.5],
    ],
    resDraft: [
      [23, 7.5],
      [25, 7.5],
      [25, 22.5],
      [23, 22.5],
    ],
    draftWall: [
      [23, 22.5],
      [25, 22.5],
      [25, 27],
      [51, 27],
      [51, 15],
      [77, 15],
    ],
    draftVer: [
      [23, 22.5],
      [25, 22.5],
      [25, 3],
      [51, 3],
      [51, 7.5],
      [53, 7.5],
    ],
    verGate: [
      [53, 7.5],
      [51, 7.5],
      [51, 15],
      [77, 15],
    ],
  },
  m: {
    orchRes: [
      [50, 41],
      [50, 39],
      [24, 39],
      [24, 36],
    ],
    resDraft: [
      [24, 36],
      [24, 39],
      [5, 39],
      [5, 65],
      [24, 65],
      [24, 68],
    ],
    draftWall: [
      [24, 68],
      [24, 65],
      [50, 65],
      [50, 107],
    ],
    draftVer: [
      [24, 68],
      [24, 65],
      [95, 65],
      [95, 39],
      [76, 39],
      [76, 36],
    ],
    verGate: [
      [76, 36],
      [76, 39],
      [95, 39],
      [95, 65],
      [50, 65],
      [50, 107],
    ],
  },
};

const STEPS: Step[] = [
  {
    hub: "Task received",
    active: "hub",
    log: "task.received · refund request, order 4471",
  },
  {
    hub: "Planning the run",
    active: "hub",
    log: "plan · research → draft → verify → approve",
  },
  {
    hub: "Briefing the researcher",
    move: "orchRes",
    pkt: "brief · order 4471",
    log: "handoff · orchestrator → researcher",
  },
  {
    hub: "Researcher is working",
    active: "res",
    call: ["res", 'orders.lookup({ id: "4471" })', "→ total 64.00 · delivered 28 Nov"],
    log: 'orders.lookup({ id: "4471" }) → found',
  },
  {
    hub: "Researcher is working",
    active: "res",
    call: ["res", 'policy.search({ q: "damaged" })', "→ §4.2 damaged on arrival: full refund"],
    log: 'policy.search({ q: "damaged" }) → §4.2',
  },
  {
    hub: "Findings to the drafter",
    move: "resDraft",
    pkt: "findings + §4.2",
    log: "handoff · researcher → drafter",
  },
  {
    hub: "Drafter is working",
    active: "draft",
    call: ["draft", 'refund.draft({ id: "4471", amt: 64.00 })', "→ R-4471 drafted, not sent"],
    log: "refund.draft(…) → R-4471 (draft)",
  },
  {
    hub: "Drafter tried to pay out",
    move: "draftWall",
    pkt: "payments.send(64.00)",
    tone: "block",
    log: "blocked · payments.send is outside agent scope",
  },
  {
    hub: "Draft to the verifier",
    move: "draftVer",
    pkt: "draft R-4471",
    log: "handoff · drafter → verifier",
  },
  {
    hub: "Verifier is checking",
    active: "ver",
    call: ["ver", "check.amount({ max: 64.00 })", "→ amount ✓ · policy cited ✓"],
    log: "check.amount ✓ · check.citation ✓",
  },
  {
    hub: "Paused for a person",
    move: "verGate",
    pkt: "R-4471 · approve?",
    tone: "wait",
    log: "approval.requested · run paused",
  },
  {
    hub: "Approved by a person",
    tone: "ok",
    log: "approved · payments.send(64.00) runs on a person’s authority",
  },
  {
    hub: "Done. The run stopped.",
    tone: "ok",
    log: "complete · refund issued, reply sent, trace saved",
  },
];
const WAIT = 10;
const LAST = STEPS.length - 1;

const ROLES: {
  id: Role;
  name: string;
  scope: string;
  tools: string;
  d: number[];
  m: number[];
}[] = [
  {
    id: "res",
    name: "Researcher",
    scope: "read only",
    tools: "orders.lookup · policy.search",
    d: [1, 1.5, 22, 12],
    m: [0, 0, 48, 36],
  },
  {
    id: "draft",
    name: "Drafter",
    scope: "drafts only",
    tools: "refund.draft · reply.compose",
    d: [1, 16.5, 22, 12],
    m: [0, 68, 48, 36],
  },
  {
    id: "ver",
    name: "Verifier",
    scope: "read only",
    tools: "check.amount · check.citation",
    d: [53, 1.5, 22, 12],
    m: [52, 0, 48, 36],
  },
];
const REGISTRY: [string, string, boolean?][] = [
  ["orders.lookup(id: str)", "researcher"],
  ["policy.search(q: str)", "researcher"],
  ["refund.draft(id: str, amt: num)", "drafter"],
  ["check.amount(max: num)", "verifier"],
  ["payments.send(amt: num)", "person only", true],
];

const PLAN: [string, string, number, number][] = [
  ["Research", "researcher", 2, 5],
  ["Draft", "drafter", 5, 8],
  ["Verify", "verifier", 8, 10],
  ["Approve", "a person", 10, 12],
];

const box = (d: number[], m: number[]) =>
  ({
    "--x": d[0],
    "--y": d[1],
    "--w": d[2],
    "--h": d[3],
    "--mx": m[0],
    "--my": m[1],
    "--mw": m[2],
    "--mh": m[3],
  }) as CSSProperties;
const tf = ([x, y]: P, a = "-50%, -50%") => `translate(${x}cqw, ${y}cqw) translate(${a})`;

export default function Hero({ data }: { data: HeroData }) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [wide, setWide] = useState(true);
  const root = useRef<HTMLElement>(null);
  const pkt = useRef<HTMLSpanElement>(null);
  const step = STEPS[i];

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mw = window.matchMedia("(min-width: 1100px)");
    const sync = () => {
      setWide(mw.matches);
      setReduced(rm.matches);
    };
    sync();
    if (rm.matches) setI(WAIT);
    mw.addEventListener("change", sync);
    rm.addEventListener("change", sync);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), {
      threshold: 0.2,
    });
    if (root.current) io.observe(root.current);
    return () => {
      mw.removeEventListener("change", sync);
      rm.removeEventListener("change", sync);
      io.disconnect();
    };
  }, []);

  // Advance the run. It stops by itself at the approval gate and at the end.
  useEffect(() => {
    if (!playing || !inView || reduced || i === WAIT || i === LAST) return;
    const t = window.setTimeout(() => setI((n) => n + 1), STEPS[i].move ? 2700 : 1800);
    return () => window.clearTimeout(t);
  }, [i, playing, inView, reduced]);

  // Move the packet along its route.
  useEffect(() => {
    const el = pkt.current;
    const mv = STEPS[i].move;
    if (!el || !mv) return;
    const pts = ROUTES[wide ? "d" : "m"][mv];
    // Calls that reach the door rest against it, not on top of the gate.
    const atDoor = mv === "draftWall" || mv === "verGate" ? (wide ? "-100%, -50%" : "-50%, -100%") : undefined;
    const at = (k: number) => tf(pts[k], k === pts.length - 1 ? atDoor : undefined);
    if (reduced) {
      el.getAnimations().forEach((a) => a.cancel());
      el.style.transform = at(pts.length - 1);
      return;
    }
    const acc = [0];
    for (let k = 1; k < pts.length; k++) acc.push(acc[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    const total = acc[acc.length - 1];
    el.style.transform = at(pts.length - 1);
    const a = el.animate(
      pts.map((_, k) => ({ transform: at(k), offset: acc[k] / total })),
      {
        duration: 700 + total * (wide ? 18 : 9),
        easing: "cubic-bezier(.5,0,.2,1)",
      },
    );
    return () => a.cancel();
  }, [i, wide, reduced]);

  const approve = () => setI(reduced ? LAST : WAIT + 1);
  const replay = () => {
    setPlaying(true);
    setI(reduced ? WAIT : 0);
  };
  const callFor = (r: Role) => {
    for (let k = i; k >= 0; k--) {
      const c = STEPS[k].call;
      if (c && c[0] === r) return c;
    }
    return null;
  };
  const stateOf = (r: Role | "hub") => (step.active === r ? "active" : STEPS.slice(0, i).some((x) => x.active === r) ? "done" : "idle");
  const gate = i < WAIT ? "closed" : i === WAIT ? "waiting" : "open";
  const log = STEPS.slice(Math.max(0, i - 3), i + 1);

  return (
    <section ref={root} aria-labelledby="page-title" className={s.hero} data-gate={gate}>
      <div className={s.top}>
        <HeroCrumbs crumbs={data.crumbs} />
        <p className={s.sim}>Simulation · example task · no live model</p>
      </div>

      <h1 id="page-title" className={s.title}>
        <span className={s.l1}>{data.title[0]}</span> <span className={s.l2}>{data.title[1]}</span>
      </h1>

      <div className={s.cta}>
        <Button href={data.primary.href} arrow>
          {data.primary.label}
        </Button>
        {data.secondary && (
          <Button href={data.secondary.href} variant="secondary">
            {data.secondary.label}
          </Button>
        )}
      </div>

      <div className={s.stage} role="group" aria-label="Simulated agent run: an orchestrator, three scoped roles, a blocked payment call and a human approval gate">
        <svg className={`${s.wires} ${s.wd}`} viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
          <path d="M25 3H51V27H25Z M23 7.5H25 M23 22.5H25 M51 7.5H53 M51 22.5H53 M25 15H27 M49 15H51 M38 3V6 M38 24V27 M51 15H77.5 M77.5 15H80.5" />
        </svg>
        <svg className={`${s.wires} ${s.wm}`} viewBox="0 0 100 146" preserveAspectRatio="none" aria-hidden="true">
          <path d="M5 39H95V65H5Z M24 36V39 M76 36V39 M24 65V68 M76 65V68 M50 39V41 M50 63V65 M5 52H10 M90 52H95 M50 65V108" />
        </svg>

        <div className={s.scope} aria-hidden="true">
          <span>Agent scope · orders.read · policy.read · refund.draft</span>
        </div>
        <span className={s.door} data-tone={step.tone === "block" ? "block" : gate} aria-hidden="true" />

        <div className={s.hub} style={box([27, 6, 22, 18], [10, 41, 80, 22])} data-state={stateOf("hub")}>
          <p className={s.k}>Orchestrator</p>
          <p className={s.goal}>Resolve refund request #4471</p>
          <ol className={s.plan}>
            {PLAN.map(([name, who, from, to]) => (
              <li key={name} data-s={i >= to ? "done" : i >= from ? "now" : "queued"}>
                <span>{name}</span>
                <span>{who}</span>
                <span>{i >= to ? "done" : i >= from ? "working" : "queued"}</span>
              </li>
            ))}
          </ol>
          <ol className={s.ticks} aria-hidden="true">
            {STEPS.map((x, n) => (
              <li key={n} data-on={n <= i || undefined} />
            ))}
          </ol>
          <p className={s.status} aria-live="polite">
            <span>
              {String(i + 1).padStart(2, "0")}/{STEPS.length}
            </span>{" "}
            {step.hub}
          </p>
        </div>

        {ROLES.map((r) => {
          const c = callFor(r.id);
          return (
            <div key={r.id} className={s.role} style={box(r.d, r.m)} data-state={stateOf(r.id)}>
              <p className={s.k}>
                {r.name} <em>{r.scope}</em>
              </p>
              <p className={s.tools}>{r.tools}</p>
              <p className={s.call}>
                <code>{c ? c[1] : "idle"}</code>
                <span>{c ? c[2] : " "}</span>
              </p>
            </div>
          );
        })}

        <div className={s.registry} style={box([53, 16.5, 22, 12], [52, 68, 48, 36])}>
          <p className={s.k}>Tool registry</p>
          <ul>
            {REGISTRY.map(([t, who, locked]) => (
              <li key={t} data-locked={locked || undefined} data-hit={(locked && i >= 7 && i <= WAIT) || undefined}>
                <code>{t}</code>
                <span>{who}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.chamber}>
          <p className={s.k}>Outside agent scope</p>
          <p className={s.chamberNote}>A person holds the only door.</p>
          <button type="button" className={s.gate} onClick={approve} disabled={gate !== "waiting"}>
            {gate === "closed" ? "Approval gate · closed" : gate === "waiting" ? "Approve refund R-4471" : "Approved by you"}
          </button>
          <div className={s.deliverable} data-on={i === LAST || undefined}>
            <p className={s.k}>Deliverable</p>
            {i === LAST ? <p>Refund R-4471 issued · reply sent to customer@example.com · 13-step trace saved</p> : <p>Appears once a person approves.</p>}
          </div>
        </div>

        {step.tone === "block" && (
          <span className={s.blocked} aria-hidden="true">
            Blocked · out of scope
          </span>
        )}
        <span ref={pkt} className={s.packet} data-on={!!step.move || undefined} data-tone={step.tone} aria-hidden="true">
          {step.pkt}
        </span>
      </div>

      <div className={s.log}>
        <div className={s.logHead}>
          <span>Run log · simulated</span>
          <span className={s.ctrl}>
            {i === LAST ? (
              <button type="button" onClick={replay}>
                Replay
              </button>
            ) : (
              !reduced && (
                <button type="button" onClick={() => setPlaying((p) => !p)} aria-pressed={!playing}>
                  {playing ? "Pause" : "Play"}
                </button>
              )
            )}
          </span>
        </div>
        <ol className={s.lines} aria-live="off">
          {log.map((x) => {
            const n = STEPS.indexOf(x);
            return (
              <li key={n} data-now={n === i || undefined} data-tone={x.tone}>
                <span>{String(n + 1).padStart(2, "0")}</span>
                <code>{x.log}</code>
              </li>
            );
          })}
        </ol>
      </div>

      <p className={s.lead}>{data.lead}</p>
    </section>
  );
}
