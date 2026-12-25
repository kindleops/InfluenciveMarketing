"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useScrollEdges } from "@/components/home/useScrollEdges";
import o from "@/components/optic/optic.module.css";
import { SCREENS } from "@/content/flow-screens";
import type { Flow, FlowSystem, StepKind } from "@/content/flows";
import { LOGOS } from "@/content/logos";
import { Director, scriptMs } from "./Director";
import { PLAY_FLOW_EVENT } from "./play";
import { ScreenWindow } from "./Screens";
import { SlackMark } from "./SlackMark";
import s from "./route.module.css";

/*
 * Flows at work, on the homepage and on /automations. The tools a flow runs through stand side by side, at
 * a size you can read, and the camera walks along them as the work moves:
 * the tool it has reached is lit and worked by a cursor, the one before it
 * stays as it was left, the next one waits in the dark. Under the screens
 * runs the same route as six marks and the outcome they lead to.
 *
 * It plays while it is on screen, one flow after another, each of them once,
 * and rests on the last. A flow chosen by hand plays and stays. A step can be
 * chosen at any time, and another part of the page can ask for a flow by its
 * id (./play). Without motion every flow shows its finished run. Every
 * value is an example.
 */

const PACE = 0.72;
const STEP_MS = 1500;
const HUMAN_MS = 2300;
const END_MS = 2800;

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The run before the one on screen, so the log is a log: where it could, it shows the other way a run can go. */
type Line = { name: string; action: string; says: string; kind?: StepKind };
const EARLIER: Record<string, { at: number; lines: Line[] }> = {
  "order-to-books": {
    at: Date.UTC(2026, 0, 1, 13, 57, 8, 402),
    lines: [
      { name: "Shopify", action: "orders/create", says: "Order #1041 placed" },
      { name: "Stripe", action: "charge.succeeded", says: "Payment captured" },
      { name: "Agent", action: "score_risk(order)", says: "Low risk · ship" },
      { name: "QuickBooks", action: "SalesReceipt.create", says: "Sales receipt booked" },
      { name: "Gmail", action: "messages.send", says: "Confirmation sent" },
    ],
  },
  "lead-to-meeting": {
    at: Date.UTC(2026, 0, 1, 13, 31, 46, 118),
    lines: [
      { name: "Typeform", action: "form_response", says: "Demo request received" },
      { name: "HubSpot", action: "contacts.upsert", says: "Contact updated, not duplicated" },
      { name: "Agent", action: "qualify(lead)", says: "Fit: unclear · needs a person" },
      { name: "Slack", action: "approval.request", says: "Sent to a rep to decide", kind: "human" },
    ],
  },
  "ticket-to-resolution": {
    at: Date.UTC(2026, 0, 1, 13, 48, 20, 730),
    lines: [
      { name: "Zendesk", action: "ticket.created", says: "Ticket #5519 · refund request" },
      { name: "Agent", action: "draft(reply, cite)", says: "Reply drafted · refund" },
      { name: "Slack", action: "approval.request", says: "Edited by support lead", kind: "human" },
      { name: "Zendesk", action: "ticket.update", says: "Reply sent · solved" },
    ],
  },
  "invoice-to-bill": {
    at: Date.UTC(2026, 0, 1, 11, 15, 2, 64),
    lines: [
      { name: "Gmail", action: "message.received", says: "Invoice INV-7709" },
      { name: "Agent", action: "extract(invoice)", says: "Vendor, lines, PO-4409" },
      { name: "Airtable", action: "records.find(PO-4409)", says: "3 of 4 lines match" },
      { name: "Slack", action: "approval.request", says: "Sent to accounts payable", kind: "human" },
    ],
  },
  "incident-to-fix": {
    at: Date.UTC(2026, 0, 1, 9, 20, 44, 902),
    lines: [
      { name: "Sentry", action: "issue.alert", says: "Error spike · search API" },
      { name: "GitHub", action: "commits.list", says: "No deploy in the window" },
      { name: "Agent", action: "summarize(incident)", says: "Likely: a slow query" },
      { name: "Linear", action: "issueCreate", says: "Issue PAY-218 · normal" },
    ],
  },
};
const NOW = Date.UTC(2026, 0, 1, 14, 2, 31, 218);

function stamp(ms: number) {
  const d = new Date(ms);
  const two = (n: number) => String(n).padStart(2, "0");
  return `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())}.${String(d.getUTCMilliseconds()).padStart(3, "0")}`;
}

/** A system's mark on its own white tile, as its icon looks on a desk; the agent's is the signature light. */
function Tile({ sys }: { sys: FlowSystem }) {
  if (sys.name === "Slack") {
    return (
      <span className={s.tile}>
        <SlackMark size={21} />
      </span>
    );
  }
  if (!sys.logo) return <span className={s.tile} data-agent={sys.mono === "AI" || undefined}>{sys.mono === "AI" ? <i /> : sys.mono}</span>;
  return (
    <span className={s.tile}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill={`#${LOGOS[sys.logo].hex}`} aria-hidden="true" focusable="false">
        <path d={LOGOS[sys.logo].path} />
      </svg>
    </span>
  );
}

const Done = (
  <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m4.5 10.5 3.6 3.6 7.4-8" />
  </svg>
);

/**
 * `log`: whether the call behind the step on stage is written out under the route.
 * `opens`: it stands on the first screen of a page, so it is served on its first step and the camera does not have to run back to begin.
 */
export function FlowRoute({ flows, label, log: logged = true, opens = false, className }: { flows: Flow[]; label: string; log?: boolean; opens?: boolean; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useScrollEdges(bar);
  const [f, setF] = useState(0);
  // Served, and without motion: the whole run, complete.
  const [step, setStep] = useState(flows[0].steps.length);
  const [still, setStill] = useState(true);
  const [pick, setPick] = useState<number | null>(opens ? 0 : null);
  const [playing, setPlaying] = useState(true);
  const [visible, setVisible] = useState(false);
  const [begun, setBegun] = useState(false);
  // Chosen by hand, a flow is the last to play.
  const [chosen, setChosen] = useState(false);
  const [ended, setEnded] = useState(false);
  // The camera takes its time by itself and answers at once to a hand.
  const [hand, setHand] = useState(false);

  const flow = flows[f];
  const n = flow.steps.length;
  const done = step >= n;
  const at = still ? (pick ?? n - 1) : Math.min(Math.max(step - 1, 0), n - 1);
  const screens = SCREENS[flow.id] ?? [];

  useEffect(() => {
    if (reduced()) return;
    const el = root.current;
    if (!el) return;
    const start = requestAnimationFrame(() => {
      setStill(false);
      setStep(0);
    });
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setBegun(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      cancelAnimationFrame(start);
      io.disconnect();
    };
  }, []);

  /* One timer: the next step, longer where a person decides, then the next flow, or the end. */
  useEffect(() => {
    if (still || !playing || !visible || ended) return;
    const current = flow.steps[Math.min(Math.max(step - 1, 0), n - 1)];
    const sc = SCREENS[flow.id]?.[step - 1];
    const least = current.kind === "human" ? HUMAN_MS : STEP_MS;
    const wait = Math.round((step >= n ? END_MS + (sc ? scriptMs(sc) : 0) : step === 0 ? 700 : Math.max(least, sc ? scriptMs(sc) : 0)) * PACE);
    const t = setTimeout(() => {
      setHand(false);
      if (step < n) return setStep(step + 1);
      if (chosen || f === flows.length - 1) return setEnded(true);
      setF(f + 1);
      setStep(0);
    }, wait);
    return () => clearTimeout(t);
  }, [step, playing, visible, still, ended, chosen, flow, f, n, flows.length]);

  const choose = useCallback(
    (i: number) => {
      setF(i);
      setPick(null);
      setStep(still ? flows[i].steps.length : 0);
      setChosen(true);
      setEnded(false);
      setPlaying(true);
    },
    [still, flows],
  );
  useEffect(() => {
    const asked = (e: Event) => {
      const i = flows.findIndex((x) => x.id === (e as CustomEvent<string>).detail);
      if (i >= 0) choose(i);
    };
    window.addEventListener(PLAY_FLOW_EVENT, asked);
    return () => window.removeEventListener(PLAY_FLOW_EVENT, asked);
  }, [flows, choose]);
  const jump = (i: number) => {
    if (i < 0 || i >= n) return;
    setHand(true);
    if (still) return setPick(i);
    setStep(i + 1);
    setChosen(true);
    setEnded(false);
  };

  /* The flow on stage stays in view when the names scroll sideways. */
  useEffect(() => {
    const el = bar.current;
    const btn = el?.children[f] as HTMLElement | undefined;
    if (!el || !btn) return;
    const b = el.getBoundingClientRect();
    const r = btn.getBoundingClientRect();
    if (r.left >= b.left - 1 && r.right <= b.right + 1) return;
    el.scrollTo({ left: el.scrollLeft + r.left - b.left - (b.width - r.width) / 2, behavior: reduced() ? "auto" : "smooth" });
  }, [f]);

  const swipe = useRef<{ x: number; y: number } | null>(null);
  const earlier = EARLIER[flow.id];
  const times = flow.steps.map((_, i) => NOW + flow.steps.slice(0, i + 1).reduce((t, st) => t + st.ms + 40, 0));
  const log = [
    ...(earlier?.lines ?? []).map((l, i) => ({ ...l, key: `before-${flow.id}-${i}`, t: earlier.at + i * 331 })),
    ...flow.steps.slice(0, still ? n : step).map((st, i) => ({ name: st.sys.name, action: st.action, says: st.says, kind: st.kind, key: `${flow.id}-${i}`, t: times[i] })),
  ];
  const now = flow.steps[at];
  const line = (i: number) => (flow.steps[i].kind === "human" && !still && i >= at && !(done && i === at) ? "Waiting for approval" : flow.steps[i].says);

  return (
    <div ref={root} className={className ? `${s.theater} ${className}` : s.theater} data-still={still || undefined} data-done={done || undefined} data-hand={hand || undefined}>
      <div className={`${o.wrap} ${s.top}`}>
        <div ref={bar} className={s.scenes} role="group" aria-label={label}>
          {flows.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={i === f} onClick={() => choose(i)}>
              {x.title}
              <i key={`${x.id}-${i === f}`} aria-hidden="true" style={{ "--p": i === f ? (still ? 1 : step / n) : 0 } as CSSProperties} />
            </button>
          ))}
        </div>
        {!still && (
          <button
            type="button"
            className={`${o.transport} ${s.transport}`}
            onClick={() => (ended ? choose(f) : setPlaying((p) => !p))}
            aria-label={ended ? "Replay the example" : playing ? "Pause the examples" : "Play the examples"}
          >
            <svg viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
              {ended ? (
                <path d="M2.6 7a4.4 4.4 0 1 0 1.4-3.2M3.4 1.6v2.6H6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              ) : playing ? (
                <path d="M3 2h2.6v10H3zM8.4 2H11v10H8.4z" />
              ) : (
                <path d="M3.5 1.8v10.4a.5.5 0 0 0 .77.42l8-5.2a.5.5 0 0 0 0-.84l-8-5.2a.5.5 0 0 0-.77.42Z" />
              )}
            </svg>
          </button>
        )}
      </div>

      {/* For assistive technology: the flow as a list. */}
      <div className="sr-only">
        <p>{flow.title}</p>
        <ol>
          {flow.steps.map((st, i) => (
            <li key={i}>
              {st.sys.name}: {st.says}
            </li>
          ))}
        </ol>
        <p>{flow.outcome}</p>
      </div>

      <div className={s.stage}>
        <div
          className={s.reel}
          key={flow.id}
          aria-hidden="true"
          style={{ "--at": at } as CSSProperties}
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
          }}
          onPointerUp={(e) => {
            const from = swipe.current;
            swipe.current = null;
            if (!from) return;
            const dx = e.clientX - from.x;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - from.y)) jump(at + (dx < 0 ? 1 : -1));
          }}
          onPointerCancel={() => {
            swipe.current = null;
          }}
        >
          {flow.steps.map((st, i) => {
            const when = i < at ? "past" : i === at ? "now" : "next";
            if (!screens[i] || (!begun && Math.abs(i - at) > 1)) return null;
            return (
              <div key={i} className={s.layer} data-role={when === "now" ? "in" : undefined} data-when={when} style={{ "--i": i } as CSSProperties}>
                <Director screen={screens[i]} still={still || when === "past" || (when === "now" && !playing)} hold={when === "next" || !begun} pace={PACE}>
                  <ScreenWindow bare sys={st.sys} screen={screens[i]} />
                </Director>
              </div>
            );
          })}
        </div>

        <div className={`${o.wrap} ${s.route}`} role="group" aria-label={`Steps of ${flow.title}`} style={{ "--n": n } as CSSProperties}>
          {flow.steps.map((st, i) => (
            <button
              key={`${flow.id}-${i}`}
              type="button"
              className={s.card}
              data-when={i < at || (done && i === at) ? "past" : i === at && (step > 0 || still) ? "now" : "next"}
              data-kind={st.kind}
              onClick={() => jump(i)}
              aria-pressed={i === at}
              aria-label={`Step ${i + 1}, ${st.sys.name}: ${st.says}`}
            >
              <Tile sys={st.sys} />
              <span className={s.wire} />
              <span className={s.name}>{st.sys.name}</span>
              <span className={s.says}>{line(i)}</span>
            </button>
          ))}
          <p className={s.outcome} data-on={(done && at === n - 1) || undefined}>
            <span>{Done}</span>
            {flow.outcome}
          </p>
        </div>

        <div className={`${o.wrap} ${s.now}`}>
          <button type="button" className={o.transport} onClick={() => jump(at - 1)} disabled={at === 0} aria-label="Previous step">
            <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 2 4 7l5 5" />
            </svg>
          </button>
          <p aria-hidden="true">
            <span>{now.sys.name}</span>
            <b>{line(at)}</b>
          </p>
          <button type="button" className={o.transport} onClick={() => jump(at + 1)} disabled={at === n - 1} aria-label="Next step">
            <svg viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m5 2 5 5-5 5" />
            </svg>
          </button>
        </div>
      </div>

      <div className={`${o.wrap} ${s.foot}`}>
        <p className={s.words}>
          <span>{flow.summary}</span> {flow.person}
        </p>
        {logged && (
          <div className={s.log} aria-hidden="true">
            <ol className={o.code}>
              {log.map((l) => (
                <li key={l.key} data-kind={l.kind}>
                  <span>{stamp(l.t)}</span>
                  <span>{l.name.toLowerCase()}</span>
                  <span>{l.action}</span>
                  <span>{l.says}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
