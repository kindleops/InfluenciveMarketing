import item from "@/content/labs/registry/width-axis-headline.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/width-axis-headline");

const limitations = (
  <ul>
    <li>Needs a variable font with a width axis. In any other font the line shows in its normal setting, with no motion.</li>
    <li>Entry and wave keep every letter inside the box reserved for its final setting, so a start or wave setting wider than the final one overlaps its neighbours.</li>
    <li>Pointer mode lets the line reflow as letters widen, by design. Letter positions are read at rest and re-read only after a resize, scroll or font load.</li>
    <li>Animating font variations repaints text on every frame. Long lines at very large sizes can drop frames on low-end phones.</li>
    <li>linear() easing needs Safari 17.2 or later; older browsers play the default curve.</li>
  </ul>
);

export default function Page() {
  return <ComponentPage item={item as RegistryItem} experience={<Experience />} demo={<Demo />} tutorial={<Tutorial />} limitations={limitations} />;
}
