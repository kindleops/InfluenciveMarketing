import { LabsChrome } from "../_site/LabsChrome";
import { ExploreView } from "../_site/discovery/ExploreView";
import s from "../_site/division.module.css";

export const metadata = { title: "Explore", description: "The Founding Collection of Ascervon Labs, hung as an exhibition in five rooms, with a searchable index beside it." };

/* Explore: the collection as an exhibition (for looking) and as an index
   (for finding), kept apart. The homepage shows a short selection; UI is the
   component families; this page hangs everything. */
export default function Page() {
  return (
    <LabsChrome division="explore">
      <main id="main" className={s.main} data-page="explore" data-flush="">
        <ExploreView />
      </main>
    </LabsChrome>
  );
}
