import item from "@/content/labs/registry/mega-menu.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/mega-menu");

const limitations = (
  <ul>
    <li>Panels open on click and keyboard, not on hover. That is deliberate (hover menus misfire on touch and with tremor), but a site that expects hover-to-open will need its own handler.</li>
    <li>The preview pane is decorative and hidden from assistive technology: every fact in it must also be in the link text or note.</li>
    <li>One level of panels. Links inside a panel do not open further menus.</li>
    <li>The phone sheet switches at 900 px of the navigation&apos;s own width (a container query). Change the breakpoint in the stylesheet, not with a prop.</li>
    <li>The sheet is positioned against the window. Inside a transformed or contained frame it fills that frame instead, which is how the Experience keeps it on the page.</li>
  </ul>
);

export default function Page() {
  return <ComponentPage item={item as RegistryItem} experience={<Experience />} demo={<Demo />} tutorial={<Tutorial />} limitations={limitations} />;
}
