import { schibsted } from "@/components/stage3/fonts";
import type { Art } from "./model";
import s from "./adart.module.css";

/*
 * Kestova's ads: its enamelware photographed (public/optic/product), its
 * words set over the picture. One heavy face (Schibsted Grotesk) for every
 * word, the KESTOVA wordmark with its low sun, and no closing period: the
 * face sets a wide one.
 *
 * Square, so the same ad is the card in Ads Manager and the feed preview.
 * The wordmark and the call to action are small print, so the stylesheet
 * drops them where the ad is too small to read them.
 */

const EMBER = "#c8562c";
const CREAM = "#f6efe2";
const PINE = "#173632";

function Wordmark({ x, y, color, sun }: { x: number; y: number; color: string; sun: string }) {
  return (
    <g data-fine="">
      <circle cx={x + 6} cy={y - 5} r="6" fill={sun} />
      <path d={`M${x - 1} ${y + 1}l5-5 3 3 4-5 5 7z`} fill={color} />
      <text x={x + 21} y={y} className={s.mark} fill={color} data-glyph="">
        KESTOVA
      </text>
    </g>
  );
}

function Cta({ label, color }: { label: string; color: string }) {
  return (
    <text x="186" y="188" textAnchor="end" className={s.cta} fill={color} data-fine="">
      {label}
    </text>
  );
}

const ADS: Record<Art, { head: string[]; ink: string; foot?: string; cta?: boolean }> = {
  pour: { head: ["Coffee before", "the ridge"], ink: PINE, foot: CREAM },
  nest: { head: ["Three pots", "One pack"], ink: PINE, cta: true },
  breakfast: { head: ["Breakfast", "at six"], ink: CREAM },
  kit: { head: ["The full kit"], ink: PINE },
  fireside: { head: ["Last pour", "of the night"], ink: CREAM, cta: true },
};

export function AdArt({ art }: { art: Art }) {
  const { head, ink, foot = ink, cta } = ADS[art];
  return (
    <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className={`${s.svg} ${schibsted.variable}`}>
      <image href={`/optic/product/kestova-${art}.webp`} width="200" height="200" />
      <text x="14" y="34" className={s.head} fill={ink}>
        {head.map((line, i) => (
          <tspan key={line} x="14" dy={i ? 24 : 0}>
            {line}
          </tspan>
        ))}
      </text>
      <Wordmark x={14} y={190} color={foot} sun={EMBER} />
      {cta && <Cta label="Shop now" color={foot} />}
    </svg>
  );
}
