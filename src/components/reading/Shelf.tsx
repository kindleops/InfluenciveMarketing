import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "@/components/ui/Button";
import s from "./shelf.module.css";

/*
 * A collection index on paper: each group gets a heading in the margin and
 * its pieces beside it. The first piece on the page is set large, with its
 * own interface figure in a dark mount; the rest carry a cropped view of
 * theirs. On a phone only the first figure stays and the rest are rows.
 * Figures are pictures here: inert and hidden from assistive technology, so
 * the whole card is one link, named by its title.
 */
export type ShelfItem = {
  href: string;
  title: string;
  dek: string;
  meta: string[];
  cover?: ReactNode;
  cta?: string;
};
export type ShelfGroup = {
  id: string;
  title: string;
  note?: string;
  items: ShelfItem[];
};

export function Shelf({ groups, label }: { groups: ShelfGroup[]; label: string }) {
  const live = groups.filter((g) => g.items.length);
  return (
    <section className={s.shelf} aria-label={label} data-sheet="">
      <div className={s.wrap}>
        {live.map((g, gi) => (
          <section key={g.id} id={g.id} className={s.group} aria-labelledby={`${g.id}-title`}>
            <div className={s.head}>
              <h2 id={`${g.id}-title`} className={s.title}>
                {g.title}
              </h2>
              <p className={s.count}>
                {g.items.length} {g.items.length === 1 ? "piece" : "pieces"}
              </p>
              {g.note && <p className={s.note}>{g.note}</p>}
            </div>
            <ul className={s.items} role="list" data-n={g.items.length - (gi === 0 ? 1 : 0)}>
              {g.items.map((it, i) => (
                <li key={it.href} className={gi === 0 && i === 0 ? s.leadItem : undefined}>
                  <Card item={it} lead={gi === 0 && i === 0} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </section>
  );
}

function Card({ item, lead }: { item: ShelfItem; lead: boolean }) {
  return (
    <article className={s.card} data-lead={lead ? "" : undefined}>
      {item.cover && (
        <div className={s.mount} aria-hidden="true" inert>
          <div className={s.mountInner}>{item.cover}</div>
        </div>
      )}
      <div className={s.text}>
        <p className={s.meta}>
          {item.meta.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </p>
        <h3 className={s.name}>
          <Link href={item.href} className={s.link}>
            {item.title}
          </Link>
        </h3>
        <p className={s.dek}>{item.dek}</p>
        <span className={s.go} aria-hidden="true">
          {item.cta ?? "Read"} <Arrow />
        </span>
      </div>
    </article>
  );
}

/**
 * The masthead's figure on an index: the collection's contents, set like a
 * journal's contents page on a light card. Desktop and tablet only; on a
 * phone the index itself follows straight after the opener.
 */
export function Contents({
  title,
  groups,
  grid,
}: {
  title: string;
  /** Short items (topics) in two columns, unnumbered. */
  grid?: boolean;
  groups: {
    title: string;
    items: { href: string; title: string; meta: string }[];
  }[];
}) {
  const live = groups.filter((g) => g.items.length);
  const start = live.map((_, i) => live.slice(0, i).reduce((sum, g) => sum + g.items.length, 0));
  return (
    <nav className={s.contents} aria-label={title} data-grid={grid ? "" : undefined}>
      <p className={s.cTitle}>{title}</p>
      {live.map((g, gi) => (
        <div key={g.title} className={s.cGroup}>
          <p className={s.cLabel}>{g.title}</p>
          <ol className={s.cList} role="list">
            {g.items.map((it, i) => (
              <li key={it.href}>
                <Link href={it.href} className={s.cRow}>
                  <span className={s.cNo}>{String(start[gi] + i + 1).padStart(2, "0")}</span>
                  <span className={s.cName}>{it.title}</span>
                  <span className={s.cMeta}>{it.meta}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </nav>
  );
}
