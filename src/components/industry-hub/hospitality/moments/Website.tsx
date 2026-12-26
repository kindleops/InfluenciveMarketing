import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./website.module.css";

/*
 * Website & booking, at group scale: a hotel group's own site with one
 * search across every property (central reservations). The guest narrows
 * the destination, the results narrow with it (each hotel's price for the
 * dates stays as it was), and one room is held without leaving the group's
 * site. The hotels are their photographs, edge to edge, and the hold comes
 * to rest on the room it holds. Vellamy Hotels & Resorts and its properties
 * are fictional.
 */

const P = "/stage3/hospitality/";

const REGIONS = [
  { name: "All destinations", count: 18 },
  { name: "Coastal South", count: 6, pick: true },
  { name: "Blue Ridge", count: 4 },
  { name: "Texas Hill Country", count: 3 },
  { name: "Cities", count: 5 },
];

const HOTELS = [
  { name: "Wrenmoor House", place: "Charleston, South Carolina", img: "room-304", alt: "A guest room at Wrenmoor House: a wide bed, a fireplace and a tall window in evening light.", total: 868, pick: true },
  { name: "The Vellamy Savannah", place: "Savannah, Georgia", img: "door-night", alt: "The Vellamy Savannah at night: a lit stone portico between dark trees.", total: 778 },
  { name: "Sea Myrtle Hall", place: "Kiawah Island, South Carolina", src: "/industry-hub/hospitality/porch-800.webp", alt: "The porch at Sea Myrtle Hall at dusk: white columns, a blue ceiling and lanterns lit over the marsh.", total: 1224 },
];

function Img({ name, src, alt, large }: { name?: string; src?: string; alt: string; large?: boolean }) {
  if (src)
    return (
      <picture>
        <img src={src} alt={alt} width={800} height={500} loading="lazy" decoding="async" />
      </picture>
    );
  return (
    <picture>
      <source type="image/avif" srcSet={`${P}${name}-1200.avif 1200w, ${P}${name}-2400.avif 2400w`} sizes={large ? "(min-width: 75em) 52rem, (min-width: 43.75em) 45rem, 24rem" : "30rem"} />
      <img src={`${P}${name}.jpg`} alt={alt} width={1200} height={675} loading="lazy" decoding="async" />
    </picture>
  );
}

export function Website() {
  return (
    <div className={s.site}>
      <header className={s.nav}>
        <span className={s.brand}>
          Vellamy <span>Hotels &amp; Resorts</span>
        </span>
        <span className={s.menu}>
          <span>Destinations</span>
          <span>Offers</span>
          <span>Meetings &amp; events</span>
          <span>Vellamy Circle</span>
        </span>
        <span className={s.signin}>Sign in</span>
      </header>

      {/* One search across the portfolio. */}
      <div className={s.search}>
        <span className={s.field} {...cue(450)}>
          <span className={s.label}>Destination</span>
          <span className={s.value}>
            <span className={m.out} style={at(1150, 160)}>All destinations</span>
            <span className={m.swap} style={at(1200)}>Coastal South</span>
          </span>
        </span>
        <span className={s.field}>
          <span className={s.label}>Dates</span>
          <span className={s.value}>Fri, Apr 16 to Sun, Apr 18</span>
        </span>
        <span className={s.field}>
          <span className={s.label}>Guests</span>
          <span className={s.value}>2 adults</span>
        </span>
        <span className={s.go}>
          Search{" "}
          <span className={s.count}>
            <span className={m.out} style={at(1150, 160)}>18 hotels</span>
            <span className={m.swap} style={at(1200)}>6 hotels</span>
          </span>
        </span>

        <span className={s.regions} aria-hidden="true" style={at(520)}>
          {REGIONS.map((r) => (
            <span key={r.name} className={s.region} data-pick={r.pick ? "" : undefined} {...(r.pick ? cue(1000) : {})}>
              {r.name}
              <span>{r.count}</span>
            </span>
          ))}
        </span>
      </div>

      <div className={s.results}>
        <p className={s.resultsHead}>
          <span>
            <span className={m.out} style={at(1150, 160)}>18 hotels</span>
            <span className={m.swap} style={at(1200)}>6 hotels in Coastal South</span>
          </span>
          <span className={s.sort}>Total for 2 nights, taxes and fees included</span>
        </p>
        <ul className={s.cards} role="list">
          {HOTELS.map((h) => (
            <li key={h.name} className={s.card} data-pick={h.pick ? "" : undefined}>
              <Img name={h.img} src={h.src} alt={h.alt} large={h.pick} />
              <span className={s.cardBody}>
                <span className={s.cardName}>{h.name}</span>
                <span className={s.cardPlace}>{h.place}</span>
                <span className={s.cardFoot}>
                  <span className={s.price}>{`$${h.total.toLocaleString("en-US")}`}</span>
                  <span className={`${s.select} ${h.pick ? m.mark : ""}`} style={h.pick ? at(2000, 240) : undefined} {...(h.pick ? cue(1950) : {})}>
                    <span className={h.pick ? m.press : undefined} style={h.pick ? at(1950) : undefined}>
                      Select
                    </span>
                  </span>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* The room is held on the group's own site while the guest finishes. */}
      <div className={`${s.tray} ${m.sheet}`} style={at(2200, 380)}>
        <span className={s.trayText}>
          <strong>Wrenmoor House, Garden Room</strong>
          <span>
            Fri, Apr 16 to Sun, Apr 18<span className={s.hold}> · held for 15 minutes</span>
          </span>
        </span>
        <span className={s.trayTotal}>$868</span>
        <span className={s.trayGo}>Continue</span>
      </div>
    </div>
  );
}
