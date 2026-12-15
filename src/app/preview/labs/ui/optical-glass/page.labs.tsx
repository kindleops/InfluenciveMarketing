import item from "@/content/labs/registry/optical-glass.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/optical-glass");

const limitations = (
  <ul>
    <li>Only Blink browsers (Chrome, Edge and those built on it) bend the backdrop. Firefox and Safari get the frost tier: blur, the rim light and a lit bevel, without refraction.</li>
    <li>The bend is modelled at the bezel only. The face is flat, so a panel does not magnify; a dome (bezel equal to the radius) does.</li>
    <li>Dispersion samples five wavelengths. Over very bright, very fine detail the spectrum can still show steps at the outermost pixel of a steep edge.</li>
    <li>The displacement map is redrawn after a resize settles, so the edge can look unbent for a moment while a panel is being resized.</li>
    <li>Headless test browsers render with software. Their captures show the optics but not the speed or the exact colour of a real GPU, and the Linux builds of Firefox and WebKit used here do not paint backdrop filters at all.</li>
  </ul>
);

export default function Page() {
  return <ComponentPage item={item as RegistryItem} experience={<Experience />} demo={<Demo />} tutorial={<Tutorial />} limitations={limitations} />;
}
