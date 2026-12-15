import item from "@/content/labs/registry/caustic-field.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/caustic-field");

const limitations = (
  <ul>
    <li>Needs WebGL 1 with high-precision fragment shaders. Without it, or with Save-Data on, the CSS poster in the same colours stays.</li>
    <li>The caustics are computed from a wave model, not traced: no shadows from objects in the water, and the light pool is a soft gradient, not a lamp.</li>
    <li>Ripples follow a touch or click on the field&rsquo;s container. They are off under reduced motion and in still frames, and at most four travel at once.</li>
    <li>Text over the field must bring its own contrast: the brightest point is the light colour itself.</li>
    <li>Headless test browsers render the shader in software. Captures show the pattern, not its frame rate on a real GPU; the Playwright Firefox build used here has no WebGL and shows the poster.</li>
  </ul>
);

export default function Page() {
  const registry = item as RegistryItem;
  return <ComponentPage item={registry} experience={<Experience />} demo={<Demo gzipBytes={registry.meta.sourceGzipBytes} />} tutorial={<Tutorial />} limitations={limitations} />;
}
