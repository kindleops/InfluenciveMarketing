import s from "./search.module.css";

/* GROW, part one: the search that starts it. A neutral results page, no
   engine named; the hotel's own page is the result the guest picks. Text
   bands (data-t) let distant views draw small text as quiet bars. */
export function Search() {
  return (
    <div className={s.search}>
      <div className={s.field}>
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m13 13 5 5" stroke="currentColor" strokeWidth="1.8" />
        </svg>
        <span data-t="m">private dining for 40 by the sea</span>
      </div>
      <div className={s.result}>
        <p className={s.url} data-t="s">
          saltmarsh.example › private-dining
        </p>
        <p className={s.title} data-t="m">
          The Long Room · Private dining by the harbour
        </p>
        <p className={s.snip} data-t="s">
          One table for up to forty, under three windows on the water.
        </p>
      </div>
    </div>
  );
}
