"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./service-web-app-development.module.css";

/*
 * Full-stack web apps: seven planes of one system, stacked like sheets of
 * smoked glass. The visitor's button sends one action down through every
 * layer and back to the screen; a plane lights only while it is the one
 * acting, and its readout says what it did and when. One deterministic
 * example run, labelled as a simulation.
 */

const A = 144;
const B = 72;
const T = 6;
const GAP = 46;
const Y0 = 84;
const cy = (i: number) => Y0 + i * GAP;
const H = 440;

type Layer = { name: string; tech: string; did: string; when: string; glyph: ReactNode };
const LAYERS: Layer[] = [
  {
    name: "Interface",
    tech: "React · Next.js",
    did: "Optimistic row painted",
    when: "t+0 ms · in the browser",
    glyph: (
      <>
        <rect x="52" y="52" width="42" height="42" />
        <path d="M58 62h30M58 70h22M58 78h26" />
        <rect className={s.fill} x="74" y="84" width="16" height="6" />
      </>
    ),
  },
  {
    name: "Application logic",
    tech: "TypeScript services",
    did: "Validated · email is new",
    when: "t+2 ms · rules applied",
    glyph: (
      <>
        <path d="M60 60L84 64L70 86Z" />
        <circle className={s.fill} cx="60" cy="60" r="3.5" />
        <circle className={s.fill} cx="84" cy="64" r="3.5" />
        <circle className={s.fill} cx="70" cy="86" r="3.5" />
      </>
    ),
  },
  {
    name: "API",
    tech: "REST · typed contracts",
    did: "POST /api/customers",
    when: "t+9 ms · 201 Created",
    glyph: <path d="M56 62h32l-5-4M56 62l0 0M88 78H56l5 4M66 90h20" />,
  },
  {
    name: "Database",
    tech: "Postgres",
    did: "Customer + outbox committed",
    when: "t+31 ms · one transaction",
    glyph: (
      <>
        <rect x="54" y="54" width="40" height="40" />
        <path d="M54 64h40M54 74h40M54 84h40M68 54v40M80 54v40" />
        <rect className={s.fill} x="54" y="64" width="40" height="10" />
      </>
    ),
  },
  {
    name: "Events",
    tech: "Queue · outbox relay",
    did: "customer.created queued",
    when: "t+40 ms · after commit",
    glyph: (
      <>
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} className={i === 4 ? s.fill : undefined} x={54 + i * 8} y="70" width="6" height="12" />
        ))}
      </>
    ),
  },
  {
    name: "Integrations",
    tech: "Webhooks · billing · CRM",
    did: "Billing account opened",
    when: "t+152 ms · signed webhook",
    glyph: (
      <>
        <path d="M72 72L56 58M72 72L92 62M72 72L62 92" />
        <circle className={s.fill} cx="72" cy="72" r="4" />
        <circle cx="56" cy="58" r="3.5" />
        <circle cx="92" cy="62" r="3.5" />
        <circle cx="62" cy="92" r="3.5" />
      </>
    ),
  },
  {
    name: "Cloud deployment",
    tech: "Edge + regions · CI/CD",
    did: "Trace stored · alerts quiet",
    when: "t+160 ms · region 2",
    glyph: (
      <>
        {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => <circle key={`${r}${c}`} className={r === 1 && c === 2 ? s.fill : undefined} cx={58 + c * 11} cy={58 + r * 11} r="2.4" />))}
      </>
    ),
  },
];
/* The trip: down through every layer, then back up to the screen. */
const TRIP = [0, 1, 2, 3, 4, 5, 6, 0];
const IDLE = "Simulation · one example action";
const RUN = "Running · follow the light";
const DONE = "Back on screen · saved and synced · 214 ms";

function Plane({ i, lit }: { i: number; lit: boolean }) {
  const c = cy(i);
  const top = `200,${c - B} ${200 + A},${c} 200,${c + B} ${200 - A},${c}`;
  const left = `${200 - A},${c} 200,${c + B} 200,${c + B + T} ${200 - A},${c + T}`;
  const right = `200,${c + B} ${200 + A},${c} ${200 + A},${c + T} 200,${c + B + T}`;
  return (
    <g className={s.plane} data-lit={lit || undefined}>
      <polygon className={s.edgeL} points={left} />
      <polygon className={s.edgeR} points={right} />
      <polygon className={s.top} points={top} />
      <g className={s.glyph} transform={`matrix(${A / 100} ${B / 100} ${-A / 100} ${B / 100} 200 ${c - B})`} vectorEffect="non-scaling-stroke">
        {LAYERS[i].glyph}
      </g>
    </g>
  );
}

export default function Hero({ data }: { data: HeroData }) {
  const ref = useRef<HTMLElement>(null);
  const [step, setStep] = useState(-1);
  const [status, setStatus] = useState(IDLE);
  const reduced = useRef(false);
  const running = step >= 0;
  const lit = running ? TRIP[step] : -1;

  const run = () => {
    if (running) return;
    if (reduced.current) {
      setStatus(DONE);
      return;
    }
    setStatus(RUN);
    setStep(0);
  };

  useEffect(() => {
    if (step < 0) return;
    const last = step === TRIP.length - 1;
    const id = window.setTimeout(
      () => {
        if (last) {
          setStep(-1);
          setStatus(DONE);
        } else setStep(step + 1);
      },
      last ? 900 : 560,
    );
    return () => window.clearTimeout(id);
  }, [step]);

  // Play the trip once when the hero is first seen; after that it is the visitor's.
  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current || !ref.current) return;
    let played = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !played) {
        played = true;
        window.setTimeout(() => {
          setStatus(RUN);
          setStep((s0) => (s0 < 0 ? 0 : s0));
        }, 700);
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const packetY = running ? cy(TRIP[step]) : cy(0);

  return (
    <section ref={ref} aria-labelledby="page-title" className={s.hero}>
      <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
      <h1 id="page-title" className={s.h1}>
        <span>{data.title[0]}</span> <em>{data.title[1]}</em>
      </h1>
      <p className={s.lead}>{data.lead}</p>

      <div className={s.figure}>
        <div className={`${s.col} ${s.colL}`} aria-hidden="true">
          {LAYERS.map((l, i) => (
            <div key={l.name} className={s.row} style={{ "--y": `${(cy(i) / H) * 100}%` } as CSSProperties} data-lit={lit === i || undefined}>
              <span className={s.tag}>
                <b>{l.name}</b>
                <small>{l.tech}</small>
              </span>
              <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
              <i className={s.leader} />
            </div>
          ))}
        </div>

        <div className={s.stage}>
          <svg className={s.stack} viewBox={`0 0 400 ${H}`} role="img" aria-label="Seven stacked layers of one web application, from the interface at the top to the cloud deployment at the bottom.">
            <line className={s.path} x1="200" y1={cy(0)} x2="200" y2={cy(6)} />
            {LAYERS.map((_, i) => LAYERS.length - 1 - i).map((i) => (
              <Plane key={i} i={i} lit={lit === i} />
            ))}
            <circle className={s.packet} data-idle={!running || undefined} cx="200" cy="0" r="4.5" style={{ transform: `translateY(${packetY}px)` }} />
          </svg>
          <button type="button" className={s.act} data-run={running || undefined} aria-disabled={running} onClick={run} style={{ top: `${(cy(0) / H) * 100}%` }}>
            <i aria-hidden="true" />
            Create a customer
          </button>
        </div>

        <div className={`${s.col} ${s.colR}`}>
          <ol className="sr-only">
            {LAYERS.map((l) => (
              <li key={l.name}>
                {l.name}: {l.did}, {l.when}
              </li>
            ))}
          </ol>
          {LAYERS.map((l, i) => (
            <div key={l.name} className={s.row} style={{ "--y": `${(cy(i) / H) * 100}%` } as CSSProperties} data-lit={lit === i || undefined} aria-hidden="true">
              <i className={s.leader} />
              <span className={s.out}>
                <small className={s.mName}>{l.name}</small>
                <span>{l.did}</span>
                <small>{l.when}</small>
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Every caption is rendered once and only its opacity changes, so
          swapping captions never moves text. */}
      <div className={s.now} aria-hidden="true">
        {[{ name: "Seven layers, one system", did: "Interface to cloud deployment" }, ...LAYERS].map((l, i) => (
          <p key={l.name} data-on={lit + 1 === i || undefined}>
            <b>{i ? `${String(i).padStart(2, "0")} · ${l.name}` : l.name}</b>
            <span>{"when" in l ? `${l.did} · ${l.when}` : l.did}</span>
          </p>
        ))}
      </div>
      <div className={s.status} aria-hidden="true">
        {[IDLE, RUN, DONE].map((t) => (
          <span key={t} data-on={status === t || undefined}>
            {t}
          </span>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {status === IDLE ? "" : status}
      </p>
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
    </section>
  );
}
