"use client";

import { useEffect, useRef, useState } from "react";
import d from "./dock.module.css";

/*
 * The parts of a long page and the way to start, on one dark strip at the
 * foot of a wide screen. It comes once the opening is behind the reader and
 * leaves for the instrument (whose controls are down there) and the close.
 */
export function Dock({ parts, href }: { parts: { id: string; label: string }[]; href: string }) {
  const root = useRef<HTMLElement>(null);
  const [at, setAt] = useState<string>();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const page = root.current!.parentElement!;
    const reading = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setAt(e.target.id)), { rootMargin: "-40% 0px -55% 0px" });
    page.querySelectorAll<HTMLElement>("[id]").forEach((e) => parts.some((p) => p.id === e.id) && reading.observe(e));

    const opening = page.querySelector("section");
    const inTheWay = new Set<Element>();
    let past = false;
    const tell = () => setShown(past && !inTheWay.size);
    const top = new IntersectionObserver(([e]) => {
      past = !e.isIntersecting && e.boundingClientRect.top < 0;
      tell();
    });
    if (opening) top.observe(opening);
    const foot = new IntersectionObserver(
      (es) => {
        es.forEach((e) => (e.isIntersecting ? inTheWay.add(e.target) : inTheWay.delete(e.target)));
        tell();
      },
      { rootMargin: "-82% 0px 0px 0px" },
    );
    page.querySelectorAll("[data-instrument], [data-demo], [data-page-close]").forEach((e) => foot.observe(e));
    return () => [reading, top, foot].forEach((x) => x.disconnect());
  }, [parts]);

  return (
    <nav ref={root} className={d.dock} data-shown={shown ? "" : undefined} aria-label="On this page" inert={!shown}>
      <ul role="list">
        {parts.map((p) => (
          <li key={p.id}>
            <a href={`#${p.id}`} aria-current={at === p.id ? "location" : undefined}>
              {p.label}
            </a>
          </li>
        ))}
      </ul>
      <a href={href}>Start a project</a>
    </nav>
  );
}
