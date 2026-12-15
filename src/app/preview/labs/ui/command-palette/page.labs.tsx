import item from "@/content/labs/registry/command-palette.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/command-palette");

const limitations = (
  <ul>
    <li>Matching is local and in memory: it suits hundreds of commands, not a server-side search index. For thousands, filter on the server and pass the results in.</li>
    <li>Ranking is by letters only. It does not know synonyms unless you add them as keywords, and it does not learn from what people choose.</li>
    <li>Shortcut keycaps on a command are display only. Bind the keys yourself, and keep single-letter shortcuts to a focused area (WCAG 2.1.4).</li>
    <li>The preview pane is decorative and hidden from assistive technology. Put anything a person needs to decide in the label or hint.</li>
    <li>In place (modal set to false), the palette does not make the rest of the page inert. Use the modal default where the palette is the only thing that should take input.</li>
  </ul>
);

export default function Page() {
  return <ComponentPage item={item as RegistryItem} experience={<Experience />} demo={<Demo />} tutorial={<Tutorial />} limitations={limitations} />;
}
