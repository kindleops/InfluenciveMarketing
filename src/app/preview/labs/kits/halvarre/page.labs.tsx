import { LabsChrome } from "../../_site/LabsChrome";
import { AlsoInPro } from "../../_site/pro/AlsoInPro";
import also from "../../_site/pro/also.module.css";
import { KitBook } from "./KitBook";

export const metadata = {
  title: "Halvarre · brand kit (fictional)",
  description: "K5 Halvarre: a complete identity system for a fictional small-batch skincare brand. Fictional brand · example by Ascervon Labs.",
};

export default function Page() {
  return (
    <LabsChrome division="brand">
      <KitBook />
      <aside className={also.pageEnd} aria-label="Labs Pro">
        <AlsoInPro kind="kit" slug="halvarre" />
      </aside>
    </LabsChrome>
  );
}
