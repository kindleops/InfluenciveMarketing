"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/Landing";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-frontend-development.module.css";

/*
 * Front-end development: the build environment is the hero. One set of
 * design tokens feeds the source, the component tree and three viewports of
 * the same (fictional) invoices screen. Change a token, by hand or on the
 * slow autoplay, and the edited line, the components that read it and every
 * viewport update together. Tokens only touch colour, radius and shadow, so
 * nothing ever reflows while it plays.
 */

const ACCENT = { cobalt: "#2346d8", teal: "#0b7a72", plum: "#7537cc" } as const;
const RADIUS = { "0": " 0px", "6": " 6px", "14": "14px" } as const;
const SHADOW = {
  none: "0 0 0 1px rgb(20 22 27 / 0.1)",
  soft: "0 0 0 1px rgb(20 22 27 / 0.07), 0 2px 6px -1px rgb(20 22 27 / 0.12)",
  lift: "0 0 0 1px rgb(20 22 27 / 0.05), 0 14px 26px -10px rgb(20 22 27 / 0.34)",
} as const;
type Tokens = { accent: keyof typeof ACCENT; radius: keyof typeof RADIUS; shadow: keyof typeof SHADOW };
type Key = keyof Tokens;

const OPTIONS: { key: Key; label: string; values: string[] }[] = [
  { key: "accent", label: "color.accent", values: Object.keys(ACCENT) },
  { key: "radius", label: "radius.md", values: Object.keys(RADIUS) },
  { key: "shadow", label: "shadow.card", values: Object.keys(SHADOW) },
];
const SCRIPT: [Key, string][] = [
  ["accent", "teal"],
  ["radius", "14"],
  ["shadow", "lift"],
  ["accent", "plum"],
  ["radius", "0"],
  ["shadow", "none"],
  ["accent", "cobalt"],
  ["radius", "6"],
  ["shadow", "soft"],
];
const TREE: { d: number; n: string; uses: Key[] }[] = [
  { d: 0, n: "App", uses: [] },
  { d: 1, n: "Shell", uses: [] },
  { d: 2, n: "Sidebar", uses: ["accent"] },
  { d: 2, n: "InvoicesPage", uses: [] },
  { d: 3, n: "PageHeader", uses: [] },
  { d: 4, n: "Button", uses: ["accent", "radius", "shadow"] },
  { d: 3, n: "SummaryCard ×3", uses: ["radius", "shadow"] },
  { d: 3, n: "DataTable", uses: ["radius", "shadow"] },
  { d: 4, n: "StatusPill", uses: ["accent", "radius"] },
];
const ROWS = [
  ["INV-2041", "Harbor Supply", "$4,200.00", "Paid", "Nov 28"],
  ["INV-2040", "Kestrel Labs", "$1,180.00", "Due", "Dec 14"],
  ["INV-2039", "Mesa Foods", "$860.00", "Overdue", "Dec 02"],
  ["INV-2038", "Orbit Freight", "$12,400.00", "Paid", "Nov 21"],
  ["INV-2037", "Pine & Co.", "$2,075.00", "Due", "Dec 19"],
  ["INV-2036", "Alder Health", "$3,310.00", "Paid", "Nov 17"],
];

const START: Tokens = { accent: "cobalt", radius: "6", shadow: "soft" };
const show = (k: Key, v: string) => (k === "accent" ? ACCENT[v as Tokens["accent"]] : k === "radius" ? RADIUS[v as Tokens["radius"]].trim() : v);

function useLive<T extends Element>() {
  const ref = useRef<T>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (!ref.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { threshold: 0.2 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, live] as const;
}

function Pill({ v }: { v: string }) {
  return <span className={s.pill} data-v={v}>{v}</span>;
}

/** The same screen, composed for each width (not one layout scaled). */
function Screen({ kind }: { kind: "desk" | "tab" | "phone" }) {
  const rows = kind === "phone" ? ROWS.slice(0, 5) : ROWS;
  return (
    <div className={s.app} data-kind={kind}>
      {kind === "desk" ? (
        <aside className={s.side}>
          <b className={s.logo}>
            <i /> Example Co.
          </b>
          {["Overview", "Invoices", "Customers", "Payments", "Reports", "Settings"].map((n) => (
            <span key={n} data-on={n === "Invoices" || undefined}>
              {n}
            </span>
          ))}
        </aside>
      ) : (
        <div className={s.topbar}>
          <i className={s.burger} />
          <b>Example Co.</b>
          <i className={s.avatar} />
        </div>
      )}
      <div className={s.main}>
        <div className={s.head}>
          <div>
            <b>Invoices</b>
            <small>December · example data</small>
          </div>
          <span className={s.cta}>New invoice</span>
        </div>
        <div className={s.cards}>
          {[
            ["Open", "42"],
            ["Overdue", "7"],
            ["Paid this month", "118"],
          ].map(([k, v]) => (
            <div key={k} className={s.card}>
              <small>{k}</small>
              <b>{v}</b>
            </div>
          ))}
        </div>
        {kind === "phone" ? (
          <div className={s.list}>
            {rows.map((r) => (
              <div key={r[0]} className={s.card}>
                <span>
                  <b>{r[1]}</b>
                  <small>
                    {r[0]} · {r[4]}
                  </small>
                </span>
                <span className={s.amt}>
                  {r[2]}
                  <Pill v={r[3]} />
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className={`${s.card} ${s.table}`}>
            {rows.map((r) => (
              <div key={r[0]} className={s.tr}>
                {kind === "desk" && <span className={s.mono}>{r[0]}</span>}
                <span>{r[1]}</span>
                <span className={s.mono}>{r[2]}</span>
                <Pill v={r[3]} />
                {kind === "desk" && <span>{r[4]}</span>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const [ref, live] = useLive<HTMLElement>();
  const [tok, setTok] = useState<Tokens>(START);
  const tokRef = useRef<Tokens>(START);
  const [last, setLast] = useState<Key>("accent");
  const [tick, setTick] = useState(0);
  const [paused, setPaused] = useState(false);
  const step = useRef(0);

  const [from, setFrom] = useState<string>(show("accent", "plum"));
  const apply = (k: Key, v: string) => {
    setFrom(show(k, tokRef.current[k]));
    tokRef.current = { ...tokRef.current, [k]: v };
    setTok(tokRef.current);
    setLast(k);
    setTick((n) => n + 1);
  };

  useEffect(() => {
    if (!live || paused) return;
    const id = window.setInterval(() => {
      const [k, v] = SCRIPT[step.current++ % SCRIPT.length];
      apply(k, v);
    }, 2600);
    return () => window.clearInterval(id);
  }, [live, paused]);

  const vars = {
    "--acc": ACCENT[tok.accent],
    "--rad": RADIUS[tok.radius].trim(),
    "--sh": SHADOW[tok.shadow],
  } as CSSProperties;
  const value = show(last, tok[last]);
  const code: [Key | null, string][] = [
    [null, "export const tokens = {"],
    [null, "  color: {"],
    ["accent", `    accent:  "${ACCENT[tok.accent]}",`],
    [null, '    surface: "#f6f7f9",'],
    [null, '    ink:     "#14161b",'],
    [null, "  },"],
    ["radius", `  radius: { md: "${RADIUS[tok.radius]}" },`],
    ["shadow", `  shadow: { card: "${tok.shadow}" },`],
    [null, "} as const;"],
    [null, ""],
    [null, "/* Button.module.css: tokens, never hex */"],
    [null, ".button {"],
    ["accent", "  background: var(--color-accent);"],
    ["radius", "  border-radius: var(--radius-md);"],
    ["shadow", "  box-shadow: var(--shadow-card);"],
    [null, "}"],
  ];

  return (
    <section ref={ref} aria-labelledby="page-title" className={s.hero}>
      <div className={s.frame}>
        <div className={s.toolbar}>
          <span className={s.dots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
          <span className={s.path} aria-hidden="true">
            invoices-ui / src / <b>tokens.ts</b>
          </span>
          <span className={s.sim}>Simulation · example data</span>
          <button type="button" className={s.play} aria-pressed={!paused} onClick={() => setPaused((p) => !p)}>
            <i data-paused={paused || undefined} aria-hidden="true" />
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> token autoplay</span>
          </button>
        </div>

        <header className={s.title}>
          <p className={s.kicker}>{data.eyebrow}</p>
          <h1 id="page-title" className={s.h1}>
            <span>{data.title[0]}</span> <span className={s.h1b}>{data.title[1]}</span>
          </h1>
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
        </header>

        <div className={s.work}>
          <div className={s.rail}>
            <p className={s.paneLabel}>Components</p>
            <ul className={s.tree} aria-label="Component tree">
              {TREE.map((t) => (
                <li key={t.n} style={{ "--d": t.d } as CSSProperties} data-hot={t.uses.includes(last) || undefined}>
                  <span aria-hidden="true">{"<"}</span>
                  {t.n}
                  <span aria-hidden="true">{" />"}</span>
                </li>
              ))}
            </ul>
            <p className={s.paneLabel}>Design tokens</p>
            {OPTIONS.map((o) => (
              <div key={o.key} className={s.token} role="group" aria-label={o.label}>
                <span className={s.tokenName}>{o.label}</span>
                <div className={s.seg}>
                  {o.values.map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={tok[o.key] === v}
                      onClick={() => {
                        setPaused(true);
                        apply(o.key, v);
                      }}
                    >
                      {o.key === "accent" && <i style={{ background: ACCENT[v as Tokens["accent"]] }} aria-hidden="true" />}
                      {o.key === "radius" ? `${v}px` : v}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className={s.editor} aria-hidden="true">
            <div className={s.tabs}>
              <span data-on="">tokens.ts</span>
              <span>Button.module.css</span>
              <span>InvoicesPage.tsx</span>
            </div>
            <pre className={s.code}>
              {code.map(([k, line], i) => (
                <span key={i} className={s.line} data-hot={(k && k === last) || undefined}>
                  <i>{i + 1}</i>
                  {line || " "}
                </span>
              ))}
            </pre>
            <div className={s.strip}>
              <span className={s.ok}>✓</span> tsc · 0 errors <span className={s.ok}>✓</span> axe · 0 violations <span className={s.ok}>✓</span> 64 tests
            </div>
          </div>

          <div
            className={s.canvas}
            style={vars}
            role="img"
            aria-label="Illustrative preview: the same invoices screen at desktop, tablet and phone widths, restyled together whenever a design token changes."
          >
            <div className={s.device} data-d="desk">
              <span className={s.vp}>Desktop</span>
              <div className={s.viewport}>
                <Screen kind="desk" />
              </div>
              <span key={`a${tick}`} className={s.flash} style={{ "--delay": "0ms" } as CSSProperties} />
            </div>
            <div className={s.device} data-d="tab">
              <span className={s.vp}>Tablet</span>
              <div className={s.viewport}>
                <Screen kind="tab" />
              </div>
              <span key={`b${tick}`} className={s.flash} style={{ "--delay": "140ms" } as CSSProperties} />
            </div>
            <div className={s.device} data-d="phone">
              <span className={s.vp}>Phone</span>
              <div className={s.viewport}>
                <Screen kind="phone" />
              </div>
              <span key={`c${tick}`} className={s.flash} style={{ "--delay": "280ms" } as CSSProperties} />
            </div>
            <div className={s.change}>
              <span className={s.changeHead}>
                tokens.ts · {OPTIONS.find((o) => o.key === last)!.label}
              </span>
              <span className={s.del}>− {from}</span>
              <span className={s.add}>+ {value}</span>
              <span className={s.changeTo}>
                {TREE.filter((t) => t.uses.includes(last)).length} components re-rendered · 3 viewports · no reload
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
