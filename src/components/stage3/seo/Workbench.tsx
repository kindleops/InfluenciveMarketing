"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArchitectureGraph } from "./ArchitectureGraph";
import { Intelligence } from "./Intelligence";
import { Diagnosis, Inspector, Outline } from "./Panels";
import { Remediation, type Phase } from "./Remediation";
import { codeOf, graphOf, health, HOST, ISSUES, NONE, ORPHAN, stateOf, U, type Fx, type Graph, type IssueId } from "./model";
import s from "./workbench.module.css";

/* The audit workspace. Server-rendered with the crawl complete, so it reads
   in full without JavaScript. With JavaScript (and motion allowed) it rewinds
   to the home page and crawls live: each URL appears when a fetched page
   links to it, the inspector follows the crawler, and the finished crawl
   settles on the canonical conflict. Then the visitor can inspect, diagnose,
   read the query data and ship fixes that a re-crawl verifies. */

type View = "architecture" | "diagnosis" | "intelligence" | "remediation";
const VIEWS: { id: View; label: string; short: string }[] = [
  { id: "architecture", label: "Architecture", short: "Map" },
  { id: "diagnosis", label: "Diagnosis", short: "Diagnose" },
  { id: "intelligence", label: "Search intelligence", short: "Queries" },
  { id: "remediation", label: "Remediation", short: "Fix" },
];
const START = 1;
const INITIAL_STAGED: Fx = { ...NONE, canonical: true, orphan: true, broken: true };

function affectedBy(fx: Fx): number[] {
  const set = new Set<number>();
  for (const i of ISSUES) if (fx[i.id]) i.urls.forEach(([k]) => set.add(k));
  if (fx.broken || fx.orphan) [19, 21, ORPHAN, 5].forEach((k) => set.add(k));
  if (fx.canonical) [5, 13, 18].forEach((k) => set.add(k));
  return [...set];
}

export default function Workbench() {
  const [crawled, setCrawled] = useState(U.length);
  // Until the visitor picks a URL, the inspector follows the crawler.
  const [picked, setPicked] = useState(false);
  const [view, setView] = useState<View>("architecture");
  const [sel, setSel] = useState(5);
  const [lens, setLens] = useState<IssueId | null>(null);
  const [overlays, setOverlays] = useState({ equity: true, redirects: true, canonicals: true });
  const [staged, setStaged] = useState<Fx>(INITIAL_STAGED);
  const [live, setLive] = useState<Fx>(NONE);
  const [phase, setPhase] = useState<Phase>("idle");
  const [focus, setFocus] = useState<IssueId>("canonical");
  const [before, setBefore] = useState<Fx | null>(null);
  const [sheet, setSheet] = useState(false);
  const [q, setQ] = useState(1);
  const reduced = useRef(false);
  // Crawl and deploy run on separate clocks, so neither can cancel the other's steps.
  const crawlTimers = useRef<number[]>([]);
  const deployTimers = useRef<number[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);

  const g = useMemo(() => graphOf(live), [live]);

  // Live crawl: continue from the server-rendered mid-crawl state.
  const runCrawl = useCallback((from: number) => {
    crawlTimers.current.forEach(clearTimeout);
    crawlTimers.current = [];
    if (reduced.current) {
      setCrawled(U.length);
      return;
    }
    setCrawled(from);
    // An accelerating clock: the first fetches are read slowly enough to follow,
    // then the crawler speeds up as the queue fills, about five seconds in all.
    let at = 0;
    for (let k = from + 1; k <= U.length; k++) {
      at += Math.max(110, 420 - (k - from - 1) * 22);
      crawlTimers.current.push(window.setTimeout(() => setCrawled(k), at));
    }
  }, []);

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Rewind the server-rendered complete crawl to the home page; the crawl
    // then plays once on screen. Until hydration the graph is hidden by CSS
    // (scripting: enabled), so the finished map never flashes first.
    if (!reduced.current) setCrawled(START);
    // Hydrated: let CSS show the graph. Set once on the DOM; React never
    // re-adds it because the prop below does not change.
    rootRef.current?.removeAttribute("data-boot");
    const el = rootRef.current;
    let started = false;
    let inView = false;
    // Ambient equity flow runs only while the workspace is on screen and the tab is visible.
    const sync = () => {
      if (el) el.toggleAttribute("data-live", inView && !document.hidden);
    };
    const io = new IntersectionObserver((entries) => {
      inView = entries.some((e) => e.isIntersecting);
      sync();
      if (!started && inView) {
        started = true;
        runCrawl(START);
      }
    }, { threshold: 0.15 });
    if (el) io.observe(el);
    document.addEventListener("visibilitychange", sync);
    const crawlT = crawlTimers;
    const deployT = deployTimers;
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      // Read the arrays at unmount: runCrawl and deploy replace them.
      crawlT.current.forEach(clearTimeout);
      deployT.current.forEach(clearTimeout);
    };
  }, [runCrawl]);

  const select = (k: number) => {
    setSel(k);
    setPicked(true);
    setSheet(true);
  };
  const openDiagnosis = useCallback((k: number) => {
    setSel(k);
    setSheet(false);
    setView("diagnosis");
  }, []);
  const toggleStage = useCallback((id: IssueId) => {
    if (live[id]) return;
    setStaged((st) => ({ ...st, [id]: !st[id] }));
    setFocus(id);
  }, [live]);
  const diagnoseSel = useCallback(() => openDiagnosis(sel), [openDiagnosis, sel]);
  const goFix = (id: IssueId) => {
    setFocus(id);
    setView("remediation");
  };

  const clearDeploy = () => {
    deployTimers.current.forEach(clearTimeout);
    deployTimers.current = [];
  };
  const deploy = () => {
    clearDeploy();
    const next: Fx = { ...live };
    ISSUES.forEach((i) => staged[i.id] && (next[i.id] = true));
    setBefore(live);
    setPhase("deploying");
    setLens(null);
    const step = reduced.current ? 1 : 900;
    deployTimers.current.push(window.setTimeout(() => setPhase("recrawl"), step));
    deployTimers.current.push(window.setTimeout(() => {
      setLive(next);
      setPhase("verified");
    }, reduced.current ? 2 : step + 2400));
  };
  const revert = () => {
    clearDeploy();
    setLive(NONE);
    setBefore(null);
    setPhase("idle");
  };

  const changed = useMemo(() => {
    if (!before || phase !== "verified") return new Set<number>();
    const gb = graphOf(before);
    return new Set(U.map((_, k) => k).filter((k) => stateOf(k, before) !== stateOf(k, live) || gb.depth[k] !== g.depth[k] || gb.inl[k] !== g.inl[k] || codeOf(k, before) !== codeOf(k, live) || affectedBy(live).includes(k) && !affectedBy(before).includes(k)));
  }, [before, live, g, phase]);

  const verification = useMemo(() => {
    if (!before || phase !== "verified") return null;
    const a = health(before).rows, b = health(live).rows;
    return a.map(([label, v], j) => ({ label, before: v, after: b[j][1] }));
  }, [before, live, phase]);

  const done = crawled >= U.length;
  const following = !done && !picked && crawled > 0;
  const openIssues = ISSUES.filter((i) => !live[i.id]);
  const nStaged = ISSUES.filter((i) => staged[i.id] && !live[i.id]).length;
  const log = U.slice(Math.max(0, crawled - 4), crawled).reverse();
  const checking = phase === "recrawl";
  const busy = phase === "deploying" || checking;
  // One line per milestone (start and finish), never per fetched URL. Deploy phases speak in Remediation.
  const crawlNews = done ? `Crawl complete: ${U.length} URLs fetched.` : "Crawling the site.";
  const graphLabel = `Site architecture of ${HOST}: ${Math.min(crawled, U.length)} of 24 URLs fetched, columns by click depth. Use arrow keys to move between URLs, Enter to open the diagnosis.`;

  return (
    <div className={s.app} ref={rootRef} data-view={view} data-boot="" aria-label="Search audit workspace, example data" role="region">
      {/* Application bar */}
      <div className={s.bar}>
        <div className={s.property}>
          <span className={s.fav} aria-hidden="true">N</span>
          <span className={s.propText}>
            <span className={s.propHost}>{HOST}</span>
            <span className={s.propMeta}>Fictional property · example data</span>
          </span>
        </div>
        <nav className={s.views} aria-label="Workspace views">
          {VIEWS.map((v) => (
            <button key={v.id} type="button" aria-current={view === v.id ? "page" : undefined} onClick={() => { setView(v.id); setSheet(false); }}>
              <span className={s.vLong}>{v.label}</span>
              <span className={s.vShort}>{v.short}</span>
              {v.id === "remediation" && nStaged > 0 && <span className={s.vCount}>{nStaged}</span>}
            </button>
          ))}
        </nav>
        <div className={s.crawlState}>
          <span className={s.crawlRing} data-done={done ? "" : undefined} style={{ "--p": crawled / U.length } as React.CSSProperties} aria-hidden="true" />
          <span className={s.crawlText}>
            <b className={s.num}>{checking ? "Re-crawling" : done ? `${U.length} URLs` : `${crawled} / ${U.length}`}</b>
            <span>{checking ? "affected branch" : done ? (phase === "verified" ? "re-crawl verified" : "crawl complete") : "crawling…"}</span>
          </span>
          <button type="button" className={s.recrawl} onClick={() => runCrawl(1)} disabled={!done || busy}>Crawl again</button>
        </div>
      </div>

      {/* Architecture tools */}
      {(view === "architecture" || view === "remediation") && (
        <div className={s.tools}>
          <div className={s.lenses} role="group" aria-label="Highlight an issue on the map">
            <button type="button" aria-pressed={lens === null} onClick={() => setLens(null)}>
              All <span className={s.num}>{openIssues.length}</span>
            </button>
            {ISSUES.map((i) => (
              <button key={i.id} type="button" aria-pressed={lens === i.id} data-sev={i.severity} data-live={live[i.id] ? "" : undefined} onClick={() => setLens(lens === i.id ? null : i.id)}>
                <i aria-hidden="true" />
                {i.lens}
                <span className={s.num}>{live[i.id] ? "✓" : i.urls.length}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* The panes scroll on their own. In the site chrome, the smooth-scroll
          layer (Lenis) would otherwise take the wheel and move the page;
          data-lenis-prevent hands it back to the browser here. */}
      <div className={s.stage} data-lenis-prevent="">
        {(view === "architecture" || view === "remediation") && (
          <div className={s.canvas}>
            <ArchitectureGraph g={g} fx={live} crawled={crawled} sel={sel} onSelect={select} onOpen={openDiagnosis} lens={lens} overlays={overlays} checking={checking} changed={changed} label={graphLabel} />
            <Outline g={g} fx={live} crawled={crawled} sel={sel} onPick={select} changed={changed} title={phase === "verified" ? "Architecture after the re-crawl" : done ? "Architecture as crawled" : `Crawling: ${crawled} of ${U.length} URLs fetched`} />
            <div className={s.legend}>
              <span><i className={s.mark} data-tone="ok" />Indexed</span>
              <span><i className={s.mark} data-tone="warn" />Needs attention</span>
              <span><i className={s.mark} data-tone="err" />404</span>
              <span><i className={s.mark} data-tone="redir" />Redirect</span>
              <span><i className={s.mark} data-tone="idle" />Excluded</span>
              <span><i className={s.legEq} />Link equity</span>
              <span><i className={s.legCanon} />Canonical</span>
              <span className={s.legNote}>Header links to home and the hubs are counted, not drawn.</span>
              <span className={s.overlays} role="group" aria-label="Map overlays">
                {(["equity", "redirects", "canonicals"] as const).map((o) => (
                  <label key={o}>
                    <input type="checkbox" checked={overlays[o]} onChange={() => setOverlays({ ...overlays, [o]: !overlays[o] })} />
                    {o === "equity" ? "Equity" : o === "redirects" ? "Redirects" : "Canonicals"}
                  </label>
                ))}
              </span>
            </div>
          </div>
        )}

        {view === "architecture" && (
          <aside className={s.side} data-sheet={sheet ? "" : undefined} aria-label="Selected URL details">
            <button type="button" className={s.sheetClose} onClick={() => setSheet(false)} aria-label="Close details">Close</button>
            {following ? (
              /* While the inspector follows the crawler its content changes
                 height on every fetch. One inspector per URL, stacked in one
                 grid cell with only the shown one visible, keeps the panel as
                 tall as the tallest, so nothing inside it moves. Only while
                 following: the server and every other state render one. */
              <div className={s.inspStack}>
                {U.map((_, j) => (
                  <InspectorLayer key={j} k={j} shown={crawled - 1 === j} g={g} fx={live} staged={staged} onStage={toggleStage} onDiagnose={diagnoseSel} onSelect={setSel} />
                ))}
              </div>
            ) : (
              <Inspector k={sel} g={g} fx={live} staged={staged} onStage={toggleStage} onDiagnose={diagnoseSel} onSelect={setSel} />
            )}
          </aside>
        )}
        {view === "remediation" && (
          <aside className={`${s.side} ${s.sideWide}`} aria-label="Remediation">
            <Remediation staged={staged} live={live} focus={focus} phase={phase} verification={verification} onToggle={toggleStage} onFocus={setFocus} onDeploy={deploy} onRevert={revert} />
          </aside>
        )}
        {view === "diagnosis" && <Diagnosis k={sel} g={g} fx={live} onSelect={setSel} onStage={toggleStage} staged={staged} />}
        {view === "intelligence" && <Intelligence fx={live} q={q} onQ={setQ} onFix={goFix} onUrl={openDiagnosis} />}
      </div>

      {/* Status strip */}
      <div className={s.status}>
        <ol className={s.log} aria-label="Crawl log, latest first">
          {checking
            ? affectedBy({ ...live, ...staged }).slice(0, 3).map((k, slot) => <li key={slot}><code>{`RE-GET ${U[k].p}`}</code></li>)
            : log.map((x, slot) => (
                // Keyed by slot, in fixed-width slots: a new fetch rewrites the
                // line in place instead of pushing the trail along.
                <li key={slot}>
                  <code>
                    <span className={s.logCode} data-code={codeOf(U.indexOf(x), live)}>{codeOf(U.indexOf(x), live)}</span>
                    <span className={s.logPath}>{` ${x.p.length > 42 ? x.p.slice(0, 41) + "…" : x.p}`}</span>
                    <span className={s.logMs}>{` ${x.ms} ms`}</span>
                  </code>
                </li>
              ))}
        </ol>
        <p className={s.crawler}>
          <span>Smartphone crawler</span>
          <span>JavaScript rendering on</span>
          <span>robots.txt respected</span>
          <span className={s.num}>2 req/s</span>
        </p>
      </div>
      <p className={s.sr} role="status">{crawlNews}</p>
      {view === "architecture" && sheet && <button type="button" className={s.scrim} aria-label="Close details" onClick={() => setSheet(false)} />}
      <SheetKeys open={sheet} onClose={() => setSheet(false)} />
    </div>
  );
}

/* A stacked inspector. Memoised: during the crawl only the two layers whose
   visibility changes re-render on each fetch. */
const InspectorLayer = memo(function InspectorLayer({ shown, ...props }: { k: number; shown: boolean; g: Graph; fx: Fx; staged: Fx; onStage: (id: IssueId) => void; onDiagnose: () => void; onSelect: (k: number) => void }) {
  return (
    <div className={s.inspLayer} data-on={shown ? "" : undefined} aria-hidden={shown ? undefined : true} inert={!shown}>
      <Inspector {...props} />
    </div>
  );
});

function SheetKeys({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const fn = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", fn);
    return () => window.removeEventListener("keydown", fn);
  }, [open, onClose]);
  return null;
}
