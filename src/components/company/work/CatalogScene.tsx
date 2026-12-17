"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { WorkShot } from "@/content/work";
import { ShotImg } from "@/components/work/Shot";
import { useFilm } from "../film";
import { Browser, PlayButton, Tick } from "../Parts";
import s from "./catalog.module.css";

/*
 * /work: the catalog as a window. Each entry is a row with its kind and
 * where it stands; the selected row opens on the right: an own product
 * shows its lead capture (a local run on synthetic data), the internal
 * build and the concepts show what the system is made of, drawn in code.
 * The film steps through the own products and rests on this website.
 */

export type CatalogEntry = {
  slug: string;
  name: string;
  kind: string;
  /** "built" products and internal builds; "concept" for concepts. */
  look: "built" | "concept";
  stage: string;
  archetype: string;
  parts: string[];
  measures: string[];
  measuresLabel: string;
  shot?: WorkShot;
};

const DELAYS = [1400, 1400, 1400, 1400] as const;

export function CatalogScene({ entries }: { entries: CatalogEntry[] }) {
  const { beat, last, playing, still, ended, ref, toggle: play, seek } = useFilm(DELAYS);
  const [pick, setPick] = useState<number | null>(null);
  const at = pick ?? Math.min(beat, entries.length - 1);
  const e = entries[at];

  const choose = (i: number) => {
    setPick(i);
    seek(Math.min(i, last), false);
  };
  const toggle = () => {
    setPick(null);
    play();
  };

  return (
    <figure className={s.figure} ref={ref}>
      <Browser className={s.win} url={e.shot ? `${e.name.toLowerCase()} · local run on synthetic data` : "Work catalog"} mono={e.name[0]}>
        <div className={s.app}>
          <div className={s.list}>
            <p className={s.listHead}>
              <b>Work</b>
              <span>{entries.length} entries</span>
            </p>
            <ol className={s.rows} aria-label="Entries in the catalog">
              {entries.map((x, i) => (
                <li key={x.slug}>
                  <button type="button" className={s.row} aria-pressed={i === at} onClick={() => choose(i)}>
                    <span className={s.name}>{x.name}</span>
                    <span className={s.kind} data-look={x.look}>
                      {x.kind}
                    </span>
                    <span className={s.stage}>{x.stage}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>

          <div className={s.open} key={e.slug} aria-live="polite">
            <p className={s.openHead}>
              <b>{e.name}</b>
              <span>{e.archetype}</span>
            </p>
            {e.shot ? (
              <div className={s.capture}>
                <ShotImg shot={e.shot} sizes="(min-width: 1100px) 640px, 92vw" eager={at === 0} className={s.img} />
              </div>
            ) : e.look === "built" ? (
              <div className={s.parts} data-look="checks">
                <p className={s.partsLabel}>Checks that run against it</p>
                <ul role="list">
                  {e.measures.slice(0, 6).map((p, i) => (
                    <li key={p} style={{ "--i": i } as CSSProperties}>
                      <Tick done />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className={s.parts} data-look={e.look}>
                <p className={s.partsLabel}>{e.look === "concept" ? "The system we would build" : "What it is made of"}</p>
                <ul role="list">
                  {e.parts.map((p, i) => (
                    <li key={p} style={{ "--i": i } as CSSProperties}>
                      <span aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className={s.foot}>
              <p className={s.measures}>
                <span>{e.measuresLabel}</span> {e.measures.slice(0, 2).join(" · ")}
              </p>
              <Link href={`/work/${e.slug}`} className={s.openLink}>
                Open the case file
              </Link>
            </div>
          </div>
        </div>
      </Browser>
      <figcaption className={s.caption}>
        <span>Every entry in the catalog, with its kind and where it stands. Pick one to open it; product screens come from local runs on synthetic data.</span>
        {!still && <PlayButton playing={playing} ended={ended} onClick={toggle} />}
      </figcaption>
    </figure>
  );
}
