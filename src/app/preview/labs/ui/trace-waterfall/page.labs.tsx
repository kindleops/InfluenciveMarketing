import item from "@/content/labs/registry/trace-waterfall.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Experience } from "./Experience";
import { Tutorial } from "./Tutorial";
import { labsMetadata } from "../../_site/seo";

export const metadata = labsMetadata("/preview/labs/ui/trace-waterfall");

const limitations = (
  <ul>
    <li>It draws one trace you pass in. Querying, sampling and the heatmap around it in the Experience belong to your tracing backend; the component does not fetch.</li>
    <li>Every span is rendered. Traces with thousands of spans need collapsing (defaultCollapsed) or paging; there is no virtualised list in this version.</li>
    <li>Times are milliseconds from the start of the trace. Convert from nanosecond timestamps (as OpenTelemetry exports them) before passing spans.</li>
    <li>Built-in service colours repeat after eight services. Pass colours through the services prop for more, and keep the service names visible.</li>
    <li>The light palette (scheme=&quot;light&quot;) is new in 0.2.0.</li>
  </ul>
);

export default function Page() {
  return <ComponentPage item={item as RegistryItem} experience={<Experience />} demo={<Demo />} tutorial={<Tutorial />} limitations={limitations} />;
}
