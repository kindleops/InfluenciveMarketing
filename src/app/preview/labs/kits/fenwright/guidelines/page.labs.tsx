import type { Metadata } from "next";
import { Guidelines } from "./Guidelines";

export const metadata: Metadata = {
  title: "Fenwright guidelines (print)",
  description: "Printable identity guidelines for Fenwright, a fictional architecture practice. Fictional brand · example by Ascervon Labs.",
};

/* Print-styled route: no Labs chrome, so "Save as PDF" produces only the
   guideline pages. */
export default function Page() {
  return (
    <main id="main">
      <Guidelines />
    </main>
  );
}
