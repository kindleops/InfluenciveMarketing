"use client";

import { useState } from "react";
import { CommandPalette, useCommandPaletteShortcut } from "@/labs/ui/command-palette/CommandPalette";

/* Verification example (not shipped). */
export default function Example() {
  const [open, setOpen] = useState(false);
  const [ran, setRan] = useState("");
  useCommandPaletteShortcut(setOpen);
  return (
    <div style={{ padding: 24, fontFamily: "system-ui" }}>
      <button type="button" onClick={() => setOpen(true)}>
        Search (Ctrl+K)
      </button>
      <p role="status">{ran ? `Ran: ${ran}` : ""}</p>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        commands={[
          { id: "new", label: "New project", group: "Actions", hint: "N", onSelect: () => setRan("New project") },
          { id: "theme", label: "Toggle theme", group: "Actions", keywords: ["dark", "light"], onSelect: () => setRan("Toggle theme") },
          { id: "docs", label: "Read the documentation", group: "Pages", href: "#docs" },
          { id: "billing", label: "Billing settings", group: "Pages", keywords: ["invoice"], href: "#billing" },
        ]}
      />
    </div>
  );
}
