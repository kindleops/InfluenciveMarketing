import Link from "next/link";
import { LabsChrome } from "../_site/LabsChrome";
import { FamilyIndex } from "../_site/discovery/Division";
import s from "../_site/division.module.css";
import { labsMetadata } from "../_site/seo";
import { LabsJsonLd } from "../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/ui");

/* UI: the components by family. The exhibition hangs them live on Explore;
   here they are a fast family index with posters, versions and links. */
export default function Page() {
  return (
    <LabsChrome division="ui">
      <LabsJsonLd path="/preview/labs/ui" />
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon UI</p>
          <h1 className={s.title}>Components</h1>
          <p className={s.lede}>
            Original components with a designed application, live configuration, source, install commands, accessibility notes and a reduced-motion state. Each one is installed into a clean app and checked in Chromium, Firefox and WebKit before it is listed. To search them, use{" "}
            <Link href="/preview/labs/explore?view=index&kind=component">the index</Link>; to see them running together, <Link href="/preview/labs/explore">the exhibition</Link>.
          </p>
        </header>
        <FamilyIndex />
      </main>
    </LabsChrome>
  );
}
