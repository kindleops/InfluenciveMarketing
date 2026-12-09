"use client";

import { useId } from "react";
import { Dialog } from "@/components/portal/ui/Dialog";
import type { NavItem } from "./nav";
import s from "../shell.module.css";

/** `?` — every keyboard shortcut the workspace answers to. */
export function Shortcuts({ open, onClose, nav }: { open: boolean; onClose: () => void; nav: NavItem[] }) {
  const id = useId();
  const general: [string[], string][] = [
    [["⌘", "K"], "Search and jump to (Ctrl+K on Windows and Linux)"],
    [["/"], "Search and jump to"],
    [["["], "Collapse or expand the sidebar"],
    [["?"], "Show this list"],
    [["Esc"], "Close a dialog, menu or the palette"],
  ];
  const goTo = nav.filter((n) => n.key).map((n) => [["G", n.key!.toUpperCase()], n.label] as [string[], string]);
  return (
    <Dialog open={open} onClose={onClose} labelledBy={id}>
      <div className={s.keys}>
        <h2 id={id}>Keyboard shortcuts</h2>
        <p className={s.keysNote}>Shortcuts are ignored while you are typing in a field.</p>
        <div className={s.keysCols}>
          <section aria-label="General">
            <h3>General</h3>
            <dl>
              {general.map(([k, label]) => (
                <div key={label}>
                  <dt>
                    {k.map((x) => (
                      <kbd key={x} className={s.kbd}>
                        {x}
                      </kbd>
                    ))}
                  </dt>
                  <dd>{label}</dd>
                </div>
              ))}
            </dl>
          </section>
          {goTo.length > 0 && (
            <section aria-label="Go to">
              <h3>Go to</h3>
              <dl>
                {goTo.map(([k, label]) => (
                  <div key={label}>
                    <dt>
                      {k.map((x, i) => (
                        <kbd key={i} className={s.kbd}>
                          {x}
                        </kbd>
                      ))}
                    </dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>
    </Dialog>
  );
}
