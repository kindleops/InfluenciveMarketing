import type { ReactNode } from "react";
import { LegalContents } from "./LegalContents";
import { Masthead, ReadingPage, Sheet } from "./Parts";
import s from "./legal.module.css";
import r from "./reading.module.css";

/*
 * The legal pages: a short opener, then the text on the paper sheet at a
 * reading measure with its sections in the margin. Typography only; the
 * text is the page's own, unchanged.
 */
export function LegalSheet({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <ReadingPage>
      <article aria-labelledby="page-title">
        <Masthead trail={[{ name: "Home", path: "/" }, { name: title }]} kicker={[<b key="k">Legal</b>]} title={title} meta={[`Last updated ${updated}`]} />
        <Sheet side={<LegalContents />} label={title}>
          <div className={s.notice} role="note">
            Template text. Have this document reviewed by counsel and completed with your company’s details before
            launch.
          </div>
          <div className={`${r.prose} ${s.legal}`} data-legal="">
            {children}
          </div>
        </Sheet>
      </article>
    </ReadingPage>
  );
}
