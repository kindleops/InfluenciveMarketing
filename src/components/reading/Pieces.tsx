import Link from "next/link";
import type { ReactNode } from "react";
import { Crumbs, Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { firstSentence } from "./Next";
import { curly, heading } from "./typeset";
import s from "./pieces.module.css";

/*
 * A collection as a contents page: each piece is its title in large type,
 * one sentence, and a line with its length and date.
 */
export type Piece = { href: string; title: string; dek: string; meta: string[] };
export type PieceGroup = { id: string; title: string; note?: string; items: Piece[] };

const Rows = ({ items }: { items: Piece[] }) => (
  <ul role="list">
    {items.map((it) => (
      <li key={it.href}>
        <article>
          <h3>
            <Link href={it.href}>{heading(it.title)}</Link>
          </h3>
          <p className={s.dek}>{curly(firstSentence(it.dek))}</p>
          <p className={s.meta}>
            {it.meta.map((m) => (
              <span key={m}>{m}</span>
            ))}
          </p>
        </article>
      </li>
    ))}
  </ul>
);

/** The list as a room of its own, under an opening. */
export function Pieces({ groups, label }: { groups: PieceGroup[]; label: string }) {
  return (
    <Room ground="porcelain" className={s.pieces} aria-label={label} data-sheet="">
      <div className={o.wrap}>
        {groups
          .filter((g) => g.items.length)
          .map((g) => (
            <section key={g.id} id={g.id} className={s.group} aria-labelledby={`${g.id}-title`}>
              <div className={s.head}>
                <h2 id={`${g.id}-title`}>{g.title}</h2>
                {g.note && <p>{curly(g.note)}</p>}
              </div>
              <Rows items={g.items} />
            </section>
          ))}
      </div>
    </Room>
  );
}

/**
 * The page that opens on its list: what the collection is stands at the left
 * and stays there, the pieces run beside it from the first line on. On a
 * phone the pieces follow the title, and what is said about them comes last.
 */
export function Contents({ trail, title, about, meta, groups }: { trail: { name: string; path: string }[]; title: string; about: string[]; meta: ReactNode[]; groups: PieceGroup[] }) {
  const live = groups.filter((g) => g.items.length);
  const one = live.length === 1;
  return (
    <Room ground="porcelain" bleed className={s.contents} aria-labelledby="page-title" data-daylight="" data-sheet="">
      <div className={`${o.wrap} ${s.columns}`}>
        <header className={s.title}>
          <Crumbs trail={trail} />
          <h1 id="page-title" className={o.headline}>
            {heading(title)}
          </h1>
        </header>
        <div className={s.about}>
          {about.map((x) => (
            <p key={x}>{curly(x)}</p>
          ))}
          <p className={s.meta}>
            {meta.map((m, i) => (
              <span key={i}>{m}</span>
            ))}
          </p>
        </div>
        <div className={s.list}>
          {live.map((g) => (
            <section key={g.id} id={g.id} aria-labelledby={`${g.id}-title`}>
              <h2 id={`${g.id}-title`} className={one ? "sr-only" : undefined}>
                {g.title}
              </h2>
              {!one && g.note && <p className={s.note}>{curly(g.note)}</p>}
              <Rows items={g.items} />
            </section>
          ))}
        </div>
      </div>
    </Room>
  );
}

/** One figure of a piece, at rest, inert and hidden from assistive technology, with the piece it comes from named under it. */
export function Extract({ from, children }: { from: Pick<Piece, "href" | "title">; children: ReactNode }) {
  if (!children) return null;
  return (
    <div className={s.extract}>
      <div aria-hidden="true" inert>
        {children}
      </div>
      <p>
        From{" "}
        <Link href={from.href} className={o.link}>
          {heading(from.title)}
        </Link>
      </p>
    </div>
  );
}
