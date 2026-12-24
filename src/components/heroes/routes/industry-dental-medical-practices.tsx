"use client";

import { useState, type CSSProperties } from "react";
import { HeroCrumbs } from "@/components/landing/HeroCrumbs";
import pm from "@/components/premium/premium.module.css";
import { Button } from "@/components/ui/Button";
import { HERO_SERIFS } from "@/components/pages/fonts";
import type { HeroData } from "../types";
import s from "./industry-dental-medical-practices.module.css";

/*
 * Dental and medical practices: "The appointment book". A week of chair time
 * for a fictional practice, drawn as a large architectural grid: five days,
 * three chairs, half hours down the side. Hygiene and walk-in slots are pale
 * and fragmented. Choosing a procedure line settles a few long consult and
 * treatment blocks into the book, each with the path that brought it there.
 * No metrics: only the schedule the practice wants. Phones show one day at a
 * time with a day switcher. Example data.
 */

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16];
/* [day, chair, first half hour from 8:00, length in half hours, walk-in] */
const PALE: [number, number, number, number, boolean?][] = [
  [0, 0, 0, 2], [0, 0, 3, 1, true], [0, 0, 6, 2], [0, 0, 11, 2], [0, 0, 15, 1, true],
  [0, 1, 1, 2], [0, 1, 5, 1], [0, 1, 9, 2], [0, 1, 13, 1, true], [0, 2, 2, 2], [0, 2, 8, 1], [0, 2, 12, 2],
  [1, 0, 0, 1, true], [1, 0, 3, 2], [1, 0, 8, 2], [1, 0, 12, 1], [1, 0, 15, 2], [1, 1, 1, 1], [1, 1, 4, 2],
  [1, 1, 10, 2], [1, 1, 14, 1, true], [1, 2, 0, 2], [1, 2, 6, 1, true], [1, 2, 11, 2], [1, 2, 16, 1],
  [2, 0, 1, 2], [2, 0, 5, 1], [2, 0, 10, 2], [2, 0, 14, 2], [2, 1, 0, 1, true], [2, 1, 3, 2], [2, 1, 8, 1],
  [2, 1, 12, 2], [2, 2, 2, 1], [2, 2, 5, 2], [2, 2, 10, 1, true], [2, 2, 15, 2],
  [3, 0, 0, 2], [3, 0, 4, 1, true], [3, 0, 9, 2], [3, 0, 14, 1], [3, 1, 2, 2], [3, 1, 7, 1], [3, 1, 11, 2],
  [3, 1, 16, 1, true], [3, 2, 1, 1], [3, 2, 4, 2], [3, 2, 9, 1], [3, 2, 13, 2],
  [4, 0, 1, 1, true], [4, 0, 4, 2], [4, 0, 9, 1], [4, 0, 12, 2], [4, 1, 0, 2], [4, 1, 6, 1], [4, 1, 10, 2],
  [4, 1, 15, 1, true], [4, 2, 2, 2], [4, 2, 7, 1], [4, 2, 11, 1, true], [4, 2, 14, 2],
];

type Block = { day: number; chair: number; at: number; len: number; name: string; path: string };
const LINES: { id: string; label: string; blocks: Block[] }[] = [
  {
    id: "implants",
    label: "Implants",
    blocks: [
      { day: 1, chair: 0, at: 2, len: 3, name: "Implant consult", path: "Call answered 9:12 am → consult Tue → plan accepted" },
      { day: 2, chair: 2, at: 6, len: 4, name: "Implant consult + CBCT", path: "Evening form → called back 8:35 am → consult Wed" },
      { day: 3, chair: 1, at: 8, len: 6, name: "Implant placement", path: "Referral → consult last week → placement Thu" },
    ],
  },
  {
    id: "aligners",
    label: "Aligners",
    blocks: [
      { day: 0, chair: 1, at: 2, len: 3, name: "Aligner consult + scan", path: "Search ad → booked online → consult Mon" },
      { day: 2, chair: 0, at: 7, len: 3, name: "Aligner consult", path: "Call answered 12:48 pm → consult Wed → plan accepted" },
      { day: 4, chair: 2, at: 4, len: 4, name: "Aligner fit", path: "Follow-up after nine days → plan accepted → fit Fri" },
    ],
  },
  {
    id: "aesthetics",
    label: "Aesthetics",
    blocks: [
      { day: 1, chair: 2, at: 2, len: 3, name: "Aesthetic consult", path: "Reviews read → call 10:05 am → consult Tue" },
      { day: 3, chair: 0, at: 9, len: 4, name: "Veneers prep", path: "Consult last month → plan accepted → prep Thu" },
      { day: 4, chair: 1, at: 2, len: 3, name: "Aesthetic consult", path: "Profile message → consult Fri → deciding" },
    ],
  },
];

/** The book's clock: one working day from 8 in the morning, so no am or pm. */
const clock = (half: number) => `${((7 + Math.floor(half / 2)) % 12) + 1}:${half % 2 ? "30" : "00"}`;
const place = (day: number, chair: number, at: number, len: number) =>
  ({ "--c": 2 + day * 3 + chair, "--mc": 2 + chair, "--r": 2 + at, "--n": len }) as CSSProperties;

export default function Hero({ data }: { data: HeroData }) {
  const [line, setLine] = useState(0);
  const [day, setDay] = useState(LINES[0].blocks[0].day);
  const blocks = LINES[line].blocks;
  const taken = (d: number, c: number, a: number, n: number) => blocks.some((b) => b.day === d && b.chair === c && a < b.at + b.len && b.at < a + n);

  const choose = (i: number) => {
    setLine(i);
    setDay(LINES[i].blocks[0].day);
  };

  return (
    <section aria-labelledby="page-title" className={s.root} style={HERO_SERIFS}>
      <div className={s.book}>
        <div className={s.head}>
          <div className={s.headTop}>
            <HeroCrumbs crumbs={data.crumbs} />
            <p className={s.week}>Appointment book · week 50 · a fictional practice</p>
          </div>
          <h1 id="page-title" className={`${s.title} ${pm.rise}`}>
            <span>{data.title[0]}</span> <span className={s.second}>{data.title[1]}</span>
          </h1>
        </div>
        <p className={s.lead}>{data.lead}</p>

        <div className={s.procs}>
          <p className={s.label} id="dm-line">
            Choose a procedure line
          </p>
          <div className={s.seg} role="group" aria-labelledby="dm-line">
            {LINES.map((l, i) => (
              <button key={l.id} type="button" aria-pressed={line === i} onClick={() => choose(i)}>
                {l.label}
              </button>
            ))}
          </div>
          <ul className={s.key} aria-hidden="true">
            <li>
              <i />
              Hygiene and checkups
            </li>
            <li>
              <i data-k="walk" />
              Walk-ins
            </li>
            <li>
              <i data-k="case" />
              The cases you want
            </li>
          </ul>
        </div>
        <div className={s.days} role="group" aria-label="Day shown">
          {DAYS.map((d, i) => (
            <button key={d} type="button" aria-pressed={day === i} onClick={() => setDay(i)}>
              {d}
            </button>
          ))}
        </div>

        <div className={s.sched} aria-hidden="true">
          <span className={s.paper} />
          {DAYS.map((d, i) => (
            <span key={d} className={s.day} style={{ "--c": 2 + i * 3 } as CSSProperties} data-off={day === i ? undefined : ""}>
              <b>{d}</b>
              <span>C1</span>
              <span>C2</span>
              <span>C3</span>
            </span>
          ))}
          {HOURS.map((h, i) => (
            <span key={h} className={s.hour} style={{ "--r": 2 + i * 2 } as CSSProperties}>
              {clock((h - HOURS[0]) * 2)}
            </span>
          ))}
          {PALE.map(([d, c, a, n, walk]) => (
            <span
              key={`${d}-${c}-${a}`}
              className={s.slot}
              style={place(d, c, a, n)}
              data-kind={walk ? "walk" : undefined}
              data-gone={taken(d, c, a, n) ? "" : undefined}
              data-off={day === d ? undefined : ""}
            />
          ))}
          {blocks.map((b, i) => (
            <span key={`${line}-${i}`} className={s.block} style={{ ...place(b.day, b.chair, b.at, b.len), "--i": i } as CSSProperties} data-off={day === b.day ? undefined : ""}>
              <b>
                {i + 1}
                <span className={s.bt}> · {clock(b.at)}</span>
              </b>
              <span className={s.bn}>{b.name}</span>
            </span>
          ))}
        </div>

        <div className={s.paths}>
          <p className={s.label}>How each one arrived</p>
          <ol className={s.pathList} aria-live="polite">
            {blocks.map((b) => (
              <li key={b.name + b.day}>
                <span>
                  <strong>
                    {b.name} · {DAYS[b.day]} {clock(b.at)}–{clock(b.at + b.len)}
                  </strong>
                  {b.path}
                </span>
              </li>
            ))}
          </ol>
          <p className={s.example}>Example schedule · fictional practice</p>
        </div>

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
    </section>
  );
}
