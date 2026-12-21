import type { Ref } from "react";
import { CABINS, WORDS, shown, type Screen as Model, type SheetKey, type Tag } from "./model";
import s from "./screen.module.css";

/*
 * The screen itself: Pinemark's cabin search, as real, working DOM. Drawn
 * once as the live screen and once more for each sheet it comes apart into;
 * a sheet is the same markup with everything but its own concern left out
 * (screen.module.css), so whatever changes the screen changes every sheet.
 *
 * It answers to its own width and its own text size (container queries in
 * em), to its language's direction (logical properties), and to four tokens.
 *
 * data-c names a component, data-js an interactive one, data-f a Tab stop,
 * data-t the tokens an element uses, data-tx text to measure.
 */

export type Act = { set: (patch: Partial<Model>) => void; check: () => void };
const TAGS: Tag[] = ["pets", "tub", "stove"];

export function Screen({ m, act, sheet, innerRef }: { m: Model; act?: Act; sheet?: SheetKey; innerRef?: Ref<HTMLDivElement> }) {
  const w = WORDS[m.lang];
  const list = shown(m);
  const live = !sheet;
  const set = act?.set ?? (() => {});
  const cold = m.arrived < 6;
  const flip = <T,>(a: T[], x: T) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);
  const filters = TAGS.map((t) => (
    <label key={t} className={s.tick} data-t="space">
      <input type="checkbox" data-f="" data-say="checkbox" checked={m.tags.includes(t)} onChange={() => set({ tags: flip(m.tags, t), data: m.data === "empty" ? "ready" : m.data })} readOnly={!live} disabled={live && cold} />
      <i data-t="accent" aria-hidden="true" />
      <span data-tx="">{w.tags[t]}</span>
    </label>
  ));
  const empty = m.data === "empty" || (m.data === "ready" && !list.length);
  return (
    <div
      ref={innerRef} className={s.screen} data-sheet={sheet} data-arrived={m.arrived} dir={m.lang === "ar" ? "rtl" : "ltr"} lang={m.lang}
      style={{ "--fs": m.text } as React.CSSProperties} data-testid={live ? "viewport-page" : undefined}
    >
      <div className={s.top} data-c="SiteHeader" data-t="accent space" data-box="">
        <span className={s.brand} data-tx="">
          Pinemark
        </span>
        <span className={s.nav} data-open={m.menu ? "" : undefined}>
          <a href="#viewport" data-f="" data-say="link" data-tx="" onClick={(e) => e.preventDefault()}>
            {w.cabins}
          </a>
          <a href="#viewport" data-f="" data-say="link" data-tx="" onClick={(e) => e.preventDefault()}>
            {w.trips}
          </a>
          <a href="#viewport" data-f="" data-say="link" data-tx="" onClick={(e) => e.preventDefault()}>
            {w.signIn}
          </a>
        </span>
        <button type="button" className={s.menu} data-menu="" data-f="" data-say="button" data-tx="" data-js="Menu" aria-expanded={m.menu} disabled={live && cold} onClick={() => set({ menu: !m.menu })}>
          {w.menu}
        </button>
      </div>

      <div className={s.search} data-c="SearchBar" data-t="space" data-box="">
        <span className={s.field}>
          <small data-tx="">{w.where}</small>
          <span data-tx="">{w.whereV}</span>
        </span>
        <span className={s.field}>
          <small data-tx="">{w.dates}</small>
          <span data-tx="">{w.datesV}</span>
        </span>
        <span className={s.stepper} data-c="GuestStepper" data-js="GuestStepper" data-t="radius" role={live ? "group" : undefined} aria-label={live ? w.guests(m.guests) : undefined}>
          <button type="button" data-f="" data-say="button" aria-label={w.fewer} disabled={live && cold} onClick={() => set({ guests: Math.max(1, m.guests - 1) })}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9" /></svg>
          </button>
          <b data-tx="">{w.guests(m.guests)}</b>
          <button type="button" data-f="" data-say="button" aria-label={w.more} disabled={live && cold} onClick={() => set({ guests: Math.min(6, m.guests + 1) })}>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9" /></svg>
          </button>
        </span>
        <button type="button" className={s.go} data-c="Button" data-f="" data-say="button" data-t="accent radius" data-tx="" onClick={() => act?.check()}>
          {w.check}
        </button>
      </div>

      <div className={s.body} data-t="space">
        <div className={s.side} data-side="" data-c="Filters" data-js="Filters" data-box="">
          <b data-tx="">{w.filters}</b>
          {filters}
        </div>
        <div className={s.main} data-box="">
          <div className={s.head}>
            <p className={s.found} data-tx="">
              <b>{empty ? w.found(0) : m.data === "ready" ? w.found(list.length) : m.data === "error" ? w.cabins : w.loading}</b> {w.near}
            </p>
            <button type="button" className={s.fbtn} data-f="" data-say="button" data-js="Filters" data-t="radius" data-tx="" aria-expanded={m.panel} disabled={live && cold} onClick={() => set({ panel: !m.panel })}>
              {w.filters}
              {m.tags.length ? ` (${m.tags.length})` : ""}
            </button>
          </div>
          {m.panel && <div className={s.panel}>{filters}</div>}
          {m.data === "error" ? (
            <div className={s.said} data-c="Notice" data-t="radius space">
              <p data-tx="">{w.error}</p>
              <button type="button" className={s.go} data-f="" data-say="button" data-t="accent radius" data-tx="" onClick={() => set({ data: "ready" })}>
                {w.retry}
              </button>
            </div>
          ) : empty ? (
            <div className={s.said} data-c="Notice" data-t="radius space">
              <p data-tx="">{w.empty}</p>
              <button type="button" className={s.go} data-f="" data-say="button" data-t="accent radius" data-tx="" onClick={() => set({ data: "ready", tags: [], guests: Math.min(3, m.guests) })}>
                {w.clear}
              </button>
            </div>
          ) : (
            <ul className={s.grid} data-grid="" data-t="space" role="list" aria-busy={m.data === "loading" || undefined}>
              {(m.data === "loading" ? CABINS : list).map((c) => {
                const i = CABINS.indexOf(c);
                if (m.data === "loading")
                  return (
                    <li key={c.id} className={s.card} data-card="" data-c="CabinCard" data-t="radius" data-wait="">
                      <span className={s.photo} />
                      <span className={s.bone} />
                      <span className={s.bone} data-short="" />
                    </li>
                  );
                const kept = m.saved.includes(c.id);
                return (
                  <li key={c.id} className={s.card} data-card="" data-c="CabinCard" data-t="radius" data-box="">
                    <span className={s.photo}>
                      {(!sheet || sheet === "paint") && (
                        // eslint-disable-next-line @next/next/no-img-element -- pre-sized static render, already WebP and small
                        <img src={`/services/frontend/cabin-${i + 1}.webp`} alt="" width={720} height={405} loading="lazy" decoding="async" data-in={m.arrived >= Math.min(5, i + 2) ? "" : undefined} />
                      )}
                    </span>
                    <button type="button" className={s.save} data-c="SaveButton" data-js="SaveButton" data-f="" data-say="button" data-t="accent" aria-label={w.save(c.name)} aria-pressed={kept} disabled={live && cold} onClick={() => set({ saved: flip(m.saved, c.id) })}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M12 20s-7-4.3-7-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.6C19 15.7 12 20 12 20Z" />
                      </svg>
                    </button>
                    <p className={s.words} data-t="space">
                      <b data-tx="">
                        <bdi>{c.name}</bdi>
                      </b>
                      <span data-tx="">
                        <bdi>{c.place}</bdi> · {w.sleeps(c.sleeps)}
                      </span>
                      <span className={s.price}>
                        <b data-tx="" data-t="accent">
                          {w.price(c.price)}
                        </b>
                        <span data-tx="">{c.rating}</span>
                      </span>
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
