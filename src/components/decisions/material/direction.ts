import type { CSSProperties } from "react";
import { CHAPTERS } from "@/content/commercial/chapters";
import type { VisualType } from "@/content/commercial/chapters";
import env from "./environments.module.css";

/*
 * Art direction for the service × industry pages: which environment a page
 * is lit by, its light partner, the order of its chapters' compositions
 * (its score), how its hero is set, and its motion. Deterministic: the same
 * page always gets the same direction, on the server and in the browser.
 *
 *   Service   sets the motion signature and the voice of the hero's second
 *             line.
 *   Industry  sets the light's angle and whether the field is flipped.
 *   Page      gets a score: three chapter archetypes, all different, suited
 *             to each chapter's visual, at most one on plain ground, and
 *             never the same score as any sibling (a page of the same
 *             service, or of the same industry). Its hero gets a frame, a
 *             second-line treatment, an alignment and a scale, and the
 *             page one of the signature sky's three dark lights. The colours
 *             are the same on every page; only their balance moves.
 *
 * The archetypes (styles: ../chapters/chapters.module.css):
 *   split      text beside the visual, the field bleeding off the page edge
 *   immersive  the field across the whole width, the text on a glass caption
 *   isolated   a large interaction alone on plain ground, its header above
 *   editorial  display typography, the visual small beside it as marginalia
 *   daylight   a light section: the light partner, dark ink, smoked glass
 *   diagram    the visual across the width on a drawn grid, no frame
 */

export type EnvName = "dusk" | "nightfall" | "daybreak" | "porcelain";
/** The hours of the signature sky, behind the opening of a decision page. */
export type Hour = "dusk" | "nightfall" | "daybreak";
export type Archetype = "split" | "immersive" | "isolated" | "editorial" | "daylight" | "diagram";
export type HeroFrame = "window" | "pane" | "bleed";
export type HeroSecond = "tint" | "light" | "deck";
export type Motion = "settle" | "brisk" | "slow";

export type Direction = {
  key: string;
  environment: EnvName;
  /** The hour of the sky behind the opening: one per service. */
  hour: Hour;
  /** The environment's class (on the hero and the chapters). */
  envClass: string;
  lightClass: string;
  score: Archetype[];
  hero: { frame: HeroFrame; second: HeroSecond; align: "start" | "center"; scale: "standard" | "display" };
  motion: Motion;
  /** 0..1: the hero field's seed. */
  seed: number;
  flip: boolean;
  /** Inline custom properties: the industry's light angle. */
  style: CSSProperties;
};

const MOTION: Record<string, Motion> = {
  "paid-media": "brisk",
  "web-design": "slow",
  "web-app-development": "brisk",
  cro: "brisk",
  "marketing-automation": "brisk",
  "ai-automation": "brisk",
  "social-media": "slow",
  "content-marketing": "slow",
};
const LIGHTS = ["dusk", "nightfall", "daybreak"] as const;
/** Machines work at night, search and reading begin the day, the rest is dusk. */
const HOURS: Record<string, Hour> = {
  "ai-automation": "nightfall",
  "ai-agent-development": "nightfall",
  "marketing-automation": "nightfall",
  "marketing-analytics": "nightfall",
  "web-app-development": "nightfall",
  seo: "daybreak",
  "local-seo": "daybreak",
  "content-marketing": "daybreak",
};

const ARCHETYPES: Archetype[] = ["split", "immersive", "isolated", "editorial", "daylight", "diagram"];
/** Visuals that need the width: never small, as marginalia. */
const WIDE = new Set<VisualType>(["ledger", "route", "annotate", "map"]);
/** Visuals that read as a drawing across the width. */
const DIAGRAM = new Set<VisualType>(["ledger", "route", "annotate", "map", "layers", "journey", "compare"]);
/** On plain ground, without the field. */
const PLAIN = new Set<Archetype>(["isolated", "diagram"]);

function suits(a: Archetype, t: VisualType | undefined) {
  if (!t) return true;
  if (a === "editorial") return !WIDE.has(t);
  if (a === "diagram") return DIAGRAM.has(t);
  return true;
}

/** FNV-1a, 32 bits: a stable hash for a string. */
function hash(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Every ordered triple of three different archetypes. */
const TRIPLES: Archetype[][] = [];
for (const a of ARCHETYPES) for (const b of ARCHETYPES) for (const c of ARCHETYPES) if (a !== b && b !== c && a !== c) TRIPLES.push([a, b, c]);

/**
 * The scores, solved once for every page with chapters: in a fixed order,
 * each page takes the first triple (from a point its key picks) that suits
 * its visuals, keeps the field in at least two chapters, has a light
 * chapter if the page's rhythm asks for one, and no sibling has taken.
 */
function solve(keys: string[]) {
  const out = new Map<string, Archetype[]>();
  const byService = new Map<string, Set<string>>();
  const byIndustry = new Map<string, Set<string>>();
  const taken = (m: Map<string, Set<string>>, k: string) => m.get(k) ?? m.set(k, new Set()).get(k)!;
  for (const key of [...keys].sort()) {
    const [service, industry] = key.split("/");
    const types = (CHAPTERS[key] ?? []).map((c) => c.visual.type);
    const h = hash(key);
    // Rhythm: two pages in three have one light chapter.
    const light = h % 3 !== 0;
    const sSet = taken(byService, service);
    const iSet = taken(byIndustry, industry);
    const ok = (t: Archetype[], strict: boolean) =>
      t.every((a, i) => suits(a, types[i])) &&
      t.filter((a) => PLAIN.has(a)).length <= 1 &&
      (!strict || t.includes("daylight") === light) &&
      !sSet.has(t.join()) &&
      !iSet.has(t.join());
    let pick: Archetype[] | undefined;
    for (const strict of [true, false]) {
      for (let i = 0; i < TRIPLES.length && !pick; i++) {
        const t = TRIPLES[(h + i * 7) % TRIPLES.length];
        if (ok(t, strict)) pick = t;
      }
      if (pick) break;
    }
    pick ??= ["split", "immersive", "daylight"];
    sSet.add(pick.join());
    iSet.add(pick.join());
    out.set(key, pick);
  }
  return out;
}

const SCORES = solve(Object.keys(CHAPTERS));

const FRAMES: HeroFrame[] = ["window", "pane", "bleed"];
const SECONDS: HeroSecond[] = ["tint", "light", "deck"];

/** The direction for /services/<service>/<industry>. */
export function directionFor(service: string, industry: string): Direction {
  const key = `${service}/${industry}`;
  const hs = hash(service);
  const hi = hash(industry);
  const hk = hash(key);
  const environment = LIGHTS[(hs + hi) % LIGHTS.length];
  const light = 168 + ((hi >>> 5) % 25);
  return {
    key,
    environment,
    hour: HOURS[service] ?? "dusk",
    envClass: env[environment],
    lightClass: env.porcelain,
    score: SCORES.get(key) ?? ["split", "immersive", "daylight"],
    hero: {
      // The frame turns with the page; the second line with the service, so
      // one service's pages share a voice; alignment and scale with the page.
      frame: FRAMES[(hk >>> 3) % 3],
      second: SECONDS[hs % 3],
      align: (hk >>> 7) % 4 === 0 ? "center" : "start",
      scale: (hk >>> 11) % 3 === 0 ? "display" : "standard",
    },
    motion: MOTION[service] ?? "settle",
    seed: ((hk >>> 13) % 1000) / 1000,
    flip: ((hi >>> 9) & 1) === 1,
    style: { "--m-light": `${light}deg` } as CSSProperties,
  };
}

/** Every page's direction, for the audit. */
export function allDirections() {
  return Object.keys(CHAPTERS)
    .sort()
    .map((k) => {
      const [s, i] = k.split("/");
      return directionFor(s, i);
    });
}
