"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Gradient } from "../../gradient/Gradient";
import { LiquidGlass } from "../../chapters/LiquidGlass";
import glass from "../../material/glass.module.css";
import { Choice } from "./Choice";
import { Engine, edgesFor } from "./engine";
import { BEATS, NODES, SLOTS, crawlOrder, kindOf, layoutFor, linksOf, marksFor, ringsFor, type BeatKey, type Mode, type NodeId } from "./model";
import {
  ArchPanel,
  AttributionPanel,
  CrawlPanel,
  IndexPanel,
  IntentPanel,
  LinksPanel,
  PaperDoc,
  ResultPanel,
  RevisionPanel,
  SchemaPanel,
  SerpCard,
  type Act,
  type Identity,
} from "./panels";
import type { OrganicSite, Slot } from "./types";
import { facts, look, type St } from "./view";
import s from "./organic.module.css";

/*
 * The search engineering instrument: the example site's page graph, which
 * every stage reframes, an inspector of glass beside it with that stage's
 * tool, and a timeline of the nine stages under both.
 *
 * Once it is on screen it runs a guided pass through the stages (each with
 * its own before and after) and rests on the last; any choice the visitor
 * makes takes over from it, and the timeline's button pauses or resumes it.
 * The server renders a finished first stage. Reduced motion: no autoplay,
 * every change instant, the crawl already complete.
 */

type Script = [number, Partial<St> | "crawl"][];
const SCRIPT: Record<BeatKey, Script> = {
  crawl: [[0, { fixed: false, selected: null }], [250, "crawl"]],
  intent: [[0, { cluster: 0, selected: null }], [2600, { cluster: 1 }], [4800, { cluster: 2 }]],
  architecture: [[0, { selected: null }], [3000, { selected: "orphan" }]],
  links: [[0, { fixed: false, selected: "p1" }], [3300, { fixed: true }]],
  schema: [[0, { fixed: false, selected: null }], [3400, { fixed: true }]],
  index: [[0, { fixed: false, selected: null }], [3300, { fixed: true }]],
  result: [[0, { fixed: true, query: 0, selected: null }], [2600, { query: 1 }], [5000, { query: 2 }]],
  revision: [[0, { version: 0, selected: null }], [2600, { version: 1 }], [5800, { version: 2 }]],
  attribution: [[0, { path: 0, selected: null }], [2700, { path: 1 }], [5200, { path: 2 }]],
};

const INITIAL: St = { beat: 0, fixed: false, cluster: 0, query: 0, version: 2, path: 0, selected: null, reached: SLOTS.length };

export function Instrument({ site, identity, id }: { site: OrganicSite; identity: Identity; id: string }) {
  const [st, setSt] = useState<St>(INITIAL);
  const [mode, setMode] = useState<Mode>("wide");
  const [playing, setPlaying] = useState(false);
  const [ended, setEnded] = useState(false);
  const [live, setLive] = useState(false);
  const [manual, setManual] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const graph = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const tablist = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const elapsed = useRef(0);
  const done = useRef(0);
  const visible = useRef(false);
  const stRef = useRef(st);
  useEffect(() => {
    stRef.current = st;
  }, [st]);

  const beat = BEATS[st.beat];
  const set = useCallback((patch: Partial<St>) => setSt((p) => ({ ...p, ...patch })), []);

  /* The engine: created once, after hydration. */
  useEffect(() => {
    const g = graph.current;
    const c = canvas.current;
    if (!g || !c) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const e = new Engine(g, c, still);
    engine.current = e;
    e.onCrawl = (n) => setSt((p) => (p.reached === n ? p : { ...p, reached: n }));
    const measure = () => {
      const r = g.getBoundingClientRect();
      setMode(r.width / Math.max(1, r.height) < 1.15 ? "tall" : "wide");
      e.resize();
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(g);
    const io = new IntersectionObserver(
      ([en]) => {
        visible.current = !!en?.isIntersecting;
        e.setVisible(visible.current);
      },
      { rootMargin: "80px 0px" },
    );
    io.observe(g);
    const vis = () => e.setVisible(visible.current && !document.hidden);
    document.addEventListener("visibilitychange", vis);
    setLive(true);
    // Below the fold, the crawl waits at its start for the run to begin.
    if (!still && g.getBoundingClientRect().top > innerHeight * 0.6) setSt((p) => ({ ...p, reached: 1 }));
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      e.dispose();
      engine.current = null;
    };
  }, []);

  /* Layout and edges follow the state. */
  const layout = useMemo(() => layoutFor(beat.key, mode, site, { fixed: st.fixed, query: st.query }), [beat.key, mode, site, st.fixed, st.query]);
  const first = useRef(true);
  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    e.layout(layout, first.current);
    first.current = false;
  }, [layout, live]);
  useEffect(() => {
    const e = engine.current;
    if (!e) return;
    e.setEdges(edgesFor(beat.key, site, { fixed: st.fixed, cluster: st.cluster, path: st.path }));
    e.setFlow(beat.key === "attribution" ? "visit" : beat.key === "links" ? "links" : "none");
    e.setRings(beat.key === "crawl" ? ringsFor(mode) : []);
    if (beat.key !== "crawl") e.clearCrawl();
  }, [beat.key, site, st.fixed, st.cluster, st.path, live, mode]);
  useEffect(() => {
    // The links stage reads one page's links: the pillar, until another is chosen.
    engine.current?.setFocus(st.selected ?? (beat.key === "links" ? "p1" : null));
  }, [st.selected, beat.key, live]);
  /* The light follows what the stage is about; a chosen page takes it. */
  const lightOn: NodeId | null =
    st.selected ??
    ({
      crawl: "home",
      intent: `q${st.cluster}`,
      architecture: "p1",
      links: "p1",
      schema: site.schema.page,
      index: null,
      result: site.serp[st.query]?.page ?? "p1",
      revision: site.revision.page,
      attribution: "goal",
    } as Record<BeatKey, NodeId | null>)[beat.key];
  useEffect(() => {
    engine.current?.setLight(lightOn, lightOn ? 1 : 0.55);
  }, [lightOn, live, mode]);
  /* On a phone the stage strip scrolls: keep the current stage in view, without moving the page. */
  useEffect(() => {
    const list = tablist.current;
    const tab = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !tab || list.scrollWidth <= list.clientWidth) return;
    const lr = list.getBoundingClientRect();
    const tr = tab.getBoundingClientRect();
    const left = list.scrollLeft + tr.left - lr.left - (lr.width - tr.width) / 2;
    // At once: a strip still gliding under a finger makes the next tap land on the wrong stage.
    list.scrollTo({ left, behavior: "auto" });
  }, [st.beat, mode]);

  const runCrawl = useCallback(() => {
    const e = engine.current;
    if (!e) return;
    e.startCrawl(crawlOrder(stRef.current.fixed).map((o) => ({ id: o.id, from: o.from })));
  }, []);

  /* Autoplay: starts once the instrument is well on screen, unless reduced motion. */
  useEffect(() => {
    const el = root.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([en]) => {
        if (en && en.intersectionRatio >= 0.4 && !touched.current) {
          io.disconnect();
          elapsed.current = 0;
          done.current = 0;
          setPlaying(true);
        }
      },
      { threshold: [0, 0.4] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      const dt = now - last;
      last = now;
      if (!visible.current || document.hidden) return;
      elapsed.current += dt;
      const cur = stRef.current;
      const key = BEATS[cur.beat].key;
      const script = SCRIPT[key];
      while (done.current < script.length && script[done.current][0] <= elapsed.current) {
        const step = script[done.current][1];
        done.current++;
        if (step === "crawl") runCrawl();
        else setSt((p) => ({ ...p, ...step }));
      }
      if (elapsed.current >= BEATS[cur.beat].ms) {
        if (cur.beat === BEATS.length - 1) {
          setPlaying(false);
          setEnded(true);
          return;
        }
        engine.current?.finishCrawl();
        elapsed.current = 0;
        done.current = 0;
        setSt((p) => ({ ...p, beat: p.beat + 1 }));
      }
    };
    const t = window.setInterval(tick, 80);
    return () => window.clearInterval(t);
  }, [playing, runCrawl]);

  /** Any choice the visitor makes takes over from the guided run. */
  const take = useCallback(() => {
    touched.current = true;
    setManual(true);
    setPlaying(false);
    engine.current?.finishCrawl();
    setSt((p) => (p.reached === SLOTS.length ? p : { ...p, reached: SLOTS.length }));
  }, []);

  const act: Act = useMemo(
    () => ({
      set: (patch) => {
        take();
        set(patch);
      },
      select: (id) => {
        take();
        set({ selected: id });
      },
      replay: () => {
        touched.current = true;
        setPlaying(false);
        runCrawl();
      },
    }),
    [set, take, runCrawl],
  );

  const goBeat = (i: number) => {
    take();
    setEnded(false);
    set({ beat: i, selected: null });
  };
  const toggle = () => {
    if (playing) {
      touched.current = true;
      setPlaying(false);
      return;
    }
    touched.current = false;
    setManual(false);
    if (ended || st.beat === BEATS.length - 1) {
      setEnded(false);
      set({ beat: 0, selected: null });
    }
    elapsed.current = 0;
    done.current = 0;
    setPlaying(true);
  };

  const onTabKey = (e: KeyboardEvent) => {
    let n = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") n = (st.beat + 1) % BEATS.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") n = (st.beat - 1 + BEATS.length) % BEATS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = BEATS.length - 1;
    if (n < 0) return;
    e.preventDefault();
    goBeat(n);
    root.current?.querySelector<HTMLElement>(`#${id}-tab-${n}`)?.focus();
  };

  /* Nodes: one tab stop, arrows walk the visible pages. */
  const visibleNodes = NODES.filter((n) => layout[n].o > 0.05);
  const stop = st.selected && visibleNodes.includes(st.selected) ? st.selected : visibleNodes[0];
  const onNodeKey = (e: KeyboardEvent, n: NodeId) => {
    const i = visibleNodes.indexOf(n);
    let j = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") j = (i + 1) % visibleNodes.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") j = (i - 1 + visibleNodes.length) % visibleNodes.length;
    else if (e.key === "Escape") {
      if (st.selected) {
        e.preventDefault();
        act.select(null);
      }
      return;
    }
    if (j < 0) return;
    e.preventDefault();
    act.select(visibleNodes[j]);
    graph.current?.querySelector<HTMLElement>(`[data-node="${visibleNodes[j]}"] button`)?.focus();
  };

  /* The first frame, for the server and the no-script page: the finished crawl. */
  const ssr = useMemo(() => {
    const w = layoutFor("crawl", "wide", site, INITIAL);
    const t = layoutFor("crawl", "tall", site, INITIAL);
    return { w, t };
  }, [site]);
  const ssrEdges = useMemo(() => linksOf(false), []);

  const panels: Record<BeatKey, React.ReactNode> = {
    crawl: <CrawlPanel site={site} st={st} act={act} />,
    intent: <IntentPanel site={site} st={st} act={act} />,
    architecture: <ArchPanel site={site} st={st} act={act} />,
    links: <LinksPanel site={site} st={st} act={act} />,
    schema: <SchemaPanel site={site} st={st} act={act} />,
    index: <IndexPanel site={site} st={st} act={act} />,
    result: <ResultPanel site={site} st={st} act={act} />,
    revision: <RevisionPanel site={site} st={st} act={act} />,
    attribution: <AttributionPanel site={site} st={st} act={act} />,
  };

  const card = st.selected ? facts(st.selected, site, st) : null;
  const sel = st.selected;
  const selSpot = sel ? layout[sel] : null;
  const selKind = sel ? kindOf(sel) : null;
  const selLook = sel ? look(sel, site, st) : null;

  return (
    <div
      ref={root}
      className={s.instrument}
      data-beat={beat.key}
      data-mode={mode}
      data-playing={playing ? "" : undefined}
      data-manual={manual || ended ? "" : undefined}
      data-live={live ? "" : undefined}
      aria-label={`Search engineering instrument: ${site.host}, an example site with simulated data`}
      role="region"
    >
      <Gradient seed={0.21} className={s.field} cap={0.3} bend={34} bevel={14}>
        <div aria-hidden="true" className={s.grid} />
        <div aria-hidden="true" className={s.shade} />

        <div className={s.bar}>
          <div className={s.site}>
            <span className={s.mark} style={{ background: identity.color ?? "#2a6f78" }} aria-hidden="true">
              {identity.mark}
            </span>
            <span className={s.host}>{site.host}</span>
            <span className={s.label}>Example site · simulated crawl and data</span>
            {site.named ? (
              <span className={s.named}>{site.named} are named as examples only. No integration, partnership or endorsement is implied.</span>
            ) : null}
          </div>
          <Choice
            label="Site state"
            variant="segmented"
            className={s.state}
            value={st.fixed ? 1 : 0}
            onChange={(k) => act.set({ fixed: k === 1 })}
            options={[
              { key: 0, label: "Before" },
              { key: 1, label: "After the work" },
            ]}
          />
        </div>

        <div className={s.body}>
          <div ref={graph} className={s.graph} data-live={live ? "" : undefined}>
            <svg className={s.ssrEdges} aria-hidden="true" viewBox="0 0 1000 1000" preserveAspectRatio="none">
              {(["w", "t"] as const).map((m) => (
                <g key={m} data-m={m}>
                  {ssrEdges.map((e) => {
                    const A = ssr[m][e.a];
                    const B = ssr[m][e.b];
                    const ax = A.x * 1000;
                    const ay = A.y * 1000;
                    const bx = B.x * 1000;
                    const by = B.y * 1000;
                    const cx = (ax + bx) / 2 - (by - ay) * 0.16;
                    const cy = (ay + by) / 2 + (bx - ax) * 0.16;
                    return <path key={`${e.a}${e.b}`} d={`M${ax} ${ay}Q${cx} ${cy} ${bx} ${by}`} data-t={e.b === "gone" ? "bad" : e.b === "redirect" ? "warn" : undefined} />;
                  })}
                </g>
              ))}
            </svg>
            <div aria-hidden="true" className={s.light} />
            <canvas ref={canvas} className={s.canvas} aria-hidden="true" />

            <div aria-hidden="true" className={s.marks} key={`${beat.key}-${mode}`}>
              {marksFor(beat.key, mode, st.fixed).map((m) => (
                <span key={m.text} style={{ ["--x" as string]: m.x, ["--y" as string]: m.y }} data-rule={m.rule ? "" : undefined} data-tone={m.tone}>
                  {m.text}
                </span>
              ))}
            </div>

            <div role="group" aria-label={`Pages on ${site.host}`} className={s.nodes}>
              {NODES.map((n) => {
                const lk = look(n, site, st);
                const sp = layout[n];
                const w = ssr.w[n];
                const t = ssr.t[n];
                const kind = kindOf(n);
                const on = st.selected === n;
                const style = {
                  "--px": w.x,
                  "--py": w.y,
                  "--po": w.o,
                  "--ps": w.s,
                  "--tx": t.x,
                  "--ty": t.y,
                  "--to": t.o,
                } as CSSProperties;
                const hidden = sp.o < 0.05;
                return (
                  <div
                    key={n}
                    data-node={n}
                    className={s.node}
                    data-kind={kind}
                    data-tone={lk.tone}
                    data-a={sp.a}
                    data-em={on ? "focus" : lk.em}
                    data-seen={lk.seen ? undefined : "no"}
                    data-lab={sp.lab || on ? "" : undefined}
                    data-on={on ? "" : undefined}
                    data-right={sp.x > 0.62 ? "" : undefined}
                    data-low={sp.y > 0.58 ? "" : undefined}
                    style={style}
                  >
                    <button
                      type="button"
                      className={s.hit}
                      tabIndex={hidden ? -1 : n === stop ? 0 : -1}
                      aria-hidden={hidden ? true : undefined}
                      aria-pressed={on}
                      aria-label={kind === "query" ? `Search: ${lk.label}` : kind === "goal" ? lk.label : `${site.pages[n as Slot].path}${lk.chip ? `, ${lk.chip}` : ""}`}
                      onClick={() => act.select(on ? null : n)}
                      onKeyDown={(e) => onNodeKey(e, n)}
                    >
                      <span className={s.glyph} aria-hidden="true" />
                      <span className={s.lab} aria-hidden="true">
                        <span className={s.labText}>{kind === "query" ? <>“{lk.label}”</> : lk.label}</span>
                        {lk.chip ? <span className={s.chip}>{lk.chip}</span> : null}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>

            {sel && card && selSpot && selLook ? (
              // The page card: lens glass over the graph, beside its page; its rim bends the graph behind it.
              // Keyed by page, so a new page's card is a new element rather than the old one moving.
              <div
                key={sel}
                className={s.cardSpot}
                style={{ "--px": selSpot.x, "--py": selSpot.y } as CSSProperties}
                data-right={selSpot.x > 0.62 ? "" : undefined}
                data-low={selSpot.y > 0.58 ? "" : undefined}
              >
                <LiquidGlass className={`${glass.lens} ${s.card}`} contentClassName={s.cardIn} bevel={12} scale={36} role="note" aria-label="Page details">
                  <p className={s.cardUrl}>{selKind === "query" || selKind === "goal" ? selLook.label : site.pages[sel as Slot].path}</p>
                  {selKind !== "query" && selKind !== "goal" ? <p className={s.cardTitle}>{site.pages[sel as Slot].title}</p> : null}
                  {selKind !== "query" && selKind !== "goal" && sel in site.issues ? <p className={s.cardNote}>{site.issues[sel as keyof OrganicSite["issues"]]}</p> : null}
                  <dl className={s.cardFacts}>
                    {card.map((f) => (
                      <div key={f.k}>
                        <dt>{f.k}</dt>
                        <dd data-tone={f.tone}>{f.v}</dd>
                      </div>
                    ))}
                  </dl>
                  <button type="button" className={s.cardClose} aria-label="Close page details" onClick={() => act.select(null)}>
                    <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10">
                      <path d="M2 2l6 6M8 2 2 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                  </button>
                </LiquidGlass>
              </div>
            ) : null}

            <div className={s.stageCard} data-on={beat.key === "result" ? "" : undefined} aria-hidden={beat.key !== "result"} inert={beat.key !== "result"}>
              <SerpCard site={site} st={st} act={act} identity={identity} />
            </div>
            <div className={s.stageCard} data-paper="" data-on={beat.key === "revision" ? "" : undefined} aria-hidden={beat.key !== "revision"} inert={beat.key !== "revision"}>
              <PaperDoc site={site} st={st} act={act} />
            </div>
          </div>

          <div className={s.inspector} data-pane="">
            {BEATS.map((b, i) => (
              <div key={b.key} id={`${id}-panel-${i}`} role="tabpanel" aria-labelledby={`${id}-tab-${i}`} hidden={i !== st.beat} className={s.panel}>
                <header className={s.pHead}>
                  <p className={s.pNum}>
                    <span>{String(i + 1).padStart(2, "0")}</span> {b.name}
                  </p>
                  <h3 className={s.pTitle}>{b.title}</h3>
                  <p className={s.pLine}>{b.line(site)}</p>
                </header>
                <div className={s.pBody}>{panels[b.key]}</div>
              </div>
            ))}
          </div>
        </div>

        <div className={s.rail}>
          <button type="button" className={s.play} onClick={toggle} aria-label={playing ? "Pause the guided run" : ended ? "Replay the guided run" : "Play the guided run"}>
            {playing ? (
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                <path d="M3.5 2.5v7M8.5 2.5v7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            ) : (
              <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12">
                <path d="M3.6 2.2v7.6L9.8 6z" fill="currentColor" />
              </svg>
            )}
          </button>
          {/* On a phone the stages are numbers; the current one is named here, beside the run's control. */}
          <p className={s.now} aria-hidden="true">
            <span>{String(st.beat + 1).padStart(2, "0")}</span> {beat.name}
          </p>
          <div ref={tablist} role="tablist" aria-label="Stages of the work" className={s.tabs} onKeyDown={onTabKey}>
            {BEATS.map((b, i) => (
              <button
                key={b.key}
                id={`${id}-tab-${i}`}
                type="button"
                role="tab"
                aria-selected={i === st.beat}
                aria-controls={`${id}-panel-${i}`}
                tabIndex={i === st.beat ? 0 : -1}
                className={s.tab}
                data-past={i < st.beat ? "" : undefined}
                onClick={() => goBeat(i)}
              >
                <span className={s.tabBar} aria-hidden="true">
                  {i === st.beat ? <span key={`${i}-${manual}`} className={s.tabFill} style={{ ["--ms" as string]: `${b.ms}ms` }} /> : null}
                </span>
                <span className={s.tabNum}>{String(i + 1).padStart(2, "0")}</span>
                <span className={s.tabName}>{b.name}</span>
              </button>
            ))}
          </div>
        </div>
      </Gradient>
    </div>
  );
}
