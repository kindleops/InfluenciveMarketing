import type { CSSProperties } from "react";
import { Furniture, type Piece } from "./Furniture";
import s from "./site.module.css";

/*
 * Tenonbury's site: the marketing site the web-design product builds, laid out
 * by its own width (container queries), so the same component is the
 * designed frame, the responsive frame at any width and the live page.
 * Three templates: the home page, a product page and the journal.
 */

export type Look = { face: "serif" | "sans"; accent: string; radius: number };
export const DEFAULT_LOOK: Look = { face: "serif", accent: "#2f3b2c", radius: 4 };

export const PRODUCTS: { name: string; kind: string; price: string; piece: Piece; tint: string }[] = [
  { name: "Ledger Dining Table", kind: "Walnut, seats eight", price: "$3,400", piece: "table", tint: "#e7dfd1" },
  { name: "Arlo Side Chair", kind: "Walnut, woven seat", price: "$640", piece: "chair", tint: "#e2ddd3" },
  { name: "Ostrel Sideboard", kind: "Walnut, four doors", price: "$2,950", piece: "sideboard", tint: "#e9e2d6" },
];

export const HEADLINES = ["Solid walnut, built to be handed down.", "Made to order. Built to be handed down."] as const;

export function Site({
  page = "home",
  headline = HEADLINES[0],
  leadTime = false,
  look = DEFAULT_LOOK,
  mark,
  short = false,
  uid,
}: {
  page?: "home" | "product" | "journal";
  headline?: string;
  leadTime?: boolean;
  look?: Look;
  mark?: "cards" | "spacing" | "hero";
  /** A phone-height view: the hero keeps its headline and picture. */
  short?: boolean;
  uid: string;
}) {
  const style = { "--q-accent": look.accent, "--q-radius": `${look.radius}px` } as CSSProperties;
  return (
    <div className={s.site} style={style} data-face={look.face} data-mark={mark} data-short={short ? "" : undefined}>
      <div className={s.inner}>
        <header className={s.nav}>
          <span className={s.word}>Tenonbury</span>
          <span className={s.links}>
            <span>Tables</span>
            <span>Seating</span>
            <span>Storage</span>
            <span>Journal</span>
          </span>
          <span className={s.navEnd}>
            <span className={s.visit}>Visit the workshop</span>
            <span className={s.menu} aria-hidden="true">
              <i />
              <i />
            </span>
          </span>
        </header>

        {page === "home" && (
          <>
            <section className={s.heroRow} data-hero="">
              <div className={s.heroText}>
                <p className={s.kicker}>Grand Rapids, Michigan</p>
                <p className={s.display} key={headline}>
                  {headline}
                </p>
                <p className={s.sub}>Tables, chairs and casegoods, made to order by six people in one workshop.</p>
                <span className={s.cta}>Shop the collection</span>
              </div>
              <div className={s.heroImg}>
                <Furniture piece="room" uid={`${uid}-room`} />
              </div>
            </section>
            <div className={s.gridHead}>
              <span>The collection</span>
              <span className={s.all}>View all 24</span>
            </div>
            <div className={s.grid}>
              {PRODUCTS.map((p, i) => (
                <div key={p.name} className={s.card} style={{ "--i": i } as CSSProperties} data-main={i === 0 ? "" : undefined}>
                  <div className={s.cardImg} style={{ background: p.tint }}>
                    <Furniture piece={p.piece} uid={`${uid}-${i}`} />
                  </div>
                  <div className={s.cardBody}>
                    <span className={s.cardName}>{p.name}</span>
                    <span className={s.cardPrice}>{p.price}</span>
                  </div>
                  <span className={s.cardKind}>{p.kind}</span>
                  <span className={s.lead} data-on={leadTime ? "" : undefined}>
                    Made to order · 6 to 8 weeks
                  </span>
                  {i < 2 && <span className={s.gap} aria-hidden="true">24</span>}
                </div>
              ))}
            </div>
          </>
        )}

        {page === "product" && (
          <section className={s.product}>
            <div className={s.gallery}>
              <div className={s.galleryMain} style={{ background: PRODUCTS[0].tint }}>
                <Furniture piece="table" uid={`${uid}-pm`} />
              </div>
              <div className={s.thumbs}>
                {(["chair", "sideboard", "table"] as Piece[]).map((pc, i) => (
                  <span key={i} style={{ background: PRODUCTS[i].tint }}>
                    <Furniture piece={pc} uid={`${uid}-pt${i}`} />
                  </span>
                ))}
              </div>
            </div>
            <div className={s.detail}>
              <p className={s.kicker}>Dining tables</p>
              <p className={s.display}>Ledger Dining Table</p>
              <p className={s.price}>$3,400</p>
              <div className={s.options}>
                <span data-on="">84 in</span>
                <span>96 in</span>
                <span>108 in</span>
              </div>
              <div className={s.swatches} aria-hidden="true">
                <i style={{ background: "#5a321c" }} data-on="" />
                <i style={{ background: "#b98a5e" }} />
                <i style={{ background: "#2b2622" }} />
              </div>
              <span className={s.cta}>Add to cart</span>
              <p className={s.sub}>Solid American black walnut, hand-rubbed oil finish. Seats eight.</p>
            </div>
          </section>
        )}

        {page === "journal" && (
          <section className={s.journal}>
            <p className={s.kicker}>Journal</p>
            <p className={s.display}>Notes from the workshop</p>
            <div className={s.posts}>
              {[
                { t: "How we choose walnut at the mill", p: "room" as Piece },
                { t: "Oil, not lacquer: caring for a finish", p: "chair" as Piece },
                { t: "The joinery under a Ledger table", p: "table" as Piece },
              ].map((x, i) => (
                <div key={x.t} className={s.post}>
                  <span className={s.postImg} style={{ background: PRODUCTS[i].tint }}>
                    <Furniture piece={x.p} uid={`${uid}-j${i}`} />
                  </span>
                  <span className={s.postTitle}>{x.t}</span>
                  <span className={s.postMeta}>{["March", "February", "January"][i]} · 6 min read</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
