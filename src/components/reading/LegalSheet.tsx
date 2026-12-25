import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Room } from "@/components/optic/Optic";
import { Masthead, ReadingPage } from "./Parts";
import { headingId } from "./Prose";
import { Toc } from "./Toc";
import s from "./reading.module.css";

/*
 * The legal pages: the title, then the text in the reading column with its
 * sections beside it. The text is the page's own, unchanged; its headings
 * are read here so that each can be linked to.
 */
const isHeading = (n: ReactNode): n is ReactElement<{ id?: string; children: string }> => isValidElement(n) && n.type === "h2";

export function LegalSheet({ title, path, updated, children }: { title: string; path: string; updated: string; children: ReactNode }) {
  const blocks = Children.toArray(children);
  const chapters = blocks.filter(isHeading).map((h) => ({ id: headingId(h.props.children), label: h.props.children }));
  return (
    <ReadingPage>
      <article aria-labelledby="page-title">
        <Masthead
          trail={[
            { name: "Home", path: "/" },
            { name: title, path },
          ]}
          title={title}
          meta={[`Last updated ${updated}`]}
        />
        <Room ground="porcelain" className={s.body} data-sheet="">
          <div className={s.sheet}>
            <Toc label="In this document" items={chapters} />
            {blocks.map((b) => (isHeading(b) ? cloneElement(b, { id: headingId(b.props.children) }) : b))}
            <p className={s.signoff} role="note">
              Template text. Have this document reviewed by counsel and completed with your company’s details before launch.
            </p>
          </div>
        </Room>
      </article>
    </ReadingPage>
  );
}
