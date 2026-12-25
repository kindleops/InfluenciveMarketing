import Link from "next/link";
import type { ReactNode } from "react";
import { Room } from "@/components/optic/Optic";
import o from "@/components/optic/optic.module.css";
import { firstSentence } from "./Next";
import { curly, heading } from "./typeset";
import s from "./pieces.module.css";

/*
 * A collection as a contents page: each piece is its title in large type,
 * one sentence, and a line with its length and date. The first piece of the
 * page stands under its own figure, which here is a picture: at rest, inert
 * and hidden from assistive technology.
 */
export type Piece = { href: string; title: string; dek: string; meta: string[] };
export type PieceGroup = { id: string; title: string; note?: string; items: Piece[] };

export function Pieces({ groups, label, figure }: { groups: PieceGroup[]; label: string; figure?: ReactNode }) {
  const live = groups.filter((g) => g.items.length);
  return (
    <>
      {figure && (
        <div className={s.figure} aria-hidden="true" inert>
          {figure}
        </div>
      )}
      <Room ground="porcelain" className={s.pieces} aria-label={label} data-sheet="">
        <div className={o.wrap}>
          {live.map((g) => (
            <section key={g.id} id={g.id} className={s.group} aria-labelledby={`${g.id}-title`}>
              <div className={s.head}>
                <h2 id={`${g.id}-title`}>{g.title}</h2>
                {g.note && <p>{curly(g.note)}</p>}
              </div>
              <ul role="list">
                {g.items.map((it) => (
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
            </section>
          ))}
        </div>
      </Room>
    </>
  );
}
