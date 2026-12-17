import { brand } from "@/config/brand";
import { LABS_LOCKUP, LABS_LOCKUP_SMALL, LOCKUP, LOCKUP_SMALL, SYMBOL } from "./mark";
import styles from "./BrandMark.module.css";

/** The Lumen Ray symbol (see ./mark.ts). `size` is its height in px. `animate` lets it rise on first paint. */
export function BrandMark({ size = 22, animate = false, className }: { size?: number; animate?: boolean; className?: string }) {
  const [, , w, h] = SYMBOL.viewBox.split(" ").map(Number);
  return (
    <svg
      className={[styles.mark, className].filter(Boolean).join(" ")}
      data-animate={animate || undefined}
      width={Math.round((size * w) / h * 100) / 100}
      height={size}
      viewBox={SYMBOL.viewBox}
      aria-hidden="true"
    >
      <path d={SYMBOL.d} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}

/**
 * The horizontal lockup, drawn as one outline so symbol and wordmark keep the
 * approved proportions. `size` is the symbol height in px. Under 40px it uses
 * the Axis Text cut, whose thin strokes are heavier so they survive small sizes.
 * `division="labs"` draws the Ascervon Labs division lockup (brand/GUIDELINES.md §8).
 */
export function Wordmark({
  animate = false,
  size = 26,
  className,
  division,
}: {
  animate?: boolean;
  size?: number;
  className?: string;
  division?: "labs";
}) {
  const small = size < 40;
  const art = division === "labs" ? (small ? LABS_LOCKUP_SMALL : LABS_LOCKUP) : small ? LOCKUP_SMALL : LOCKUP;
  const [, , w, h] = art.viewBox.split(" ").map(Number);
  return (
    <svg
      className={[styles.wordmark, className].filter(Boolean).join(" ")}
      data-animate={animate || undefined}
      width={Math.round((size * w) / h * 100) / 100}
      height={size}
      viewBox={art.viewBox}
      role="img"
      aria-label={division === "labs" ? `${brand.name} Labs` : brand.name}
    >
      <path d={art.d} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
}
