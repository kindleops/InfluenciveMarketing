import { Guidelines } from "./Guidelines";
import { labsMetadata } from "../../../_site/seo";
import { LabsJsonLd } from "../../../_site/LabsSeo";

export const metadata = labsMetadata("/kits/fenholm/guidelines");

/* Print-styled route: no Labs chrome, so "Save as PDF" produces only the
   guideline pages. */
export default function Page() {
  return (
    <main id="main">
      <Guidelines />
      <LabsJsonLd path="/kits/fenholm/guidelines" />
    </main>
  );
}
