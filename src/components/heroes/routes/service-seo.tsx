"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-seo.module.css";

/*
 * SEO: the site as a construction drawing. A crawler walks the link graph of
 * an example site, depth by depth, and every page carries the state a search
 * engine would give it. Each page is a button; the drawing's title block
 * reads out whichever page is being crawled or inspected.
 */

type State = "indexed" | "excluded" | "blocked" | "duplicate" | "redirect" | "orphan";
type Page = {
  url: string;
  tpl: string;
  code: string;
  state: State;
  depth: number;
  parent?: number;
  /** Desktop centre, % of the drawing. */
  x: number;
  y: number;
  note: string;
};

const PAGES: Page[] = [
  { url: "/", tpl: "Home", code: "200", state: "indexed", depth: 0, x: 8, y: 46, note: "The entry point. Every template links back here." },
  { url: "/services/", tpl: "Hub", code: "200", state: "indexed", depth: 1, parent: 0, x: 31, y: 13, note: "Hub page. Passes links down to each service." },
  { url: "/locations/", tpl: "Hub", code: "200", state: "indexed", depth: 1, parent: 0, x: 31, y: 36, note: "Hub page for every area served." },
  { url: "/blog/", tpl: "Listing", code: "200", state: "indexed", depth: 1, parent: 0, x: 31, y: 56, note: "Article listing, newest first." },
  { url: "/shop/", tpl: "Listing", code: "200", state: "indexed", depth: 1, parent: 0, x: 31, y: 79, note: "Product listing. The canonical for its sorted views." },
  { url: "/services/audits/", tpl: "Service", code: "200", state: "indexed", depth: 2, parent: 1, x: 58, y: 7, note: "Self-canonical, linked from nine pages." },
  { url: "/services/audit/", tpl: "Service", code: "301", state: "redirect", depth: 2, parent: 1, x: 58, y: 20, note: "Old address, redirects to /services/audits/. Update the links and save a hop." },
  { url: "/locations/leeds/", tpl: "Location", code: "200", state: "indexed", depth: 2, parent: 2, x: 58, y: 34, note: "Location page with its own reviews and directions." },
  { url: "/blog/crawl-budget/", tpl: "Article", code: "200", state: "indexed", depth: 2, parent: 3, x: 58, y: 47, note: "Article, linked from the listing and two services." },
  { url: "/blog/?page=2", tpl: "Listing", code: "200", state: "excluded", depth: 2, parent: 3, x: 58, y: 60, note: "Paginated view: noindex, follow. Crawled for its links, kept out of the index." },
  { url: "/shop/?sort=price", tpl: "Listing", code: "200", state: "duplicate", depth: 2, parent: 4, x: 58, y: 73, note: "Same products in a different order. Canonical points to /shop/." },
  { url: "/cart/", tpl: "App", code: "—", state: "blocked", depth: 2, parent: 4, x: 58, y: 87, note: "Disallowed in robots.txt. Nothing here should rank." },
  { url: "/guides/old-pricing/", tpl: "Guide", code: "200", state: "orphan", depth: 1, x: 84, y: 13, note: "In the sitemap, linked from nowhere. Link it or retire it." },
];

/* Breadth-first, the way a crawler queues links; the orphan last, from the sitemap. */
const ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
/* Mobile: one page of each kind, as an indented tree in reading order. */
const TREE = [0, 1, 6, 3, 9, 4, 10, 11, 12];
const ORDER_NARROW = ORDER.filter((i) => TREE.includes(i));

const STATE_LABEL: Record<State, string> = {
  indexed: "Indexed",
  excluded: "Excluded · noindex",
  blocked: "Blocked · robots.txt",
  duplicate: "Duplicate · canonicalised",
  redirect: "Redirect · 301",
  orphan: "Orphan · no internal links",
};
const LEGEND: State[] = ["indexed", "excluded", "duplicate", "redirect", "blocked", "orphan"];

/* Mobile position: depth sets the indent, tree order sets the row. */
function mobilePos(i: number) {
  const row = Math.max(0, TREE.indexOf(i));
  const p = PAGES[i];
  return { mx: p.state === "orphan" ? 0 : p.depth * 9, my: ((row + 0.5) / TREE.length) * 100 };
}

function edgeD(i: number) {
  const p = PAGES[i];
  const q = PAGES[p.parent!];
  const mid = q.x + (p.x - q.x) * 0.5;
  return `M${q.x} ${q.y}H${mid}V${p.y}H${p.x}`;
}
function edgeM(i: number) {
  const p = mobilePos(i);
  const q = mobilePos(PAGES[i].parent!);
  return `M${q.mx + 2.5} ${q.my}V${p.my}H${p.mx + 2}`;
}

export default function Hero({ data }: { data: HeroData }) {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const stopped = useRef(false);
  const [visible, setVisible] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const order = narrow ? ORDER_NARROW : ORDER;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The observer's first callback arms the crawl, sized for this viewport.
    const io = new IntersectionObserver(
      ([e]) => {
        setNarrow(window.matchMedia("(max-width: 760px)").matches);
        if (!stopped.current) setPlaying(true);
        setVisible(e.isIntersecting);
      },
      { threshold: 0.2 },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const running = playing && visible && picked === null;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => setStep((n) => (n + 1) % (order.length + 2)), step >= order.length - 1 ? 2400 : 1150);
    return () => window.clearTimeout(t);
  }, [running, step, order.length]);

  const crawling = order[Math.min(step, order.length - 1)];
  const shown = picked ?? crawling;
  const page = PAGES[shown];
  const inlinks = PAGES.filter((p) => p.parent === shown).length;

  return (
    <section ref={ref} aria-labelledby="page-title" className={s.hero}>
      <div className={s.top}>
        <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
        <h1 id="page-title" className={s.title}>
          <span>{data.title[0]}</span> <span className={s.offset}>{data.title[1]}</span>
        </h1>
        <div className={s.side}>
          <p className={s.lead}>{data.lead}</p>
          <div className={s.ctas}>
            <Button href={data.primary.href} arrow>
              {data.primary.label}
            </Button>
            {data.secondary && (
              <Button href={data.secondary.href} variant="secondary">
                {data.secondary.label}
              </Button>
            )}
          </div>
        </div>
      </div>

      <figure className={s.sheet} aria-labelledby="seo-drawing-cap">
        <div className={s.rule} aria-hidden="true">
          <span>Depth 0</span>
          <span>Depth 1</span>
          <span>Depth 2</span>
          <span>Not linked</span>
        </div>

        <div className={s.plot} data-running={running || undefined}>
          <svg className={`${s.edges} ${s.desk}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {PAGES.map((p, i) => p.parent !== undefined && <path key={i} d={edgeD(i)} className={s.edge} data-state={p.state} />)}
            <path d="M60 20H66V7H62" className={s.redirect} />
            <path d="M51 75C46 84 40 86 35.5 81.5" className={s.canon} />
            {PAGES[crawling].parent !== undefined && running && <path key={`d${step}`} d={edgeD(crawling)} className={s.trace} />}
          </svg>
          <svg className={`${s.edges} ${s.mob}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {TREE.map((i) => PAGES[i].parent !== undefined && <path key={i} d={edgeM(i)} className={s.edge} data-state={PAGES[i].state} />)}
            {PAGES[crawling].parent !== undefined && running && <path key={`m${step}`} d={edgeM(crawling)} className={s.trace} />}
          </svg>

          <ul className={s.nodes} aria-label="Pages in the example site">
            {PAGES.map((p, i) => {
              const m = mobilePos(i);
              return (
                <li key={p.url} className={s.node} data-tree={TREE.includes(i) || undefined} style={{ "--x": p.x, "--y": p.y, "--mx": m.mx, "--my": m.my } as CSSProperties}>
                  <button
                    type="button"
                    className={s.plate}
                    data-state={p.state}
                    data-on={shown === i || undefined}
                    data-crawl={running && crawling === i ? "" : undefined}
                    aria-pressed={picked === i}
                    aria-label={`${p.url}: ${STATE_LABEL[p.state]}`}
                    onClick={() => setPicked(picked === i ? null : i)}
                  >
                    <i className={s.glyph} aria-hidden="true" />
                    <span>{p.url}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className={s.block}>
          <div className={s.blockHead}>
            <span>{picked === null ? (running ? "Crawling" : "Page") : "Inspecting"}</span>
            {playing && (
              <button type="button" className={s.pause} onClick={() => {
                  if (picked !== null) return setPicked(null);
                  stopped.current = true;
                  setPlaying(false);
                }} aria-label={picked === null ? "Pause the crawl" : "Resume the crawl"}>
                {picked === null ? "Pause" : "Resume"}
              </button>
            )}
            {!playing && (
              <button type="button" className={s.pause} onClick={() => {
                  stopped.current = false;
                  setPicked(null);
                  setPlaying(true);
                  setVisible(true);
                }} aria-label="Play the crawl">
                Play
              </button>
            )}
          </div>
          <dl className={s.spec} aria-live="polite">
            <div>
              <dt>URL</dt>
              <dd className={s.url}>{page.url}</dd>
            </div>
            <div>
              <dt>Template</dt>
              <dd>{page.tpl}</dd>
            </div>
            <div>
              <dt>Response</dt>
              <dd>{page.code}</dd>
            </div>
            <div>
              <dt>Links out</dt>
              <dd>{inlinks}</dd>
            </div>
            <div className={s.wide}>
              <dt>State</dt>
              <dd>{STATE_LABEL[page.state]}</dd>
            </div>
            <div className={s.wide}>
              <dt>Note</dt>
              <dd className={s.note}>{page.note}</dd>
            </div>
          </dl>
        </div>

        <figcaption id="seo-drawing-cap" className={s.legend}>
          <span className={s.sim}>Simulation · www.example.com · example data</span>
          <ul aria-label="Index states">
            {LEGEND.map((k) => (
              <li key={k}>
                <i className={s.glyph} data-state={k} aria-hidden="true" />
                {STATE_LABEL[k].split(" · ")[0]}
              </li>
            ))}
          </ul>
        </figcaption>
      </figure>
    </section>
  );
}
