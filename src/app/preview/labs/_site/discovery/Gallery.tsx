"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState, type ComponentType, type CSSProperties } from "react";
import { usePrefersReducedMotion } from "@/labs/lib/ascervon-motion";
import { displayTitle, isExperimental, statusTag, licenceOf, lineOf, metaLine, packRows, previewOf, type Entry, type PlateSize } from "./catalog";
import { FavoriteToggle } from "./FavoriteToggle";
import { Poster } from "./Poster";
import { useInView } from "./useInView";
import s from "./gallery.module.css";

/* Plates: one resource each, hung on a wall. Where it is cheap enough the
   plate is the working resource itself, loaded only when the plate comes near
   the viewport (each in its own chunk). Animated or GPU previews unmount when
   they leave it, so nothing off screen draws frames, and under reduced motion
   they keep their poster. Everything else shows its poster: a capture cropped
   to the resource alone, never the page around it. Every plate's title is an
   ordinary link, so the wall reads as a list of resources without pictures.

   Walls are packed into full rows (catalog.ts packRows) and plates in a row
   share one height, so there are no voids beside short plates. */

type Live = {
  load: ComponentType<{ src?: string }>;
  /** Draws frames by itself: unmount off screen; poster under reduced motion. */
  animated?: boolean;
  /** Frame proportion when the wall does not set one, so nothing shifts when it mounts. */
  aspect?: string;
  /** Content decides the height (the frame's height is a minimum): for previews whose state changes their size. */
  grow?: boolean;
  /** Needs a plate this wide (px) to make sense; narrower plates keep the poster. */
  minWidth?: number;
  /** What to do, in a few words, shown beside a live plate. */
  cue: string;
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
const FenholmPlate = dynamic(() => import("./live/FenholmPlate"), { ssr: false, loading: () => null });
const HalvarrePlate = dynamic(() => import("./live/HalvarrePlate"), { ssr: false, loading: () => null });

const LIVE: Record<string, Live> = {
  "/preview/labs/ui/optical-glass": { load: GlassLive, cue: "Drag the glass, or focus it and use the arrow keys." },
  "/preview/labs/ui/width-axis-headline": { load: WidthLive, aspect: "4 / 5", cue: "Move across the letters, or replay the entry." },
  "/preview/labs/ui/wipe-comparator": { load: WipeLive, aspect: "2 / 1", cue: "Drag the divider, or focus it and use the arrow keys." },
  "/preview/labs/ui/mega-menu": { load: MegaLive, aspect: "1000 / 420", minWidth: 520, cue: "Open a section, move with Left and Right, close with Escape." },
  "/preview/labs/ui/approval-gate": { load: GateLive, grow: true, cue: "Review the deploy, then hold or press twice. Undo stays open for six seconds." },
  "/preview/labs/ui/caustic-field": { load: CausticLive, animated: true, cue: "Running WebGL, drawn only while it is on screen." },
  "/preview/labs/ui/command-palette": { load: PaletteLive, grow: true, cue: "Open the palette and run an example command." },
  "/preview/labs/tools/oklch-palette": { load: OklchLive, grow: true, cue: "Turn the hue of one OKLCH ramp." },
  "/preview/labs/tools/easing-editor": { load: EasingLive, grow: true, cue: "Play the default curve." },
  "/preview/labs/playgrounds/optical-glass": { load: LensLive, aspect: "16 / 10", cue: "Drag the lens across the plate, or focus it and use the arrow keys." },
  "/preview/labs/kits/fenholm": { load: FenholmPlate, grow: true, cue: "The kit's own mark and wordmark, in each palette preset." },
  "/preview/labs/kits/halvarre": { load: HalvarrePlate, grow: true, cue: "The kit's own lockup, in each palette preset." },
};

export const isLive = (href: string) => Boolean(LIVE[href]);

const ASPECT: Record<PlateSize, string> = { folio: "16 / 10", column: "4 / 5", wide: "16 / 10", half: "16 / 10", mid: "4 / 3", third: "4 / 3", strip: "21 / 8" };

/** The poster, as a link that is hidden from the tab order (the title is the link). */
function Capture({ entry, eager, priority }: { entry: Entry; eager: boolean; priority: boolean }) {
  return (
    <Link href={entry.href} className={s.capture} tabIndex={-1} aria-hidden="true">
      <Poster entry={entry} eager={eager} priority={priority} />
    </Link>
  );
}

export type PlateProps = {
  entry: Entry;
  /** Format when the wall does not set a height (ratio). */
  size?: PlateSize;
  /** Kept for older callers; walls no longer hang plates low. */
  offset?: boolean;
  level?: 2 | 3;
  eager?: boolean;
  /** The page's largest first-screen image: fetched at high priority. */
  priority?: boolean;
  /** An editor's note under the title (collections). */
  note?: string;
  /** Frame height as a fraction of the wall's width, e.g. "9 / 21". Plates in a row share it. */
  ratio?: string;
  /** Columns of a 12-column row this plate spans (walls with rows only). */
  span?: number;
  /** false: always the poster (for phone carousels, where dragging would fight the swipe). */
  live?: boolean;
  /** The room's lead installation: a larger label laid out across the plate. */
  feature?: boolean;
};

export function Plate({ entry, size = "half", level = 3, eager = false, priority = false, note, ratio, span, live: allowLive = true, feature = false }: PlateProps) {
  const live = allowLive ? LIVE[entry.href] : undefined;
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
  const stillOnly = Boolean(live?.animated && reduced);
  const showLive = Boolean(live) && near && !narrow && !stillOnly;
  const titleId = useId();
  const H = level === 2 ? "h2" : "h3";
  const L = live?.load;
  const experimental = isExperimental(entry);
  // On phones a poster is 4:5 (the phone poster's own proportion); a running preview keeps its own.
  const phoneRatio = showLive ? (live?.grow ? undefined : (live?.aspect ?? "4 / 5")) : "4 / 5";
  const style = {
    "--ratio": live?.aspect ?? ASPECT[size],
    ...(phoneRatio ? { "--phone-ratio": phoneRatio } : null),
    ...(ratio ? { "--h": `calc(${ratio})` } : null),
    ...(span ? { "--span": span } : null),
  } as CSSProperties;

  const cue = live ? (narrow ? "At this width the menu becomes a phone sheet. Open it to try it full screen." : stillOnly ? "Reduced motion: a still. Open it for the designed still state." : live.cue) : null;

  return (
    <article className={s.plate} data-size={size} data-walled={ratio ? "" : undefined} data-feature={feature ? "" : undefined} style={style} aria-labelledby={titleId}>
      <div ref={frame} className={s.frame} data-live={showLive ? "" : undefined} data-grow={showLive && live?.grow ? "" : undefined} data-kind={entry.kind}>
        {showLive && L ? (
          <div className={s.live} role="group" aria-label={`Live preview: ${entry.title}`}>
            <L src={previewOf(entry)} />
          </div>
        ) : (
          <Capture entry={entry} eager={eager} priority={priority} />
        )}
        {live && !narrow && !stillOnly ? (
          <span className={s.liveMark} aria-hidden="true">
            Live
          </span>
        ) : null}
      </div>
      <div className={s.label}>
        <div className={s.labelMain}>
          <H id={titleId} className={s.title}>
            <Link href={entry.href}>{displayTitle(entry)}</Link>
            {entry.fictional ? <span className={s.flag}>Fictional</span> : null}
            {experimental ? <span className={s.flag}>{statusTag(entry)}</span> : null}
          </H>
          <p className={s.line}>{lineOf(entry)}</p>
          {note ? <p className={s.note}>{note}</p> : null}
        </div>
        <div className={s.labelSide}>
          <p className={s.meta}>
            {metaLine(entry)}
            <span className={s.licence}>{licenceOf(entry)}</span>
          </p>
          {cue ? <p className={s.cue}>{cue}</p> : null}
        </div>
        <div className={s.fav}>
          <FavoriteToggle href={entry.href} title={entry.title} compact />
        </div>
      </div>
    </article>
  );
}

/**
 * A wall of plates packed into full rows. Each row is its own grid and the
 * plates in it share one height, whatever their content.
 */
export function Gallery({ items, level = 3, label = "Gallery plates", indexHref = "/preview/labs/explore?view=index" }: { items: { entry: Entry; size: PlateSize; offset?: boolean }[]; level?: 2 | 3; label?: string; indexHref?: string }) {
  const rows = packRows(items);
  let n = 0;
  return (
    <div className={s.gallery} role="region" aria-label={label}>
      <p className={s.srOnly}>
        Each plate below is a resource; many are the working component itself. The same resources are listed as text, with search and filters, in <a href={indexHref}>the index</a>.
      </p>
      {rows.map((row, r) => (
        <div key={r} className={s.row} data-count={row.length}>
          {row.map((it) => (
            <Plate key={it.entry.href} entry={it.entry} size={it.size} span={it.span} ratio={row.length > 1 ? rowRatio(row) : undefined} level={level} eager={n++ < 2} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** One height for a packed row: the mean of its plates' natural heights, as a fraction of the row's width. */
function rowRatio(row: { size: PlateSize; span: number }[]): string {
  const h = row.reduce((sum, it) => {
    const [w, hh] = ASPECT[it.size].split("/").map((x) => Number(x.trim()));
    return sum + (it.span / 12) * (hh / w);
  }, 0);
  return `${(h / row.length).toFixed(4)}`;
}
