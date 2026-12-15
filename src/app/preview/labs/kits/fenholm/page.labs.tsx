import type { Metadata } from "next";
import { LabsChrome } from "../../_site/LabsChrome";
import { AlsoInPro } from "../../_site/pro/AlsoInPro";
import also from "../../_site/pro/also.module.css";
import { KitBook } from "./KitBook";

export const metadata: Metadata = {
  title: "Fenholm brand kit (fictional)",
  description: "K3 · A complete identity system for a fictional architecture practice, made from drawing conventions. Fictional brand · example by Ascervon Labs.",
};

export default function Page() {
  return (
    <LabsChrome division="brand">
      <main id="main">
        <KitBook />
        <div className={also.pageEnd}>
          <AlsoInPro kind="kit" slug="fenholm" />
        </div>
      </main>
    </LabsChrome>
  );
}
