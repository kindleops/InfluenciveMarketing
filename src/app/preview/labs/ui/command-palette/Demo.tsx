"use client";

import { useCallback, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { CommandPalette, scoreMatch, useCommandPaletteShortcut, type Command } from "@/labs/ui/command-palette/CommandPalette";
import { useUrlState } from "../../_site/url-state";
import { PreviewStage, StageAction } from "../../_site/stage/PreviewStage";
import { installed, lit } from "../../_site/stage/example-file";
import { useStage } from "../../_site/stage/use-stage";
import s from "./demo.module.css";

/* Developer mode: a fictional drawing tool's commands on the shared stage.
   The palette sits open in place on the left (modal={false}), so every
   setting shows at once; beside it, the ranking for a query: the commands it
   finds, the runs it marked and each score. Ctrl K or Open as modal shows the
   modal form. Running a command writes to the log. Example data. */

const ACTIONS = ["Create drawing", "Duplicate sheet", "Issue revision", "Export PDF set", "Toggle grid", "Measure distance", "Add room", "Rename level"];
const PAGES = ["Project settings", "Team members", "Billing and invoices", "Sheet index", "Room schedule", "Door schedule", "Revision history", "Keyboard shortcuts"];

function Marked({ text, marks }: { text: string; marks: number[] }) {
  const set = new Set(marks);
  return (
    <>
      {Array.from(text).map((ch, i) =>
        set.has(i) ? (
          <b key={i} className={s.hit}>
            {ch}
          </b>
        ) : (
          <span key={i}>{ch}</span>
        ),
      )}
    </>
  );
}

function DemoPreview({ label, group }: { label: string; group?: string }) {
  return (
    <div className={s.pv}>
      <p className={s.pvGroup}>{group === "Go to" ? "Opens" : "Runs"}</p>
      <p className={s.pvLabel}>{label}</p>
      <p className={s.pvNote}>{group === "Go to" ? "A page in this example project." : "Writes a line to the log under the palette."}</p>
    </div>
  );
}

export function Demo() {
  const stage = useStage();
  const [open, setOpen] = useState(false);
  const [inPlace, setInPlace] = useState(true);
  const [log, setLog] = useState<string[]>(["Example data: nothing here changes a real project."]);
  const [st, set, resetSettings] = useUrlState({ grouped: true, pages: true, probe: "rev", preview: true });
  const probeId = useId();
  const wrap = useRef<HTMLDivElement>(null);
  // Only while this demo is on screen (the Experience above has its own palette).
  const visible = useCallback(() => {
    const el = wrap.current;
    if (!el || !(el.checkVisibility?.() ?? el.offsetParent !== null)) return false;
    const r = el.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }, []);
  useCommandPaletteShortcut(setOpen, visible);

  const commands = useMemo<Command[]>(() => {
    const act = (label: string, i: number): Command => ({ id: `a${i}`, label, group: st.grouped ? "Actions" : undefined, hint: i < 3 ? `Ctrl ${i + 1}` : undefined, onSelect: () => setLog((l) => [`Ran “${label}”`, ...l].slice(0, 6)) });
    const page = (label: string, i: number): Command => ({ id: `p${i}`, label, group: st.grouped ? "Go to" : undefined, keywords: label.includes("Billing") ? ["invoice", "payment"] : [], onSelect: () => setLog((l) => [`Opened “${label}”`, ...l].slice(0, 6)) });
    return [...ACTIONS.map(act), ...(st.pages ? PAGES.map(page) : [])];
  }, [st.grouped, st.pages]);

  const probe = useMemo(
    () =>
      commands
        .map((c) => ({ label: c.label, group: c.group, m: scoreMatch(st.probe, c.label) }))
        .filter((x): x is { label: string; group: string | undefined; m: { score: number; marks: number[] } } => x.m !== null)
        .sort((a, b) => b.m.score - a.m.score)
        .slice(0, 6),
    [commands, st.probe],
  );
  const top = Math.max(1, ...probe.map((p) => p.m.score));

  const jsx = [
    "<CommandPalette",
    "  open={open}",
    "  onOpenChange={setOpen}",
    "  commands={commands}",
    '  label="Example commands"',
    ...(st.preview ? ["  renderPreview={(command) => <Preview command={command} />}"] : []),
    "/>",
  ].join("\n");

  const controls = (
    <form className={s.controls} onSubmit={(e) => e.preventDefault()} aria-label="Customise the palette">
      <fieldset className={s.group}>
        <legend>Commands</legend>
        <label>
          <input type="checkbox" checked={st.grouped} onChange={(e) => set("grouped", e.target.checked)} /> Group results
        </label>
        <label>
          <input type="checkbox" checked={st.pages} onChange={(e) => set("pages", e.target.checked)} /> Include pages
        </label>
        <label>
          <input type="checkbox" checked={st.preview} onChange={(e) => set("preview", e.target.checked)} /> Preview pane
        </label>
      </fieldset>
      <div className={s.probeField}>
        <label htmlFor={probeId}>Rank a query</label>
        <input id={probeId} type="text" value={st.probe} maxLength={30} spellCheck={false} onChange={(e) => set("probe", e.target.value)} />
        <p className={s.note}>Word starts and runs of letters score higher, so “rev” finds Revision before anything that merely contains r, e and v.</p>
      </div>
    </form>
  );

  return (
    <div className={s.wrap} data-own-palette="" ref={wrap}>
      <PreviewStage
        stage={stage}
        label="Command palette, live preview"
        slug="command-palette"
        component="CommandPalette"
        themes
        code={jsx}
        controls={controls}
        onReset={() => {
          resetSettings();
          setLog(["Example data: nothing here changes a real project."]);
        }}
        actions={<StageAction onClick={() => setOpen(true)}>Open as modal</StageAction>}
        phoneNote="The palette is a modal dialog sized to the browser window, not to this stage: on a real phone it fills the width, near the top, so the keyboard leaves room for results."
        example={() => ({
          title: "Command palette",
          slug: "command-palette",
          component: "CommandPalette",
          imports: [`import { useState } from "react";`, `import { CommandPalette, useCommandPaletteShortcut, type Command } from "${installed("command-palette", "CommandPalette")}";`],
          before: [
            "/* Example data: a fictional drawing tool. Replace onSelect with your own actions. */",
            `const ACTIONS = ${JSON.stringify(ACTIONS)};`,
            `const PAGES = ${JSON.stringify(st.pages ? PAGES : [])};`,
            ...(st.preview
              ? [
                  "",
                  "/* The preview pane: what Enter will do. Decorative, so keep the facts in the label too. */",
                  "function Preview({ command }: { command?: Command }) {",
                  "  if (!command) return null;",
                  "  return (",
                  '    <div style={{ padding: 20 }}>',
                  '      <p style={{ margin: 0, opacity: 0.7 }}>{command.group === "Go to" ? "Opens" : "Runs"}</p>',
                  '      <p style={{ margin: "4px 0 0", fontSize: 20 }}>{command.label}</p>',
                  "    </div>",
                  "  );",
                  "}",
                ]
              : []),
          ].join("\n"),
          hooks: [
            "const [open, setOpen] = useState(false);",
            "const [ran, setRan] = useState(\"\");",
            "useCommandPaletteShortcut(setOpen);",
            "const commands: Command[] = [",
            `  ...ACTIONS.map((label, i) => ({ id: \`a\${i}\`, label,${st.grouped ? ' group: "Actions",' : ""} onSelect: () => setRan(label) })),`,
            `  ...PAGES.map((label, i) => ({ id: \`p\${i}\`, label,${st.grouped ? ' group: "Go to",' : ""} onSelect: () => setRan(label) })),`,
            "];",
          ].join("\n"),
          jsx: [
            "<div>",
            '  <button type="button" onClick={() => setOpen(true)}>',
            "    Search or run a command (Ctrl K)",
            "  </button>",
            '  <p role="status">{ran ? `Ran ${ran}` : ""}</p>',
            "  <CommandPalette",
            "    open={open}",
            "    onOpenChange={setOpen}",
            "    commands={commands}",
            '    label="Example commands"',
            `    placeholder=${lit("Search or run a command")}`,
            ...(st.preview ? ["    renderPreview={(command) => <Preview command={command} />}"] : []),
            "  />",
            "</div>",
          ].join("\n"),
        })}
      >
        <div className={s.stage}>
          <div className={s.left}>
            <p className={s.kicker}>Example data · a fictional drawing tool · open in place</p>
            <div className={s.frame}>
              {inPlace ? (
                <CommandPalette
                  modal={false}
                  focusOnOpen={false}
                  open={inPlace}
                  onOpenChange={setInPlace}
                  commands={commands}
                  label="Example commands, in place"
                  placeholder="Search or run a command"
                  renderPreview={st.preview ? (c) => (c ? <DemoPreview label={c.label} group={c.group} /> : null) : undefined}
                />
              ) : (
                <button type="button" className={s.open} onClick={() => setInPlace(true)}>
                  <span>Search or run a command</span>
                  <kbd>Open</kbd>
                </button>
              )}
            </div>
            <ol className={s.log} aria-label="What the palette ran">
              {log.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
          </div>
          <figure className={s.rank}>
            <figcaption className={s.rankHead}>
              <span>
                Query <b className={s.query}>{st.probe || "(empty)"}</b>
              </span>
              <span>
                {probe.length} shown of {commands.length}
              </span>
            </figcaption>
            {probe.length ? (
              <table className={s.table}>
                <caption className={s.sr}>How the palette ranks the query {st.probe}: command, group and score</caption>
                <thead>
                  <tr>
                    <th scope="col">Command</th>
                    <th scope="col">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {probe.map((p) => (
                    <tr key={p.label}>
                      <td>
                        <span className={s.cmd}>
                          <Marked text={p.label} marks={p.m.marks} />
                        </span>
                        {p.group ? <span className={s.groupName}>{p.group}</span> : null}
                      </td>
                      <td className={s.score}>
                        <span className={s.bar} style={{ "--k": (p.m.score / top).toFixed(3) } as CSSProperties} aria-hidden="true" />
                        {p.m.score.toFixed(1)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className={s.note}>Nothing matches “{st.probe}”. The palette says so in place of a list.</p>
            )}
          </figure>
        </div>
        <CommandPalette
          open={open}
          onOpenChange={setOpen}
          commands={commands}
          label="Example commands"
          placeholder="Search or run a command"
          renderPreview={st.preview ? (c) => (c ? <DemoPreview label={c.label} group={c.group} /> : null) : undefined}
        />
      </PreviewStage>
    </div>
  );
}
