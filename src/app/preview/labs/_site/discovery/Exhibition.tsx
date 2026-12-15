"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { COLLECTIONS } from "@/content/labs/collections";
import { ENTRIES, ROOMS, byHref, hung, roomHrefs, type Entry, type Room, type RoomCell } from "./catalog";
import { Gallery, Plate } from "./Gallery";
import s from "./exhibition.module.css";

/* The exhibition (Explore's default view): the Founding Collection hung in
   five rooms, in a curated order. Each room has its own ground, its own type
   and its own composition: a lead installation shown largest, then the rest
   of the room in rows whose plates share one height. On phones each room is
   its lead, full bleed and live, then the rest as a strip of posters to
   swipe or tab through. A floor plan of the rooms follows the scroll. Any
   resource not yet given a room is hung after them, so nothing is hidden. */

const PHONE = "(max-width: 700px)";
const subscribePhone = (cb: () => void) => {
  const m = window.matchMedia(PHONE);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
function usePhone() {
  return useSyncExternalStore(subscribePhone, () => window.matchMedia(PHONE).matches, () => false);
}

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = (n: number) => WORDS[n] ?? String(n);

function present(room: Room) {
  return roomHrefs(room).filter((h) => byHref(h)).length;
}

function Sequence({ room }: { room: Room }) {
  if (!room.sequence) return null;
  return (
    <ol className={s.sequence} aria-label={`${room.title}, in order`}>
      {room.sequence
        .filter((x) => byHref(x.href))
        .map((x, i) => {
          const e = byHref(x.href)!;
          return (
            <li key={x.href}>
              <span className={s.seqNo} aria-hidden="true">
                {i + 1}
              </span>
              <span className={s.seqVerb}>{x.verb}</span>
              <Link href={x.href} className={s.seqLink}>
                {e.title}
              </Link>
            </li>
          );
        })}
    </ol>
  );
}

function Aside({ room, kind }: { room: Room; kind: "sequence" | "note" }) {
  if (kind === "sequence") return <Sequence room={room} />;
  return room.note ? <p className={s.wallText}>{room.note}</p> : null;
}

function Cell({ cell, room, ratio, phone }: { cell: RoomCell; room: Room; ratio: string; phone: boolean }) {
  if ("text" in cell)
    return (
      <div className={s.textCell} style={{ "--span": cell.span } as CSSProperties}>
        <Aside room={room} kind={cell.text} />
      </div>
    );
  const e = byHref(cell.href);
  if (!e) return null;
  return <Plate entry={e} span={cell.span} ratio={ratio} live={!phone} />;
}

function RoomView({ room, index, phone }: { room: Room; index: number; phone: boolean }) {
  const lead = byHref(room.lead.href);
  const col = COLLECTIONS.find((c) => c.slug === room.collection);
  const count = present(room);
  if (!count) return null;
  return (
    <section id={`room-${room.id}`} className={s.room} data-room={room.id} aria-labelledby={`room-${room.id}-title`}>
      <header className={s.roomHead}>
        <p className={s.roomNo} aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </p>
        <h2 id={`room-${room.id}-title`} className={s.roomTitle}>
          {room.title}
        </h2>
        <div className={s.roomText}>
          <p className={s.roomLine}>{room.line}</p>
          <p className={s.roomFacts}>
            {count === 1 ? "One piece" : `${word(count).replace(/^./, (c) => c.toUpperCase())} pieces`}
            {col ? (
              <>
                {" · "}
                <Link href={`/preview/labs/collections/${col.slug}`}>Read it as the collection {col.title}</Link>
              </>
            ) : null}
          </p>
        </div>
      </header>

      {lead ? (
        <div className={s.lead} data-aside={room.lead.aside ? "" : undefined} data-bleed={room.lead.span === 12 ? "" : undefined}>
          <Plate entry={lead} span={room.lead.span} ratio={room.lead.ratio} feature level={3} eager={index === 0} priority={index === 0} />
          {room.lead.aside ? (
            <div className={s.leadAside} style={{ "--span": 12 - room.lead.span } as CSSProperties}>
              <Aside room={room} kind={room.lead.aside} />
            </div>
          ) : null}
        </div>
      ) : null}

      <div className={s.rest} data-phone={phone ? "" : undefined}>
        {room.rows.map((row, i) => (
          <div key={i} className={s.row}>
            {row.cells.map((c, j) => (
              <Cell key={j} cell={c} room={room} ratio={row.ratio} phone={phone} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/** The floor plan: the rooms in order, the current one marked as you scroll. */
function FloorPlan({ rooms }: { rooms: Room[] }) {
  const [current, setCurrent] = useState<string | null>(null);
  useEffect(() => {
    const els = rooms.map((r) => document.getElementById(`room-${r.id}`)).filter((x): x is HTMLElement => Boolean(x));
    const io = new IntersectionObserver(
      (list) => {
        for (const e of list) if (e.isIntersecting) setCurrent(e.target.id.replace("room-", ""));
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [rooms]);
  return (
    <nav className={s.plan} aria-label="Rooms">
      <ol>
        {rooms.map((r, i) => (
          <li key={r.id}>
            <a href={`#room-${r.id}`} aria-current={current === r.id ? "location" : undefined} data-room={r.id}>
              <span className={s.planNo} aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={s.planName}>{r.title}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Exhibition({ entries = ENTRIES }: { entries?: Entry[] }) {
  const phone = usePhone();
  const rooms = ROOMS.filter((r) => present(r) > 0);
  const hungHrefs = new Set(rooms.flatMap(roomHrefs));
  const unhung = entries.filter((e) => !hungHrefs.has(e.href));
  return (
    <div className={s.exhibition}>
      <FloorPlan rooms={rooms} />
      {rooms.map((r, i) => (
        <RoomView key={r.id} room={r} index={i} phone={phone} />
      ))}
      {unhung.length ? (
        <section className={s.room} data-room="more" aria-labelledby="room-more-title">
          <header className={s.roomHead}>
            <h2 id="room-more-title" className={s.roomTitle}>
              Newly hung
            </h2>
            <div className={s.roomText}>
              <p className={s.roomLine}>Pieces added since the rooms were last arranged.</p>
            </div>
          </header>
          <Gallery items={hung(unhung)} label="Newly hung" />
        </section>
      ) : null}
    </div>
  );
}
