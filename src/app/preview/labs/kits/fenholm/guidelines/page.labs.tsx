import { Guidelines } from "./Guidelines";
import { labsMetadata } from "../../../_site/seo";
import { LabsJsonLd } from "../../../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/kits/fenholm/guidelines");

/* Print-styled route: no Labs chrome, so "Save as PDF" produces only the
   guideline pages. */
export default function Page() {
  return (
    <main id="main">
      <Guidelines />
      <LabsJsonLd path="/preview/labs/kits/fenholm/guidelines" />
    </main>
  );
}
