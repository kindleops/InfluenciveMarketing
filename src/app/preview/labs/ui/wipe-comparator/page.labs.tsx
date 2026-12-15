import item from "@/content/labs/registry/wipe-comparator.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/wipe-comparator");

const limitations = (
  <ul>
    <li>Both sides are rendered all the time, so two heavy media (two videos, two WebGL scenes) cost twice. Pause or swap out what is off screen yourself.</li>
    <li>A wipe only tells the truth when both sides share framing. Two pictures that do not line up read as a collage, not a comparison.</li>
    <li>One divider and two states. Three or more versions need another pattern.</li>
    <li>With dragFrom set to frame, a press anywhere moves the divider, so links and buttons inside the sides will not get clicks. Use grip for interactive content.</li>
    <li>Needs container query units and the individual translate property: browsers from 2023 onward.</li>
  </ul>
);

export default function Page() {
  return <ComponentPage item={item as RegistryItem} experience={<Experience />} demo={<Demo />} tutorial={<Tutorial />} limitations={limitations} />;
}
