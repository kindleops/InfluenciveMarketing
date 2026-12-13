import item from "@/content/labs/registry/caustic-field.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Tutorial } from "./Tutorial";

export const metadata = { title: "Caustic field" };

export default function Page() {
  const registry = item as RegistryItem;
  return <ComponentPage item={registry} demo={<Demo gzipBytes={registry.meta.sourceGzipBytes} />} tutorial={<Tutorial />} />;
}
