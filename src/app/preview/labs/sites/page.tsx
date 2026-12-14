import { LabsChrome } from "../_site/LabsChrome";
import { DivisionGallery } from "../_site/discovery/DivisionGallery";
import s from "../_site/division.module.css";

export const metadata = { title: "Example websites" };

export default function Page() {
  return (
    <LabsChrome division="templates">
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Templates</p>
          <h1 className={s.title}>Example websites</h1>
          <p className={s.lede}>Complete websites for the fictional brands, with editable source, tokens, a component inventory and instructions.</p>
        </header>
        <DivisionGallery kind="site" sizes={["folio"]} />
      </main>
    </LabsChrome>
  );
}
