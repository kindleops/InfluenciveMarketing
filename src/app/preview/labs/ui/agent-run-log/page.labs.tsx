import item from "@/content/labs/registry/agent-run-log.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/agent-run-log");

const limitations = (
  <ul>
    <li>It renders the steps you pass and nothing else. Streaming, retries and approvals come from your own run; the replay hook is for demos, tests and design, not for a live model.</li>
    <li>Redaction is display only. Remove sensitive values before they reach the browser; the {"{{label}}"} mark only shows that something was removed.</li>
    <li>Long runs render every step. Beyond a few hundred steps, page through them or collapse finished ones yourself.</li>
    <li>Announcements are in English sentences built from the step data. Translate by passing your own titles and messages; the status words are fixed in this version.</li>
    <li>The light palette (scheme=&quot;light&quot;) is new in 0.2.0.</li>
  </ul>
);

export default function Page() {
  return <ComponentPage item={item as RegistryItem} experience={<Experience />} demo={<Demo />} tutorial={<Tutorial />} limitations={limitations} />;
}
