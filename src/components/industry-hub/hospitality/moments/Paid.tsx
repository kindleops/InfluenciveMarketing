import type { CSSProperties } from "react";
import { Tally } from "../../ServiceMap";
import { at, cue } from "../../cue";
import m from "../../motion.module.css";
import s from "./paid.module.css";

/*
 * Paid media, at portfolio scale: a hotel group's spring campaign being set
 * up across its properties. It is bid on direct revenue after commission,
 * audiences come from the group's own guest record, budgets are set by
 * property, and the creative is chosen per destination. Nothing here has
 * run yet: the moment is the work, not a result. Vellamy Hotels & Resorts
 * is fictional.
 */

const P = "/stage3/hospitality/";
const AUDIENCES = [
  { name: "Past guests, any property", note: "From the guest record", on: true },
  { name: "Circle members due a stay", note: "Recognition program", on: true },
  { name: "Travelers searching our cities", note: "Search and metasearch", on: true },
  { name: "Guests like last spring\u2019s", note: "Built from direct stays", at: 900 },
];
const BUDGETS = [
  { place: "Sea Myrtle Hall", region: "Kiawah Island", from: 180, to: 240, cue: true },
  { place: "Wrenmoor House", region: "Charleston", from: 150, to: 150 },
  { place: "The Vellamy Savannah", region: "Savannah", from: 210, to: 210 },
  { place: "Hemlock Rise Lodge", region: "Blue Ridge", from: 120, to: 120 },
  { place: "The Vellamy Austin", region: "Texas Hill Country", from: 190, to: 190 },
];

// The coast hotel's picture is the hub's own; the others are the stage pictures.
const PORCH = "/industry-hub/hospitality/porch-800.webp";

function Img({ name, alt, cls, style }: { name: string; alt: string; cls?: string; style?: CSSProperties }) {
  if (name === "porch")
    return (
      <picture className={cls} style={style}>
        <img src={PORCH} alt={alt} width={800} height={500} loading="lazy" decoding="async" />
      </picture>
    );
  return (
    <picture className={cls} style={style}>
      <source type="image/avif" srcSet={`${P}${name}-1200.avif`} />
      <img src={`${P}${name}.jpg`} alt={alt} width={1200} height={675} loading="lazy" decoding="async" />
    </picture>
  );
}

export function Paid() {
  return (
    <div className={s.app}>
      <div className={s.top}>
        <span className={s.account}>
          <span className={s.mono} aria-hidden="true">V</span>
          Vellamy Hotels &amp; Resorts
        </span>
        <span className={s.crumb}>Spring weekends · 18 properties</span>
        <span className={s.range}>Draft</span>
      </div>

      <div className={s.body}>
        <div className={s.main}>
          <section className={s.box}>
            <p className={s.boxHead}>Bid for</p>
            <p className={s.goal}>
              Direct revenue after commission
              <span>Bookings on the group&rsquo;s own site, valued net of fees</span>
            </p>
          </section>

          <section className={s.box}>
            <p className={s.boxHead}>Audiences</p>
            <ul className={s.audiences} role="list">
              {AUDIENCES.map((a) => (
                <li key={a.name} data-on={a.on || a.at ? "" : undefined}>
                  <span className={`${s.check} ${a.at ? m.mark : ""}`} style={a.at ? at(a.at, 260, { "--mark-from": "#fff", "--mark-line-from": "#c9ced6" }) : undefined} {...(a.at ? cue(a.at) : {})} aria-hidden="true">
                    <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 5.2 4.1 7.2 8 2.8" fill="none" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </span>
                  <span className={s.audName}>{a.name}</span>
                  <span className={s.audNote}>{a.note}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className={`${s.box} ${s.budgets}`}>
            <p className={s.boxHead}>
              Daily budget by property
              <span>
                $<Tally moment="paid" value={4180} from={4120} at={1560} length={500} /> a day across 18
              </span>
            </p>
            <table className={s.table}>
              <tbody>
                {BUDGETS.map((b) => (
                  <tr key={b.place}>
                    <td>{b.place}</td>
                    <td>{b.region}</td>
                    <td {...(b.cue ? cue(1450) : {})}>
                      <span className={b.cue ? `${s.edit} ${m.mark}` : undefined} style={b.cue ? at(1450, 300, { "--mark-from": "transparent", "--mark-line-from": "transparent" }) : undefined}>
                        $<Tally moment="paid" value={b.to} from={b.from} at={1560} length={500} />
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>

        <div className={s.side}>
          <div className={s.ad}>
            <p className={s.adHead}>
              <span className={s.mono} aria-hidden="true">V</span>
              <span>
                <b>Vellamy Hotels &amp; Resorts</b>
                <small>Sponsored</small>
              </span>
            </p>
            <div className={s.adImage}>
              <Img name="porch" alt="Sea Myrtle Hall at dusk: the porch, its lanterns lit, over the marsh." />
              <Img name="door-night" cls={`${s.adSecond} ${m.fade}`} style={at(2350, 420)} alt="The Vellamy Savannah at night, its portico lit." />
            </div>
            <p className={s.adCopy}>
              <span className={m.out} style={at(2300, 200)}>Spring weekends on the coast. Breakfast and late check-out when you book with us.</span>
              <span className={m.swap} style={at(2400)}>Spring weekends in Savannah. Breakfast and late check-out when you book with us.</span>
            </p>
            <p className={s.adCta}>
              <span className={s.adPlace}>
                <span className={m.out} style={at(2300, 200)}>Sea Myrtle Hall</span>
                <span className={m.swap} style={at(2400)}>The Vellamy Savannah</span>
              </span>
              <span className={s.adBtn}>Book now</span>
            </p>
          </div>
          <div className={s.thumbs}>
            <span className={s.thumb}>
              <Img name="porch" alt="" />
            </span>
            <span className={s.thumb} {...cue(2200)}>
              <Img name="door-night" alt="" />
            </span>
            <span className={s.thumb}>
              <Img name="room-304" alt="" />
            </span>
            {/* The selection moves from the coast to the city. */}
            <span className={s.ring} style={at(2260, 380)} aria-hidden="true" />
          </div>
          <span className={s.review} {...cue(3150)}>
            <span className={m.press} style={at(3150)}>
              <span className={m.out} style={at(3300, 160)}>Send for approval</span>
              <span className={m.swap} style={at(3360)}>Sent to Jordan for approval</span>
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
