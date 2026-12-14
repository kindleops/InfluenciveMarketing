import { LabsChrome } from "../_site/LabsChrome";
import { DivisionGallery } from "../_site/discovery/DivisionGallery";
import s from "../_site/division.module.css";

export const metadata = { title: "Playgrounds" };

export default function Page() {
  return (
    <LabsChrome division="playgrounds">
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Playgrounds</p>
          <h1 className={s.title}>Playgrounds</h1>
          <p className={s.lede}>Experiments with light, type and code that you can steer, share as a link and export.</p>
        </header>
        <DivisionGallery kind="playground" sizes={["folio"]} />
      </main>
    </LabsChrome>
  );
}
