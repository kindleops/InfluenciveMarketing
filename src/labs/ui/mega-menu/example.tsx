"use client";

import { MegaMenu } from "@/labs/ui/mega-menu/MegaMenu";

/* Verification example (not shipped). */
export default function Example() {
  return (
    <div style={{ background: "#0d0e11", color: "#eceae6", minHeight: "100vh", padding: "0 24px", fontFamily: "system-ui" }}>
      <MegaMenu
        label="Main"
        brand={<a href="#" style={{ color: "inherit", fontWeight: 700 }}>Datumvale</a>}
        currentId="products"
        sections={[
          {
            id: "products",
            label: "Products",
            statement: "Tools for teams that ship carefully.",
            href: "#products",
            groups: [
              { title: "Build", links: [{ label: "Editor", href: "#editor", note: "Write and review" }, { label: "Pipelines", href: "#pipelines", note: "Test and release" }] },
              { title: "Run", links: [{ label: "Monitoring", href: "#monitoring", note: "Traces and logs" }] },
            ],
          },
          { id: "company", label: "Company", groups: [{ title: "About", links: [{ label: "Story", href: "#story" }, { label: "Careers", href: "#careers" }] }] },
        ]}
        renderPreview={(l) => <p style={{ margin: 0 }}>{l.note ?? l.label}</p>}
        utilities={<a href="#start" style={{ color: "inherit" }}>Start</a>}
      />
      <p>Example data: a fictional company.</p>
    </div>
  );
}
