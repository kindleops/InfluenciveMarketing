import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./website.module.css";

/*
 * Website & booking, at group scale: a hotel group's own site with one
 * search across every property (central reservations). The guest narrows
 * the destination, the results reprice for the dates, and one room is held
 * without leaving the group's site. Vellamy Hotels & Resorts and its
 * properties are fictional.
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
  { name: "Wrenmoor House", place: "Charleston, South Carolina", img: "room-304", alt: "A guest room at Wrenmoor House: a wide bed, a fireplace and a tall window in evening light.", from: 455, to: 434, pick: true },
  { name: "The Vellamy Savannah", place: "Savannah, Georgia", img: "door-night", alt: "The Vellamy Savannah at night: a lit stone portico between dark trees.", from: 412, to: 389 },
  { name: "Sea Myrtle Hall", place: "Kiawah Island, South Carolina", img: "facade-land-dusk", alt: "Sea Myrtle Hall at dusk: a long reflecting pool before the house.", from: 640, to: 612 },
];

function Img({ name, alt }: { name: string; alt: string }) {
  return (
    <picture>
      <source type="image/avif" srcSet={`${P}${name}-1200.avif`} />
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
          {HOTELS.map((h, i) => (
            <li key={h.name} className={`${s.card} ${h.pick ? m.mark : ""}`} data-pick={h.pick ? "" : undefined} style={h.pick ? at(2050, 300, { "--mark-line-from": "rgb(29 36 32 / 0.12)" }) : undefined}>
              <span className={s.cardImg}>
                <Img name={h.img} alt={h.alt} />
              </span>
              <span className={s.cardBody}>
                <span className={s.cardName}>{h.name}</span>
                <span className={s.cardPlace}>{h.place}</span>
                <span className={s.cardFoot}>
                  <span className={s.price}>
                    $<Tally moment="website" value={h.to * 2} from={h.from * 2} at={1300 + i * 80} length={600} format="money" />
                  </span>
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
