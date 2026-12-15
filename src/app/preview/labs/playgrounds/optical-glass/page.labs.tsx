import { LabsChrome } from "../../_site/LabsChrome";
import { Playground } from "./Playground";
import { labsMetadata } from "../../_site/seo";
import { LabsJsonLd, ResourceLinks } from "../../_site/LabsSeo";

export const metadata = labsMetadata("/preview/labs/playgrounds/optical-glass");

export default function Page() {
  return (
    <LabsChrome division="playgrounds">
      <LabsJsonLd path="/preview/labs/playgrounds/optical-glass" />
      <Playground />
      <ResourceLinks path="/preview/labs/playgrounds/optical-glass" />
    </LabsChrome>
  );
}
