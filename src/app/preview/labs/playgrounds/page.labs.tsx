import { LabsChrome } from "../_site/LabsChrome";
import { PlaygroundStages } from "../_site/discovery/Division";
import s from "../_site/division.module.css";
import { labsMetadata } from "../_site/seo";
import { LabsJsonLd } from "../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/playgrounds");

export default function Page() {
  return (
    <LabsChrome division="playgrounds">
      <LabsJsonLd path="/preview/labs/playgrounds" />
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Playgrounds</p>
          <h1 className={s.title}>Playgrounds</h1>
          <p className={s.lede}>Experiments with light, type and code that you can steer, share as a link and export. The Composer is an experimental beta, labelled as one wherever it appears.</p>
        </header>
        <PlaygroundStages />
      </main>
    </LabsChrome>
  );
}
