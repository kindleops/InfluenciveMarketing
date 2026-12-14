"use client";

import { useState } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { CausticField } from "@/labs/ui/caustic-field/CausticField";
import { OpticalGlass } from "@/labs/ui/optical-glass/OpticalGlass";
import s from "./experience.module.css";

/* Experience mode: the caustic field in three applications for one
   fictional spa, Brinehall Baths. The pool hall (a website's first screen,
   where a touch sends ripples across the water), a product on a lit floor
   (the field laid flat in perspective under a drawn jar), and a wayfinding
   wall lit from the pool below. Every schedule and product detail is
   example data. Sizes to its container; `still` (or the visitor's
   reduced-motion setting) holds one frame. */

type App = "pool" | "product" | "wayfinding";
const APPS: { v: App; label: string }[] = [
  { v: "pool", label: "Pool hall" },
  { v: "product", label: "Product" },
  { v: "wayfinding", label: "Wayfinding" },
];

function Mark() {
  return (
    <p className={s.mark}>
      <span className={s.markName}>Brinehall Baths</span>
      <span className={s.markNote}>Fictional brand · example</span>
    </p>
  );
}

function Pool({ calm }: { calm: boolean }) {
  return (
    <div className={s.pool}>
      <CausticField ink="#03201c" light="#b6f2e4" scale={330} speed={0.32} focus={2.3} intensity={1.05} dispersion={0.22} seed={12} lightPosition={[0.74, -0.12]} ripples still={calm} />
      <div className={s.poolShade} aria-hidden="true" />
      <header className={s.poolHead}>
        <Mark />
        <nav aria-label="Example site navigation" className={s.poolNav}>
          <span>Pools</span>
          <span>Hours</span>
          <span>Visit</span>
        </nav>
      </header>
      <div className={s.poolCopy}>
        <p className={s.poolKicker}>Open from six, every day</p>
        <p className={s.poolHeadline}>Three pools under north light.</p>
        <p className={s.poolHint} aria-hidden="true">
          {calm ? "Still frame: motion is paused" : "Touch the water"}
        </p>
      </div>
      <OpticalGlass as="section" aria-label="Today's sessions, example data" className={s.sessions} tint="#04211d" opacity={0.35} sheen={0.6} dispersion={0.3} bezel={18} thickness={26} radius={6} blur={3} forceReducedMotion={calm}>
        <p className={s.sessionsHead}>
          <span>Today</span>
          <span>Example data</span>
        </p>
        <dl className={s.sessionList}>
          <div>
            <dt>Cold pool</dt>
            <dd>
              <span className={s.temp}>12 °C</span>
              <span>06:00 to 10:00</span>
            </dd>
          </div>
          <div>
            <dt>Warm pool</dt>
            <dd>
              <span className={s.temp}>34 °C</span>
              <span>06:00 to 22:00</span>
            </dd>
          </div>
          <div>
            <dt>Still pool</dt>
            <dd>
              <span className={s.temp}>28 °C</span>
              <span>18:00 to 22:00, quiet</span>
            </dd>
          </div>
        </dl>
      </OpticalGlass>
    </div>
  );
}

/** A glass jar of bath salt, drawn: clear walls with two highlights, crystals inside, a brass lid and a paper label. */
function Jar() {
  const crystals = Array.from({ length: 90 }, (_, i) => {
    const a = (i * 137.5 * Math.PI) / 180;
    const r = Math.sqrt(i / 90);
    const x = 100 + Math.cos(a) * r * 62;
    const y = 252 + Math.sin(a) * r * 58 + (i % 7) * 2;
    const k = 4 + ((i * 7) % 5);
    return `M${(x - k).toFixed(1)} ${y.toFixed(1)}l${k} -${(k * 0.8).toFixed(1)}l${k} ${(k * 0.7).toFixed(1)}l-${(k * 0.6).toFixed(1)} ${k}z`;
  }).join("");
  return (
    <svg className={s.jar} viewBox="0 0 200 340" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="bh-glass" x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
          <stop offset="0.12" stopColor="#fff" stopOpacity="0.04" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0.03" />
          <stop offset="0.93" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.06" />
        </linearGradient>
        <linearGradient id="bh-salt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6efe3" />
          <stop offset="1" stopColor="#cdbfa8" />
        </linearGradient>
        <linearGradient id="bh-lid" x1="0" x2="1">
          <stop offset="0" stopColor="#6b4a1f" />
          <stop offset="0.3" stopColor="#e2b867" />
          <stop offset="0.45" stopColor="#fff0c8" />
          <stop offset="0.62" stopColor="#b9853b" />
          <stop offset="1" stopColor="#4d3313" />
        </linearGradient>
        <clipPath id="bh-body">
          <path d="M28 92c0-14 10-22 26-22h92c16 0 26 8 26 22v206c0 18-12 28-30 28H58c-18 0-30-10-30-28z" />
        </clipPath>
      </defs>
      <g clipPath="url(#bh-body)">
        <rect x="20" y="150" width="160" height="190" fill="url(#bh-salt)" />
        <path d={crystals} fill="#fffaf0" opacity="0.55" />
        <rect x="20" y="60" width="160" height="280" fill="url(#bh-glass)" />
      </g>
      <path d="M28 92c0-14 10-22 26-22h92c16 0 26 8 26 22v206c0 18-12 28-30 28H58c-18 0-30-10-30-28z" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5" />
      <rect x="40" y="40" width="120" height="34" rx="4" fill="url(#bh-lid)" />
      <path d="M40 48h120M40 66h120" stroke="#000" strokeOpacity="0.18" />
      <rect x="44" y="176" width="112" height="98" fill="#f4efe6" />
      <text x="100" y="206" textAnchor="middle" className={s.jarName}>
        Brinehall
      </text>
      <path d="M62 216h76" stroke="#1a2a28" strokeWidth="0.8" />
      <text x="100" y="234" textAnchor="middle" className={s.jarLine}>
        Mineral bath salt
      </text>
      <text x="100" y="250" textAnchor="middle" className={s.jarLine}>
        400 g · example
      </text>
      <rect x="36" y="96" width="7" height="190" rx="3.5" fill="#fff" opacity="0.32" />
      <rect x="152" y="104" width="4" height="160" rx="2" fill="#fff" opacity="0.18" />
    </svg>
  );
}

function Product({ calm }: { calm: boolean }) {
  return (
    <div className={s.product}>
      <div className={s.wall} aria-hidden="true" />
      <div className={s.floorWrap} aria-hidden="true">
        <div className={s.floor}>
          <CausticField ink="#140d06" light="#f3c983" scale={210} speed={0.28} focus={2.6} intensity={1.15} dispersion={0.3} seed={31} lightPosition={[0.42, 0.25]} still={calm} />
        </div>
      </div>
      <div className={s.dolly}>
        <div className={s.jarStage}>
          <span className={s.jarShadow} aria-hidden="true" />
          <Jar />
        </div>
      </div>
      <div className={s.productCopy}>
        <Mark />
        <p className={s.productHeadline}>Salt from the north shore</p>
        <dl className={s.productSpec}>
          <dt>Jar</dt>
          <dd>Clear glass, brass lid</dd>
          <dt>Weight</dt>
          <dd>400 g</dd>
          <dt>Light</dt>
          <dd>Through water, onto the floor</dd>
        </dl>
        <p className={s.productNote}>Fictional product, drawn in SVG; the floor is the caustic field in perspective.</p>
      </div>
    </div>
  );
}

function Arrow({ dir }: { dir: "down" | "up" | "left" | "right" }) {
  const rot = { right: 0, down: 90, left: 180, up: 270 }[dir];
  return (
    <svg className={s.arrow} viewBox="0 0 48 48" aria-hidden="true" focusable="false" style={{ transform: `rotate(${rot}deg)` }}>
      <path d="M6 24h32M26 11l13 13-13 13" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="square" />
    </svg>
  );
}

const SIGNS: { name: string; dir: "down" | "up" | "left" | "right"; level?: string; said: string }[] = [
  { name: "Pools", dir: "down", level: "−1", said: "down one level" },
  { name: "Steam rooms", dir: "right", said: "to the right" },
  { name: "Changing", dir: "left", said: "to the left" },
  { name: "Café and terrace", dir: "up", level: "1", said: "up one level" },
];

function Wayfinding({ calm }: { calm: boolean }) {
  return (
    <div className={s.way}>
      <CausticField ink="#0a1012" light="#cfeee7" scale={400} speed={0.26} focus={2.0} intensity={0.95} dispersion={0.16} seed={5} lightPosition={[0.5, 1.15]} ripples still={calm} />
      <div className={s.wayShade} aria-hidden="true" />
      <OpticalGlass as="section" aria-label="You are on level 0, Brinehall Baths, fictional" className={s.levelPlate} tint="#081012" opacity={0.4} sheen={0.7} dispersion={0.25} bezel={20} thickness={28} radius={2} blur={6} forceReducedMotion={calm}>
        <p className={s.levelNum} aria-hidden="true">
          0
        </p>
        <p className={s.levelText}>
          Ground floor
          <span>Brinehall Baths · fictional</span>
        </p>
      </OpticalGlass>
      <OpticalGlass as="nav" aria-label="Directions, example signage" className={s.directory} tint="#081012" opacity={0.4} sheen={0.7} dispersion={0.25} bezel={20} thickness={28} radius={2} blur={6} forceReducedMotion={calm}>
        <ul>
          {SIGNS.map((sg) => (
            <li key={sg.name}>
              <Arrow dir={sg.dir} />
              <span className={s.signName}>{sg.name}</span>
              <span className={s.sr}>, {sg.said}</span>
              {sg.level ? <span className={s.signLevel}>Level {sg.level}</span> : <span />}
            </li>
          ))}
        </ul>
      </OpticalGlass>
      <p className={s.wayNote} aria-hidden="true">
        Wall lit by the pool below · signage on etched glass · example
      </p>
    </div>
  );
}

export function Experience({ still = false }: { still?: boolean }) {
  const reduced = usePrefersReducedMotion();
  const [app, setApp] = useState<App>("pool");
  const [paused, setPaused] = useState(false);
  const calm = still || reduced || paused;
  return (
    <div className={s.root} data-app={app} data-calm={calm ? "" : undefined}>
      <div className={s.scene} key={app}>
        {app === "pool" ? <Pool calm={calm} /> : app === "product" ? <Product calm={calm} /> : <Wayfinding calm={calm} />}
      </div>
      <div className={s.controls}>
        <span role="group" aria-label="Application" className={s.tabs}>
          {APPS.map((a) => (
            <button key={a.v} type="button" aria-pressed={app === a.v} onClick={() => setApp(a.v)}>
              {a.label}
            </button>
          ))}
        </span>
        {!still && !reduced ? (
          <button type="button" className={s.pause} aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            {paused ? "Play" : "Pause"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
