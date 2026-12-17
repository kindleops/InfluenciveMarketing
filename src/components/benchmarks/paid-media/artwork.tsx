import s from "./board.module.css";

/*
 * Hesper: the fictional sparkling-citrus brand whose advertising the paid
 * media page reviews. Three flavours, one for each colour of a sunset, and a
 * can drawn in SVG (there is no product photography in the repository).
 * Everything here is artwork: the SVGs are images with a text alternative.
 */

export const HESPER = {
  cream: "#f8f1e1",
  dusk: "#2c1730",
  yuzu: "#f0bd3f",
  yuzuPale: "#f7dc8c",
  orange: "#e2502c",
  orangeDeep: "#c23d1d",
  pink: "#ee8f8d",
  pinkPale: "#f7c9c2",
} as const;

type Flavour = "yuzu" | "orange" | "pink";

const FLAVOUR: Record<Flavour, { body: string; sun: string; name: [string, string] }> = {
  yuzu: { body: HESPER.yuzu, sun: HESPER.orange, name: ["Yuzu", "Sparkling water"] },
  orange: { body: HESPER.orange, sun: HESPER.yuzu, name: ["Blood orange", "Sparkling water"] },
  pink: { body: HESPER.pink, sun: HESPER.cream, name: ["Pink grapefruit", "Sparkling water"] },
};

/* The can's outline in its own 100 × 250 space: shoulder, wall, base. */
const CAN = "M10 9C10 18 0 20 0 32V222c0 11 6 15 10 20q40 7 80 0c4-5 10-9 10-20V32C100 20 90 18 90 9Z";

/** Gradients and the clip every can in one SVG shares. Ids are per SVG. */
function CanDefs({ uid }: { uid: string }) {
  return (
    <defs>
      <clipPath id={`${uid}-can`}>
        <path d={CAN} />
      </clipPath>
      {/* Light from the upper left: a core highlight, then the wall falling away. */}
      <linearGradient id={`${uid}-wall`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#000" stopOpacity="0.3" />
        <stop offset="0.07" stopColor="#000" stopOpacity="0.1" />
        <stop offset="0.2" stopColor="#fff" stopOpacity="0.3" />
        <stop offset="0.27" stopColor="#fff" stopOpacity="0.12" />
        <stop offset="0.46" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.72" stopColor="#000" stopOpacity="0.1" />
        <stop offset="0.93" stopColor="#000" stopOpacity="0.34" />
        <stop offset="1" stopColor="#000" stopOpacity="0.2" />
      </linearGradient>
      <linearGradient id={`${uid}-lid`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#9d978d" />
        <stop offset="0.24" stopColor="#f3f0ea" />
        <stop offset="0.5" stopColor="#cfcac1" />
        <stop offset="0.8" stopColor="#aaa49a" />
        <stop offset="1" stopColor="#8d877d" />
      </linearGradient>
      <linearGradient id={`${uid}-ends`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stopColor="#fff" stopOpacity="0.22" />
        <stop offset="0.1" stopColor="#fff" stopOpacity="0" />
        <stop offset="0.9" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.24" />
      </linearGradient>
    </defs>
  );
}

/**
 * One can, `w` wide, standing with its base centre at (x, y). `quiet` leaves
 * off the label's small print, for prints too small to read it.
 */
function Can({ uid, flavour, x, y, w, tilt = 0, quiet = false }: { uid: string; flavour: Flavour; x: number; y: number; w: number; tilt?: number; quiet?: boolean }) {
  const f = FLAVOUR[flavour];
  const k = w / 100;
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k}) translate(-50 -246)`}>
      <g clipPath={`url(#${uid}-can)`}>
        <rect width="100" height="250" fill={f.body} />
        {/* The label: a sun going down into the evening. Lines sag a little, as they do round a cylinder seen from just above. */}
        <path d="M22 171.6A28 28 0 0 1 78 171.6Q50 174.4 22 171.6Z" fill={f.sun} />
        <path d="M0 168Q50 175 100 168V250H0Z" fill={HESPER.dusk} />
        <text x="50" y="82" textAnchor="middle" className={s.canMark} fill={HESPER.dusk}>
          HESPER
        </text>
        {!quiet && (
          <>
            <text x="50" y="197" textAnchor="middle" className={s.canFlavour} fill={HESPER.cream}>
              {f.name[0]}
            </text>
            <text x="50" y="208" textAnchor="middle" className={s.canSmall} fill={HESPER.cream} opacity="0.72">
              {f.name[1]}
            </text>
            <text x="50" y="230" textAnchor="middle" className={s.canSmall} fill={HESPER.cream} opacity="0.5">
              250 ml
            </text>
          </>
        )}
        <rect width="100" height="250" fill={`url(#${uid}-wall)`} />
        <rect width="100" height="250" fill={`url(#${uid}-ends)`} />
        <rect x="19.5" y="36" width="1.8" height="184" rx="0.9" fill="#fff" fillOpacity="0.32" />
        <path d="M1 31Q50 37 99 31" fill="none" stroke="#000" strokeOpacity="0.14" strokeWidth="0.8" />
        <path d="M1 224Q50 231 99 224" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="0.8" />
      </g>
      <ellipse cx="50" cy="9" rx="40.5" ry="4.4" fill={`url(#${uid}-lid)`} />
      <ellipse cx="50" cy="9.3" rx="35" ry="3.1" fill="#000" fillOpacity="0.12" />
      <ellipse cx="50" cy="10" rx="9" ry="1.5" fill="#fff" fillOpacity="0.5" />
    </g>
  );
}

/** Story, first cut: the product on a plain ground. Competent and forgettable. */
export function StoryStill({ uid, quiet = false }: { uid: string; quiet?: boolean }) {
  return (
    <svg viewBox="0 0 270 480" role="img" aria-label="Story ad, first cut. A can of Hesper yuzu on a plain yellow ground. Sparkling yuzu water. No sugar." className={s.art}>
      <CanDefs uid={uid} />
      <rect width="270" height="480" fill={HESPER.yuzuPale} />
      <text x="135" y="52" textAnchor="middle" className={s.adMark} fill={HESPER.dusk}>
        HESPER
      </text>
      <ellipse cx="139" cy="352" rx="58" ry="7" fill={HESPER.dusk} fillOpacity="0.16" />
      <Can uid={uid} flavour="yuzu" x={135} y={352} w={92} quiet={quiet} />
      <text x="135" y="402" textAnchor="middle" className={s.adPlain} fill={HESPER.dusk}>
        Sparkling yuzu water
      </text>
      <text x="135" y="422" textAnchor="middle" className={s.adFine} fill={HESPER.dusk} opacity="0.7">
        No sugar. Nothing artificial.
      </text>
      <rect x="93" y="438" width="84" height="24" rx="12" fill={HESPER.dusk} />
      <text x="135" y="454" textAnchor="middle" className={s.adCta} fill={HESPER.cream}>
        Shop now
      </text>
    </svg>
  );
}

/** Story, a recut tested against the golden-hour cut: a headline on the product shot. Better than the first, not good enough. */
export function StoryPink({ uid, quiet = false }: { uid: string; quiet?: boolean }) {
  return (
    <svg viewBox="0 0 270 480" role="img" aria-label="Story ad, recut. A can of Hesper pink grapefruit on a pale pink ground. No sugar. All sunset." className={s.art}>
      <CanDefs uid={uid} />
      <rect width="270" height="480" fill={HESPER.pinkPale} />
      <rect y="300" width="270" height="180" fill={HESPER.pink} />
      <text x="20" y="70" className={s.adHead} fill={HESPER.dusk}>
        No sugar.
      </text>
      <text x="20" y="114" className={s.adHead} fill={HESPER.orangeDeep}>
        All sunset.
      </text>
      <ellipse cx="139" cy="386" rx="54" ry="6" fill={HESPER.dusk} fillOpacity="0.2" />
      <Can uid={uid} flavour="pink" x={135} y={386} w={96} quiet={quiet} />
      <text x="20" y="456" className={s.adMarkSm} fill={HESPER.dusk}>
        HESPER
      </text>
      <text x="250" y="456" textAnchor="end" className={s.adCta} fill={HESPER.dusk}>
        Shop now →
      </text>
    </svg>
  );
}

/** Story, second cut: the idea, not the product shot. */
export function StoryGolden({ uid, quiet = false }: { uid: string; quiet?: boolean }) {
  return (
    <svg viewBox="0 0 270 480" role="img" aria-label="Story ad, new cut. A can of Hesper blood orange in front of a low sun. Golden hour, canned." className={s.art}>
      <CanDefs uid={uid} />
      <rect width="270" height="480" fill={HESPER.orange} />
      <circle cx="150" cy="330" r="150" fill={HESPER.yuzu} />
      <path d="M0 372H270V480H0Z" fill={HESPER.orangeDeep} />
      {/* The can's own long shadow, thrown toward the viewer by the low sun. */}
      <path d="M90 376L26 480H174L186 376Z" fill={HESPER.dusk} fillOpacity="0.3" />
      <Can uid={uid} flavour="orange" x={138} y={386} w={100} tilt={-4} quiet={quiet} />
      <text x="20" y="70" className={s.adHead} fill={HESPER.cream}>
        Golden hour,
      </text>
      <text x="20" y="114" className={s.adHead} fill={HESPER.cream}>
        canned.
      </text>
      <text x="20" y="456" className={s.adMarkSm} fill={HESPER.cream}>
        HESPER
      </text>
      <text x="250" y="456" textAnchor="end" className={s.adCta} fill={HESPER.cream}>
        Shop the trio →
      </text>
    </svg>
  );
}

/** Feed post: the range. Three cans against the last of the light. */
export function FeedTrio({ uid, quiet = false }: { uid: string; quiet?: boolean }) {
  return (
    <svg viewBox="0 0 400 500" role="img" aria-label="Feed ad. Three cans of Hesper, yuzu, blood orange and pink grapefruit, in front of a setting sun. Three citrus. One sunset." className={s.art}>
      <CanDefs uid={uid} />
      <rect width="400" height="500" fill={HESPER.dusk} />
      <circle cx="200" cy="398" r="176" fill={HESPER.orange} />
      <circle cx="200" cy="398" r="128" fill={HESPER.yuzu} />
      <path d="M0 398H400V500H0Z" fill="#1f0f22" />
      <ellipse cx="200" cy="404" rx="150" ry="9" fill="#000" fillOpacity="0.35" />
      <Can uid={uid} flavour="yuzu" x={104} y={402} w={76} quiet={quiet} />
      <Can uid={uid} flavour="pink" x={296} y={402} w={76} quiet={quiet} />
      <Can uid={uid} flavour="orange" x={200} y={410} w={88} quiet={quiet} />
      <text x="28" y="66" className={s.adHead} fill={HESPER.cream}>
        Three citrus.
      </text>
      <text x="28" y="110" className={s.adHead} fill={HESPER.yuzu}>
        One sunset.
      </text>
      <text x="28" y="468" className={s.adMarkSm} fill={HESPER.cream}>
        HESPER
      </text>
      <text x="372" y="468" textAnchor="end" className={s.adFine} fill={HESPER.cream} opacity="0.8">
        Sparkling water, no sugar
      </text>
    </svg>
  );
}

/** The brand's mark at favicon size: the sun on its horizon. */
export function HesperDisc({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <circle cx="9" cy="9" r="9" fill={HESPER.dusk} />
      <path d="M3.5 10.5a5.5 5.5 0 0 1 11 0Z" fill={HESPER.yuzu} />
      <path d="M3 12.3h12" stroke={HESPER.orange} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}
