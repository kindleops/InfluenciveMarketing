"use client";

import { CitationAnswer } from "@/labs/ui/citation-answer/CitationAnswer";

/* Verification example: installed into a clean app by scripts/labs-verify.mjs. */
export default function Example() {
  return (
    <div style={{ fontFamily: "system-ui", padding: 24, maxWidth: 720 }}>
      <CitationAnswer headingLevel={2}
        question="Example data: fictional sources"
        answer={["Water boils sooner at altitude [a]. Pasta therefore takes longer to cook up a mountain [a] [b]."]}
        sources={[
          { id: "a", title: "Cooking high", publisher: "Example Press (fictional)", date: "2026-01-04", passage: "At altitude, water boils at a lower temperature." },
          { id: "b", title: "Field kitchen notes", publisher: "Example Guild (fictional)", date: "2025-07", passage: "Allow extra minutes for pasta in the hills.", locator: "p. 12" },
        ]}
      />
    </div>
  );
}
