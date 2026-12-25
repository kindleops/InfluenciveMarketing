"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import o from "../optic.module.css";
import a from "./album.module.css";
import { TALL } from "./Shot";

/*
 * The markets as what they are here: pictures. One scene, and the names by
 * region over its dark part. The scene is the city that is pointed at or
 * focused; where nothing hovers, the one the reader's scroll has reached. A
 * picture is fetched when its city is chosen, never before. Every name is a
 * link, so without script this is a list with one photograph.
 */

export type AlbumCity = { slug: string; city: string; where: string; industries: string; href: string; /** The picture's address without its frame. */ shot?: string; wide?: number; tall?: number };

type Shown = AlbumCity & { key: number };

function Picture({ of, first }: { of: Shown; first?: boolean }) {
  const [there, setThere] = useState(!!first);
  const img = useCallback((e: HTMLImageElement | null) => {
    if (e?.complete && e.naturalWidth) requestAnimationFrame(() => setThere(true));
  }, []);
  return (
    <picture className={a.shot} data-there={there ? "" : undefined} style={{ "--wide-sky": of.wide, "--tall-sky": of.tall } as React.CSSProperties}>
      <source media={TALL} type="image/avif" srcSet={`${of.shot}-tall.avif`} />
      <source media={TALL} type="image/webp" srcSet={`${of.shot}-tall.webp`} />
      <source type="image/avif" srcSet={`${of.shot}-wide.avif`} />
      <img ref={img} src={`${of.shot}-wide.webp`} alt="" width={2400} height={1350} loading="lazy" decoding="async" draggable={false} onLoad={() => setThere(true)} />
    </picture>
  );
}

export function Album({ regions }: { regions: { name: string; cities: AlbumCity[] }[] }) {
  const all = regions.flatMap((r) => r.cities);
  const start = all.find((c) => c.shot) ?? all[0];
  const [on, setOn] = useState(start);
  /* The last two pictures: the one that is coming, over the one it replaces. */
  const [shown, setShown] = useState<Shown[]>(start.shot ? [{ ...start, key: 0 }] : []);
  const list = useRef<HTMLDivElement>(null);
  const wait = useRef<ReturnType<typeof setTimeout>>(undefined);
  const now = useRef(start.slug);

  const choose = useCallback((c: AlbumCity, after = 90) => {
    clearTimeout(wait.current);
    if (c.slug === now.current) return;
    wait.current = setTimeout(() => {
      now.current = c.slug;
      setOn(c);
      if (c.shot) setShown((s) => [...s.slice(-1), { ...c, key: (s[s.length - 1]?.key ?? 0) + 1 }]);
    }, after);
  }, []);

  useEffect(() => {
    if (!list.current || window.matchMedia("(hover: hover)").matches) return;
    const by = new Map(all.map((c) => [c.slug, c]));
    const eye = new IntersectionObserver(
      (seen) => {
        const hit = seen.find((s) => s.isIntersecting);
        if (hit) choose(by.get((hit.target as HTMLElement).dataset.city!)!, 130);
      },
      { rootMargin: "-62% 0px -37% 0px" },
    );
    list.current.querySelectorAll("[data-city]").forEach((e) => eye.observe(e));
    return () => eye.disconnect();
    // The markets do not change while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [choose]);

  return (
    <div className={a.album}>
      <div className={a.scene} aria-hidden="true">
        {shown.map((s) => (
          <Picture key={s.key} of={s} first={s.key === 0} />
        ))}
        <p className={a.caption}>
          <span>{on.where}</span>
          <span>{on.industries}</span>
        </p>
      </div>
      <div className={`${o.wrap} ${a.list}`} ref={list}>
        {regions.map((r) => (
          <section key={r.name}>
            <h3>{r.name}</h3>
            <ul role="list">
              {r.cities.map((c) => (
                <li key={c.slug} data-city={c.slug} data-on={c.slug === on.slug ? "" : undefined} onPointerEnter={(e) => e.pointerType === "mouse" && choose(c)} onFocus={() => choose(c, 0)}>
                  <Link href={c.href} prefetch={false}>
                    {c.city}
                  </Link>
                  <p>
                    {c.where}. {c.industries}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
