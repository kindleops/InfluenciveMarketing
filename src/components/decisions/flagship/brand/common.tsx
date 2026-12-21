import { Field } from "./saggar";
import { Lock, Mk, Shadow, T, U, badOn, inkOn, pal, type Thing, type View } from "./parts";

/* The two things every identity needs, whatever the company does: a browser tab and a card. Each identity sets its own card. */

const paperOf = { harbeck: "house", saggar: "tin", sordino: "ivory" } as const;
const inkOf = { harbeck: "hull", saggar: "bottle", sordino: "felt" } as const;
export const paper = (v: View) => pal(v)[paperOf[v.b.id]];
export const ink = (v: View) => pal(v)[inkOf[v.b.id]];

/** A browser tab, fifteen times life size. */
export const TAB: Thing = {
  id: "tab",
  name: "Browser tab",
  about: "The mark as a 16 pixel icon in a browser tab, enlarged until the pixels show",
  w: 2400,
  h: 1000,
  mark: [620, 330, 240],
  mm: 4,
  set: () => null,
  art: (v) => (
    <>
      <path d="M-2400 190H4800V900H-2400Z" fill="#b9b6d4" />
      <path d="M440 720V320Q440 230 530 230H2210Q2300 230 2300 320V720Z" fill="#fbfaf8" />
      <path d="M340 720Q440 720 440 620V720ZM2400 720Q2300 720 2300 620V720Z" fill="#fbfaf8" />
      <rect x="-2400" y="720" width="7200" height="280" fill="#fbfaf8" />
      <rect x="-300" y="778" width="4400" height="170" rx="85" fill="#e9e6f0" />
      {v.raster ? <image href={v.raster} x="620" y="330" width="240" height="240" style={{ imageRendering: "pixelated" }} /> : <Mk v={v} x={620} y={330} s={240} fill={ink(v)} on="#fbfaf8" cut="micro" />}
      <text x="960" y="518" fill="#1c1a2b" style={{ fontFamily: "var(--font-inter), Arial, sans-serif", fontSize: 195, letterSpacing: "-0.01em" }}>
        {`${v.b.name} ${v.b.trade}`}
      </text>
      <path d="M2170 400l90 90M2260 400l-90 90" stroke="#6a6785" strokeWidth="18" strokeLinecap="round" />
    </>
  ),
};

const front = (v: View) => {
  const c = pal(v);
  if (v.b.id === "harbeck")
    return (
      <>
        <rect width="900" height="520" fill={c.funnel} />
        <Lock v={v} x={56} y={56} s={141} fill={c.hull} on={c.funnel} cut="small" />
        <rect y="392" width="900" height="8" fill={c.hull} />
        <U v={v} x={58} y={458} fs={34} fill={c.hull} w={600}>
          Dispatch, day and night
        </U>
      </>
    );
  if (v.b.id === "saggar")
    return (
      <>
        <rect width="900" height="520" fill={c.slip} />
        <Mk v={v} x={56} y={56} s={141} fill={c.bottle} on={c.slip} cut="small" />
        <T v={v} x={v.rule === "crowd" ? 190 : 58} y={v.rule === "crowd" ? 150 : 392} fs={v.rule === "crowd" ? 92 : 74} fill={v.rule === "pair" ? badOn(v.b, c.slip) : c.bottle}>
          {`${v.b.name} ${v.b.trade}`}
        </T>
        <U v={v} x={60} y={458} fs={34} fill={inkOn(v, c.plum, c.slip)}>
          Order desk
        </U>
      </>
    );
  return (
    <>
      <rect width="900" height="520" fill={c.ivory} />
      <Mk v={v} x={380} y={70} s={141} fill={c.felt} on={c.ivory} cut="small" />
      <T v={v} x={450} y={v.rule === "crowd" ? 236 : 362} fs={v.rule === "crowd" ? 96 : 66} fill={inkOn(v, c.ebony, c.ivory)} anchor="middle">
        {`${v.b.name} ${v.b.trade}`}
      </T>
      <U v={v} x={450} y={452} fs={34} fill={inkOn(v, c.ebony, c.ivory)} anchor="middle">
        Box office
      </U>
    </>
  );
};

const back = (v: View) => {
  const c = pal(v);
  if (v.b.id === "saggar")
    return (
      <>
        <rect width="900" height="520" fill={c.bottle} />
        <clipPath id={`${v.uid}-cb`}>
          <rect width="900" height="520" />
        </clipPath>
        <g clipPath={`url(#${v.uid}-cb)`}>
          <Field v={v} id="cb" x={0} y={0} cols={7} rows={5} t={130} />
        </g>
      </>
    );
  const g = v.b.id === "harbeck" ? [c.hull, c.funnel] : [c.felt, c.ivory];
  return (
    <>
      <rect width="900" height="520" fill={g[0]} />
      <clipPath id={`${v.uid}-cb`}>
        <rect width="900" height="520" />
      </clipPath>
      <g clipPath={`url(#${v.uid}-cb)`}>
        <Mk v={v} x={330} y={-150} s={820} fill={g[1]} on={g[0]} clean />
      </g>
    </>
  );
};

export const CARD: Thing = {
  id: "card",
  name: "Card",
  about: "The company’s card, front and back",
  w: 1160,
  h: 780,
  mark: [76, 76, 141],
  mm: 14,
  set: () => null,
  art: (v) => (
    <>
      <Shadow v={v} k="cb" cx={720} cy={530} rx={560} ry={320} o={0.5} />
      <g transform="translate(230 220)">{back(v)}</g>
      <Shadow v={v} k="cf" cx={490} cy={330} rx={560} ry={330} o={0.5} />
      <g transform="translate(20 20)">{front(v)}</g>
    </>
  ),
};
