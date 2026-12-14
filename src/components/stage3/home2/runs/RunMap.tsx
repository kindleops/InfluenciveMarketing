"use client";

import { useMemo, type CSSProperties } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ease, span } from "../live/hooks";
import type { Scenario } from "./scenarios";
import { APPROVED_AT, approvedBy, arrived, at, path, place, win, wire, wires, type Placed } from "./model";
import s from "./runs.module.css";

/*
 * The system map: where the information is. Events and people on the left,
 * the agents doing the work in the middle, the business systems on the
 * right. Every move in the current stage travels its wire as a labelled
 * packet; wires already used stay lit, so a finished run shows its whole
 * route. Rendered purely from (i, p).
 */

type V = CSSProperties & Record<string, string | number>;

export function Mark({ logo, mono, initials, size = 16 }: { logo?: Placed["logo"]; mono?: string; initials?: string; size?: number }) {
  if (logo) return <BrandLogo slug={logo} size={size} className={s.logo} />;
  if (initials) return <span className={s.avatar}>{initials}</span>;
  return <span className={s.mono}>{mono ?? "·"}</span>;
}

export function RunMap({ sc, i, p }: { sc: Scenario; i: number; p: number }) {
  const nodes = useMemo(() => place(sc), [sc]);
  const all = useMemo(() => wires(sc, nodes), [sc, nodes]);
  const st = sc.stages[i];
  const done = new Set(arrived(sc, i, p).map((m) => [m.from, m.to].sort().join("~")));

  // Moves in flight now, with their progress along the wire.
  const flying = st.moves
    .map((mv, k) => {
      const [a, b] = win(st, k);
      return { mv, k, q: ease(span(p, a, b)), raw: p >= a && p < b, hit: p >= b && p < b + 0.14, w: wire(nodes, mv.from, mv.to) };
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
    <div className={s.map} aria-hidden="true" data-finished={finished || undefined}>
      <p className={s.cap} style={{ "--x": 12 } as V}>Events and people</p>
      <p className={s.cap} style={{ "--x": 46 } as V}>Agents · run {sc.runId}</p>
      <p className={s.cap} style={{ "--x": 84 } as V}>Your systems</p>
      <div className={s.hub} />

      {(["d", "m"] as const).map((lay) => (
        <svg key={lay} className={s.wires} data-lay={lay} viewBox="0 0 100 100" preserveAspectRatio="none">
          {all.map((w) => (
            <path key={w.key} d={path(w[lay])} data-on={done.has(w.key) || undefined} />
          ))}
          {flying.map((f) =>
            f.raw && f.w ? (
              <path key={`f${f.k}`} d={path(f.w[lay])} data-live={f.mv.kind} pathLength={100} strokeDasharray={`${(f.q * 100).toFixed(2)} 100`} />
            ) : null,
          )}
        </svg>
      ))}

      {nodes.map((n) => {
        const isAgent = n.role === "agent";
        const working = isAgent && n.id === st.agent && !finished;
        let state = touched.has(n.id) ? "used" : "idle";
        if (live.has(n.id) || working) state = "live";
        if (n.role === "person") state = waiting ? "wait" : approved ? "ok" : touched.has(n.id) ? "used" : "idle";
        if (finished && touched.has(n.id)) state = n.role === "person" ? "ok" : "done";
        return (
          <div
            key={n.id}
            className={s.node}
            data-role={n.role}
            data-state={state}
            data-hit={hits.has(n.id) || undefined}
            style={{ "--x": n.d.x, "--y": n.d.y, "--mx": n.m.x, "--my": n.m.y } as V}
          >
            {isAgent ? <span className={s.agentDot} /> : <Mark logo={n.logo} mono={n.mono} initials={n.initials} />}
            <span className={s.nodeName}>
              <span className={s.long}>{n.name}</span>
              <span className={s.short}>{n.short ?? n.name}</span>
            </span>
            {working ? <span className={s.working} /> : null}
            {n.role === "tool" && uses.get(n.id) ? <span className={s.uses}>{uses.get(n.id)}</span> : null}
            {n.role === "person" && waiting ? <span className={s.nodeTag}>Waiting</span> : null}
            {n.role === "person" && approved && !waiting ? <span className={s.nodeTag} data-ok="">Approved</span> : null}
          </div>
        );
      })}

      {flying.map((f) => {
        if (!f.raw || !f.w) return null;
        const d = at(f.w.d, f.q);
        const m = at(f.w.m, f.q);
        return (
          <div key={`p${f.k}`} className={s.pkt} data-kind={f.mv.kind} style={{ "--x": d.x, "--y": d.y, "--mx": m.x, "--my": m.y, opacity: Math.min(1, f.q / 0.06, (1 - f.q) / 0.1).toFixed(3) } as V}>
            <i />
            {f.mv.label}
          </div>
        );
      })}
    </div>
  );
}
