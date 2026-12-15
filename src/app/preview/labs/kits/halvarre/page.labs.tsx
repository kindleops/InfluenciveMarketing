import { LabsChrome } from "../../_site/LabsChrome";
import { AlsoInPro } from "../../_site/pro/AlsoInPro";
import also from "../../_site/pro/also.module.css";
import { KitBook } from "./KitBook";
import { labsMetadata } from "../../_site/seo";
import { LabsJsonLd, ResourceLinks } from "../../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/kits/halvarre");

export default function Page() {
  return (
    <LabsChrome division="brand">
      <LabsJsonLd path="/preview/labs/kits/halvarre" />
      <KitBook />
      <aside className={also.pageEnd} aria-label="Labs Pro">
        <AlsoInPro kind="kit" slug="halvarre" />
      </aside>
      {/* The kit book ends with its own service line (Branding), so it is not repeated here. */}
      <ResourceLinks path="/preview/labs/kits/halvarre" service={false} />
    </LabsChrome>
  );
}
