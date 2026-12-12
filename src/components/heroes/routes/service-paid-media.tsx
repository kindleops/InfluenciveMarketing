"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { useReducedMotion } from "@/lib/useReducedMotion";
import type { HeroData } from "../types";
import s from "./service-paid-media.module.css";

/*
 * Paid media: a campaign under construction. The visitor sets four pieces of
 * a campaign (audience, exclusions, creative, what counts as a conversion) on
 * a canvas, and a budget governor decides how much of an example daily cap it
 * will release, holding the rest back with a stated reason. Example data only.
 */

type Audience = "broad" | "buyers" | "intent";
type Excl = "customers" | "brand" | "jobs";
type Creative = "one" | "rotate";
type Conv = "form" | "qualified" | "revenue";

const CAP = 2400;

const AUDIENCE: [Audience, string][] = [
  ["broad", "Broad"],
  ["buyers", "Buyer lookalike"],
  ["intent", "In-market"],
];
const EXCL: [Excl, string][] = [
  ["customers", "Customers"],
  ["brand", "Brand clicks"],
  ["jobs", "Job seekers"],
];
const CREATIVE: [Creative, string][] = [
  ["one", "One concept"],
  ["rotate", "Three, rotating"],
];
const CONV: [Conv, string][] = [
  ["form", "Any form"],
  ["qualified", "Qualified in CRM"],
  ["revenue", "Revenue"],
];

type Hold = { piece: number; amount: number; why: string };

function govern(a: Audience, ex: Set<Excl>, c: Creative, v: Conv): Hold[] {
  const h: Hold[] = [];
  if (v === "form") h.push({ piece: 3, amount: 900, why: "Any form counts, so the platform will buy the cheapest forms." });
  if (v === "qualified") h.push({ piece: 3, amount: 200, why: "Qualified leads, not revenue: held until sales confirm." });
  if (!ex.has("customers")) h.push({ piece: 1, amount: 350, why: "Paying to reach people who already buy." });
  if (!ex.has("brand")) h.push({ piece: 1, amount: 250, why: "Brand clicks would mostly have come anyway." });
  if (!ex.has("jobs")) h.push({ piece: 1, amount: 100, why: "Job seekers click, and never buy." });
  if (a === "broad" && v !== "revenue") h.push({ piece: 0, amount: 200, why: "Broad reach needs a revenue signal to learn from." });
  if (c === "one") h.push({ piece: 2, amount: 200, why: "One concept tires, and leaves nothing to compare." });
  return h.sort((x, y) => y.amount - x.amount);
}

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);
  return v;
}

function Options<T extends string>({ name, items, isOn, onPick }: { name: string; items: [T, string][]; isOn: (k: T) => boolean; onPick: (k: T) => void }) {
  return (
    <div className={s.opts} role="group" aria-label={name}>
      {items.map(([k, label]) => (
        <button key={k} type="button" className={s.opt} aria-pressed={isOn(k)} onClick={() => onPick(k)}>
          {label}
        </button>
      ))}
    </div>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const root = useRef<HTMLElement>(null);
  const inView = useInView(root);
  const reduced = useReducedMotion();
  const [audience, setAudience] = useState<Audience>("buyers");
  const [excl, setExcl] = useState<Set<Excl>>(() => new Set<Excl>(["customers"]));
  const [creative, setCreative] = useState<Creative>("one");
  const [conv, setConv] = useState<Conv>("form");
  const [pulse, setPulse] = useState(0);

  const holds = useMemo(() => govern(audience, excl, creative, conv), [audience, excl, creative, conv]);
  const held = holds.reduce((n, h) => n + h.amount, 0);
  const released = CAP - held;
  const weak = new Set(holds.map((h) => h.piece));
  const bump = () => setPulse((p) => p + 1);

  const pieces = [
    {
      n: "01",
      title: "Audience",
      body: <Options name="Audience" items={AUDIENCE} isOn={(k) => k === audience} onPick={(k) => (setAudience(k), bump())} />,
    },
    {
      n: "02",
      title: "Exclusions",
      body: (
        <Options
          name="Exclusions"
          items={EXCL}
          isOn={(k) => excl.has(k)}
          onPick={(k) => {
            const next = new Set(excl);
            if (next.has(k)) next.delete(k);
            else next.add(k);
            setExcl(next);
            bump();
          }}
        />
      ),
    },
    { n: "03", title: "Creative", body: <Options name="Creative" items={CREATIVE} isOn={(k) => k === creative} onPick={(k) => (setCreative(k), bump())} /> },
    { n: "04", title: "Counts as a conversion", body: <Options name="Counts as a conversion" items={CONV} isOn={(k) => k === conv} onPick={(k) => (setConv(k), bump())} /> },
  ];

  return (
    <section ref={root} aria-labelledby="page-title" className={s.hero} data-live={inView && !reduced ? "" : undefined}>
      <div className={s.wrap}>
        <HeroCrumbs crumbs={data.crumbs} />

        <div className={s.frame}>
          <div className={s.bar}>
            <span className={s.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className={s.file}>campaign-draft · example.com</span>
            <span className={s.sim}>Simulation · example budget</span>
          </div>

          <header className={s.head}>
            <h1 id="page-title" className={s.title}>
              <span className={s.l1}>{data.title[0]}</span> <span className={s.l2}>{data.title[1]}</span>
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
          </header>

          <div className={s.canvas}>
            <p className={s.hint}>Build the campaign. The governor decides how much of the budget it can trust.</p>
            <div className={s.pieces}>
              {pieces.map((p, i) => (
                <div key={p.n} className={s.piece} data-weak={weak.has(i) ? "" : undefined}>
                  <div className={s.pieceHead}>
                    <span className={s.grip} aria-hidden="true" />
                    <span className={s.pieceN}>{p.n}</span>
                    <span className={s.pieceT}>{p.title}</span>
                    <span className={s.state}>{weak.has(i) ? "Holding" : "Ready"}</span>
                  </div>
                  {p.body}
                </div>
              ))}
            </div>

            <svg className={s.wires} viewBox="0 0 120 340" preserveAspectRatio="none" aria-hidden="true" key={pulse}>
              {[0, 1, 2, 3].map((i) => {
                const y = 38 + i * 88;
                return <path key={i} d={`M0 ${y} C 64 ${y}, 56 170, 120 170`} className={s.wire} data-weak={weak.has(i) ? "" : undefined} />;
              })}
              <circle cx="118" cy="170" r="4" className={s.port} />
            </svg>

            <div className={s.gov} aria-live="polite">
              <div className={s.govHead}>
                <span>Budget governor</span>
                <span>Daily cap {money(CAP)}</span>
              </div>
              <div className={s.govBody}>
                <div className={s.meter} aria-hidden="true">
                  <i style={{ transform: `scaleY(${released / CAP})` }} />
                </div>
                <div className={s.read}>
                  <p className={s.big}>
                    {money(released)}
                    <small>released per day</small>
                  </p>
                  <p className={s.heldLine}>{held ? `${money(held)} held, with a reason:` : "Released in full. A holdout region stays dark, so lift can still be read."}</p>
                  <ul className={s.reasons}>
                    {holds.slice(0, 3).map((h, i) => (
                      <li key={h.why} className={i ? s.extra : undefined}>
                        <span>{money(h.amount)}</span>
                        {h.why}
                      </li>
                    ))}
                    {holds.length > 3 && <li className={`${s.more} ${s.moreWide}`}>and {holds.length - 3} more</li>}
                    {holds.length > 1 && <li className={`${s.more} ${s.moreNarrow}`}>and {holds.length - 1} more</li>}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {data.facts && (
            <dl className={s.facts}>
              {data.facts.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
