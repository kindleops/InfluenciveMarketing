"use client";

import { useMemo, useState } from "react";
import { CommandPalette, scoreMatch, useCommandPaletteShortcut, type Command } from "@/labs/ui/command-palette/CommandPalette";
import { useUrlState } from "../../_site/url-state";
import s from "./demo.module.css";

/* A fictional project tool's commands. Running a command writes to the log
   instead of doing anything. Example data. */

const ACTIONS = ["Create drawing", "Duplicate sheet", "Issue revision", "Export PDF set", "Toggle grid", "Measure distance", "Add room", "Rename level"];
const PAGES = ["Project settings", "Team members", "Billing and invoices", "Sheet index", "Room schedule", "Door schedule", "Revision history", "Keyboard shortcuts"];

export function Demo() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState<string[]>(["Example data: nothing here changes a real project."]);
  const [st, set] = useUrlState({ grouped: true, pages: true, probe: "rev" });
  useCommandPaletteShortcut(setOpen);

  const commands = useMemo<Command[]>(() => {
    const act = (label: string, i: number): Command => ({ id: `a${i}`, label, group: st.grouped ? "Actions" : undefined, hint: i < 3 ? `⌘${i + 1}` : undefined, onSelect: () => setLog((l) => [`Ran “${label}”`, ...l].slice(0, 6)) });
    const page = (label: string, i: number): Command => ({ id: `p${i}`, label, group: st.grouped ? "Go to" : undefined, keywords: label.includes("Billing") ? ["invoice", "payment"] : [], onSelect: () => setLog((l) => [`Opened “${label}”`, ...l].slice(0, 6)) });
    return [...ACTIONS.map(act), ...(st.pages ? PAGES.map(page) : [])];
  }, [st.grouped, st.pages]);

  const probe = useMemo(
    () =>
      commands
        .map((c) => ({ label: c.label, m: scoreMatch(st.probe, c.label) }))
        .filter((x) => x.m)
        .sort((a, b) => b.m!.score - a.m!.score)
        .slice(0, 5),
    [commands, st.probe],
  );

  return (
    <div className={s.wrap} data-own-palette="">
      <div className={s.stage}>
        <p className={s.kicker}>Example data · a fictional drawing tool</p>
        <button type="button" className={s.open} onClick={() => setOpen(true)}>
          <span>Search or run a command</span>
          <kbd>Ctrl K</kbd>
        </button>
        <ol className={s.log} aria-label="What the palette ran">
          {log.map((l, i) => (
            <li key={i}>{l}</li>
          ))}
        </ol>
        <CommandPalette open={open} onOpenChange={setOpen} commands={commands} label="Example commands" placeholder="Search or run a command" />
      </div>
      <div className={s.side}>
        <fieldset className={s.group}>
          <legend>Settings</legend>
          <label>
            <input type="checkbox" checked={st.grouped} onChange={(e) => set("grouped", e.target.checked)} /> Group results
          </label>
          <label>
            <input type="checkbox" checked={st.pages} onChange={(e) => set("pages", e.target.checked)} /> Include pages
          </label>
        </fieldset>
        <div className={s.probe}>
          <label htmlFor="probe">How matching ranks a query</label>
          <input id="probe" type="text" value={st.probe} maxLength={30} onChange={(e) => set("probe", e.target.value)} />
          <table>
            <thead>
              <tr>
                <th scope="col">Command</th>
                <th scope="col">Score</th>
              </tr>
            </thead>
            <tbody>
              {probe.map((p) => (
                <tr key={p.label}>
                  <td>{p.label}</td>
                  <td>{p.m!.score.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className={s.note}>Word starts and runs of letters score higher, so “rev” finds Revision before anything that merely contains r, e and v.</p>
        </div>
      </div>
    </div>
  );
}
