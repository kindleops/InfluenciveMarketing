import { LabsChrome } from "../../_site/LabsChrome";
import { AlsoInPro } from "../../_site/pro/AlsoInPro";
import also from "../../_site/pro/also.module.css";
import { KitBook } from "./KitBook";
import { labsMetadata } from "../../_site/seo";
import { LabsJsonLd, ResourceLinks } from "../../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/kits/fenholm");

export default function Page() {
  return (
    <LabsChrome division="brand">
      <LabsJsonLd path="/preview/labs/kits/fenholm" />
      <main id="main">
        <KitBook />
        <div className={also.pageEnd}>
          <AlsoInPro kind="kit" slug="fenholm" />
        </div>
        <ResourceLinks path="/preview/labs/kits/fenholm" />
      </main>
    </LabsChrome>
  );
}
