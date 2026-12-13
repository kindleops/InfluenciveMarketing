import type { Metadata } from "next";
import { LabsChrome } from "../../_site/LabsChrome";
import { KitBook } from "./KitBook";

export const metadata: Metadata = {
  title: "Fenwright brand kit (fictional)",
  description: "K3 · A complete identity system for a fictional architecture practice, made from drawing conventions. Fictional brand · example by Ascervon Labs.",
};

export default function Page() {
  return (
    <LabsChrome division="brand">
      <main id="main">
        <KitBook />
      </main>
    </LabsChrome>
  );
}
