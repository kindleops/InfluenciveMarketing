"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState, type ComponentType, type CSSProperties, type PointerEvent } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { fileCount, kindLine, licenceOf, previewOf, type Entry, type PlateSize } from "./catalog";
import { FavoriteToggle } from "./FavoriteToggle";
import { Poster } from "./Poster";
import { useInView } from "./useInView";
import s from "./gallery.module.css";

/* The visual gallery (discovery mode 1): an exhibition hang of plates in
   varied formats, each with a museum-style label of real metadata. Where it
   is cheap enough, the plate is the working resource itself, loaded only when
   the plate comes near the viewport (each in its own chunk). Animated or GPU
   previews unmount when they leave it, so nothing off screen draws frames, and
   under reduced motion they keep their still capture. Everything else shows
   its capture. Every plate's title is an ordinary link, so the gallery reads
   as a list of resources without the pictures. */

type Live = {
  load: ComponentType<{ src?: string }>;
  /** Draws frames by itself: unmount off screen; capture under reduced motion. */
  animated?: boolean;
  /** Frame proportion for the live preview (and its poster), so nothing shifts when it mounts. */
  aspect?: string;
  /** Content decides the height (the aspect is a minimum): for previews whose state changes their size. */
  grow?: boolean;
  /** Needs a plate this wide (px) to make sense; narrower plates keep the capture. */
  minWidth?: number;
  hint: string;
};

const GlassLive = dynamic(() => import("./live/GlassLive"), { ssr: false, loading: () => null });
const WidthLive = dynamic(() => import("./live/WidthLive"), { ssr: false, loading: () => null });
const WipeLive = dynamic(() => import("./live/WipeLive"), { ssr: false, loading: () => null });
const MegaLive = dynamic(() => import("./live/MegaLive"), { ssr: false, loading: () => null });
const GateLive = dynamic(() => import("./live/GateLive"), { ssr: false, loading: () => null });
const CausticLive = dynamic(() => import("./live/CausticLive"), { ssr: false, loading: () => null });
const PaletteLive = dynamic(() => import("./live/PaletteLive"), { ssr: false, loading: () => null });
const OklchLive = dynamic(() => import("./live/OklchLive"), { ssr: false, loading: () => null });
const EasingLive = dynamic(() => import("./live/EasingLive"), { ssr: false, loading: () => null });
const LensLive = dynamic(() => import("./live/LensLive"), { ssr: false, loading: () => null });
const FenwrightPlate = dynamic(() => import("./live/FenwrightPlate"), { ssr: false, loading: () => null });
const HalvarrePlate = dynamic(() => import("./live/HalvarrePlate"), { ssr: false, loading: () => null });

const LIVE: Record<string, Live> = {
  "/preview/labs/ui/optical-glass": { load: GlassLive, hint: "Live: drag the glass, or focus it and use the arrow keys." },
  "/preview/labs/ui/width-axis-headline": { load: WidthLive, aspect: "4 / 5", hint: "Live: move across the letters, or replay the entry." },
  "/preview/labs/ui/wipe-comparator": { load: WipeLive, aspect: "2 / 1", hint: "Live: drag the divider, or focus it and use the arrow keys." },
  "/preview/labs/ui/mega-menu": { load: MegaLive, aspect: "1000 / 420", minWidth: 520, hint: "Live: open a section, move with Left and Right, close with Escape." },
  "/preview/labs/ui/approval-gate": { load: GateLive, grow: true, hint: "Live: review the deploy, then hold or press twice. Undo stays open for six seconds." },
  "/preview/labs/ui/caustic-field": { load: CausticLive, animated: true, hint: "Live WebGL, drawn only while this plate is on screen." },
  "/preview/labs/ui/command-palette": { load: PaletteLive, grow: true, hint: "Live: open the palette and run an example command." },
  "/preview/labs/tools/oklch-palette": { load: OklchLive, grow: true, hint: "A hint of the tool: turn the hue of one OKLCH ramp." },
  "/preview/labs/tools/easing-editor": { load: EasingLive, grow: true, hint: "A hint of the tool: play its default curve." },
  "/preview/labs/playgrounds/optical-glass": { load: LensLive, aspect: "16 / 10", hint: "A hint: drag the lens over a still of the playground." },
  "/preview/labs/kits/fenwright": { load: FenwrightPlate, grow: true, hint: "Live: the kit's mark and wordmark in each palette preset." },
  "/preview/labs/kits/halvarre": { load: HalvarrePlate, grow: true, hint: "Live: the kit's lockup in each palette preset." },
};

const ASPECT: Record<PlateSize, string> = { folio: "16 / 10", column: "4 / 5", wide: "16 / 10", half: "16 / 10", mid: "4 / 3", third: "4 / 3", strip: "21 / 8" };

/** A capture you can look across: the visible crop follows the pointer or finger. */
function Capture({ entry, eager }: { entry: Entry; eager: boolean }) {
  const [pos, setPos] = useState<string | null>(null);
  const move = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos(`${Math.round(((e.clientX - r.left) / r.width) * 100)}% ${Math.round(((e.clientY - r.top) / r.height) * 100)}%`);
  };
  return (
    <Link href={entry.href} className={s.capture} tabIndex={-1} aria-hidden="true" onPointerMove={move} onPointerLeave={() => setPos(null)}>
      <Poster entry={entry} eager={eager} style={pos ? { objectPosition: pos } : undefined} />
    </Link>
  );
}

export function Plate({ entry, size, offset = false, level = 3, eager = false, note }: { entry: Entry; size: PlateSize; offset?: boolean; level?: 2 | 3; eager?: boolean; note?: string }) {
  const live = LIVE[entry.href];
  const frame = useRef<HTMLDivElement>(null);
  const near = useInView(frame, { once: !live?.animated, rootMargin: live?.animated ? "0px" : "300px 0px" });
  const reduced = usePrefersReducedMotion();
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const el = frame.current;
    const min = live?.minWidth;
    if (!el || !min) return;
    const ro = new ResizeObserver(() => setWide(el.clientWidth >= min));
    ro.observe(el);
    return () => ro.disconnect();
  }, [live?.minWidth]);
  const narrow = Boolean(live?.minWidth) && !wide;
  const showLive = Boolean(live) && near && !narrow && !(live?.animated && reduced);
  const titleId = useId();
  const H = level === 2 ? "h2" : "h3";
  const files = fileCount(entry);
  const L = live?.load;
  const firstSentence = entry.description.split(/(?<=\.)\s/)[0];

  return (
    <article className={s.plate} data-size={size} data-offset={offset ? "" : undefined} aria-labelledby={titleId}>
      <div ref={frame} className={s.frame} style={{ "--ratio": live?.aspect ?? ASPECT[size] } as CSSProperties} data-live={showLive ? "" : undefined} data-grow={showLive && live?.grow ? "" : undefined}>
        {showLive && L ? (
          <div className={s.live} role="group" aria-label={`Live preview: ${entry.title}`}>
            <L src={previewOf(entry)} />
          </div>
        ) : (
          <Capture entry={entry} eager={eager} />
        )}
      </div>
      <div className={s.label}>
        <span className={s.code} aria-hidden="true">
          {entry.code ?? ""}
        </span>
        <div className={s.labelMain}>
          <H id={titleId} className={s.title}>
            <Link href={entry.href}>{entry.title}</Link>
            {entry.fictional ? <span className={s.flag}>Fictional</span> : null}
          </H>
          <p className={s.meta}>
            {entry.code ? <span className={s.srOnly}>{entry.code} · </span> : null}
            {kindLine(entry)}
          </p>
          {size === "folio" || size === "strip" || size === "wide" ? <p className={s.desc}>{firstSentence}</p> : null}
          <p className={s.facts}>
            v{entry.version} · {licenceOf(entry)}
            {files ? ` · ${files} files` : ""}
          </p>
          {note ? <p className={s.note}>{note}</p> : null}
          <p className={s.hint}>{live ? (narrow ? "At this width the menu becomes a phone sheet: open its page to try it full screen." : live.animated && reduced ? "Reduced motion: a still capture. Open it for the designed still state." : live.hint) : "A capture of the page. Move across it to look closer."}</p>
        </div>
        <FavoriteToggle href={entry.href} title={entry.title} compact />
      </div>
    </article>
  );
}

export function Gallery({ items, level = 3, label = "Gallery plates", indexHref = "/preview/labs/explore?view=index" }: { items: { entry: Entry; size: PlateSize; offset: boolean }[]; level?: 2 | 3; label?: string; indexHref?: string }) {
  return (
    <div className={s.gallery} role="region" aria-label={label}>
      <p className={s.srOnly}>
        Each plate below is a resource; many are the working component itself. The same resources are listed as text, with search and filters, in <a href={indexHref}>the index</a>.
      </p>
      {items.map((it, i) => (
        <Plate key={it.entry.href} entry={it.entry} size={it.size} offset={it.offset} level={level} eager={i < 2} />
      ))}
    </div>
  );
}
