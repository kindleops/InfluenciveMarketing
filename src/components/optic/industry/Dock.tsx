"use client";

import { useEffect, useRef, useState } from "react";
import d from "./dock.module.css";

/*
 * The parts of a long page and the way to start, on one dark strip at the
 * foot of a wide screen. It comes once the opening is behind the reader and
 * steps aside for whatever is worked by hand down there: the instruments, the
 * price sheet, folds, questions and links, the footer, and the keyboard.
 */
const IN_THE_WAY = "[data-instrument], [data-demo], [data-page-close], details, #model, #faq, #questions, #related";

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
    let keyboard = false;
    const tell = () => setShown(past && !keyboard && !inTheWay.size);
    const focus = () => {
      const f = document.activeElement;
      keyboard = !!f && page.contains(f) && !root.current?.contains(f) && f.matches(":focus-visible");
      tell();
    };
    page.addEventListener("focusin", focus);
    page.addEventListener("focusout", focus);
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
    page.querySelectorAll(IN_THE_WAY).forEach((e) => foot.observe(e));
    document.querySelectorAll("footer").forEach((e) => !page.contains(e) && foot.observe(e));
    return () => {
      [reading, top, foot].forEach((x) => x.disconnect());
      page.removeEventListener("focusin", focus);
      page.removeEventListener("focusout", focus);
    };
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
