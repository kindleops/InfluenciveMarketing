import caustic from "@/content/labs/registry/caustic-field.json";
import glass from "@/content/labs/registry/optical-glass.json";
import headline from "@/content/labs/registry/width-axis-headline.json";
import mega from "@/content/labs/registry/mega-menu.json";
import { LabsChrome } from "../../_site/LabsChrome";
import { Composer } from "./Composer";
import type { Manifest } from "./ExportSheet";
import { labsMetadata } from "../../_site/seo";
import { LabsJsonLd, ResourceLinks } from "../../_site/LabsSeo";

export const metadata = labsMetadata("/playgrounds/composer");

type Item = { name: string; title: string; dependencies?: string[]; files: { path: string; target?: string }[]; meta: { version: string; license?: string } };

/* The export sheet lists, per component, the version and the files the
   shadcn CLI writes. Read here on the server from the generated registry
   items, so the client receives a few lines instead of the sources. */
const manifest: Manifest = Object.fromEntries(
  ([caustic, mega, headline, glass] as Item[]).map((i) => [
    i.name,
    {
      title: i.title,
      version: i.meta.version,
      license: i.meta.license ?? "MIT",
      dependencies: i.dependencies ?? [],
      files: i.files.map((f) => f.target ?? `lib/${f.path.split("/").pop()}`),
    },
  ]),
);

export default function Page() {
  return (
    <LabsChrome division="playgrounds" footer="compact">
      <LabsJsonLd path="/playgrounds/composer" />
      <main id="main">
        <Composer manifest={manifest} />
        <ResourceLinks path="/playgrounds/composer" />
      </main>
    </LabsChrome>
  );
}
