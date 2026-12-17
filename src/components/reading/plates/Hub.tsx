import type { CSSProperties } from "react";
import { Plate } from "../Plate";
import s from "./hub.module.css";

/*
 * /insights/website-as-operating-system: the website as the one surface
 * every growth system shares, in the essay's own words: paid media lands
 * there, search indexes it, sales sends prospects to it, the CRM depends on
 * what it captures, analytics on what it tracks, the brand on how it feels.
 * All six systems and the site are there from the first frame; the movement
 * only draws the lines that join each one to the site.
 */
const LEFT = [
  { name: "Paid media", does: "lands here" },
  { name: "Search", does: "indexes it" },
  { name: "Sales", does: "sends prospects to it" },
];
const RIGHT = [
  { name: "CRM", does: "depends on what it captures" },
  { name: "Analytics", does: "depends on what it tracks" },
  { name: "Brand", does: "is judged by how it feels" },
];

function Side({ items, side, offset }: { items: typeof LEFT; side: "l" | "r"; offset: number }) {
  return (
    <ul className={s.side} data-side={side} role="list">
      {items.map((x, i) => (
        <li key={x.name} style={{ "--i": i + offset } as CSSProperties}>
          <b>{x.name}</b>
          <span>{x.does}</span>
          <i className={s.wire} aria-hidden="true" />
        </li>
      ))}
    </ul>
  );
}

export function HubPlate({ bare }: { bare?: boolean }) {
  return (
    <Plate label="The website as the surface every growth system shares" caption="Every system meets at the site, so an improvement there pays off in all of them." bare={bare}>
      <div className={s.desk}>
        <Side items={LEFT} side="l" offset={0} />
        <div className={s.site} aria-hidden="true">
          <span className={s.url}>example.com</span>
          <span className={s.hero}>
            <i />
            <i />
            <i />
          </span>
          <span className={s.cards}>
            <i />
            <i />
            <i />
          </span>
          <span className={s.form}>
            <i />
            <i />
            <em>Send</em>
          </span>
        </div>
        <Side items={RIGHT} side="r" offset={3} />
      </div>
    </Plate>
  );
}
