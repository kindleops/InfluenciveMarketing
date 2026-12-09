"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { LABEL_TEXT, NODE_KIND_TEXT, type BlueprintEdge, type BlueprintNode, type NodeKind } from "./blueprintModel";
import s from "./ArchitectureCanvas.module.css";

/**
 * An explorable architecture: systems, agents, workflows, data stores and the
 * people who approve or own work, laid out in layers with their connections.
 *
 *   Keyboard   Tab into the canvas, arrows move between nodes (left/right
 *              across layers, up/down within a layer), Enter/Space selects,
 *              Escape clears. Connected nodes are listed as buttons.
 *   Fallback   "List" shows the same graph as nested lists.
 *   Motion     only a highlight transition, removed under reduced motion.
 *
 * Layout is deterministic (no physics), so the same blueprint always draws
 * the same picture; narrow screens stack the layers vertically.
 */
const LAYERS: { kinds: NodeKind[]; label: string }[] = [
  { kinds: ["human", "interface"], label: "People and interfaces" },
  { kinds: ["workflow", "agent"], label: "Workflows and agents" },
  { kinds: ["system", "integration"], label: "Systems and integrations" },
  { kinds: ["datastore"], label: "Data" },
];

const GLYPH: Record<NodeKind, string> = {
  human: "M-5 3a5 5 0 0 1 10 0M0-6.5a3 3 0 1 0 0.01 0",
  interface: "M-6-4.5h12v9h-12zM-6-1.5h12",
  workflow: "M-6-3h4v6h-4zM2-3h4v6h-4zM-2 0h4",
  agent: "M0-6l5.2 3v6L0 6l-5.2-3v-6z",
  system: "M-6-5h12v4h-12zM-6 1h12v4h-12z",
  integration: "M-6 0h3M3 0h3M-3-3h6v6h-6z",
  datastore: "M-5.5-3.5a5.5 2 0 1 0 11 0a5.5 2 0 1 0-11 0v7a5.5 2 0 0 0 11 0v-7",
};

type Placed = BlueprintNode & { x: number; y: number; layer: number; row: number };

function layout(nodes: BlueprintNode[], vertical: boolean) {
  const layers = LAYERS.map((l) => nodes.filter((n) => l.kinds.includes(n.kind)));
  const used = layers.map((l, i) => ({ l, i })).filter((x) => x.l.length);
  // Vertical (phone) layout leaves a right-hand gutter for the connector curves.
  const NW = vertical ? 262 : 210;
  const NH = 58;
  const gapMain = vertical ? 64 : 76;
  const gapCross = vertical ? 14 : 22;
  const placed: Placed[] = [];
  const maxRows = Math.max(1, ...used.map((x) => x.l.length));
  if (!vertical) {
    const width = used.length * NW + (used.length - 1) * gapMain + 48;
    const height = maxRows * NH + (maxRows - 1) * gapCross + 72;
    used.forEach(({ l, i }, col) => {
      const colH = l.length * NH + (l.length - 1) * gapCross;
      l.forEach((n, row) => placed.push({ ...n, layer: i, row, x: 24 + col * (NW + gapMain), y: 48 + (height - 72 - colH) / 2 + row * (NH + gapCross) }));
    });
    return { placed, width, height, NW, NH, heads: used.map(({ i }, col) => ({ label: LAYERS[i].label, x: 24 + col * (NW + gapMain), y: 22 })) };
  }
  // Vertical: each layer a band of stacked nodes.
  const width = 24 + NW + 100;
  let y = 20;
  const heads: { label: string; x: number; y: number }[] = [];
  used.forEach(({ l, i }) => {
    heads.push({ label: LAYERS[i].label, x: 20, y: y + 14 });
    y += 28;
    l.forEach((n, row) => {
      placed.push({ ...n, layer: i, row, x: 20, y });
      y += NH + gapCross;
    });
    y += gapMain - gapCross;
  });
  return { placed, width, height: y, NW, NH, heads };
}

export function ArchitectureCanvas({ nodes, edges, caption }: { nodes: BlueprintNode[]; edges: BlueprintEdge[]; caption: string }) {
  const uid = useId().replace(/:/g, "");
  const wrap = useRef<HTMLDivElement>(null);
  const [vertical, setVertical] = useState(false);
  const [view, setView] = useState<"canvas" | "list">("canvas");
  const [active, setActive] = useState<string | null>(null);
  const [focusId, setFocusId] = useState<string | null>(nodes[0]?.id ?? null);
  const refs = useRef(new Map<string, SVGGElement>());

  useEffect(() => {
    const el = wrap.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setVertical(e.contentRect.width < 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const L = useMemo(() => layout(nodes, vertical), [nodes, vertical]);
  const byId = useMemo(() => new Map(L.placed.map((n) => [n.id, n])), [L]);
  const neighbours = (idv: string) => ({
    out: edges.filter((e) => e.from === idv).map((e) => ({ edge: e, node: byId.get(e.to) })).filter((x) => x.node),
    in: edges.filter((e) => e.to === idv).map((e) => ({ edge: e, node: byId.get(e.from) })).filter((x) => x.node),
  });
  const sel = active ? byId.get(active) : null;
  const linked = new Set(active ? [active, ...edges.filter((e) => e.from === active || e.to === active).flatMap((e) => [e.from, e.to])] : []);

  const go = (idv: string | undefined | null, select = false) => {
    if (!idv) return;
    setFocusId(idv);
    if (select) setActive(idv);
    requestAnimationFrame(() => refs.current.get(idv)?.focus());
  };

  const onKey = (e: KeyboardEvent<SVGGElement>, n: Placed) => {
    const layerNodes = (layer: number) => L.placed.filter((p) => p.layer === layer);
    const layersUsed = [...new Set(L.placed.map((p) => p.layer))];
    const li = layersUsed.indexOf(n.layer);
    const across = (dir: 1 | -1) => {
      const target = layersUsed[li + dir];
      if (target === undefined) return;
      const list = layerNodes(target);
      go(list[Math.min(n.row, list.length - 1)]?.id);
    };
    const within = (dir: 1 | -1) => go(layerNodes(n.layer)[n.row + dir]?.id);
    const k = e.key;
    const next = vertical ? "ArrowDown" : "ArrowRight";
    const prev = vertical ? "ArrowUp" : "ArrowLeft";
    if (k === "Enter" || k === " ") setActive(active === n.id ? null : n.id);
    else if (k === "Escape") setActive(null);
    else if (k === next) {
      if (!vertical) across(1);
      else if (n.row + 1 < layerNodes(n.layer).length) within(1);
      else across(1);
    } else if (k === prev) {
      if (!vertical) across(-1);
      else if (n.row > 0) within(-1);
      else across(-1);
    } else if (!vertical && k === "ArrowDown") within(1);
    else if (!vertical && k === "ArrowUp") within(-1);
    else if (k === "Home") go(L.placed[0]?.id);
    else if (k === "End") go(L.placed[L.placed.length - 1]?.id);
    else return;
    e.preventDefault();
  };

  const path = (a: Placed, b: Placed) => {
    if (vertical) {
      const x1 = a.x + L.NW, y1 = a.y + L.NH / 2, x2 = b.x + L.NW, y2 = b.y + L.NH / 2;
      const bend = 26 + Math.min(60, Math.abs(y2 - y1) / 6);
      return `M${x1} ${y1} C${x1 + bend} ${y1}, ${x2 + bend} ${y2}, ${x2} ${y2}`;
    }
    const forward = b.x >= a.x;
    const x1 = forward ? a.x + L.NW : a.x, y1 = a.y + L.NH / 2, x2 = forward ? b.x : b.x + L.NW, y2 = b.y + L.NH / 2;
    if (a.layer === b.layer) {
      const xo = a.x + L.NW, bend = 40;
      return `M${xo} ${y1} C${xo + bend} ${y1}, ${xo + bend} ${y2}, ${xo} ${y2}`;
    }
    const mid = (x1 + x2) / 2;
    return `M${x1} ${y1} C${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
  };

  if (!nodes.length) return <p className={s.empty}>No components to draw.</p>;

  return (
    <figure className={s.canvas} ref={wrap} aria-labelledby={`${uid}-cap`}>
      <div className={s.bar}>
        <figcaption id={`${uid}-cap`} className={s.caption}>
          {caption}
        </figcaption>
        <div className={s.toggle} role="group" aria-label="Architecture view">
          <button type="button" aria-pressed={view === "canvas"} onClick={() => setView("canvas")}>
            Canvas
          </button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
            List
          </button>
        </div>
      </div>

      {view === "canvas" ? (
        <div className={s.stage} data-vertical={vertical || undefined}>
          <svg viewBox={`0 0 ${L.width} ${L.height}`} className={s.svg} role="group" aria-label={`${caption}: ${nodes.length} components, ${edges.length} connections. Use the arrow keys to move between components and Enter to inspect one.`}>
            <defs>
              <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" className={s.arrowHead} />
              </marker>
            </defs>
            {L.heads.map((h) => (
              <text key={h.label} x={h.x} y={h.y} className={s.layerHead} aria-hidden="true">
                {h.label.toUpperCase()}
              </text>
            ))}
            <g aria-hidden="true">
              {edges.map((e, i) => {
                const a = byId.get(e.from);
                const b = byId.get(e.to);
                if (!a || !b) return null;
                const on = active ? e.from === active || e.to === active : false;
                return (
                  <path key={i} d={path(a, b)} className={s.edge} data-on={on || undefined} data-dim={(active && !on) || undefined} markerEnd={`url(#${uid}-arrow)`}>
                    <title>{`${a.name} → ${b.name}: ${e.label}`}</title>
                  </path>
                );
              })}
            </g>
            {L.placed.map((n) => {
              const dim = active ? !linked.has(n.id) : false;
              return (
                <g
                  key={n.id}
                  ref={(el) => {
                    if (el) refs.current.set(n.id, el);
                    else refs.current.delete(n.id);
                  }}
                  transform={`translate(${n.x} ${n.y})`}
                  className={s.node}
                  data-kind={n.kind}
                  data-active={active === n.id || undefined}
                  data-dim={dim || undefined}
                  tabIndex={focusId === n.id ? 0 : -1}
                  role="button"
                  aria-pressed={active === n.id}
                  aria-label={`${n.name}. ${NODE_KIND_TEXT[n.kind]}, ${LABEL_TEXT[n.label]}. ${n.purpose}`}
                  onClick={() => {
                    setFocusId(n.id);
                    setActive(active === n.id ? null : n.id);
                  }}
                  onKeyDown={(e) => onKey(e, n)}
                  onFocus={() => setFocusId(n.id)}
                >
                  <rect width={L.NW} height={L.NH} rx="10" className={s.box} />
                  <g transform="translate(22 29)" className={s.glyph} aria-hidden="true">
                    <circle r="13" className={s.glyphBg} />
                    <path d={GLYPH[n.kind]} />
                  </g>
                  <text x="44" y="25" className={s.name}>
                    {n.name.length > (vertical ? 28 : 22) ? `${n.name.slice(0, vertical ? 27 : 21)}…` : n.name}
                  </text>
                  <text x="44" y="43" className={s.kind}>
                    {NODE_KIND_TEXT[n.kind]}
                    {n.label === "assumption" || n.label === "unknown" ? ` · ${LABEL_TEXT[n.label]}` : ""}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      ) : (
        <ul className={s.list}>
          {L.placed.map((n) => {
            const nb = neighbours(n.id);
            return (
              <li key={n.id}>
                <p>
                  <b>{n.name}</b> <span className={s.kindTag}>{NODE_KIND_TEXT[n.kind]}</span> <span className={s.labelTag} data-label={n.label}>{LABEL_TEXT[n.label]}</span>
                </p>
                <p className={s.purpose}>{n.purpose}</p>
                {(nb.out.length > 0 || nb.in.length > 0) && (
                  <ul className={s.links}>
                    {nb.out.map(({ edge, node }, i) => (
                      <li key={`o${i}`}>→ {node!.name} <span>({edge.label})</span></li>
                    ))}
                    {nb.in.map(({ edge, node }, i) => (
                      <li key={`i${i}`}>← from {node!.name} <span>({edge.label})</span></li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className={s.inspector} aria-live="polite">
        {sel && view === "canvas" ? (
          <>
            <p className={s.inspTitle}>
              <b>{sel.name}</b> <span className={s.kindTag}>{NODE_KIND_TEXT[sel.kind]}</span> <span className={s.labelTag} data-label={sel.label}>{LABEL_TEXT[sel.label]}</span>
            </p>
            <p className={s.purpose}>{sel.purpose}</p>
            {(() => {
              const nb = neighbours(sel.id);
              if (!nb.out.length && !nb.in.length) return <p className={s.muted}>No connections drawn.</p>;
              return (
                <ul className={s.jump}>
                  {nb.out.map(({ edge, node }, i) => (
                    <li key={`o${i}`}>
                      <button type="button" onClick={() => go(node!.id, true)}>
                        → {node!.name}
                      </button>
                      <span>{edge.label}</span>
                    </li>
                  ))}
                  {nb.in.map(({ edge, node }, i) => (
                    <li key={`i${i}`}>
                      <button type="button" onClick={() => go(node!.id, true)}>
                        ← {node!.name}
                      </button>
                      <span>{edge.label}</span>
                    </li>
                  ))}
                </ul>
              );
            })()}
          </>
        ) : view === "canvas" ? (
          <p className={s.muted}>Select a component to see what it does and what it connects to.</p>
        ) : null}
      </div>
    </figure>
  );
}
