import item from "@/content/labs/registry/trace-waterfall.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Tutorial } from "./Tutorial";

export const metadata = { title: "Trace waterfall" };

export default function Page() {
  return <ComponentPage item={item as RegistryItem} demo={<Demo />} tutorial={<Tutorial />} />;
}
