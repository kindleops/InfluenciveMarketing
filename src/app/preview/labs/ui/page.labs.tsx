import { LabsChrome } from "../_site/LabsChrome";
import { ResourceIndex } from "../_site/ResourceIndex";
import { DivisionGallery } from "../_site/discovery/DivisionGallery";
import s from "../_site/division.module.css";

export const metadata = { title: "UI" };

export default function Page() {
  return (
    <LabsChrome division="ui">
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon UI</p>
          <h1 className={s.title}>UI</h1>
          <p className={s.lede}>Original components with live demos, source, install commands, accessibility notes, a designed reduced-motion state and measured budgets. Every component is installed into a clean app and checked in Chromium, Firefox and WebKit before it is listed.</p>
        </header>
        <DivisionGallery kind="component" />
        <ResourceIndex kind="component" title="Index" />
      </main>
    </LabsChrome>
  );
}
