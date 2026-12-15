import item from "@/content/labs/registry/approval-gate.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/approval-gate");

const limitations = (
  <ul>
    <li>The gate holds the decision in the browser only. Your server must make the action final in onExpire, and treat a closed tab during the undo window as confirmed or not, as your rules require.</li>
    <li>It confirms one action at a time. Two-person rules, roles and audit records belong to your application; the release console here draws them around the gate.</li>
    <li>Hold mode needs pointer events with pointer capture for mouse and touch. Every current browser has them; browsers without them cannot hold or press twice with a pointer, only with the keyboard.</li>
    <li>The light palette (scheme=&quot;light&quot;) is new in 0.2.0. A page that sets color-scheme still needs to pass the scheme, or set the variables.</li>
  </ul>
);

export default function Page() {
  return <ComponentPage item={item as RegistryItem} experience={<Experience />} demo={<Demo />} tutorial={<Tutorial />} limitations={limitations} />;
}
