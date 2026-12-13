import item from "@/content/labs/registry/command-palette.json";
import { ComponentPage, type RegistryItem } from "../../_site/ComponentPage";
import { Demo } from "./Demo";
import { Tutorial } from "./Tutorial";

export const metadata = { title: "Command palette" };

export default function Page() {
  return <ComponentPage item={item as RegistryItem} demo={<Demo />} tutorial={<Tutorial />} />;
}
