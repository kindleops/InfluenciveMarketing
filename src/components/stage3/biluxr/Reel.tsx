"use client";

import Image from "next/image";
import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import d from "./devices.module.css";
import s from "./reel.module.css";

/* The brand, frame by frame. A studio display and a phone show the same scene
   from one demo run at two sizes; a strip of film frames below chooses the
   scene. Changing scene is a cut: both screens change together under one pass
   of light, the phone lifting slightly as it takes the new frame. */

type Shot = { src: string; srcSm: string; alt: string };
export type ReelScene = { label: string; title: string; caption: string; desk: Shot; phone: Shot };

export function Reel({ scenes }: { scenes: ReelScene[] }) {
  const [i, setI] = useState(0);
  const [cut, setCut] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const scene = scenes[i];

  const go = useCallback(
    (n: number, focus = false) => {
      const k = (n + scenes.length) % scenes.length;
      setI(k);
      setCut((c) => c + 1);
      if (focus) tabs.current[k]?.focus();
    },
    [scenes.length],
  );

  const onKey = (e: KeyboardEvent) => {
    const to: Record<string, number> = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: scenes.length - 1 };
    if (!(e.key in to)) return;
    e.preventDefault();
    go(to[e.key], true);
  };

  return (
    <div className={s.reel}>
      <div className={s.copy}>
        <p className={s.count}>
          <span className={s.countNow}>{String(i + 1).padStart(2, "0")}</span>
          <span className={s.countOf}>/ {String(scenes.length).padStart(2, "0")}</span>
          <span className={s.countLabel}>{scene.label}</span>
        </p>
        <div id="reel-panel" role="tabpanel" aria-labelledby={`reel-tab-${i}`} className={s.panel} aria-live="polite">
          <h3 className={s.title} key={`t${cut}`}>
            <span className={s.quote}>“</span>
            {scene.title}
            <span className={s.quote}>”</span>
          </h3>
          <p className={s.caption}>{scene.caption}</p>
        </div>
        <p className={s.small}>Headlines are the product’s own copy, quoted from the captures.</p>
      </div>

      <div className={s.stage} data-cut={cut % 2 ? "a" : "b"}>
        <figure className={`${d.display} ${s.display}`}>
          <div className={d.displayBody}>
            <div className={d.displayScreen}>
              {scenes.map((sc, n) => (
                <div key={sc.label} className={s.layer} data-on={n === i || undefined}>
                  <Image src={sc.desk.src} alt={n === i ? sc.desk.alt : ""} fill sizes="(max-width: 760px) 94vw, 66vw" quality={82} className={d.img} />
                </div>
              ))}
              <span className={d.glass} aria-hidden />
              <span className={s.pass} key={`p${cut}`} aria-hidden />
            </div>
          </div>
          <div className={d.stand} aria-hidden>
            <span className={d.neck} />
            <span className={d.foot} />
          </div>
        </figure>

        <figure className={`${d.phone} ${s.phone}`} key={`ph${cut}`}>
          <span className={d.btnL} aria-hidden />
          <span className={d.btnL2} aria-hidden />
          <span className={d.btnR} aria-hidden />
          <div className={d.phoneBody}>
            <div className={d.phoneScreen}>
              <div className={d.status} aria-hidden>
                <span className={d.island} />
                <span className={d.batt} />
              </div>
              <div className={d.phoneShot}>
                {scenes.map((sc, n) => (
                  <div key={sc.label} className={s.layer} data-on={n === i || undefined}>
                    <Image src={sc.phone.src} alt={n === i ? sc.phone.alt : ""} fill sizes="(max-width: 760px) 44vw, 260px" quality={82} className={d.img} />
                  </div>
                ))}
              </div>
              <div className={d.home} aria-hidden>
                <span />
              </div>
              <span className={d.glass} aria-hidden />
            </div>
          </div>
        </figure>
      </div>

      <div className={s.strip} role="tablist" aria-label="Scenes" onKeyDown={onKey}>
        {scenes.map((sc, n) => (
          <button
            key={sc.label}
            ref={(el) => {
              tabs.current[n] = el;
            }}
            type="button"
            role="tab"
            id={`reel-tab-${n}`}
            aria-selected={n === i}
            aria-controls="reel-panel"
            tabIndex={n === i ? 0 : -1}
            className={s.frame}
            onClick={() => go(n)}
          >
            <span className={s.frameImg}>
              <Image src={sc.desk.srcSm} alt="" fill sizes="(max-width: 760px) 24vw, 220px" quality={75} className={d.img} />
            </span>
            <span className={s.frameMeta}>
              <span className={s.frameN}>{String(n + 1).padStart(2, "0")}</span>
              {sc.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
