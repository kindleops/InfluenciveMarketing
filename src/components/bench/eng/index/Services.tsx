"use client";

import Link from "next/link";
import { type ReactNode, useEffect, useRef, useState } from "react";
import o from "@/components/optic/optic.module.css";
import s from "./services.module.css";

/*
 * Below the /services film: every service once, its name large and one fact
 * under it, and beside the names one enormous photograph at a time, of the
 * service that is pointed at, focused or passing the middle of the screen,
 * the full height of it. The pictures repeat the list, so they are hidden from assistive
 * technology; the list carries the links.
 *
 * A picture is fetched when its service comes up, or is the next one to, and
 * the one before it stays until it is there. Until a service has its own picture,
 * the last one stands.
 */

export type Picture = { tall: string; wide: string; avif: boolean };
export type Item = { slug: string; href: string; label: string; fact?: string; picture?: Picture };
export type Group = { title: string; line: string; items: Item[] };

export function Services({ head, groups }: { head: ReactNode; groups: Group[] }) {
  const items = groups.flatMap((g) => g.items);
  const [passing, setPassing] = useState(items[0]!.slug);
  const [pointed, setPointed] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setPassing((e.target as HTMLElement).dataset.service!)), { rootMargin: "-54% 0px -45.9% 0px" });
    list.current?.querySelectorAll("[data-service]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const on = pointed ?? passing;
  const at = items.findIndex((i) => i.slug === on);
  const seen = items.filter((i) => i.picture);
  const wanted = (items.slice(0, at + 1).findLast((i) => i.picture) ?? seen[0])?.slug;

  // Pictures that have been asked for, those that have arrived, and the two that are on the wall: the one before stays under the new one.
  const [asked, setAsked] = useState<string[]>(wanted ? [wanted] : []);
  const [ready, setReady] = useState<string[]>([]);
  const [wall, setWall] = useState<[string | undefined, string | undefined]>([wanted, undefined]);
  // Once the wanted one is there, the one after it is fetched too: the names pass quicker than a picture travels.
  const next = wanted && ready.includes(wanted) ? seen[seen.findIndex((i) => i.slug === wanted) + 1]?.slug : undefined;
  const ask = [wanted, next].filter((x) => x && !asked.includes(x)) as string[];
  if (ask.length) setAsked([...asked, ...ask]);
  if (wanted && wall[0] !== wanted && ready.includes(wanted)) setWall([wanted, wall[0]]);

  const arrived = (slug: string) => setReady((r) => (r.includes(slug) ? r : [...r, slug]));

  return (
    <div className={s.layout}>
      <div className={s.side} aria-hidden="true">
        <div className={s.wall}>
          {items
            .filter((i) => i.picture && asked.includes(i.slug))
            .map((i, n) => {
              const { tall, wide, avif } = i.picture!;
              return (
                <picture key={i.slug} className={s.picture} data-piece={i.slug} data-on={on === i.slug ? "" : undefined} data-show={wall[0] === i.slug ? "now" : wall[1] === i.slug ? "before" : undefined}>
                  {avif && <source media="(max-width: 61.9375em)" type="image/avif" srcSet={`${wide}.avif`} />}
                  <source media="(max-width: 61.9375em)" type="image/webp" srcSet={`${wide}.webp`} />
                  {avif && <source type="image/avif" srcSet={`${tall}.avif`} />}
                  <img src={`${tall}.webp`} alt="" loading={n ? "eager" : "lazy"} decoding="async" ref={(el) => {
                      if (el?.complete && el.naturalWidth) arrived(i.slug);
                    }}
                    onLoad={() => arrived(i.slug)}
                  />
                </picture>
              );
            })}
        </div>
      </div>

      <div ref={list} className={s.list} onMouseLeave={() => setPointed(null)}>
        <div className={s.head}>{head}</div>
        {groups.map((g, n) => (
          <div key={g.title} role="group" aria-labelledby={`group-${n}`}>
            <div className={s.group}>
              <h3 id={`group-${n}`} className={o.sub}>
                {g.title}
              </h3>
              <p>{g.line}</p>
            </div>
            <ul role="list">
              {g.items.map((i) => (
                <li key={i.href} data-service={i.slug} data-on={on === i.slug ? "" : undefined} onMouseEnter={() => setPointed(i.slug)} onFocus={() => setPointed(i.slug)} onBlur={() => setPointed(null)}>
                  <Link href={i.href} className={s.name}>
                    {i.label}
                  </Link>
                  {i.fact && <p className={o.body}>{i.fact}</p>}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
