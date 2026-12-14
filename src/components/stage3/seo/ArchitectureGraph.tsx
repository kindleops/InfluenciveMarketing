"use client";

import type { CSSProperties, KeyboardEvent } from "react";
import { codeOf, issuesAt, isHtml, ISSUE, ORPHAN, shortLabel, STATE, stateOf, U, type Fx, type Graph, type IssueId, type Tone } from "./model";
import s from "./workbench.module.css";

/* Site architecture drawn left to right by click depth: the crawl tree
   preserved from the original page, extended with link equity (edge weight
   and node bar), redirect chains, canonical arcs and the sitemap-only column
   where an orphan sits until a fix links it in. */

export const VB_W = 1010;
export const VB_H = 520;
const COLX = [16, 98, 272, 566];
const SITEMAP_X = 800;
const ROW_Y: Record<number, number> = {
  0: 263, 1: 110, 2: 257, 3: 377, 4: 456,
  5: 56, 6: 83, 7: 110, 8: 137, 9: 203, 10: 230, 11: 257, 12: 284, 13: 311,
  14: 350, 15: 377, 16: 404, 17: 443, 18: 470,
  19: 404, 20: 350, 21: 323, 22: 470, [ORPHAN]: 164,
};
const H = 22;
export const pillW = (k: number) => Math.round(30 + shortLabel(k).length * 6.05);

export function posOf(k: number, g: Graph): [number, number] {
  const d = g.depth[k];
  if (k === 19 || k === 21) return [COLX[3], ROW_Y[k]];
  if (d == null) return [SITEMAP_X, ROW_Y[k]];
  return [COLX[Math.min(3, d)], ROW_Y[k]];
}

export const toneOf = (k: number, fx: Fx): Tone => STATE[stateOf(k, fx)].tone;

export function Glyph({ tone, x, y, code }: { tone: Tone; x: number; y: number; code: number }) {
  if (code === 404 || tone === "err") return <path className={s.gErr} d={`M${x - 3.2} ${y - 3.2} l6.4 6.4 M${x + 3.2} ${y - 3.2} l-6.4 6.4`} />;
  if (code === 301) return <path className={s.gIdle} d={`M${x - 4} ${y} h7 m-3 -3 l3 3 l-3 3`} />;
  if (tone === "warn") return <path className={s.gWarn} d={`M${x} ${y - 4.2} L${x + 4.4} ${y + 3.4} H${x - 4.4} Z`} />;
  if (tone === "idle") return <circle className={s.gIdleRing} cx={x} cy={y} r={3.4} />;
  return <circle className={s.gOk} cx={x} cy={y} r={3.6} />;
}

type Props = {
  g: Graph;
  fx: Fx;
  crawled: number;
  sel: number;
  onSelect: (k: number) => void;
  onOpen: (k: number) => void;
  lens: IssueId | null;
  overlays: { equity: boolean; redirects: boolean; canonicals: boolean };
  checking: boolean;
  changed: Set<number>;
  label: string;
};

export function ArchitectureGraph({ g, fx, crawled, sel, onSelect, onOpen, lens, overlays, checking, changed, label }: Props) {
  const seen = (k: number) => k < crawled;
  // Discovery: a URL appears once a fetched page links to it (or the sitemap
  // names it), so the tree grows outward from the home page as it is crawled.
  const found = (k: number) => {
    const par = U[k].par;
    return seen(k) || k === 0 || k === ORPHAN || (par != null && seen(par));
  };
  const lensSet = lens ? new Set(ISSUE[lens].urls.map(([n]) => n)) : null;
  const pos = U.map((_, k) => posOf(k, g));

  // Tree edges: links that step exactly one level deeper.
  const tree = g.links.filter(([a, b]) => {
    const da = g.depth[a], db = g.depth[b];
    if (da == null || db == null) return false;
    if (b === 19 || b === 21) return da === 2;
    return db === da + 1;
  });

  const order = U.map((_, k) => k).sort((a, b) => pos[a][0] - pos[b][0] || pos[a][1] - pos[b][1]);
  // One node is always the tab stop: the selection once fetched, otherwise the first fetched URL.
  const fetched = order.filter(seen);
  const tabStop = seen(sel) ? sel : (fetched[0] ?? -1);
  const onKey = (e: KeyboardEvent, k: number) => {
    // Arrows move between fetched URLs only; queued ones are skipped.
    const at = fetched.indexOf(k);
    let next: number | null = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = fetched[Math.min(fetched.length - 1, at + 1)];
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = fetched[Math.max(0, at - 1)];
    if (e.key === "Home") next = fetched[0];
    if (e.key === "End") next = fetched[fetched.length - 1];
    if (next != null) {
      e.preventDefault();
      if (next === k) return;
      onSelect(next);
      requestAnimationFrame(() => (document.querySelector(`[data-node="${next}"]`) as SVGGElement | null)?.focus());
    }
    if (e.key === "Enter") {
      e.preventDefault();
      onOpen(k);
    }
    if (e.key === " ") {
      e.preventDefault();
      onSelect(k);
    }
  };

  const edgePath = (a: number, b: number) => {
    const [x1, y1] = pos[a], [x2, y2] = pos[b];
    const sx = x1 + pillW(a), mx = (sx + x2) / 2;
    return `M${sx} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`;
  };

  const redirectArcs: [number, number][] = [];
  if (seen(19)) redirectArcs.push([19, 5]);
  if (fx.broken && seen(21)) redirectArcs.push([21, ORPHAN]);

  return (
    <svg className={s.graph} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="xMidYMid meet" role="group" aria-label={label} data-checking={checking ? "" : undefined}>
      <defs>
        <marker id="seo-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L8 4 L0 8 z" className={s.arrowHead} />
        </marker>
        <marker id="seo-arrow-c" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0 0 L8 4 L0 8 z" className={s.arrowHeadC} />
        </marker>
        <linearGradient id="seo-scan" x1="0" x2="1">
          <stop offset="0" stopColor="var(--seo-green)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--seo-green)" stopOpacity="0.16" />
        </linearGradient>
      </defs>

      {/* Columns */}
      {[...COLX, SITEMAP_X].map((x, c) => (
        <g key={x} className={s.col}>
          <line x1={x - 6} x2={x - 6} y1={30} y2={VB_H - 8} />
          <text x={x - 6} y={18}>{c < 4 ? `Depth ${c}` : "Sitemap only"}</text>
        </g>
      ))}

      {/* Tree edges, weighted by the equity each link carries */}
      <g className={s.edges}>
        {tree.map(([a, b]) => {
          const share = g.eq[a] / Math.max(1, g.outl[a]);
          const to = codeOf(b, fx);
          const known = seen(a);
          if (!known) return null;
          return (
            <path
              key={`${a}-${b}`}
              d={edgePath(a, b)}
              className={s.edge}
              data-kind={to === 404 ? "err" : to === 301 ? "redir" : undefined}
              data-queued={!seen(b) ? "" : undefined}
              data-dim={lensSet && !(lensSet.has(a) || lensSet.has(b)) ? "" : undefined}
              style={{ strokeWidth: overlays.equity ? Math.min(3.4, 0.7 + share * 0.7) : 1 } as CSSProperties}
            />
          );
        })}
      </g>

      {/* Equity flowing along healthy links */}
      {overlays.equity && (
        <g aria-hidden="true">
          {tree.filter(([a, b]) => seen(b) && codeOf(b, fx) === 200 && !(lensSet && !(lensSet.has(a) || lensSet.has(b)))).map(([a, b]) => (
            <path key={`f${a}-${b}`} d={edgePath(a, b)} className={s.flow} style={{ strokeWidth: Math.min(2.4, 0.9 + (g.eq[a] / Math.max(1, g.outl[a])) * 0.4), animationDelay: `${-((a * 7 + b * 3) % 28) / 10}s` }} />
          ))}
        </g>
      )}

      {/* Redirect hops */}
      {overlays.redirects &&
        redirectArcs.map(([a, b]) => {
          const [x1, y1] = pos[a], [x2, y2] = pos[b];
          const ex = x2 + pillW(b) + 4;
          const d = `M${x1 + 10} ${y1 - H / 2} C${x1 - 30} ${y1 - 120} ${ex + 70} ${y2 + 10} ${ex} ${y2 + 3}`;
          return (
            <g key={`r${a}`} className={s.redirect}>
              <path d={d} markerEnd="url(#seo-arrow)" />
              <text x={(x1 + ex) / 2 + 26} y={(y1 + y2) / 2 + 12}>301</text>
            </g>
          );
        })}

      {/* Canonical declarations that point away from the page */}
      {overlays.canonicals && !fx.canonical && (
        <g className={s.canon}>
          {seen(19) && (
            <g>
              <path d={`M${pos[5][0] + pillW(5) + 4} ${pos[5][1] - 4} C${pos[5][0] + 330} ${pos[5][1] - 40} ${pos[19][0] + 150} ${pos[19][1] - 160} ${pos[19][0] + 60} ${pos[19][1] - H / 2 - 2}`} markerEnd="url(#seo-arrow-c)" />
              <text x={pos[5][0] + 236} y={pos[5][1] - 14}>canonical → /services/hvac/</text>
            </g>
          )}
          {seen(13) && (
            <g>
              <path d={`M${pos[13][0] + pillW(13) + 4} ${pos[13][1]} C${pos[13][0] + pillW(13) + 60} ${pos[13][1] - 10} ${pos[9][0] + pillW(9) + 60} ${pos[9][1] + 10} ${pos[9][0] + pillW(9) + 6} ${pos[9][1]}`} markerEnd="url(#seo-arrow-c)" />
              <text x={pos[13][0] + pillW(13) + 46} y={(pos[13][1] + pos[9][1]) / 2 + 3}>canonical</text>
            </g>
          )}
          {seen(18) && (
            <g>
              <path d={`M${pos[18][0] + pillW(18) + 4} ${pos[18][1]} C${pos[18][0] + pillW(18) + 50} ${pos[18][1]} ${COLX[3] - 50} 443 ${COLX[3]} 443`} markerEnd="url(#seo-arrow-c)" />
              <g className={s.ghost}>
                <rect x={COLX[3]} y={443 - H / 2} width={176} height={H} rx={6} />
                <text x={COLX[3] + 10} y={443 + 4}>http://…/compliance-portal</text>
                <path d={`M${COLX[3] + 180} 443 H${SITEMAP_X - 6}`} markerEnd="url(#seo-arrow-c)" />
                <text className={s.hopTag} x={COLX[3] + 190} y={437}>301</text>
                <rect x={SITEMAP_X} y={443 - H / 2} width={182} height={H} rx={6} />
                <text x={SITEMAP_X + 10} y={443 + 4}>https://…/compliance-portal</text>
                <text className={s.hopTag} x={SITEMAP_X + 10} y={443 + 24}>301 → back to the trailing-slash URL</text>
              </g>
            </g>
          )}
        </g>
      )}

      {/* Nodes */}
      {U.map((x, k) => {
        const [nx, ny] = pos[k];
        const w = pillW(k);
        const known = seen(k);
        const code = codeOf(k, fx);
        const tone = toneOf(k, fx);
        const open = known ? issuesAt(k, fx) : [];
        const sev = open.some((i) => i.severity === "err") ? "err" : "warn";
        const eqW = isHtml(k, fx) ? Math.max(2, ((w - 18) * g.eq[k]) / 100) : 0;
        const frontier = k === crawled - 1 && crawled < U.length;
        return (
          <g
            key={x.p}
            data-node={k}
            className={s.node}
            style={{ transform: `translate(${nx}px, ${ny}px)`, "--scan-delay": `${(nx / VB_W) * 2.2}s` } as CSSProperties}
            role="button"
            tabIndex={k === tabStop ? 0 : -1}
            aria-pressed={sel === k}
            aria-label={`${x.p}, ${known ? `HTTP ${code}, ${STATE[stateOf(k, fx)].short}, link equity ${g.eq[k]}, ${open.length} open issue${open.length === 1 ? "" : "s"}` : "discovered, not fetched yet"}`}
            aria-disabled={!known}
            data-queued={!known ? "" : undefined}
            data-unfound={!found(k) ? "" : undefined}
            data-sel={sel === k ? "" : undefined}
            data-tone={tone}
            data-frontier={frontier ? "" : undefined}
            data-dim={lensSet && !lensSet.has(k) ? "" : undefined}
            data-changed={changed.has(k) ? "" : undefined}
            data-orphan={k === ORPHAN && g.inl[k] === 0 ? "" : undefined}
            onClick={() => known && onSelect(k)}
            onDoubleClick={() => known && onOpen(k)}
            onKeyDown={(e) => onKey(e, k)}
          >
            <title>{x.p}</title>
            <rect className={s.hit} x={-6} y={-H / 2 - 5} width={w + 26} height={H + 10} rx={8} />
            {changed.has(k) && <rect className={s.changedHalo} x={-4} y={-H / 2 - 4} width={w + 8} height={H + 8} rx={9} />}
            <rect className={s.pill} x={0} y={-H / 2} width={w} height={H} rx={6} />
            {known && <Glyph tone={tone} code={code} x={12} y={0} />}
            <text className={s.pathText} x={23} y={4}>{shortLabel(k)}</text>
            {known && overlays.equity && eqW > 0 && <rect className={s.eqBar} x={9} y={H / 2 - 3.5} width={eqW} height={1.6} rx={0.8} />}
            {open.length > 0 && (
              <g className={s.badge} data-sev={sev} transform={`translate(${w + 9}, 0)`}>
                <circle r={7.5} />
                <text y={3.6}>{open.length}</text>
              </g>
            )}
            {frontier && <rect className={s.frontier} x={-3} y={-H / 2 - 3} width={w + 6} height={H + 6} rx={8} />}
          </g>
        );
      })}

      {checking && <rect className={s.scan} x={-160} y={28} width={160} height={VB_H - 36} fill="url(#seo-scan)" />}
    </svg>
  );
}
