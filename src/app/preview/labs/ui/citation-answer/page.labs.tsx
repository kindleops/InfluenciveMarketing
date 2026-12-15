import item from "@/content/labs/registry/citation-answer.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/citation-answer");

const limitations = (
  <ul>
    <li>It shows the sources you give it. It does not check that a passage supports the sentence that cites it; that is a job for your retrieval and for a person.</li>
    <li>Answers are plain strings with [id] marks. Inline formatting (bold, links, lists) inside the answer is not parsed in this version.</li>
    <li>Previews open inside the component&apos;s own width. In a very narrow column, a long passage makes a tall preview.</li>
    <li>Dates are written in English month names, the same on the server and in the browser. Other languages need your own formatting.</li>
    <li>scheme=&quot;light&quot; and scheme=&quot;dark&quot; are new in 0.2.0. The default still follows the page&apos;s color-scheme, with a dark preview.</li>
  </ul>
);

export default function Page() {
  return <ComponentPage item={item as RegistryItem} experience={<Experience />} demo={<Demo />} tutorial={<Tutorial />} limitations={limitations} />;
}
