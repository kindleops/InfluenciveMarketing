import type { ReactNode } from "react";

/*
 * What lies on the front sheet of each stage: a line drawing in the ink of
 * the plan in the chest, one part of it in peach. They stand for the kind of
 * document it is and carry no figures.
 */
const INK = "#3f449f";
const PEACH = "#e59a74";

const line = { fill: "none", stroke: INK, strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const faint = { ...line, strokeWidth: 1, opacity: 0.32 } as const;
const wash = { fill: INK, opacity: 0.07 } as const;
const lit = { fill: PEACH, opacity: 0.62 } as const;

/** A few words nobody has to read. */
const Lines = ({ x, y, w, n = 2, gap = 11 }: { x: number; y: number; w: number; n?: number; gap?: number }) => (
  <path {...faint} d={Array.from({ length: n }, (_, i) => `M${x} ${y + i * gap}h${i === n - 1 && n > 1 ? w * 0.62 : w}`).join("")} />
);

/** A box of the plan, joined to others by its edges. */
const Part = ({ x, y, w = 124, h = 62, on }: { x: number; y: number; w?: number; h?: number; on?: boolean }) => (
  <>
    <rect x={x} y={y} width={w} height={h} rx="2" {...(on ? lit : wash)} />
    <rect x={x} y={y} width={w} height={h} rx="2" {...line} />
    <path {...line} d={`M${x + 12} ${y + 17}h${w * 0.42}`} />
    <Lines x={x + 12} y={y + 32} w={w - 24} />
  </>
);

const SHEETS: Record<string, ReactNode> = {
  /* Baseline metrics: a measure over time, and the line everything later is held against. */
  Diagnose: (
    <>
      <path {...faint} d="M40 28v262M40 290h520M40 226h520M40 162h520M40 98h520" />
      <path {...wash} d="M40 176C84 168 104 124 146 130S214 176 262 158 330 74 380 84 452 134 500 112 542 62 560 54V290H40Z" />
      <path {...line} strokeWidth="2" d="M40 176C84 168 104 124 146 130S214 176 262 158 330 74 380 84 452 134 500 112 542 62 560 54" />
      <path {...line} stroke={PEACH} strokeWidth="2.6" strokeDasharray="1 7" d="M40 136h520" />
      <circle cx="560" cy="136" r="5.5" fill={PEACH} />
    </>
  ),
  /* Roadmap: what follows what, in four lanes. */
  Architect: (
    <>
      <path {...faint} d="M144 30v250M248 30v250M352 30v250M456 30v250M560 30v250M40 30h520M40 92h520M40 154h520M40 216h520M40 280h520" />
      <Lines x={40} y={54} w={76} />
      <Lines x={40} y={116} w={76} />
      <Lines x={40} y={178} w={76} />
      <Lines x={40} y={240} w={76} />
      <rect x="144" y="46" width="130" height="30" rx="2" {...wash} />
      <rect x="144" y="46" width="130" height="30" rx="2" {...line} />
      <rect x="248" y="108" width="148" height="30" rx="2" {...lit} />
      <rect x="248" y="108" width="148" height="30" rx="2" {...line} />
      <rect x="352" y="170" width="156" height="30" rx="2" {...wash} />
      <rect x="352" y="170" width="156" height="30" rx="2" {...line} />
      <rect x="456" y="232" width="104" height="30" rx="2" {...wash} />
      <rect x="456" y="232" width="104" height="30" rx="2" {...line} />
      <path {...line} d="M274 61h36v47M396 123h28v47M508 185h22v47" />
    </>
  ),
  /* Prototype: a screen, and the one thing on it a person is asked to do. */
  Design: (
    <>
      <rect x="40" y="26" width="350" height="280" rx="4" {...wash} />
      <rect x="40" y="26" width="350" height="280" rx="4" {...line} />
      <path {...line} d="M40 58h350M58 42h34" />
      <Lines x={262} y={42} w={30} n={1} />
      <Lines x={304} y={42} w={30} n={1} />
      <Lines x={346} y={42} w={26} n={1} />
      <path {...line} strokeWidth="9" strokeLinecap="butt" opacity="0.8" d="M64 100h196M64 122h130" />
      <Lines x={64} y={144} w={170} n={2} />
      <rect x="64" y="172" width="104" height="32" rx="16" {...lit} />
      <rect x="64" y="172" width="104" height="32" rx="16" {...line} />
      <rect x="286" y="88" width="82" height="144" rx="2" {...line} />
      <path {...faint} d="M286 88l82 144M368 88l-82 144" />
      <path {...line} d="M64 254h304" opacity="0.4" />
      <rect x="430" y="40" width="116" height="266" rx="14" fill="#fbfbfd" />
      <rect x="430" y="40" width="116" height="266" rx="14" {...line} />
      <path {...line} strokeWidth="7" strokeLinecap="butt" opacity="0.8" d="M446 78h78M446 95h50" />
      <Lines x={446} y={118} w={82} n={3} />
      <rect x="446" y="156" width="84" height="28" rx="14" {...lit} />
      <rect x="446" y="156" width="84" height="28" rx="14" {...line} />
      <rect x="446" y="202" width="84" height="86" rx="2" {...line} />
    </>
  ),
  /* Integrations: one system in the middle, and what it is joined to. */
  Build: (
    <>
      <path {...line} d="M164 65h52v90h24M164 175h76M164 285h52v-90h24M364 155h28V65h44M364 175h72M364 195h28v90h44" />
      <Part x={40} y={34} />
      <Part x={40} y={144} />
      <Part x={40} y={254} />
      <Part x={240} y={126} h={98} on />
      <Lines x={252} y={180} w={98} n={3} />
      <Part x={436} y={34} />
      <Part x={436} y={144} />
      <Part x={436} y={254} />
    </>
  ),
  /* Live dashboards: a few panels, one of them being watched. */
  Launch: (
    <>
      <rect x="40" y="30" width="330" height="164" rx="3" {...wash} />
      <rect x="40" y="30" width="330" height="164" rx="3" {...line} />
      <path {...line} d="M58 52h80" />
      <path {...faint} d="M58 92h294M58 130h294M58 168h294" />
      <path {...line} strokeWidth="2" d="M58 160l30-6 28-20 34 8 30-26 32 10 30-24 36 4 30-22 44-8" />
      <rect x="390" y="30" width="170" height="164" rx="3" {...lit} />
      <rect x="390" y="30" width="170" height="164" rx="3" {...line} />
      <path {...line} d="M408 52h60" />
      <path {...line} strokeWidth="12" strokeLinecap="butt" d="M418 176v-34M446 176v-52M474 176v-44M502 176v-70M530 176v-86" />
      <rect x="40" y="212" width="155" height="100" rx="3" {...line} />
      <rect x="215" y="212" width="155" height="100" rx="3" {...line} />
      <rect x="390" y="212" width="170" height="100" rx="3" {...line} />
      <Lines x={56} y={238} w={118} n={5} gap={13} />
      <Lines x={231} y={238} w={118} n={5} gap={13} />
      <path {...line} d="M408 262a67 67 0 0 1 134 0" transform="translate(0 32)" />
      <path {...line} strokeWidth="2" d="M475 294l34-40" />
    </>
  ),
  /* Monthly review: two versions side by side, and the one that stays. */
  Optimize: (
    <>
      <path {...faint} d="M40 290h520M40 228h520M40 166h520M40 104h520" />
      <path {...line} opacity="0.6" strokeWidth="2" d="M40 192c60-6 90-24 146-22s96 8 150-4 90-18 132-16 60-4 92-6" />
      <path {...line} stroke={PEACH} strokeWidth="3" d="M40 192c60-8 92-30 146-38s100-18 150-40 86-30 132-42 60-12 92-16" />
      <circle cx="560" cy="56" r="6" fill={PEACH} />
      <circle cx="560" cy="144" r="4.5" fill="#fbfbfd" stroke={INK} strokeWidth="1.6" />
      <path {...line} d="M186 34v256M336 34v256" strokeDasharray="3 6" opacity="0.6" />
      <Lines x={52} y={40} w={96} />
      <Lines x={198} y={40} w={96} />
      <Lines x={348} y={40} w={70} />
    </>
  ),
  /* Team enablement: the pages your own people work from. */
  Scale: (
    <>
      <path {...line} d="M300 52C250 26 150 26 60 40v248c90-14 190-14 240 12 50-26 150-26 240-12V40C450 26 350 26 300 52Z" />
      <path {...line} d="M300 52v248" />
      <path {...line} d="M96 74c52-6 100-4 140 6" strokeWidth="2.4" />
      <path {...faint} d="M96 98c60-6 120-4 166 8M96 114c60-6 120-4 166 8M96 130c44-4 84-3 118 3" />
      <path {...lit} d="M96 160c60-6 120-4 166 8v74c-46-12-106-14-166-8z" />
      <path {...line} d="M96 160c60-6 120-4 166 8v74c-46-12-106-14-166-8z" />
      <path {...line} d="M338 88l5 6 10-12M338 128l5 6 10-12M338 168l5 6 10-12M338 208l5 6 10-12" strokeWidth="1.8" />
      <path {...faint} d="M368 88c44-10 92-14 136-10M368 128c44-10 92-14 136-10M368 168c44-10 92-14 136-10M368 208c44-10 70-12 96-12" />
      <path {...line} d="M338 246c56-12 112-16 166-10" strokeWidth="2.4" />
    </>
  ),
};

export function Drawing({ of, className }: { of: string; className?: string }) {
  return (
    <svg viewBox="12 18 576 306" className={className} aria-hidden="true">
      {SHEETS[of]}
    </svg>
  );
}
