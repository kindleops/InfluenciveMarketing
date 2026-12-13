"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import s from "./worlds.module.css";

/* Creative capability as an art-direction desk: the same team composes a
   different world for each subject. Choose a world; the specimen is re-set in
   its own type, palette, material and interface. Subjects are fictional or
   our own (the research title is real). */

const WORLDS = [
  { id: "luxury", label: "Luxury", type: "Newsreader, display optical size", palette: ["#f1ece2", "#1f3a2e", "#a8874f", "#2a2622"], material: "Ivory paper, brass hairline" },
  { id: "engineering", label: "Engineering", type: "Archivo condensed, IBM Plex Mono", palette: ["#0b0d0c", "#6cf0a2", "#e2492b", "#c9d1cc"], material: "Obsidian, phosphor" },
  { id: "commercial", label: "Commercial", type: "Schibsted Grotesk", palette: ["#ffffff", "#111214", "#2f5bff", "#e9ecf2"], material: "Architectural white, product glass" },
  { id: "editorial", label: "Editorial", type: "Newsreader text, Archivo", palette: ["#f4f2ec", "#16171a", "#b4532a", "#d9d4c7"], material: "Paper, ink" },
  { id: "expressive", label: "Expressive", type: "Archivo, width 62 to 125", palette: ["#1a33b8", "#f4f3ef", "#8fa8ff", "#07080a"], material: "Cobalt, dimensional type" },
] as const;

type WorldId = (typeof WORLDS)[number]["id"];

function Specimen({ id }: { id: WorldId }) {
  switch (id) {
    case "luxury":
      return (
        <div className={s.lux}>
          <p className={s.luxMark}>Wrenmoor House</p>
          <p className={s.luxHead}>A table by the window, held until nine.</p>
          <div className={s.luxCard}>
            <span>Thursday</span>
            <span>Two guests</span>
            <span>20:30</span>
            <b>Held · confirmed by the concierge</b>
          </div>
          <p className={s.luxFoot}>Fictional property · example reservation</p>
        </div>
      );
    case "engineering":
      return (
        <div className={s.eng}>
          <p className={s.engHead}>Every request, accounted for.</p>
          <div className={s.engTrace}>
            <code>POST /v1/agreements</code>
            <code data-ok="">201 · 84 ms</code>
            <span className={s.engBars} aria-hidden="true">
              <i style={{ left: "0%", width: "14%" }} />
              <i style={{ left: "14%", width: "9%" }} />
              <i style={{ left: "23%", width: "52%" }} />
              <i style={{ left: "75%", width: "18%" }} />
            </span>
            <code>auth · validate · db.insert · webhook.enqueue</code>
          </div>
          <p className={s.engFoot}>Example trace · simulated</p>
        </div>
      );
    case "commercial":
      return (
        <div className={s.com}>
          <p className={s.comHead}>Know which campaign is doing the work.</p>
          <div className={s.comTable}>
            <div>
              <span>Search · brand terms</span>
              <b data-k="live">Live</b>
            </div>
            <div>
              <span>Paid social · retargeting</span>
              <b data-k="paused">Paused by owner</b>
            </div>
            <div>
              <span>Email · onboarding series</span>
              <b data-k="sched">Scheduled</b>
            </div>
          </div>
          <p className={s.comFoot}>Example interface · no real campaigns</p>
        </div>
      );
    case "editorial":
      return (
        <div className={s.edi}>
          <p className={s.ediKicker}>Research</p>
          <p className={s.ediHead}>Organic search after AI Overviews: what actually changed</p>
          <p className={s.ediBody}>
            <span className={s.drop}>T</span>he answer box moved up the page, and with it the threshold for what a page has to offer before anyone clicks. Set
            for reading: a text optical size, a measure near seventy characters, and figures that sit in the line.
          </p>
        </div>
      );
    case "expressive":
      return (
        <div className={s.exp}>
          <p className={s.expA}>Make it</p>
          <p className={s.expB}>unmistakable</p>
          <p className={s.expFoot}>One family, its full width range, set in depth</p>
        </div>
      );
  }
}

export function WorldDesk() {
  const [cur, setCur] = useState<WorldId>("luxury");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const w = WORLDS.find((x) => x.id === cur)!;
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const i = WORLDS.findIndex((x) => x.id === cur);
    const n = (i + (e.key === "ArrowRight" ? 1 : -1) + WORLDS.length) % WORLDS.length;
    setCur(WORLDS[n].id);
    tabs.current[n]?.focus();
  };
  return (
    <div className={s.desk}>
      <div role="tablist" aria-label="Worlds" className={s.tabs} onKeyDown={onKey}>
        {WORLDS.map((x, i) => (
          <button
            key={x.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`world-${x.id}`}
            aria-selected={cur === x.id}
            aria-controls="world-panel"
            tabIndex={cur === x.id ? 0 : -1}
            onClick={() => setCur(x.id)}
          >
            {x.label}
          </button>
        ))}
      </div>
      <div id="world-panel" role="tabpanel" aria-labelledby={`world-${cur}`} className={s.stage}>
        <div key={cur} className={s.plate} data-w={cur}>
          <Specimen id={cur} />
        </div>
        <dl className={s.spec}>
          <div>
            <dt>Type</dt>
            <dd>{w.type}</dd>
          </div>
          <div>
            <dt>Material</dt>
            <dd>{w.material}</dd>
          </div>
          <div>
            <dt>Palette</dt>
            <dd className={s.swatches}>
              {w.palette.map((c) => (
                <i key={c} style={{ background: c }} title={c} />
              ))}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
