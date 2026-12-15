import { GuidelinesView } from "./GuidelinesView";
import { labsMetadata } from "../../../_site/seo";
import { LabsJsonLd } from "../../../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/kits/halvarre/guidelines");

export default function Page() {
  return (
    <>
      <GuidelinesView />
      <LabsJsonLd path="/preview/labs/kits/halvarre/guidelines" />
    </>
  );
}
