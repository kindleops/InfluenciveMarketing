"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import { READINESS_LABEL, SYSTEMS } from "@/content/offerings";
import { allParts, PATHS, STAGES, type StageId } from "./arch-data";
import a from "./architecture.module.css";

type Link2 = { label: string; href: string };

/* Numbered in the same order as the register below the hero. */
const ORDERED = (["build", "automate", "grow"] as const).flatMap((p) => SYSTEMS.filter((x) => x.pillar === p));

/* Phone layout: the nine stages fold into a 3 × 3 serpentine. */
const SNAKE = [
  [1, 1],
  [1, 2],
  [1, 3],
  [2, 3],
  [2, 2],
  [2, 1],
  [3, 1],
  [3, 2],
  [3, 3],
];

export function SystemsArchitecture({ crumbs, lead, primary, secondary }: { crumbs: { name: string; path: string }[]; lead: string; primary: Link2; secondary: Link2 }) {
  const [sys, setSys] = useState("customer-acquisition");
  const [stage, setStage] = useState<StageId>("qualify");
  const [hop, setHop] = useState(0);
  const [live, setLive] = useState(false);
  const root = useRef<HTMLElement>(null);

  const system = SYSTEMS.find((x) => x.slug === sys)!;
  const lit = new Set(PATHS[sys]?.stages ?? []);
  const parts = new Set(allParts(sys));
  const route = STAGES.map((s, i) => (lit.has(s.id) ? i : -1)).filter((i) => i >= 0);
  const st = STAGES.find((x) => x.id === stage)!;
  const users = SYSTEMS.filter((x) => PATHS[x.slug]?.stages.includes(stage));

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting && !matchMedia("(prefers-reduced-motion: reduce)").matches), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!live) return;
    const t = setInterval(() => setHop((h) => h + 1), 1500);
    return () => clearInterval(t);
  }, [live]);

  const at = route.length ? route[hop % route.length] : 0;

  return (
    <section ref={root} className={a.hero} aria-labelledby="page-title" id="architecture">
      <div className={`container ${a.wall}`}>
        <HeroCrumbs crumbs={crumbs} className={a.crumbs} />
        <div className={a.sheet}>
          <p className={a.sheetMark} aria-hidden="true">
            <span>Sheet S-01</span>
            <span>Business systems architecture</span>
            <span>Example data</span>
          </p>

          <div className={a.head}>
            <h1 id="page-title" className={a.title}>
              <span>Start from the system</span>{" "}
              <em>
                <span>your business</span> <span>is missing.</span>
              </em>
            </h1>
            <div className={a.aside}>
              <p className={a.lead}>{lead}</p>
              <div className={a.ctas}>
                <Button href={primary.href} arrow magnetic size="lg" className={a.ink}>
                  {primary.label}
                </Button>
                <Button href={secondary.href} variant="secondary" size="lg" className={a.inkGhost}>
                  {secondary.label}
                </Button>
              </div>
            </div>
          </div>

          <div className={a.plan} data-live={live || undefined}>
            <h2 className="sr-only">The architecture: nine stages from inquiry to reporting</h2>
            <div className={a.rail} aria-hidden="true">
              {STAGES.slice(0, -1).map((s, i) => (
                <i key={s.id} style={{ "--i": i } as CSSProperties} data-on={(lit.has(s.id) && lit.has(STAGES[i + 1].id)) || undefined} />
              ))}
              <b className={a.packet} style={{ "--at": at } as CSSProperties} />
            </div>
            <ol className={a.stages}>
              {STAGES.map((s, i) => (
                <li key={s.id} style={{ "--i": i, "--r": SNAKE[i][0], "--c": SNAKE[i][1] } as CSSProperties} data-dir={"rrdlldrr-"[i]}>
                  <button type="button" className={a.stage} aria-pressed={stage === s.id} data-on={lit.has(s.id) || undefined} onClick={() => setStage(s.id)}>
                    <span className={a.sn}>
                      {s.n}
                    </span>
                    <span className={a.sName}>{s.name}</span>
                    <span className="sr-only">{lit.has(s.id) ? ", built by the selected system" : ", not in the selected system"}</span>
                    <span className={a.sParts}>
                      {s.parts.map((p) => (
                        <span key={p.id} data-on={(lit.has(s.id) && parts.has(p.id)) || undefined}>
                          {p.name}
                        </span>
                      ))}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className={a.caption} aria-live="polite">
            <p className={a.capHead}>
              <b>
                {st.n} · {st.name}
              </b>{" "}
              {st.does}
            </p>
            <p className={a.capEx}>
              <span>Example record</span>
              {st.example}
            </p>
            <p className={a.capUsers}>
              <span>Built by</span>
              {users.length} of 10 systems
            </p>
          </div>

          <div className={a.ways}>
            <div className={a.waysHead}>
              <h2 className={a.waysTitle}>Ten ways through it</h2>
              <p className={a.legend}>
                <span className={a.dot} data-r="available" aria-hidden="true" /> Available now <span className={a.dot} data-r="by_arrangement" aria-hidden="true" /> By arrangement
              </p>
            </div>
            <ul className={a.sysList}>
              {ORDERED.map((x, i) => (
                <li key={x.slug}>
                  <button type="button" className={a.sys} aria-pressed={sys === x.slug} onClick={() => setSys(x.slug)}>
                    <span className={a.sysN}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={a.sysName}>{x.name}</span>
                    <span className={a.dot} data-r={x.readiness} aria-hidden="true" />
                    <span className="sr-only">, {READINESS_LABEL[x.readiness]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className={a.inspector} aria-live="polite">
            <p className={a.insTop}>
              <span className={a.ready} data-r={system.readiness}>
                {READINESS_LABEL[system.readiness]}
              </span>
              <span>
                Builds {lit.size} of {STAGES.length} stages
              </span>
            </p>
            <p className={a.insName}>{system.name}</p>
            <p className={a.insPath} aria-hidden="true">
              {STAGES.filter((x) => lit.has(x.id))
                .map((x) => x.short)
                .join(" → ")}
            </p>
            <p className={a.insOut}>{system.outcome}</p>
            <div className={a.insCtas}>
              <Link href="/start" className={a.go}>
                Start a project <span aria-hidden="true">→</span>
              </Link>
              <Link href="/intelligence" className={a.go2}>
                Ask the consultant
              </Link>
              <a href={`#${system.slug}`} className={a.go2}>
                Read the system ↓
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
