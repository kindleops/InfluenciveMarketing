"use client";

import { useMemo, type CSSProperties } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ease, span } from "../live/hooks";
import type { MoveKind, Scenario } from "./scenarios";
import { APPROVED_AT, VERIFIER, approvedBy, arrived, at, checked, hasGate, path, place, win, wire, wires, type Placed } from "./model";
import s from "./runs.module.css";

/*
 * The operations field: where the information is. Events and people on the
 * left, the agent team in the middle, the business systems on the right,
 * behind a permission boundary. Where a run needs a person, that person
 * stands in the boundary as a gate, closed until they approve. The verifier
 * sits apart from the team in its own enclosure and checks the systems
 * directly. Every move in the current stage travels its wire as a task
 * token; wires already used stay lit, so a finished run shows its whole
 * route. Rendered purely from (i, p).
 */

type V = CSSProperties & Record<string, string | number>;

export function Mark({ logo, mono, initials, size = 16 }: { logo?: Placed["logo"]; mono?: string; initials?: string; size?: number }) {
  if (logo) return <BrandLogo slug={logo} size={size} className={s.logo} />;
  if (initials) return <span className={s.avatar}>{initials}</span>;
  return <span className={s.mono}>{mono ?? "·"}</span>;
}

/** A distinct glyph for each agent role. */
export function Glyph({ id }: { id: string }) {
  const d: Record<string, string> = {
    // Inbound tray: reads and routes.
    intake: "M3 9.5h3.2l1.3 2h5l1.3-2H17M3 9.5V15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5L14.8 4H5.2zM10 2.5v4.5m-2-2 2 2 2-2",
    triage: "M10 3v5m0 0-5 4.5M10 8l5 4.5M10 8v8.5M5 12.5V16M15 12.5V16",
    // Lens: looks into records.
    research: "M8.5 3.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm3.6 8.6L16.5 16.5",
    invest: "M8.5 3.5a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm3.6 8.6L16.5 16.5M6.5 8.5h4",
    // Two documents aligned: matches.
    match: "M3.5 4.5h7v9h-7zM9.5 6.5h7v9h-7zM5.5 7.5h3M11.5 9.5h3M11.5 12h3",
    analyst: "M3.5 16.5h13M5.5 13.5v-3M9 13.5v-7M12.5 13.5V9M16 13.5V4.5",
    // Nib: drafts.
    writer: "M4 16l1.2-4.2L13 4l3 3-7.8 7.8zM11.5 5.5l3 3M4 16h12",
    // Shield with a check: verifies independently.
    verify: "M10 2.8 16 5v4.6c0 3.6-2.6 6.2-6 7.6-3.4-1.4-6-4-6-7.6V5zM7.3 10l1.9 1.9 3.6-3.8",
  };
  return (
    <svg viewBox="0 0 20 20" className={s.glyph} aria-hidden="true">
      <path d={d[id] ?? d.research} />
    </svg>
  );
}

function KindIcon({ kind }: { kind: MoveKind }) {
  const d: Record<MoveKind, string> = {
    rec: "M3 4.5h10M3 8h10M3 11.5h6",
    doc: "M4.5 2.5h5l2.5 2.5v8.5h-7.5zM9.5 2.5V5H12",
    call: "M9 2 4 9h4l-1 5 5-7H8z",
    msg: "M2.5 4.5h11v6.5H7l-3 2.5v-2.5H2.5z",
    ok: "m3.5 8.5 3 3 6-7",
    warn: "M8 3v6M8 12v.5",
  };
  return (
    <svg viewBox="0 0 16 16" className={s.kindI} aria-hidden="true">
      <path d={d[kind]} />
    </svg>
  );
}

function Lock({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 16 16" className={s.lock} aria-hidden="true">
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
      <path d={open ? "M5.5 7V5a2.5 2.5 0 0 1 4.9-.7" : "M5.5 7V5a2.5 2.5 0 0 1 5 0v2"} />
    </svg>
  );
}

export function RunMap({ sc, i, p }: { sc: Scenario; i: number; p: number }) {
  const nodes = useMemo(() => place(sc), [sc]);
  const all = useMemo(() => wires(sc, nodes), [sc, nodes]);
  const gate = hasGate(sc);
  const st = sc.stages[i];
  const done = new Set(arrived(sc, i, p).map((m) => [m.from, m.to].sort().join("~")));
  const verified = checked(sc, i, p);

  // Moves in flight now. A token travels between the nodes' edges, passing
  // behind them, so it never hides a node or its name.
  const flying = st.moves
    .map((mv, k) => {
      const [a, b] = win(st, k);
      const q = ease(span(p, a, b));
      return { mv, k, q, raw: p >= a && p < b, hit: p >= b && p < b + 0.14, w: wire(nodes, mv.from, mv.to) };
    })
    .filter((f) => f.w);

  const touched = new Set<string>();
  const uses = new Map<string, number>();
  arrived(sc, i, p).forEach((m) => {
    touched.add(m.from);
    touched.add(m.to);
    for (const id of [m.from, m.to]) uses.set(id, (uses.get(id) ?? 0) + 1);
  });
  const live = new Set<string>();
  flying.forEach((f) => {
    if (f.raw) {
      live.add(f.mv.from);
      live.add(f.mv.to);
    }
  });
  const hits = new Set(flying.filter((f) => f.hit).map((f) => f.mv.to));
  const isApprove = st.scene.kind === "approve";
  const waiting = isApprove && p >= 0.18 && p < APPROVED_AT;
  const approved = approvedBy(sc, i, p);
  const finished = st.scene.kind === "outcome";

  return (
    <div className={s.map} aria-hidden="true" data-finished={finished || undefined} data-gate={gate || undefined} data-open={approved || undefined}>
      <div className={s.floor} />
      <div className={s.plate} data-lane="src" />
      <div className={s.plate} data-lane="team" />
      <div className={s.plate} data-lane="tools" />
      <div className={s.bound} data-wait={waiting || undefined}>
        <span className={s.boundL}>Permission boundary</span>
      </div>

      <p className={s.cap} data-lane="src">Events and people</p>
      <p className={s.cap} data-lane="team">Agents</p>
      <p className={s.cap} data-lane="tools">Your systems</p>

      {(["d", "m"] as const).map((lay) => (
        <svg key={lay} className={s.wires} data-lay={lay} viewBox="0 0 100 100" preserveAspectRatio="none">
          {all.map((w) => (
            <path key={w.key} d={path(w[lay])} data-on={done.has(w.key) || undefined} data-qa={w.from === VERIFIER || w.to === VERIFIER || undefined} />
          ))}
          {flying.map((f) =>
            f.raw && f.w ? (
              <path key={`f${f.k}`} d={path(f.w[lay])} data-live={f.mv.kind} pathLength={100} strokeDasharray={`${(f.q * 100).toFixed(2)} 100`} />
            ) : null,
          )}
        </svg>
      ))}

      {flying.map((f) => {
        if (!f.raw || !f.w) return null;
        // Travel the middle of the wire; nodes sit above the token at both ends.
        const t = 0.1 + f.q * 0.8;
        const d = at(f.w.d, t);
        const m = at(f.w.m, t);
        return (
          <div key={`p${f.k}`} className={s.pkt} data-kind={f.mv.kind} style={{ "--x": d.x, "--y": d.y, "--mx": m.x, "--my": m.y, opacity: Math.min(1, f.q / 0.08, (1 - f.q) / 0.12).toFixed(3) } as V}>
            <KindIcon kind={f.mv.kind} />
            {f.mv.label}
          </div>
        );
      })}

      {nodes.map((n) => {
        const isAgent = n.role === "agent";
        const working = isAgent && n.id === st.agent && !finished && !waiting;
        let state = touched.has(n.id) ? "used" : "idle";
        if (live.has(n.id) || working) state = "live";
        if (n.role === "person") state = waiting ? "wait" : approved ? "ok" : touched.has(n.id) ? "used" : "idle";
        if (finished && touched.has(n.id)) state = n.role === "person" ? "ok" : "done";
        const pos = { "--x": n.d.x, "--y": n.d.y, "--mx": n.m.x, "--my": n.m.y } as V;

        if (n.role === "person" && gate) {
          const g = waiting ? "wait" : approved ? "open" : "shut";
          return (
            <div key={n.id} className={s.gate} data-state={g} data-hit={hits.has(n.id) || undefined} style={pos}>
              <span className={s.doors}>
                <i />
                <i />
              </span>
              <span className={s.gateTop}>
                <Lock open={approved} />
                {g === "wait" ? "Waiting" : g === "open" ? "Approved" : "Closed"}
              </span>
              <span className={s.gateWho}>
                <Mark initials={n.initials} />
                <b>{n.short ?? n.name}</b>
              </span>
              <span className={s.gateRule}>{sc.gate}</span>
            </div>
          );
        }

        if (isAgent) {
          return (
            <div
              key={n.id}
              className={s.agent}
              data-state={state}
              data-qa={n.id === VERIFIER || undefined}
              data-hit={hits.has(n.id) || undefined}
              data-working={working || undefined}
              style={pos}
            >
              {n.id === VERIFIER ? (
                <span className={s.qaTag}>
                  <span className={s.long}>Independent · read-only</span>
                  <span className={s.short}>Independent</span>
                </span>
              ) : null}
              <span className={s.orb}>
                <Glyph id={n.id} />
                <i className={s.ring} />
              </span>
              <span className={s.agentT}>
                <b>
                  <span className={s.long}>{n.name}</span>
                  <span className={s.short}>{n.short ?? n.name}</span>
                </b>
                <em>{n.sub}</em>
              </span>
            </div>
          );
        }

        return (
          <div key={n.id} className={s.node} data-role={n.role} data-state={state} data-hit={hits.has(n.id) || undefined} style={pos}>
            <Mark logo={n.logo} mono={n.mono} initials={n.initials} />
            <span className={s.nodeName}>{n.role === "tool" ? n.short ?? n.name : n.name}</span>
            {n.role === "tool" && uses.get(n.id) ? (
              <span className={s.uses} data-ok={verified.has(n.id) || undefined}>
                {verified.has(n.id) ? (
                  <svg viewBox="0 0 16 16" aria-hidden="true">
                    <path d="m3.5 8.5 3 3 6-7" />
                  </svg>
                ) : (
                  uses.get(n.id)
                )}
              </span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
