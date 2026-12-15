import { GuidelinesView } from "./GuidelinesView";
import { labsMetadata } from "../../../_site/seo";
import { LabsJsonLd } from "../../../_site/LabsSeo";

export const metadata = labsMetadata("/kits/halvarre/guidelines");

export default function Page() {
  return (
    <>
      <GuidelinesView />
      <LabsJsonLd path="/kits/halvarre/guidelines" />
    </>
  );
}
