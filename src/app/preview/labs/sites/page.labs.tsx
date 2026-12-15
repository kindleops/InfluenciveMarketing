import { LabsChrome } from "../_site/LabsChrome";
import { SiteSpread } from "../_site/discovery/Division";
import { AlsoInPro } from "../_site/pro/AlsoInPro";
import also from "../_site/pro/also.module.css";
import s from "../_site/division.module.css";
import { labsMetadata } from "../_site/seo";
import { LabsJsonLd } from "../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/sites");

export default function Page() {
  return (
    <LabsChrome division="templates">
      <LabsJsonLd path="/preview/labs/sites" />
      <main id="main" className={s.main}>
        <header className={s.head}>
          <p className={s.kicker}>Ascervon Websites</p>
          <h1 className={s.title}>Example websites</h1>
          <p className={s.lede}>Complete websites for the fictional brands, built from their kits, with editable source, tokens, a component inventory and instructions.</p>
        </header>
        <SiteSpread />
        <div className={also.pageEnd}>
          <AlsoInPro kind="site" slug="fenholm" subject="the Fenholm website" />
        </div>
      </main>
    </LabsChrome>
  );
}
