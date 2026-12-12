import type { CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import { Button } from "@/components/ui/Button";
import type { HeroData } from "../types";
import s from "./industry-hospitality-luxury.module.css";

/*
 * Hospitality and luxury: a folio plate. Wrenmoor House, a fictional hotel,
 * is engraved across the stone in fine sepia line; the headline is set large
 * in the sky above its roofline, and a returning guest's card lies on the
 * plate. Motion is slow: the drawing is inked once, then evening comes, one
 * lit window at a time. No photography; line and type carry it.
 */

const X0 = 690;
const X1 = 1580;
const BAYS = 9;
const BW = (X1 - X0) / BAYS;
const G = 800; // ground line
const F1 = 655; // ground floor ceiling
const F2 = 525; // piano nobile ceiling
const CORNICE = 400;
const ROOF = 318;
const cx = (i: number) => X0 + BW * (i + 0.5);
const f = (n: number) => n.toFixed(1);

function facade() {
  let walls = `M${X0} ${G}V${CORNICE}H${X1}V${G}`;
  // Cornice, string courses and plinth.
  walls += `M${X0 - 18} ${CORNICE}H${X1 + 18}M${X0 - 12} ${CORNICE + 9}H${X1 + 12}M${X0} ${F2}H${X1}M${X0} ${F2 + 6}H${X1}M${X0} ${F1}H${X1}M${X0} ${F1 + 6}H${X1}M${X0 - 10} ${G - 12}H${X1 + 10}M0 ${G}H1440`;
  // Mansard roof and chimneys.
  walls += `M${X0 - 18} ${CORNICE}L${X0 + 22} ${ROOF + 8}H${X1 - 22}L${X1 + 18} ${CORNICE}M${X0 + 22} ${ROOF}H${X1 - 22}`;
  for (const c of [X0 + 120, X0 + 560]) walls += `M${c} ${ROOF + 8}V${ROOF - 52}H${c + 30}V${ROOF + 8}M${c - 5} ${ROOF - 52}H${c + 35}M${c - 5} ${ROOF - 44}H${c + 35}`;
  let fine = "";
  // Dentils under the cornice.
  for (let x = X0; x <= X1; x += 11) fine += `M${x} ${CORNICE + 9}v8`;
  // Quoins.
  for (let y = CORNICE + 10, k = 0; y < G - 14; y += 24, k++) {
    const w = k % 2 ? 18 : 28;
    fine += `M${X0} ${y}h${w}v20h${-w}`;
  }
  // Slate courses on the mansard.
  for (let y = ROOF + 18; y < CORNICE; y += 11) {
    const k = (y - ROOF - 8) / (CORNICE - ROOF - 8);
    fine += `M${f(X0 + 22 - k * 40)} ${y}H${f(X1 - 22 + k * 40)}`;
  }
  let wins = "";
  const lamps: { x: number; y: number; w: number; h: number }[] = [];
  for (let i = 0; i < BAYS; i++) {
    const c = cx(i);
    // Upper floor.
    wins += `M${f(c - 20)} 428h40v72h-40ZM${c} 428v72M${f(c - 20)} 452h40M${f(c - 20)} 476h40M${f(c - 25)} 503h50`;
    lamps.push({ x: c - 20, y: 428, w: 40, h: 72 });
    // Piano nobile, taller, with alternating pediments.
    wins += `M${f(c - 22)} 556h44v84h-44ZM${c} 556v84M${f(c - 22)} 584h44M${f(c - 22)} 612h44M${f(c - 27)} 643h54`;
    wins += i % 2 ? `M${f(c - 27)} 548h54M${f(c - 27)} 543h54` : `M${f(c - 29)} 549L${c} 533L${f(c + 29)} 549Z`;
    lamps.push({ x: c - 22, y: 556, w: 44, h: 84 });
    // Ground floor: arched French doors, the centre bay an entrance.
    const w = i === 4 ? 32 : 24;
    wins += `M${f(c - w)} ${G - 12}V${F1 + 62}A${w} ${w} 0 0 1 ${f(c + w)} ${F1 + 62}V${G - 12}M${c} ${F1 + 38}V${G - 12}M${f(c - w)} ${F1 + 92}H${f(c + w)}`;
    if (i !== 4) lamps.push({ x: c - w, y: F1 + 62, w: w * 2, h: G - 12 - F1 - 62 });
    // Dormers.
    if (i % 2) wins += `M${f(c - 15)} ${ROOF + 62}V${ROOF + 34}L${c} ${ROOF + 16}L${f(c + 15)} ${ROOF + 34}V${ROOF + 62}ZM${f(c - 8)} ${ROOF + 58}v-18h16v18`;
  }
  // The entrance portico.
  const e = cx(4);
  walls += `M${f(e - 54)} ${G - 12}V${F1 + 20}M${f(e - 46)} ${G - 12}V${F1 + 20}M${f(e + 46)} ${G - 12}V${F1 + 20}M${f(e + 54)} ${G - 12}V${F1 + 20}M${f(e - 64)} ${F1 + 20}H${f(e + 64)}L${e} ${F1 - 10}Z`;
  walls += `M${f(e - 70)} ${G + 6}h140M${f(e - 78)} ${G + 13}h156M${f(e - 86)} ${G + 20}h172`;
  // The low west wing with a balustrade.
  walls += `M${X0} 560H590V${G}M582 560H${X0}M582 551H${X0}`;
  for (let x = 594; x < X0; x += 10) fine += `M${x} 551v9`;
  wins += `M620 592h40v64h-40ZM640 592v64M620 690h40v86h-40ZM640 690v86`;
  return { walls, fine, wins, lamps };
}
const F = facade();

function garden() {
  let d = "";
  // A terrace balustrade across the garden front.
  d += `M20 ${G - 40}H520M20 ${G - 33}H520`;
  let fine = "";
  for (let x = 26; x < 520; x += 11) fine += `M${x} ${G - 33}c-4 10 4 18 0 33`;
  // Clipped topiary on the terrace.
  for (let x = 70; x < 520; x += 110) d += `M${x - 24} ${G - 40}c0-34 48-34 48 0M${x} ${G - 74}v-7`;
  // Cypresses at the corner of the house.
  d += `M536 ${G}C514 690 526 540 546 492C566 540 578 690 556 ${G}`;
  // Ground lines and a long low horizon.
  fine += `M0 ${G + 26}H1440M0 ${G + 34}H1440`;
  return { d, fine };
}
const GD = garden();

export default function Hero({ data }: { data: HeroData }) {
  return (
    <section aria-labelledby="page-title" className={s.root} data-pause-offscreen="">
      <div className={s.plate}>
        <div className={s.art} role="img" aria-label="Line drawing of the garden front of Wrenmoor House, a fictional country hotel, its windows lighting one by one as evening falls.">
          <svg viewBox="0 0 1440 820" preserveAspectRatio="xMaxYMax slice" focusable="false">
            <defs>
              <pattern id="hl-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <path d="M0 0V6" stroke="#3d3024" strokeWidth="0.6" opacity="0.35" />
              </pattern>
            </defs>
            {/* Shadow under the cornice and in the portico, engraved as hatching. */}
            <path d={`M${X0} ${CORNICE + 7}H${X1}V${CORNICE + 16}H${X0}Z`} className={s.hatch} />
            {F.lamps.map((l, i) => (
              <rect
                key={i}
                x={l.x}
                y={l.y}
                width={l.w}
                height={l.h}
                className={s.lamp}
                data-always={i === 9 || i === 14 ? "" : undefined}
                style={{ "--d": `${-((i * 7.3) % 36).toFixed(1)}s` } as CSSProperties}
              />
            ))}
            <path d={F.walls} pathLength={1} className={s.ink} data-bold="" />
            <path d={F.wins} pathLength={1} className={s.ink} />
            <path d={F.fine} pathLength={1} className={s.ink} data-fine="" />
            <path d={GD.d} pathLength={1} className={s.ink} />
            <path d={GD.fine} pathLength={1} className={s.ink} data-fine="" />
          </svg>
        </div>

        <div className={`container ${s.copy}`}>
          <HeroCrumbs crumbs={data.crumbs} className={s.crumbs} />
          <h1 id="page-title" className={s.title}>
            <span>{data.title[0]}</span> <em>{data.title[1]}</em>
          </h1>
          <div className={s.lower}>
            <p className={s.lead}>{data.lead}</p>
            <div className={s.ctas}>
              <Button href={data.primary.href} arrow size="lg" className={s.cta}>
                {data.primary.label}
              </Button>
              {data.secondary && (
                <Button href={data.secondary.href} variant="secondary" size="lg" className={s.ghost}>
                  {data.secondary.label}
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className={s.card} role="img" aria-label="Example guest card for a returning guest at a fictional hotel: room preference, a late supper with no shellfish, breakfast on the terrace.">
          <div className={s.cardHead}>
            <span>Wrenmoor House</span>
            <span>Guest card</span>
          </div>
          <p className={s.guest}>Mrs E. Hart</p>
          <p className={s.since}>Third stay · arriving Friday, 21:30</p>
          <ul className={s.prefs}>
            <li>
              <span>Room 304</span>Third floor, garden side, quiet
            </li>
            <li>
              <span>Fri 22:00</span>Late supper, no shellfish
            </li>
            <li>
              <span>Sat 08:30</span>Breakfast on the terrace
            </li>
          </ul>
          <p className={s.cardFoot}>Noted once, at the enquiry. Carried to every stay.</p>
        </div>

        <p className={s.caption}>
          Plate II · <em>Wrenmoor House, a fictional property</em> · example data
        </p>
      </div>
    </section>
  );
}
