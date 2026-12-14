import { LabsChrome } from "../_site/LabsChrome";
import { Showcase } from "../_site/discovery/Division";
import s from "../_site/division.module.css";

export const metadata = { title: "Playgrounds", description: "Experiments with light, type and code that you can steer, share as a link and export." };

export default function Page() {
  return (
    <LabsChrome division="playgrounds">
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Playgrounds</p>
          <h1 className={s.title}>Playgrounds</h1>
          <p className={s.lede}>Experiments with light, type and code that you can steer, share as a link and export. The Composer is a proof of concept and is labelled experimental wherever it appears.</p>
        </header>
        <Showcase kind="playground" ratio="13 / 24" />
      </main>
    </LabsChrome>
  );
}
