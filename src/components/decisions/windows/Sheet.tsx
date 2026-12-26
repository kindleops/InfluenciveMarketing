import { Fragment, type CSSProperties, type ReactNode } from "react";
import { at, cue } from "@/components/industry-hub/cue";
import m from "@/components/industry-hub/motion.module.css";
import { Icon, type Tone } from "./ui";
import w from "./win.module.css";
import s from "./sheet.module.css";

/*
 * A spreadsheet as a team really works in one: the file's name and menus,
 * the formula bar showing what the selected cell is made of, lettered
 * columns and numbered rows, and the sheet tabs. Cells can change at a
 * moment (a value replaced, a cell marked) while the formula bar follows
 * the pointer.
 */

export type Cell = string | { v: string; to?: string; at?: number; tone?: Tone; bold?: boolean; cue?: boolean };

/** Where a word without spaces may wrap: an address after its slashes, a site's name before its ending. */
const SEAMS = /\/?[^/]+\/|\/?[^/.]+(?=\.com$)|\.com$|\/?[^/]+$/g;
const atSlashes = (v: string): ReactNode =>
  /^\/.|^\w+\.com$/.test(v)
    ? v.match(SEAMS)?.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <wbr />}
          {part}
        </Fragment>
      ))
    : v;

/** An address inside a formula wraps after its slashes too. */
const address = (v: string): ReactNode =>
  v.split(/(?<=[^\s/]\/)(?=\S)/).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ));

export function Sheet({
  title,
  head,
  widths,
  rows,
  formulas,
  tabs = ["Sheet1"],
  total,
  wide,
}: {
  scene?: string;
  title: string;
  /** Header row (row 1). */
  head: string[];
  /** Grid column widths, e.g. ["1.6fr", "1fr"]. */
  widths?: string[];
  rows: Cell[][];
  /** What the formula bar shows, in order, with the cell it belongs to. */
  formulas: { cell: string; text: string; at: number }[];
  tabs?: string[];
  /** A last row in bold (totals). */
  total?: Cell[];
  /** Columns that hide on a narrow window (indexes), so the rest keeps its width. */
  wide?: number[];
}) {
  const cols = widths ?? head.map((_, i) => (i === 0 ? "minmax(0, 1.7fr)" : "minmax(0, 1fr)"));
  const letters = "ABCDEFGH";
  // One cell is selected, as in any sheet: the one the formula bar ends on.
  const last = formulas[formulas.length - 1];
  const pick = last && (
    <i className={`${s.pick} ${formulas.length > 1 ? m.fade : ""}`} style={formulas.length > 1 ? at(last.at, 200) : undefined} aria-hidden="true" />
  );
  const picked = (row: number, col: number) => last?.cell === `${letters[col]}${row}` && pick;
  const hide = new Set(wide ?? []);
  // On a narrow window words wrap and figures stay on one line, so each column is at least as wide as its longest figure.
  const said = (c: Cell | undefined) => (typeof c === "string" ? c : `${c?.v ?? ""} ${c?.to ?? ""}`);
  const worded = (c: Cell | undefined) => /[a-z]{2}/i.test(said(c));
  // A column of words reads from the left.
  const words = new Set(head.flatMap((_, i) => (rows.some((r) => worded(r[i])) ? [i] : [])));
  const grid = {
    "--cols": cols.join(" "),
    "--cols-narrow": cols
      .filter((_, i) => !hide.has(i))
      .map((c) => c.replace("minmax(0,", "minmax(min-content,"))
      .join(" "),
  } as CSSProperties;
  const cell = (c: Cell, i: number, key: string): ReactNode => {
    const o = typeof c === "string" ? { v: c } : c;
    const cls = [s.cell, i > 0 ? s.n : "", hide.has(i) ? s.wide : "", o.bold ? s.b : ""].filter(Boolean).join(" ");
    const kind = { "data-text": words.has(i) ? "" : undefined, "data-figure": worded(c) ? undefined : "" };
    if (o.to !== undefined && o.at !== undefined) {
      return (
        <span key={key} className={`${cls} ${m.mark}`} {...kind} data-tone={o.tone ?? "info"} style={at(o.at, 600, { "--mark-from": "transparent" })} {...(o.cue ? cue(o.at - 250) : {})}>
          <span className={s.swapBox}>
            <span className={m.out} style={at(o.at)}>
              {atSlashes(o.v)}
            </span>
            <span className={m.swap} style={at(o.at + 60)}>
              {atSlashes(o.to)}
            </span>
          </span>
        </span>
      );
    }
    return (
      <span key={key} className={o.at !== undefined ? `${cls} ${m.mark}` : cls} {...kind} data-tone={o.at !== undefined ? (o.tone ?? "info") : undefined} style={o.at !== undefined ? at(o.at, 600, { "--mark-from": "transparent" }) : undefined} {...(o.cue && o.at !== undefined ? cue(o.at - 250) : {})}>
        {atSlashes(o.v)}
      </span>
    );
  };
  return (
    <div className={w.app}>
      <div className={s.top}>
        <span className={s.file}>
          <span className={s.glyph} aria-hidden="true">
            <Icon name="grid" size={13} stroke={2} />
          </span>
          <span className={s.fileText}>
            <span className={s.name}>{title}</span>
            <span className={s.menu} aria-hidden="true">
              File&nbsp;&nbsp; Edit&nbsp;&nbsp; View&nbsp;&nbsp; Insert&nbsp;&nbsp; Format&nbsp;&nbsp; Data
            </span>
          </span>
        </span>
      </div>
      <div className={s.body}>
        <div className={s.fx} aria-hidden="true">
          <span className={s.ref}>
            {formulas.map((f, i) => (
              <span key={f.cell + i} className={i ? m.swap : undefined} style={i ? at(f.at) : undefined} data-layer={i}>
                {f.cell}
              </span>
            ))}
          </span>
          <span className={s.fxMark}>fx</span>
          <span className={s.fxText}>
            {formulas.map((f, i) => (
              <span key={f.text + i} className={i ? m.swap : undefined} style={i ? at(f.at) : undefined} data-layer={i}>
                {address(f.text)}
              </span>
            ))}
          </span>
        </div>
        <div className={s.sheet} role="table" aria-label={title} style={grid}>
          <div className={s.letters} aria-hidden="true">
            <span className={s.rn} />
            {head.map((_, i) => (
              <span key={i} className={hide.has(i) ? s.wide : undefined}>
                {letters[i]}
              </span>
            ))}
          </div>
          <div className={s.row} role="row">
            <span className={s.rn} aria-hidden="true">
              1
            </span>
            {head.map((h, i) => (
              <span key={h} role="columnheader" className={[s.cell, s.h, i > 0 ? s.n : "", hide.has(i) ? s.wide : ""].join(" ")} data-text={words.has(i) ? "" : undefined}>
                {h}
              </span>
            ))}
          </div>
          {rows.map((r, ri) => (
            <div key={ri} className={s.row} role="row">
              <span className={s.rn} aria-hidden="true">
                {ri + 2}
              </span>
              {r.map((c, ci) => (
                <span key={ci} role="cell" className={s.slot} data-wide={hide.has(ci) ? "" : undefined}>
                  {cell(c, ci, `${ri}-${ci}`)}
                  {picked(ri + 2, ci)}
                </span>
              ))}
            </div>
          ))}
          {total && (
            <div className={s.row} data-total="" role="row">
              <span className={s.rn} aria-hidden="true">
                {rows.length + 2}
              </span>
              {total.map((c, ci) => (
                <span key={ci} role="cell" className={s.slot} data-wide={hide.has(ci) ? "" : undefined}>
                  {cell(typeof c === "string" ? { v: c, bold: true } : { ...c, bold: true }, ci, `t-${ci}`)}
                  {picked(rows.length + 2, ci)}
                </span>
              ))}
            </div>
          )}
          {/* A sheet does not end at its last figure: its empty rows carry on to the tabs. */}
          {Array.from({ length: 12 }, (_, i) => (
            <div key={`e-${i}`} className={s.row} aria-hidden="true">
              <span className={s.rn}>{rows.length + (total ? 3 : 2) + i}</span>
              {head.map((_, ci) => (
                <span key={ci} className={s.slot} data-wide={hide.has(ci) ? "" : undefined} />
              ))}
            </div>
          ))}
        </div>
        <div className={s.tabs} aria-hidden="true">
          <Icon name="plus" size={13} />
          {tabs.map((t, i) => (
            <span key={t} data-on={i === 0 ? "" : undefined}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
