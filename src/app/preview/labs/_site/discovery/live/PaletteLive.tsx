"use client";

import { useState } from "react";
import { CommandPalette, type Command } from "@/labs/ui/command-palette/CommandPalette";
import s from "./live.module.css";

/* U35 in place: the shipped command palette (a native dialog) with example
   commands for a fictional drawing tool. Open it from the button, type, and
   pick a command: the plate reports what ran. Escape closes it and returns
   focus to the button. The Labs site search keeps Ctrl K. */

export default function PaletteLive() {
  const [open, setOpen] = useState(false);
  const [ran, setRan] = useState("");
  const run = (label: string) => () => setRan(label);
  const commands: Command[] = [
    { id: "rev", label: "Issue revision C", group: "Sheet FW-02-01", hint: "R", keywords: ["revise", "issue"], onSelect: run("Issue revision C") },
    { id: "cut", label: "Move the section cut", group: "Sheet FW-02-01", keywords: ["section", "a-a"], onSelect: run("Move the section cut") },
    { id: "north", label: "Rotate north point", group: "Sheet FW-02-01", onSelect: run("Rotate north point") },
    { id: "plot", label: "Plot to PDF at 1:50", group: "Output", keywords: ["print", "export"], onSelect: run("Plot to PDF at 1:50") },
    { id: "share", label: "Copy review link", group: "Output", keywords: ["share"], onSelect: run("Copy review link") },
    { id: "layers", label: "Show hatching layers", group: "View", keywords: ["hatch", "concrete"], onSelect: run("Show hatching layers") },
  ];
  return (
    <div className={s.paletteStage}>
      <p className={s.paletteKicker}>Example data · a fictional drawing tool</p>
      <button type="button" className={s.paletteTrigger} onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span>Search or run a command</span>
        <span className={s.paletteKbd}>Open</span>
      </button>
      <p className={s.paletteRan} role="status">
        {ran ? `Ran: ${ran}. Nothing here changes a real project.` : "Try typing “rev” or “plot”."}
      </p>
      <CommandPalette open={open} onOpenChange={setOpen} commands={commands} label="Example commands" placeholder="Search or run a command" />
    </div>
  );
}
