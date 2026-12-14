"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FictionalMarker } from "@/labs/sites/fenwright/components/FictionalMarker";
import { Footer } from "@/labs/sites/fenwright/components/Footer";
import { Header } from "@/labs/sites/fenwright/components/Header";
import { routes } from "@/labs/sites/fenwright/routes";
import siteStyles from "@/labs/sites/fenwright/site.module.css";
import { cssVars, type Tokens } from "@/labs/sites/fenwright/tokens";
import k from "./kit.module.css";

/* A live miniature of the real example website: the site's own header,
   pages and footer, rendered at desktop width (1280 px) and scaled into the
   frame, driven by the kit's current tokens. It is a picture of the site, so
   it is inert and hidden from assistive technology; the link opens the real
   thing with the same settings. It mounts only when it comes near the
   screen, so the kit page stays light. */

const PAGES = [
  { path: "/", name: "Home" },
  { path: "/projects", name: "Projects" },
  { path: "/practice", name: "Practice" },
  { path: "/journal", name: "Journal" },
  { path: "/contact", name: "Contact" },
];

const WIDTH = 1280;

export function SiteMiniature({ tokens, site, query }: { tokens: Tokens; site: string; query: string }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [scale, setScale] = useState(0.5);
  const [height, setHeight] = useState(2400);
  const [page, setPage] = useState("/");

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / WIDTH));
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "800px 0px" });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setHeight(e.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, [near, page]);

  const route = routes.find((r) => r.path === page) ?? routes[0];
  const Page = route.component;
  const current = PAGES.find((p) => p.path === page) ?? PAGES[0];
  const href = `${site}${page === "/" ? "" : page}${query}`;

  return (
    <div className={k.mini}>
      <div className={k.miniBar}>
        <span className={k.miniUrl} aria-hidden="true">
          fenwright.example{page === "/" ? "" : page}
        </span>
        <span className={k.miniPages} role="group" aria-label="Page shown in the miniature">
          {PAGES.map((p) => (
            <button key={p.path} type="button" aria-pressed={page === p.path} onClick={() => setPage(p.path)}>
              {p.name}
            </button>
          ))}
        </span>
      </div>
      <div className={k.miniViewport} ref={box} tabIndex={0} role="region" aria-label={`Miniature of the example website's ${current.name} page, at desktop width. Scrolls; the link below opens the real page.`}>
        <div style={{ height: near ? height * scale : WIDTH * scale * 0.62 }}>
          {near ? (
            <div
              ref={inner}
              className={`${siteStyles.root} ${k.miniSite}`}
              style={{ ...cssVars(tokens), transform: `scale(${scale})` } as CSSProperties}
              inert
              aria-hidden="true"
            >
              <div className={siteStyles.top}>
                <FictionalMarker />
                <Header />
              </div>
              <main className={siteStyles.main}>
                <Page {...(route.props ?? {})} />
              </main>
              <Footer />
            </div>
          ) : (
            <p className={k.miniWait}>The website miniature loads as you reach it.</p>
          )}
        </div>
      </div>
      <p className={k.miniFoot}>
        <Link href={href}>
          Open the {current.name.toLowerCase()} page of the website <span aria-hidden="true">→</span>
        </Link>
        <span>Rendered from the site&rsquo;s own components with these tokens, at desktop width</span>
      </p>
    </div>
  );
}
