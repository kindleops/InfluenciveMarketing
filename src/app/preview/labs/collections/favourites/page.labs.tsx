import Link from "next/link";
import { LabsChrome } from "../../_site/LabsChrome";
import { FavoritesView } from "../../_site/discovery/FavoritesView";
import d from "../../_site/division.module.css";
import { labsMetadata } from "../../_site/seo";
import { LabsJsonLd } from "../../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/collections/favourites");

export default function Page() {
  return (
    <LabsChrome division="explore">
      <LabsJsonLd path="/preview/labs/collections/favourites" />
      <main id="main" className={d.main}>
        <header className={d.head}>
          <p className={d.kicker}>
            <Link href="/preview/labs/collections">Collections</Link> · kept on this device
          </p>
          <h1 className={d.title}>Your favourites</h1>
          <p className={d.lede}>
            The pieces you marked, in the order you marked them. They are stored in this browser only: no account, nothing sent, nothing counted. Clearing the site&rsquo;s data clears them.
          </p>
        </header>
        <FavoritesView />
      </main>
    </LabsChrome>
  );
}
