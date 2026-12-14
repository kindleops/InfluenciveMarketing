import { LabsChrome } from "../_site/LabsChrome";
import { Showcase } from "../_site/discovery/Division";
import s from "../_site/division.module.css";

export const metadata = { title: "Example websites", description: "Complete example websites for the fictional brands, with editable source and tokens." };

export default function Page() {
  return (
    <LabsChrome division="templates">
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Websites</p>
          <h1 className={s.title}>Example websites</h1>
          <p className={s.lede}>Complete websites for the fictional brands, built from their kits, with editable source, tokens, a component inventory and instructions.</p>
        </header>
        <Showcase kind="site" ratio="13 / 24" />
      </main>
    </LabsChrome>
  );
}
