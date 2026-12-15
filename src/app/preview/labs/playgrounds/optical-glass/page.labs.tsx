import { LabsChrome } from "../../_site/LabsChrome";
import { Playground } from "./Playground";
import { labsMetadata } from "../../_site/seo";
import { LabsJsonLd, ResourceLinks } from "../../_site/LabsSeo";

export const metadata = labsMetadata("/playgrounds/optical-glass");

export default function Page() {
  return (
    <LabsChrome division="playgrounds">
      <LabsJsonLd path="/playgrounds/optical-glass" />
      <main id="main">
        <Playground />
        <ResourceLinks path="/playgrounds/optical-glass" />
      </main>
    </LabsChrome>
  );
}
