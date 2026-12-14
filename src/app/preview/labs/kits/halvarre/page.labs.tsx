import { LabsChrome } from "../../_site/LabsChrome";
import { KitBook } from "./KitBook";

export const metadata = {
  title: "Halvarre · brand kit (fictional)",
  description: "K5 Halvarre: a complete identity system for a fictional small-batch skincare brand. Fictional brand · example by Ascervon Labs.",
};

export default function Page() {
  return (
    <LabsChrome division="brand">
      <KitBook />
    </LabsChrome>
  );
}
