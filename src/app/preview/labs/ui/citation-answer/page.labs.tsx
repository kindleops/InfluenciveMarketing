import item from "@/content/labs/registry/citation-answer.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Tutorial } from "./Tutorial";

export const metadata = { title: "Citation answer" };

export default function Page() {
  return <ComponentPage item={item as RegistryItem} demo={<Demo />} tutorial={<Tutorial />} />;
}
