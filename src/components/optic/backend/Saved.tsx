import s from "./saved.module.css";

const at = (name: string, type: "avif" | "webp") => `/optic/backend/${name}-1000.${type} 1000w, /optic/backend/${name}.${type} 2000w`;
const sizes = "(max-width: 859px) 160vw, 66vw";

/** The last plate of the opening, close: the order we followed, saved once. */
export function Saved() {
  return (
    <div className={s.saved}>
      <picture>
        <source type="image/avif" srcSet={at("saved-plate", "avif")} sizes={sizes} />
        <img
          src="/optic/backend/saved-plate-1000.webp"
          srcSet={at("saved-plate", "webp")}
          sizes={sizes}
          alt="The database plate from the opening, close. Seven orders are etched in the glass. The row of the order the page followed, ord_8HX2, 86.40, paid, glows warm, and it is there once"
          width={2000}
          height={1200}
          loading="lazy"
          decoding="async"
        />
      </picture>
      <picture>
        <source type="image/avif" srcSet={at("saved-order", "avif")} sizes={sizes} />
        <img className={s.order} src="/optic/backend/saved-order-1000.webp" srcSet={at("saved-order", "webp")} sizes={sizes} alt="" width={2000} height={1200} loading="lazy" decoding="async" />
      </picture>
      <i className={s.thread} aria-hidden="true" />
    </div>
  );
}
