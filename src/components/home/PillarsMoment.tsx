"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Arrow } from "@/components/ui/Button";
import { PILLARS } from "@/content/pillars";
import { Still } from "@/components/optic/Opening";
import o from "@/components/optic/optic.module.css";
import type { Photograph } from "@/components/optic/stills";
import { prefersReducedMotion } from "@/lib/motion";
import s from "./pillars.module.css";

/*
 * The three words are the picture, and the tabs. Beside them one sheet at
 * life size shows what the chosen word means for one company, and the three
 * sheets are one story: a buyer finds Bellweir Logistics by searching for
 * what it does; a change arrives by email in the night and is dealt with;
 * and the delivery stands at its new dock on the board the team works from.
 * Bellweir and its customers are examples, as everywhere on this page.
 *
 * Every pillar's text and links are in the served page; two are hidden.
 * Choosing a word plays its sheet's one small movement, once.
 */

type Phase = "done" | "armed" | "play";

export function PillarsMoment({ photos }: { photos?: Photograph[] }) {
  const [active, setActive] = useState(1);
  // Served, without scripts and without motion: finished.
  const [phase, setPhase] = useState<Phase>("done");
  const scene = useRef<HTMLDivElement>(null);
  const p = PILLARS[active];

  useEffect(() => {
    const el = scene.current;
    if (!el || prefersReducedMotion()) return;
    let armed = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.intersectionRatio >= 0.55) {
          if (armed) setPhase("play");
          io.disconnect();
        } else if (!armed && !e.isIntersecting) {
          armed = true;
          setPhase("armed");
        }
      },
      { threshold: [0, 0.55] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const choose = (i: number) => {
    if (i === active) return;
    setActive(i);
    setPhase("play");
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (active + d + 3) % 3;
    choose(n);
    document.getElementById(`pillar-tab-${PILLARS[n].id}`)?.focus();
  };

  return (
    <div className={s.moment} data-shot={photos ? "" : undefined}>
      <div className={s.words} role="tablist" aria-label="Pillars" aria-orientation="vertical" onKeyDown={onKey}>
        {PILLARS.map((x, i) => (
          <button
            key={x.id}
            id={`pillar-tab-${x.id}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls="pillar-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => choose(i)}
          >
            {x.name}
          </button>
        ))}
      </div>

      {photos ? (
        <div className={s.prints}>
          {photos.map((x, i) => (
            <div key={x.still} className={s.print} data-on={i === active ? "" : undefined} aria-hidden={i !== active || undefined}>
              <Still still={x.still} alt={x.alt} tall="(max-width: 59.9375em)" />
            </div>
          ))}
        </div>
      ) : (
      <div ref={scene} className={s.scene} data-phase={phase} aria-hidden="true">
        {/* A new key when it is chosen: its movement starts from the beginning. */}
        <div key={`build ${p.id === "build"}`} hidden={p.id !== "build"}>
          <Board />
        </div>
        <div key={`automate ${p.id === "automate"}`} hidden={p.id !== "automate"}>
          <Mail />
        </div>
        <div key={`grow ${p.id === "grow"}`} hidden={p.id !== "grow"}>
          <Search />
        </div>
      </div>
      )}

      <div id="pillar-panel" role="tabpanel" aria-labelledby={`pillar-tab-${p.id}`} className={s.panel}>
        {PILLARS.map((x) => (
          <div key={x.id} className={s.pillar} hidden={x.id !== p.id}>
            <div className={s.plain}>
              <p className={o.lede}>{x.plain}</p>
              <Link href={`/${x.id}`} className={s.explore}>
                Explore {x.name} <Arrow />
              </Link>
            </div>
            <div>
              <ul className={s.caps} role="list">
                {x.capabilities.map((c) => (
                  <li key={c.name}>
                    <b>{c.name}</b>
                    <span>{c.detail}</span>
                  </li>
                ))}
              </ul>
              <ul className={s.services} role="list" aria-label={`${x.name} services`}>
                {x.services.map((sv) => (
                  <li key={sv.href}>
                    <Link href={sv.href} className={o.link}>
                      {sv.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const Tick = (
  <svg viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3.5 8.4 2.9 2.9 6.1-6.6" />
  </svg>
);

/** Grow: the search a buyer types, and the page written to answer it. */
function Search() {
  return (
    <div className={s.search}>
      <p className={s.query}>
        <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
          <circle cx="8.8" cy="8.8" r="5.6" />
          <path d="m13.2 13.2 3.6 3.6" />
        </svg>
        <span>freight delivery before 9 am columbus ohio</span>
      </p>
      <div className={s.result}>
        <p className={s.site}>
          <i>B</i>
          <span>
            <b>Bellweir Logistics</b>
            <small>Columbus › Early delivery</small>
          </span>
        </p>
        <p className={s.hit}>Freight delivery before 9 AM in Columbus</p>
        <p className={s.snippet}>Trucks at your dock from 5 AM, in a window you choose. See the docks we serve, what each one takes, and how to change a delivery after you book.</p>
        <p className={s.deeper}>
          <span>Docks and hours</span>
          <span>Get a quote</span>
          <span>Change a delivery</span>
        </p>
      </div>
      <div className={s.answer}>
        <b>Can I change the dock after booking?</b>
        <p>Yes, until the truck leaves. Write to dispatch at any hour.</p>
      </div>
    </div>
  );
}

/** Automate: the change that arrives at night, and what was done about it. */
function Mail() {
  return (
    <div className={s.mail}>
      <p className={s.subject}>
        <b>Friday&rsquo;s delivery, another dock</b>
        <span>Dispatch inbox</span>
      </p>
      <div className={s.letter}>
        <i>KS</i>
        <p>
          <b>
            Receiving, Kettleby Supply <time>2:14 AM</time>
          </b>
          Our rail yard dock is shut until Monday. Can Friday&rsquo;s delivery go to Canal Street instead?
        </p>
      </div>
      <div className={s.letter} data-reply="">
        <i>B</i>
        <p>
          <b>
            Bellweir Logistics <time>2:15 AM</time>
          </b>
          Yes. Delivery 2207 now goes to your Canal Street dock on Friday at 9:00 AM. The driver has the change, and nothing else is different.
        </p>
      </div>
      <ul className={s.did}>
        {["Found the delivery", "Checked the dock", "Moved it", "Told the driver"].map((x, i) => (
          <li key={x} style={{ "--i": i } as CSSProperties}>
            {Tick}
            {x}
          </li>
        ))}
      </ul>
      <p className={s.rule}>The agent may change the dock on the same day. A new address goes to Dana Ortiz, who runs operations, to approve.</p>
    </div>
  );
}

const HOURS = ["7 AM", "8 AM", "9 AM", "10 AM", "11 AM", "12 PM", "1 PM"];
const DOCKS: [string, [string, string, number, number][]][] = [
  ["Canal Street", [["Mallowpine Co.", "6 pallets", 0.15, 1.35], ["Corvanne", "9 pallets", 4.1, 1.6]]],
  ["Rail yard", [["Fennimore Labs", "4 pallets", 0.3, 1.45], ["Tolliver Cafe Group", "11 pallets", 4.55, 1.7]]],
  ["Fifth Avenue", [["Brennick Supply Co.", "18 pallets", 1.2, 2.2], ["Dellwyn Dental Group", "2 pallets", 4, 1.7]]],
];
const at = (from: number, long: number) => ({ "--from": from, "--long": long }) as CSSProperties;

/** Build: the board the team works from, where the delivery has moved. */
function Board() {
  return (
    <div className={s.board}>
      <p className={s.subject}>
        <b>Friday 18</b>
        <span>Docks</span>
      </p>
      <div className={s.hours}>
        {HOURS.map((h, i) => (
          <span key={h} style={at(i, 1)}>
            {h}
          </span>
        ))}
      </div>
      {DOCKS.map(([dock, runs], i) => (
        <div key={dock} className={s.dock}>
          <b>{dock}</b>
          <div>
            {runs.map(([who, load, from, long]) => (
              <Run key={who} who={who} load={load} style={at(from, long)} />
            ))}
            {i === 1 && <span className={s.ghost} style={at(2, 1.8)} />}
            {i === 0 && <Run who="Kettleby Supply" load="14 pallets" moved style={at(2, 1.8)} />}
          </div>
        </div>
      ))}
      <p className={s.detail}>
        <b>Delivery 2207</b>
        <span>Kettleby Supply, 14 pallets</span>
        <span>Canal Street at 9:00 AM</span>
        <span>Moved at 2:15 AM, from an email</span>
      </p>
    </div>
  );
}
function Run({ who, load, moved, style }: { who: string; load: ReactNode; moved?: boolean; style: CSSProperties }) {
  return (
    <span className={s.run} data-moved={moved || undefined} style={style}>
      <b>{who}</b>
      <small>{load}</small>
    </span>
  );
}
