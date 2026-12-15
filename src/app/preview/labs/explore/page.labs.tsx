import { LabsChrome } from "../_site/LabsChrome";
import { ExploreView } from "../_site/discovery/ExploreView";
import s from "../_site/division.module.css";
import { labsMetadata } from "../_site/seo";
import { LabsJsonLd } from "../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/explore");

/* Explore: the collection as an exhibition (for looking) and as an index
   (for finding), kept apart. The homepage shows a short selection; UI is the
   component families; this page hangs everything. */
export default function Page() {
  return (
    <LabsChrome division="explore">
      <LabsJsonLd path="/preview/labs/explore" />
      <main id="main" className={s.main} data-page="explore" data-flush="">
        <ExploreView />
      </main>
    </LabsChrome>
  );
}
