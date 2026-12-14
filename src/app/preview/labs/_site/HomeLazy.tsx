"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useInView } from "./discovery/useInView";
import s from "./home.module.css";
import { labsFile } from "@/labs/static-path";

/* Homepage sections that are interactive but heavy (the brand kits' drawing
   code, the glass engine): each loads in its own chunk only when its section
   nears the viewport, so the first paint carries none of it. Before that a
   still capture holds the space; it stays the fallback without script. */

const BrandPreview = dynamic(() => import("./discovery/BrandPreview"), { ssr: false, loading: () => null });
const HomePlayground = dynamic(() => import("./HomePlayground"), { ssr: false, loading: () => null });

const VIEWS = {
  brand: { load: BrandPreview, poster: labsFile("previews/kit-halvarre.webp"), label: "Brand preview" },
  playground: { load: HomePlayground, poster: labsFile("previews/playground-optical-glass.webp"), label: "Optical glass playground demonstration" },
} as const;

export function HomeLazy({ view }: { view: keyof typeof VIEWS }) {
  const box = useRef<HTMLDivElement>(null);
  const near = useInView(box, { once: true, rootMargin: "500px 0px" });
  const v = VIEWS[view];
  const L = v.load;
  return (
    <div ref={box} className={s.lazy} data-view={view} data-ready={near ? "" : undefined}>
      {near ? (
        <L />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- a local capture, already sized
        <img className={s.lazyPoster} src={v.poster} alt="" width={960} height={600} loading="lazy" decoding="async" />
      )}
    </div>
  );
}
