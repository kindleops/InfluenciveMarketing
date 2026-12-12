"use client";

import { useState } from "react";
import type { WorkShot, WorkShowcase } from "@/content/work";
import { Lightbox } from "./Lightbox";
import { shotNamed, shotSize } from "./Shot";
import s from "./FilmReel.module.css";

type Reel = Extract<WorkShowcase, { type: "reel" }>;

/**
 * Biluxr's walkthrough: a letterboxed reel of the brand (desktop frames, or
 * the phone frames on a narrow screen), chosen with a row of scene buttons,
 * then the duet of one request between member and concierge.
 */
export function FilmReel({ showcase, shots }: { showcase: Reel; shots: WorkShot[] }) {
  const [i, setI] = useState(0);
  const [box, setBox] = useState<number | null>(null);

  const all: WorkShot[] = [];
  const add = (name?: string) => {
    const x = shotNamed(shots, name);
    if (x && !all.includes(x)) all.push(x);
  };
  showcase.reel.forEach((r) => {
    add(r.shot);
    add(r.mobile);
  });
  showcase.duet.forEach((d) => add(d.shot));

  const scene = showcase.reel[i];
  const desk = shotNamed(shots, scene.shot);
  const phone = shotNamed(shots, scene.mobile);

  return (
    <div className={s.film}>
      <p className={s.kicker}>The reel · {showcase.reel.length} scenes</p>

      <div className={s.screen}>
        {desk && (
          <button type="button" key={i} className={s.frame} onClick={() => setBox(all.indexOf(desk))} aria-label={`Enlarge: ${desk.caption}`}>
            <picture>
              {phone?.srcSm && <source media="(max-width: 700px)" srcSet={`${phone.srcSm} 480w, ${phone.src} 1170w`} sizes="90vw" />}
              <img
                src={desk.srcSm ?? desk.src}
                srcSet={desk.srcSm ? `${desk.srcSm} 800w, ${desk.src} 1600w` : undefined}
                sizes="(min-width: 1480px) 1300px, 90vw"
                width={shotSize(desk).w}
                height={shotSize(desk).h}
                alt={desk.alt}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
              />
            </picture>
          </button>
        )}
      </div>

      <ul className={s.time} aria-label="Scenes">
        {showcase.reel.map((r, k) => (
          <li key={r.label}>
            <button type="button" aria-pressed={k === i} onClick={() => setI(k)}>
              {r.label}
            </button>
          </li>
        ))}
      </ul>
      <div className={s.sceneText} aria-live="polite">
        <p className={s.title}>
          <span className="sr-only">
            Scene {i + 1} of {showcase.reel.length}:{" "}
          </span>
          {scene.title}
        </p>
        <p className={s.sceneCaption}>{scene.caption}</p>
      </div>

      <div className={s.duet}>
        <h3 className={s.duetTitle}>{showcase.duetTitle}</h3>
        <div className={s.sides} aria-hidden="true">
          <span>The member, on a phone</span>
          <span />
          <span>The concierge, in Command</span>
        </div>
        <ol className={s.beats}>
          {showcase.duet.map((d) => {
            const x = shotNamed(shots, d.shot);
            return (
              <li key={d.title} className={s.beat} data-side={d.side}>
                {x && (
                  <figure className={s.beatShotWrap}>
                    <button type="button" className={s.beatShot} onClick={() => setBox(all.indexOf(x))} aria-label={`Enlarge: ${x.caption}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized static captures, already WebP */}
                      <img
                        src={x.srcSm ?? x.src}
                        srcSet={x.srcSm ? `${x.srcSm} ${shotSize(x).sm}w, ${x.src} ${shotSize(x).w}w` : undefined}
                        sizes={d.side === "member" ? "(min-width: 900px) 240px, 62vw" : "(min-width: 900px) 46vw, 92vw"}
                        width={shotSize(x).w}
                        height={shotSize(x).h}
                        alt={x.alt}
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  </figure>
                )}
                <div className={s.beatText}>
                  <p className={s.side}>{d.side === "member" ? "Member · phone" : "Concierge · Command"}</p>
                  <h4 className={s.beatTitle}>{d.title}</h4>
                  <p className={s.beatCaption}>{d.caption}</p>
                  {x?.redacted && <p className={s.redacted}>{x.redacted}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <Lightbox shots={all} index={box} onClose={() => setBox(null)} onIndex={setBox} />
    </div>
  );
}
