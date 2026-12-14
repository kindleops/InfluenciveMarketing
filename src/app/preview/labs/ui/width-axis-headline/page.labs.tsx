import item from "@/content/labs/registry/width-axis-headline.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Tutorial } from "./Tutorial";

export const metadata = { title: "Width-axis headline" };

export default function Page() {
  return <ComponentPage item={item as RegistryItem} demo={<Demo />} tutorial={<Tutorial />} />;
}
