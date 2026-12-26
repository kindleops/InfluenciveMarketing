import type { ReactNode } from "react";
import { Close, Crumbs, Optic, Questions, Room } from "@/components/optic/Optic";
import { Still } from "@/components/optic/Opening";
import o from "@/components/optic/optic.module.css";
import { photograph } from "@/components/optic/stills";
import { Index } from "./Next";
import { curly, heading, setFaqs } from "./typeset";
import s from "./reading.module.css";

/*
 * What every reading page shares: the page, its masthead, the questions and
 * the close. Server components. The page opens in daylight: a title, one
 * sentence in the reading face, one plain line, and then the page's own
 * figure across the whole width.
 */

type Trail = { name: string; path: string }[];

export function ReadingPage({ children }: { children: ReactNode }) {
  return <Optic className={s.page}>{children}</Optic>;
}

/** How large a title may be set, by how long it is. */
const size = (t: string) => (t.length > 58 ? "long" : t.length > 38 ? "middle" : "short");

/**
 * Title, standfirst, one line of facts, and the page's figure. On a phone
 * the figure stands straight under the title, before the standfirst.
 */
export function Masthead({
  trail,
  title,
  dek,
  meta,
  figure,
  children,
  note,
}: {
  trail: Trail;
  title: string;
  dek?: string;
  meta?: ReactNode[];
  figure?: ReactNode;
  note?: ReactNode;
  /** Follows the title directly: an answer. */ children?: ReactNode;
}) {
  return (
    <Room as="header" ground="porcelain" bleed className={s.mast} data-daylight="" data-figure={figure ? "" : undefined}>
      <div className={`${o.wrap} ${s.mastTitle}`}>
        <Crumbs trail={trail} />
        <h1 id="page-title" className={o.display} data-size={size(title)}>
          {heading(title)}
        </h1>
      </div>
      <div className={`${o.wrap} ${s.mastText}`}>
        {children}
        {dek && <p className={s.dek}>{curly(dek)}</p>}
        {meta && meta.length > 0 && (
          <p className={s.meta}>
            {meta.map((m, i) => (
              <span key={i}>{m}</span>
            ))}
          </p>
        )}
        {note}
      </div>
      {figure && (
        <>
          <div className={s.mastFigure}>{figure}</div>
          {/* The figure is here to its end (see .mast in the styles). */}
          <i className={s.arrived} hidden />
        </>
      )}
    </Room>
  );
}

/** The questions, on the dark. The page's structured data takes them as written. */
export function Asks({ title = "Questions", faqs, ask = "Ask us yours" }: { title?: string; faqs: { q: string; a: string }[]; ask?: string }) {
  if (!faqs.length) return null;
  return (
    <Room id="faq" aria-labelledby="faq-title">
      <Questions title={title} faqs={setFaqs(faqs)}>
        <p className={s.ask}>
          <a href="/start" className={o.link}>
            {ask}
          </a>
        </p>
      </Questions>
    </Room>
  );
}

/** The rest of the library, as an index: at the foot of a collection. `pictured` sets it beside the photograph of the library itself. */
export function Library({ title = "Also in the library", entries, pictured }: { title?: string; entries: Parameters<typeof Index>[0]["entries"]; pictured?: boolean }) {
  const photo = pictured ? photograph("reading-booklets") : null;
  if (!photo)
    return (
      <Room id="library">
        <div className={o.wrap}>
          <Index title={title} entries={entries} large />
        </div>
      </Room>
    );
  return (
    <Room id="library" ground="porcelain" bleed className={s.shelf}>
      <Still still={photo.still} alt={photo.alt} className={s.shelfPicture} />
      <div className={o.wrap}>
        <Index title={title} entries={entries} large />
      </div>
    </Room>
  );
}

/** The last word. A page that is daylight to its end closes at daybreak. */
export function ReadingClose({ title, lead, day }: { title: string; lead: string; day?: boolean }) {
  return <Close className={day ? undefined : s.close} title={curly(title)} lead={curly(lead)} href="/start" />;
}
