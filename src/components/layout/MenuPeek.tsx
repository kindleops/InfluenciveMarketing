"use client";

import { useState } from "react";
import styles from "./SiteHeader.module.css";

/*
 * The object that opens the page the visitor points at, beside the names in
 * the services menu. A picture is fetched when its name is pointed at, and the
 * one before it stays underneath until the new one is there. It repeats the
 * list, so it is hidden from assistive technology.
 */
export function MenuPeek({ still }: { still: string }) {
  const [asked, setAsked] = useState([still]);
  const [ready, setReady] = useState<string[]>([]);
  const [wall, setWall] = useState<[string | undefined, string | undefined]>([undefined, undefined]);
  if (!asked.includes(still)) setAsked([...asked, still]);
  if (wall[0] !== still && ready.includes(still)) setWall([still, wall[0]]);
  const arrived = (id: string) => setReady((r) => (r.includes(id) ? r : [...r, id]));

  return (
    <div className={styles.peek} aria-hidden="true">
      {asked.map((id) => (
        <picture key={id} data-show={wall[0] === id ? "now" : wall[1] === id ? "before" : undefined}>
          <source type="image/avif" srcSet={`/optic/menu/${id}.avif`} />
          <img
            src={`/optic/menu/${id}.webp`}
            alt=""
            width={600}
            height={780}
            decoding="async"
            ref={(el) => {
              if (el?.complete && el.naturalWidth) arrived(id);
            }}
            onLoad={() => arrived(id)}
          />
        </picture>
      ))}
    </div>
  );
}
