"use client";

import { useState, type CSSProperties } from "react";
import { HERO_SERIFS } from "@/components/pages/fonts";
import { Segments } from "../../controls";
import { Transport, useFilm, type Act } from "../../film";
import o from "../../optic.module.css";
import s from "./claim.module.css";

/*
 * One sentence of an advertisement on its way through compliance. Each claim
 * is a line of its own: struck out in pencil, replaced by wording that holds,
 * with the reason in the margin. The visitor settles the lines in any order;
 * what the approved words need under them is written at the foot.
 */
const CLAIMS = [
  {
    draft: "at the safest bank there is,",
    holds: "held at our partner bank,",
    why: "“Safest” can’t be shown, and Tolvane is not a bank. The sentence says who holds the money instead.",
    foot: "Tolvane is a financial technology company, not a bank. The bank that holds your savings is named in your agreement.",
  },
  {
    draft: "earn the best rate anywhere",
    holds: "earn a rate that can change",
    why: "“Best” is a comparison with every other account, every day. A variable rate has to be called one.",
    foot: "Today’s rate and the day it was set are on the rates page.",
  },
  {
    draft: "and pay no fees, ever.",
    holds: "and pay no monthly fee.",
    why: "Other fees exist, so the line names the one that doesn’t.",
    foot: "Other fees can apply and are listed in the fee schedule.",
  },
];
const LAST = CLAIMS.length * 2 + 1;
/* Beats: a line is struck, then replaced; the last one writes the foot. */
const ACT: Act[] = [
  {
    key: "review",
    label: "Review",
    beats: LAST,
    delay: (b) => (b === 0 ? 1100 : b % 2 ? 900 : 1700),
  },
];
type Wording = "draft" | "holds";

export function Claim() {
  const film = useFilm("claim-film", ACT, { opening: "finished", starts: 0.5 });
  const [hand, setHand] = useState<Wording[]>();
  const said = (i: number): Wording | "struck" =>
    !film.playing && hand
      ? hand[i]
      : film.beat >= i * 2 + 2
        ? "holds"
        : film.beat >= i * 2 + 1
          ? "struck"
          : "draft";
  const now = CLAIMS.map((_, i) => said(i));
  const open = now.filter((x) => x !== "holds").length;
  const put = (next: Wording[]) => {
    film.take();
    setHand(next);
  };

  return (
    <div
      {...film.rootProps}
      aria-label="An advertisement goes through compliance review"
      className={s.claim}
      style={HERO_SERIFS as CSSProperties}
    >
      <div className={s.lines}>
        <p className={s.first}>Open a savings account</p>
        {CLAIMS.map((x, i) => (
          <div key={x.draft} className={s.line} data-said={now[i]}>
            <button
              type="button"
              aria-pressed={now[i] === "holds"}
              onClick={() =>
                put(
                  now.map((w, k) =>
                    k === i
                      ? w === "holds"
                        ? "draft"
                        : "holds"
                      : w === "holds"
                        ? "holds"
                        : "draft",
                  ),
                )
              }
            >
              <span className={s.draft} aria-hidden={now[i] === "holds"}>
                <span>{x.draft}</span>
              </span>
              <span className={s.holds} aria-hidden={now[i] !== "holds"}>
                {x.holds}
              </span>
            </button>
            <p className={s.why}>{x.why}</p>
          </div>
        ))}
      </div>
      <div className={s.foot}>
        <ul role="list" aria-label="What stands under the advertisement">
          {CLAIMS.map((x, i) => (
            <li key={x.foot} data-on={now[i] === "holds" ? "" : undefined}>
              {x.foot}
            </li>
          ))}
        </ul>
        <div className={s.keys}>
          <p className={o.title} aria-live="polite">
            {open === 0
              ? "Cleared to run, and kept for the next ad"
              : open === 1
                ? "One claim left to settle"
                : `${open === 2 ? "Two" : "Three"} claims left to settle`}
          </p>
          <div>
            <Segments
              label="Wording"
              value={open === 0 ? "holds" : "draft"}
              onChange={(w) => put(CLAIMS.map(() => w))}
              options={[
                { key: "draft", label: "As written" },
                { key: "holds", label: "As approved" },
              ]}
            />
            <Transport film={film} />
          </div>
        </div>
      </div>
    </div>
  );
}
