"use client";

import { useState, type CSSProperties } from "react";
import { Transport, useFilm, type Act } from "../../film";
import { Segments } from "../../controls";
import o from "../../optic.module.css";
import {
  clock,
  DAYS,
  HALVES,
  PROCEDURES,
  ROUTINE,
  span,
  type Visit,
} from "./week";
import s from "./book.module.css";

/*
 * The printed schedule of one chair, a week of it on one sheet. Cleanings and
 * checkups are there already; what is open is peach. Choose the work the
 * practice wants and its three openings fill, each with the way its patient
 * came, which can be read again by touching the case.
 */
const ACTS: Act[] = PROCEDURES.map((p) => ({
  key: p.key,
  label: p.label,
  beats: p.cases.length,
  delay: (b) => (b === 0 ? 1300 : 2300),
}));
const place = (v: Visit) =>
  ({ "--d": v.day, "--at": v.at, "--len": v.len }) as CSSProperties;

export function Book() {
  const film = useFilm("book", ACTS, {
    opening: "finished",
    starts: 0.5,
    between: 3200,
  });
  const [picked, pick] = useState<{ act: number; k: number }>();
  const { cases, label } = PROCEDURES[film.act];
  const at =
    !film.playing && picked?.act === film.act ? picked.k : film.beat - 1;
  const told = cases[at];
  const choose = (n: number) => {
    pick(undefined);
    film.choose(n);
  };
  return (
    <div
      {...film.rootProps}
      className={s.book}
      aria-label="An example week at a fictional practice, one chair"
      data-instrument=""
    >
      <div className={s.sheet}>
        <ol className={s.days} aria-hidden="true">
          {DAYS.map((d) => (
            <li key={d}>
              <span>{d}</span>
              <span>{d.slice(0, 3)}</span>
            </li>
          ))}
        </ol>
        <div className={s.hours} aria-hidden="true">
          {Array.from({ length: HALVES / 2 }, (_, h) => (
            <span key={h}>{clock(h * 2)}</span>
          ))}
        </div>
        <div className={s.page}>
          <div aria-hidden="true">
            {ROUTINE.map((v) => (
              <span
                key={`${v.day}-${v.at}`}
                className={s.visit}
                style={place(v)}
              >
                <span>{v.name}</span>
              </span>
            ))}
            {cases.map((v) => (
              <span
                key={`${film.act}-${v.day}`}
                className={s.open}
                style={place(v)}
              >
                <span>Open</span>
              </span>
            ))}
          </div>
          <ul role="list" aria-label={`${label}: three cases in the week`}>
            {cases.map((v, k) => (
              <li
                key={`${film.act}-${v.day}`}
                className={s.case}
                style={place(v)}
                data-in={film.beat > k ? "" : undefined}
              >
                <button
                  type="button"
                  aria-pressed={k === at}
                  aria-label={`${v.name}, ${DAYS[v.day]} ${span(v)}`}
                  onClick={() => {
                    film.seek(cases.length);
                    pick({ act: film.act, k });
                  }}
                >
                  <b>{v.name}</b>
                  <span>{clock(v.at)}</span>
                  <span>{span(v)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={s.under}>
        <div className={s.keys}>
          <Segments
            label="The work you want more of"
            options={PROCEDURES}
            value={PROCEDURES[film.act].key}
            onChange={(k) => choose(PROCEDURES.findIndex((p) => p.key === k))}
          />
          <Transport film={film} />
        </div>
        <div className={s.told} aria-live={film.playing ? "off" : "polite"}>
          <p className={o.sub}>
            {told ? told.name : "Three openings this week"}
          </p>
          <p className={o.title}>
            {told ? told.path : "The chair is staffed, and nobody is in it"}
          </p>
        </div>
      </div>
      <p className={`${o.fine} ${s.note}`}>
        An example week at a fictional practice.
      </p>
    </div>
  );
}
