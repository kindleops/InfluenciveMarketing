import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { Icon } from "../chapters/icons";
import { LiquidGlass } from "../chapters/LiquidGlass";
import { Gradient } from "../gradient/Gradient";
import { seedOf } from "../gradient/shader";
import s from "./page.module.css";

/*
 * The decision pages' hero: the trail as the one quiet line above the
 * headline, the headline in two tones, the page's paragraph (whole, never
 * cut), the way in, and the page's demonstration under them at the container's width, set like a
 * window on a gradient canvas (../gradient, the same canvas as the
 * chapters' visuals): a liquid glass window around the film, its rim
 * bending the canvas, with a quiet title bar (the window's controls,
 * decoration). On a phone the demonstration's top is in the first screen.
 */

export function Hero({
  crumbs,
  title,
  lead,
  primary,
  secondary,
  children,
  id = "hero-title",
  look,
}: {
  crumbs: { name: string; path: string }[];
  title: [string, string];
  lead: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
  children: ReactNode;
  id?: string;
  /**
   * The page's art direction (../material/direction.ts): its environment,
   * the frame around the demonstration, how the headline's second line is
   * set, alignment and scale. Without it: a window on Dusk, the second line
   * in grey.
   */
  look?: HeroLook;
}) {
  const frame = look?.frame ?? "window";
  return (
    <section
      className={`${s.hero} ${look?.envClass ?? ""}`}
      aria-labelledby={id}
      data-frame={frame}
      data-second={look?.second}
      data-align={look?.align}
      data-scale={look?.scale}
      style={look?.style}
    >
      <div className={s.heroWrap}>
        <div className={s.heroHead}>
          <nav aria-label="Breadcrumb" className={s.crumbs}>
            <ol>
              <li>
                <Link href="/">Home</Link>
              </li>
              {crumbs.map((c, i) => (
                <li key={c.path}>
                  {i === crumbs.length - 1 ? (
                    <span aria-current="page">{c.name}</span>
                  ) : (
                    <Link href={c.path}>{c.name}</Link>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <h1
            id={id}
            className={s.h1}
            data-long={title[0].length + title[1].length > 58 ? "" : undefined}
          >
            <span className={`${s.line} ${pm.rise}`} style={d(0)}>
              {keepWhole(title[0])}
            </span>{" "}
            <span className={`${s.tone} ${pm.rise}`} style={d(1)}>
              {title[1]}
            </span>
          </h1>
        </div>
        <div className={`${s.heroAside} ${pm.rise}`} style={d(2)}>
          <p className={s.lead}>{lead}</p>
          <div className={s.actions}>
            <Button href={primary.href} arrow>
              {primary.label}
            </Button>
            {secondary && (
              <a href={secondary.href} className={s.textLink}>
                {secondary.label}
              </a>
            )}
          </div>
        </div>
        <div className={s.product}>
          <Gradient seed={look?.seed ?? seedOf(title.join(" "))} className={s.canvas} bevel={11} bend={26} flip={look?.flip ?? true}>
            <LiquidGlass className={s.bezel} contentClassName={s.bezelIn} data-pane="" refraction={false}>
              {frame !== "pane" && (
                <div className={s.chrome} aria-hidden="true">
                  <span className={s.lights}>
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className={s.chromeEnd}>
                    <Icon name="sidebar" size={15} />
                    <Icon name="share" size={15} />
                    <Icon name="more" size={15} />
                  </span>
                </div>
              )}
              {children}
            </LiquidGlass>
          </Gradient>
        </div>
        {/* Every film is set at an invented business, and some show real software: said once, in view, under each. */}
        <p className={s.note}>
          Example business, simulated data. Products named are illustrative; no integration, partnership or endorsement is implied.
        </p>
      </div>
    </section>
  );
}

/** How a page's hero is set: see ../material/direction.ts. */
export type HeroLook = {
  envClass?: string;
  frame?: "window" | "pane" | "bleed";
  second?: "tint" | "light" | "deck";
  align?: "start" | "center";
  scale?: "standard" | "display";
  seed?: number;
  flip?: boolean;
  style?: CSSProperties;
};

/** Stagger step for the premium rise. */
const d = (n: number) => ({ "--d": n }) as CSSProperties;

/** Keeps hyphenated words (multi-location) from breaking at the hyphen; the text is unchanged. */
function keepWhole(t: string): ReactNode {
  return t.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className={s.whole}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}

/** A phrase that stays on one line, in any heading. */
export function Whole({ children }: { children: ReactNode }) {
  return <span className={s.whole}>{children}</span>;
}

/** The first sentence of a passage, to set apart from the rest of it (Editorial). */
export function firstSentence(t: string) {
  const m = t.match(/^.+?[.!?](?=\s|$)/);
  return (m ? m[0] : t).trim();
}
