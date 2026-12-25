"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import o from "@/components/optic/optic.module.css";
import type { Photograph } from "@/components/optic/stills";
import { keepWhole } from "./words";
import p from "./plates.module.css";

/*
 * An index told in photographs. From 70em one picture holds the screen and
 * the pages stand in its quiet part as a list: the picture is the page that
 * is pointed at or focused, and the room takes the light it was shot in.
 * Below that the same list is a shelf of prints to swipe. Every name is a
 * link and every line is in the HTML; without script the first picture stays.
 */

export type Plate = { href: string; title: string; text: string } & Photograph;

const WIDE = "(min-width: 70em)";
const HAND = "(max-width: 69.9375em)";
/* What a frame loads where the other layout is on the screen: nothing. */
const BLANK = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

type Shown = Plate & { key: number };

/** The large picture: it comes in over the one it replaces once it has arrived. */
function Large({ of }: { of: Shown }) {
  const first = of.key === 0;
  const [there, setThere] = useState(first);
  const img = useCallback((e: HTMLImageElement | null) => {
    if (e?.complete && e.naturalWidth) requestAnimationFrame(() => setThere(true));
  }, []);
  return (
    <picture className={p.large} data-there={there ? "" : undefined} style={{ "--shift": `${of.shift ?? 0}%` } as CSSProperties}>
      <source media={HAND} srcSet={BLANK} />
      <source type="image/avif" srcSet={`/optic/still/${of.still}-wide.avif`} />
      <img ref={img} src={`/optic/still/${of.still}-wide.webp`} alt="" width={2000} height={1200} decoding="async" fetchPriority={first ? "high" : undefined} draggable={false} onLoad={() => setThere(true)} />
    </picture>
  );
}

export function Plates({ plates, opening, labelledby, children }: { plates: Plate[]; /** It is the page's first screen, under the menu. */ opening?: boolean; labelledby: string; children: ReactNode }) {
  const [on, setOn] = useState(0);
  const [shown, setShown] = useState<Shown[]>([{ ...plates[0], key: 0 }]);
  const now = useRef(0);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(wait.current), []);

  const choose = (i: number, after: number) => {
    clearTimeout(wait.current);
    if (i === now.current || !window.matchMedia(WIDE).matches) return;
    wait.current = setTimeout(() => {
      now.current = i;
      setOn(i);
      setShown((s) => [...s.slice(-1), { ...plates[i], key: s[s.length - 1].key + 1 }]);
    }, after);
  };

  const day = plates[on].light === "morning";
  return (
    <section className={`${o.room} ${p.room}`} data-ground={day ? "porcelain" : "void"} data-opening={opening ? "" : undefined} data-daylight={opening && day ? "" : undefined} aria-labelledby={labelledby}>
      <div className={p.scene} aria-hidden="true">
        {shown.map((s) => (
          <Large key={s.key} of={s} />
        ))}
      </div>
      <div className={p.words}>
        <div className={`${o.wrap} ${p.head}`}>{children}</div>
        <ul className={p.list} role="list">
          {plates.map((x, i) => (
            <li key={x.href} data-on={i === on ? "" : undefined}>
              <Link href={x.href} prefetch={false} onPointerEnter={(e) => e.pointerType === "mouse" && choose(i, 80)} onFocus={() => choose(i, 0)}>
                <picture className={p.print}>
                  <source media={WIDE} srcSet={BLANK} />
                  <source type="image/avif" srcSet={`/optic/still/${x.still}-tall.avif`} />
                  <img src={`/optic/still/${x.still}-tall.webp`} alt="" width={1000} height={1200} loading={opening && i < 2 ? "eager" : "lazy"} decoding="async" draggable={false} />
                </picture>
                <b>{keepWhole(x.title)}</b> <span>{x.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
