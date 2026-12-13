import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import d from "./devices.module.css";

/* Devices built in CSS: a black-chrome phone and a studio display, each with a
   glass layer and a light sweep. They frame the published captures exactly,
   never cropped beyond the screen. */

type Shot = { src: string; alt: string };

export function Phone({
  shot,
  sizes = "(max-width: 760px) 70vw, 340px",
  eager,
  className = "",
  style,
  children,
  screenClass = "",
}: {
  shot: Shot;
  sizes?: string;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  screenClass?: string;
}) {
  return (
    <figure className={`${d.phone} ${className}`} style={style}>
      <span className={d.btnL} aria-hidden />
      <span className={d.btnL2} aria-hidden />
      <span className={d.btnR} aria-hidden />
      <div className={d.phoneBody}>
        <div className={`${d.phoneScreen} ${screenClass}`}>
          <div className={d.status} aria-hidden>
            <span className={d.island} />
            <span className={d.batt} />
          </div>
          <div className={d.phoneShot}>
            <Image src={shot.src} alt={shot.alt} fill sizes={sizes} quality={82} loading={eager ? "eager" : undefined} fetchPriority={eager ? "high" : undefined} className={d.img} />
            {children}
          </div>
          <div className={d.home} aria-hidden>
            <span />
          </div>
          <span className={d.glass} aria-hidden />
          <span className={d.sweep} aria-hidden />
        </div>
      </div>
    </figure>
  );
}

export function Display({
  shot,
  sizes = "(max-width: 760px) 100vw, 980px",
  eager,
  className = "",
  stand = true,
  style,
  children,
  layer,
}: {
  shot: Shot;
  sizes?: string;
  eager?: boolean;
  className?: string;
  stand?: boolean;
  style?: CSSProperties;
  children?: ReactNode;
  /** Replaces the single capture with a custom screen layer (crossfades, camera moves). */
  layer?: ReactNode;
}) {
  return (
    <figure className={`${d.display} ${className}`} style={style}>
      <div className={d.displayBody}>
        <div className={d.displayScreen}>
          {layer ?? <Image src={shot.src} alt={shot.alt} fill sizes={sizes} quality={82} loading={eager ? "eager" : undefined} fetchPriority={eager ? "high" : undefined} className={d.img} />}
          {children}
          <span className={d.glass} aria-hidden />
          <span className={d.sweep} aria-hidden />
        </div>
      </div>
      {stand ? (
        <div className={d.stand} aria-hidden>
          <span className={d.neck} />
          <span className={d.foot} />
        </div>
      ) : null}
    </figure>
  );
}
