import { LabsChrome } from "../../_site/LabsChrome";
import { AlsoInPro } from "../../_site/pro/AlsoInPro";
import also from "../../_site/pro/also.module.css";
import { KitBook } from "./KitBook";
import { labsMetadata } from "../../_site/seo";
import { LabsJsonLd, ResourceLinks } from "../../_site/LabsSeo";

export const metadata = labsMetadata("/kits/halvarre");

export default function Page() {
  return (
    <LabsChrome division="brand">
      <LabsJsonLd path="/kits/halvarre" />
      {/* At the end of the kit book's main element: Labs Pro, then where the kit belongs. The kit book
          ends with its own service line (Branding), so it is not repeated here. */}
      <KitBook
        after={
          <>
            <aside className={also.pageEnd} aria-label="Labs Pro">
              <AlsoInPro kind="kit" slug="halvarre" />
            </aside>
            <ResourceLinks path="/kits/halvarre" service={false} />
          </>
        }
      />
    </LabsChrome>
  );
}
