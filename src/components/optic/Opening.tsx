import type { CSSProperties, ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Crumbs } from "./Optic";
import { keepWhole } from "./whole";
import o from "./optic.module.css";
import s from "./opening.module.css";

/*
 * The way into a page: one photographed object, enormous, and the title in
 * the quiet part of its picture.
 *
 * The pictures (public/optic/still) are one series, shot in two studios.
 * "night" runs out into the page's black at its left and lower edges,
 * "morning" into its porcelain, so there is no edge where the picture ends
 * and the page begins. Each has a wide and a tall frame of its own; the tall
 * one is for phones and upright tablets, where the words stand above it.
 */

export type StillName = string;

/**
 * A digit of the display face is 0.623 em wide. A title's measure is counted
 * in digits and written in em, so the box keeps its width in the stand-in
 * face and no line turns when the typeface arrives.
 */
export const digits = (n: number) => `${(n * 0.623).toFixed(3)}em`;

type PictureProps = {
  /** The file's name in public/optic/still, without its frame: "agent-badge". */
  still: StillName;
  /** What a visitor who cannot see it should know. */
  alt: string;
  /** The first picture of a page is fetched first; any other waits. */
  first?: boolean;
  className?: string;
  /** Below this width the tall frame is used. */
  tall?: string;
  /** The picture out of focus, wide and tall: it stands there until the picture arrives. */
  soft?: [string, string];
};

/** The photograph alone, in its two frames. */
export function Still({ still, alt, first, className, tall = "(max-width: 69.9375em)", soft }: PictureProps) {
  const at = (frame: string, type: string) => `/optic/still/${still}-${frame}.${type}`;
  const early = (code: string) => `url(data:image/webp;base64,${code})`;
  return (
    <picture className={className} style={soft ? ({ "--soft-wide": early(soft[0]), "--soft-tall": early(soft[1]) } as CSSProperties) : undefined}>
      <source media={tall} type="image/avif" srcSet={at("tall", "avif")} width={1000} height={1200} />
      <source media={tall} type="image/webp" srcSet={at("tall", "webp")} width={1000} height={1200} />
      <source type="image/avif" srcSet={at("wide", "avif")} width={2000} height={1200} />
      <img src={at("wide", "webp")} alt={alt} width={2000} height={1200} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} decoding="async" />
    </picture>
  );
}

type OpeningProps = {
  still: StillName;
  alt: string;
  /** The studio the picture was shot in: it decides the ground and the ink. */
  light?: "night" | "morning";
  /** Hundredths of the picture's width it stands further to the right on a wide screen. */
  shift?: number;
  /** Hundredths of its height it stands lower there. */
  drop?: number;
  /** Hundredths of the tall frame that are bare above the object. */
  rise?: number;
  soft?: [string, string];
  /** Where the words stand beside the object. */
  place?: "middle" | "low" | "high";
  id?: string;
  title: ReactNode;
  /** How long a line of the title may get, in digits. Beside the picture on a wide screen the picture decides, unless a second number does. */
  measure?: number | [number, number];
  /** A title of more than forty letters: one step smaller beside its picture. */
  long?: boolean;
  lead: ReactNode;
  trail?: { name: string; path: string }[];
  href: string;
  action?: string;
  aside?: { label: string; href: string };
  /** One line at the foot: what the object is, when the picture alone does not say. */
  note?: ReactNode;
  /** Laid over the picture, in its own coordinates (a part that moves, a light that comes on). */
  over?: ReactNode;
  className?: string;
};

export function Opening({ still, alt, soft, light = "night", shift, drop, rise = 14, place = "middle", id = "page-title", title, measure = 11, long, lead, trail, href, action = "Start a project", aside, note, over, className }: OpeningProps) {
  return (
    <section className={`${o.room} ${s.opening}${className ? ` ${className}` : ""}`} data-ground={light === "morning" ? "porcelain" : "void"} data-light={light} data-place={place} data-daylight={light === "morning" ? "" : undefined} aria-labelledby={id}>
      <div className={`${o.wrap} ${s.words}`}>
        {trail && <Crumbs trail={trail} />}
        <h1 id={id} className={`${o.display} ${s.title}`} data-long={long ? "" : undefined} style={{ "--measure": digits(Array.isArray(measure) ? measure[0] : measure), "--beside": Array.isArray(measure) ? digits(measure[1]) : undefined } as CSSProperties}>
          {keepWhole(title)}
        </h1>
        <p className={`${o.lede} ${s.lead}`}>{keepWhole(lead)}</p>
        <div className={`${o.actions} ${s.actions}`}>
          <Button href={href} size="lg" arrow>
            {action}
          </Button>
          {aside && (
            <a href={aside.href} className={o.link}>
              {aside.label}
            </a>
          )}
        </div>
        {note && <p className={`${o.small} ${s.note}`}>{note}</p>}
      </div>
      {/* After the words: on a phone it stands under them, and a slow page must not push it down. */}
      <div className={s.scene} style={{ "--shift": shift ? `${shift}%` : undefined, "--drop": drop ? `${drop}%` : undefined, "--rise": rise } as CSSProperties}>
        <Still still={still} alt={alt} soft={soft} first className={s.still} />
        {over}
      </div>
    </section>
  );
}
