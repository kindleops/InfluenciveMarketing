import { LabsChrome } from "../_site/LabsChrome";
import { ExploreView } from "../_site/discovery/ExploreView";
import s from "../_site/division.module.css";

export const metadata = { title: "Explore" };

/* Discovery lives here, in one place, rather than repeated on each division
   page: a gallery of live previews and the technical index share one set of
   filters, and curated collections are one step away. Division pages show
   their own slice of the same gallery and index. */
export default function Page() {
  return (
    <LabsChrome division="explore">
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Explore · Collection C0 · local preview</p>
          <h1 className={s.title}>Explore</h1>
          <p className={s.lede}>
            Every resource in Labs, two ways. The gallery is the work itself: most plates are the running component, so you can drag, hover and press them here. The index is the same catalogue as text, with search, facets and related resources. Both share one link.
          </p>
        </header>
        <ExploreView />
      </main>
    </LabsChrome>
  );
}
