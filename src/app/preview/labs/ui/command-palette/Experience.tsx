"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { CommandPalette, useCommandPaletteShortcut, type Command } from "@/labs/ui/command-palette/CommandPalette";
import { DOORS, PlanDrawing, ROOMS, area, type PlanOptions, type Room } from "./plan";
import { inter } from "./fonts";
import x from "./experience.module.css";

/* Experience: the command palette inside a product. Datumvale Plan, a
   fictional drawing tool, open on the ground floor of a fictional library.
   The palette is the shipped component, opened in place (modal={false}) over
   the app window, with its own look through the data-part hooks, icons,
   shortcut keycaps and a preview pane that says what Enter will do. Every
   command changes the drawing: sheets, levels, rooms, layers, a revision
   cloud, a measured dimension, a comment pin, the canvas colour. On first
   view it opens and types “read” once, then hands over. Phones get the same
   app as a phone app, with the palette as a full-screen search sheet.
   Example data: nothing here is a real building, project or person. */

type Sheet = "A-101" | "A-102" | "A-301";
type State = {
  sheet: Sheet;
  grid: boolean;
  areas: boolean;
  tags: boolean;
  dark: boolean;
  selected: string | null;
  zoom: string | null;
  measure: boolean;
  pin: boolean;
  rev: string;
  cloud: string | null;
};

const START: State = { sheet: "A-101", grid: true, areas: false, tags: false, dark: false, selected: "r002", zoom: null, measure: false, pin: false, rev: "C", cloud: null };
const SHEETS: { id: Sheet; title: string; level: 0 | 1 | null }[] = [
  { id: "A-101", title: "Ground floor plan", level: 0 },
  { id: "A-102", title: "First floor plan", level: 1 },
  { id: "A-301", title: "Door schedule", level: null },
];
const REVS = [
  { r: "A", note: "Stage 3 issue", date: "02.06.26" },
  { r: "B", note: "Planning submission", date: "18.08.26" },
  { r: "C", note: "Tender issue", date: "09.11.26" },
];
const fmt = (m: number) => (m * 1000).toLocaleString("en-GB").replace(/,/g, " ");
const nextRev = (r: string) => String.fromCharCode(r.charCodeAt(0) + 1);
const levelOf = (s: State): 0 | 1 => (s.sheet === "A-102" ? 1 : 0);

/* Sixteen-pixel line icons, drawn for this product. */
const I = {
  sheet: <path d="M4 2.5h6l2.5 2.5v8.5H4zM10 2.5V5h2.5M6 8h4.5M6 10.5h4.5" />,
  room: <path d="M2.5 3.5h11v9h-11zM8 3.5v4M8 9.5v3M8 7.5h5.5" />,
  rev: <path d="M8 2.5l5.5 10h-11zM8 6.5v2.6M8 10.6v.4" />,
  measure: <path d="M2 10.5l8.5-8.5 3.5 3.5L5.5 14zM5 9.5l1.2 1.2M7 7.5l1.2 1.2M9 5.5l1.2 1.2" />,
  pin: <path d="M8 14s-4-3.6-4-7a4 4 0 0 1 8 0c0 3.4-4 7-4 7zM8 5.4v2.2" />,
  grid: <path d="M2.5 5.5h11M2.5 10.5h11M5.5 2.5v11M10.5 2.5v11" />,
  areas: <path d="M2.5 2.5h11v11h-11zM5 11l2.2-6 2.2 6M5.8 9h2.8" />,
  tag: <path d="M2.5 8a2.5 2.5 0 0 1 2.5-2.5h6a2.5 2.5 0 0 1 0 5H5A2.5 2.5 0 0 1 2.5 8zM6 8h4" />,
  dark: <path d="M12.5 9.6A5 5 0 0 1 6.4 3.5a5 5 0 1 0 6.1 6.1z" />,
  fit: <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />,
  clear: <path d="M3.5 4.5h9M6 4.5V3h4v1.5M5 4.5l.6 9h4.8l.6-9" />,
  level: <path d="M8 2.5l5.5 3L8 8.5l-5.5-3zM2.5 8.5L8 11.5l5.5-3M2.5 11L8 14l5.5-3" />,
};
const Icon = ({ d }: { d: ReactNode }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {d}
  </svg>
);

type Kind =
  | { k: "room"; room: Room }
  | { k: "sheet"; sheet: (typeof SHEETS)[number] }
  | { k: "toggle"; what: string; on: boolean }
  | { k: "rev"; from: string; to: string; where: string }
  | { k: "act"; title: string; line: string };

const subscribeNone = () => () => {};
function useIsMac() {
  return useSyncExternalStore(subscribeNone, () => /Mac|iPhone|iPad/.test(navigator.platform), () => false);
}

function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
}

function Schedule({ compact = false }: { compact?: boolean }) {
  const rows = compact ? DOORS.slice(0, 7) : DOORS;
  return (
    <table className={x.schedule}>
      <caption className={x.sr}>Door schedule, A-301 (example data)</caption>
      <thead>
        <tr>
          <th scope="col">Door</th>
          <th scope="col">Level</th>
          <th scope="col">Type</th>
          <th scope="col">Size</th>
          <th scope="col">Fire</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((d) => (
          <tr key={d.id}>
            <th scope="row">{d.id}</th>
            <td>{d.level}</td>
            <td>{d.type}</td>
            <td className={x.num}>{d.size}</td>
            <td>{d.fire}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Preview({ kind, st }: { kind: Kind | undefined; st: State }) {
  if (!kind) return null;
  const opts = (o: Partial<PlanOptions>): PlanOptions => ({ level: levelOf(st), grid: false, areas: false, tags: false, ...o });
  switch (kind.k) {
    case "room":
      return (
        <div className={x.pv}>
          <PlanDrawing className={x.pvPlan} o={opts({ level: kind.room.level, selected: kind.room.id })} label="" />
          <p className={x.pvTitle}>{kind.room.name}</p>
          <p className={x.pvSub}>
            {kind.room.no} · Level {kind.room.level}
          </p>
          <dl className={x.pvFacts}>
            <dt>Area</dt>
            <dd>{area(kind.room)} m²</dd>
            <dt>Use</dt>
            <dd>{kind.room.use}</dd>
            <dt>Finish</dt>
            <dd>{kind.room.finish}</dd>
          </dl>
          <p className={x.pvDo}>Enter selects it and zooms the drawing</p>
        </div>
      );
    case "sheet":
      return (
        <div className={x.pv}>
          <div className={x.pvSheet}>
            {kind.sheet.level === null ? <Schedule compact /> : <PlanDrawing className={x.pvPlanSheet} o={opts({ level: kind.sheet.level, grid: true })} label="" />}
            <span className={x.pvBlock}>
              {kind.sheet.id} · Rev {st.rev}
            </span>
          </div>
          <p className={x.pvTitle}>
            {kind.sheet.id} {kind.sheet.title}
          </p>
          <p className={x.pvSub}>{kind.sheet.level === null ? "Schedule · 15 doors" : `Level ${kind.sheet.level} · 1:100 · A1`}</p>
          <p className={x.pvDo}>{st.sheet === kind.sheet.id ? "Already open" : "Enter opens the sheet"}</p>
        </div>
      );
    case "toggle":
      return (
        <div className={x.pv}>
          <p className={x.pvTitle}>{kind.what}</p>
          <p className={x.pvSwap}>
            <span>{kind.on ? "Shown" : "Hidden"}</span>
            <svg viewBox="0 0 24 10" aria-hidden="true">
              <path d="M1 5h20m-4-4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <b>{kind.on ? "Hidden" : "Shown"}</b>
          </p>
          <p className={x.pvDo}>On every plan sheet in this set</p>
        </div>
      );
    case "rev":
      return (
        <div className={x.pv}>
          <p className={x.pvRev}>
            <span>{kind.from}</span>
            <svg viewBox="0 0 24 10" aria-hidden="true">
              <path d="M1 5h20m-4-4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.2" />
            </svg>
            <b>{kind.to}</b>
          </p>
          <p className={x.pvTitle}>Issue revision {kind.to}</p>
          <p className={x.pvLine}>Adds a revision cloud around {kind.where}, a row to the title block, and marks the sheet for issue.</p>
          <p className={x.pvDo}>You can undo it from the status bar</p>
        </div>
      );
    case "act":
      return (
        <div className={x.pv}>
          <p className={x.pvTitle}>{kind.title}</p>
          <p className={x.pvLine}>{kind.line}</p>
        </div>
      );
  }
}

export function Experience({ still = false }: { still?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const isMac = useIsMac();
  const reduced = useReducedMotion();
  const calm = still || reduced;
  const [st, setSt] = useState<State>(START);
  const [prev, setPrev] = useState<State | null>(null);
  const [said, setSaid] = useState("Example data · a fictional library");
  const [open, setOpen] = useState(true);
  // The poster query; on screens that allow motion it is typed again when first seen.
  const [query, setQuery] = useState("read");
  const [handover, setHandover] = useState(false);
  const autoplay = !calm && !handover;
  const inView = useRef(false);
  const openRef = useRef(open);
  useLayoutEffect(() => {
    openRef.current = open;
  });

  const level = levelOf(st);
  const sheet = SHEETS.find((s) => s.id === st.sheet)!;

  const act = useCallback(
    (next: (s: State) => State, message: string) => {
      setPrev(st);
      setSt(next(st));
      setSaid(message);
    },
    [st],
  );

  const { commands, kinds } = useMemo(() => {
    const kinds = new Map<string, Kind>();
    const cmds: Command[] = [];
    const add = (c: Command, k: Kind) => {
      cmds.push(c);
      kinds.set(c.id, k);
    };
    const to = nextRev(st.rev);
    const cloudRoom = ROOMS.find((r) => r.level === level && r.no.endsWith(".08"))!;
    if (st.sheet !== "A-301") {
      add(
        { id: "rev", label: `Issue revision ${to}`, group: "Actions", icon: <Icon d={I.rev} />, keywords: ["revise", "issue", "cloud"], shortcut: [isMac ? "⇧" : "Shift", "R"], onSelect: () => act((s) => ({ ...s, rev: to, cloud: cloudRoom.id }), `Revision ${to} issued on ${st.sheet}`) },
        { k: "rev", from: st.rev, to, where: `${cloudRoom.name} ${cloudRoom.no}` },
      );
      add(
        { id: "measure", label: st.measure ? "Clear the measurement" : "Measure across the reading room", group: "Actions", icon: <Icon d={I.measure} />, keywords: ["dimension", "distance", "ruler"], onSelect: () => act((s) => ({ ...s, measure: !s.measure, sheet: "A-101" }), st.measure ? "Measurement cleared" : "Measured 18 000 across Reading room 0.02") },
        { k: "act", title: st.measure ? "Clear the measurement" : "Measure", line: st.measure ? "Removes the dimension from the plan." : "Draws a dimension wall to wall: 18 000 mm, on grid line 1 to B." },
      );
      add(
        { id: "pin", label: st.pin ? "Remove the comment pin" : "Pin a comment in the entrance hall", group: "Actions", icon: <Icon d={I.pin} />, keywords: ["note", "markup", "comment"], onSelect: () => act((s) => ({ ...s, pin: !s.pin }), st.pin ? "Comment pin removed" : "Comment 1 pinned in Entrance hall") },
        { k: "act", title: "Comment pin", line: st.pin ? "Removes pin 1." : "Places pin 1 by the returns desk, for the next review." },
      );
    }
    for (const sh of SHEETS) {
      add(
        { id: `go-${sh.id}`, label: `${sh.id} ${sh.title}`, group: "Go to", hint: sh.level === null ? "Schedule" : `Level ${sh.level}`, icon: <Icon d={sh.level === null ? I.sheet : I.level} />, keywords: sh.level === null ? ["doors"] : [`level ${sh.level}`, "plan"], onSelect: () => act((s) => ({ ...s, sheet: sh.id, zoom: null, selected: sh.level === null ? s.selected : ROOMS.find((r) => r.id === s.selected)?.level === sh.level ? s.selected : null }), `Opened ${sh.id} ${sh.title}`) },
        { k: "sheet", sheet: sh },
      );
    }
    const toggles: [keyof State & ("grid" | "areas" | "tags" | "dark"), string, ReactNode, string[], string][] = [
      ["grid", "grid lines", I.grid, ["structure", "axes"], "G"],
      ["areas", "room areas", I.areas, ["m2", "square metres", "size"], "A"],
      ["tags", "door tags", I.tag, ["labels", "doors"], "T"],
      ["dark", "the drawing on dark", I.dark, ["night", "theme", "invert"], "D"],
    ];
    for (const [key, what, icon, kw, k] of toggles) {
      const on = st[key] as boolean;
      const label = key === "dark" ? (on ? "Show the drawing on paper" : "Show the drawing on dark") : `${on ? "Hide" : "Show"} ${what}`;
      add(
        { id: `t-${key}`, label, group: "View", icon: <Icon d={icon} />, keywords: kw, shortcut: [isMac ? "⇧" : "Shift", k], onSelect: () => act((s) => ({ ...s, [key]: !s[key] }), `${label.replace("Show", "Showing").replace("Hide", "Hiding")}`) },
        key === "dark" ? { k: "act", title: label, line: on ? "Back to black ink on paper." : "White ink on a deep blue ground, for screens in a dark site office." } : { k: "toggle", what: what[0].toUpperCase() + what.slice(1), on },
      );
    }
    add(
      { id: "fit", label: "Zoom to fit", group: "View", icon: <Icon d={I.fit} />, keywords: ["whole", "extents", "reset"], shortcut: [isMac ? "⇧" : "Shift", "1"], onSelect: () => act((s) => ({ ...s, zoom: null }), "Zoomed to fit") },
      { k: "act", title: "Zoom to fit", line: "Shows the whole sheet." },
    );
    for (const r of ROOMS) {
      add(
        { id: r.id, label: `${r.name} ${r.no}`, group: "Rooms", hint: `Level ${r.level}`, icon: <Icon d={I.room} />, keywords: [`room ${r.no}`], onSelect: () => act((s) => ({ ...s, sheet: r.level === 0 ? "A-101" : "A-102", selected: r.id, zoom: r.id }), `Selected ${r.name} ${r.no}`) },
        { k: "room", room: r },
      );
    }
    add(
      { id: "clear", label: "Clear markup", group: "Actions", icon: <Icon d={I.clear} />, keywords: ["reset", "remove"], onSelect: () => act((s) => ({ ...s, measure: false, pin: false, cloud: null }), "Markup cleared") },
      { k: "act", title: "Clear markup", line: "Removes the measurement, the comment pin and the revision cloud. The revision letter stays." },
    );
    return { commands: cmds, kinds };
  }, [st, level, isMac, act]);

  // Shortcuts that only work while the drawing has focus (WCAG 2.1.4).
  const onCanvasKey = (e: KeyboardEvent) => {
    if (!e.shiftKey || e.metaKey || e.ctrlKey || e.altKey) return;
    const map: Record<string, string> = { R: "rev", G: "t-grid", A: "t-areas", T: "t-tags", D: "t-dark", "!": "fit", Digit1: "fit" };
    const id = map[e.key.toUpperCase()] ?? map[e.code];
    const c = commands.find((k) => k.id === id);
    if (!c) return;
    e.preventDefault();
    c.onSelect?.();
  };

  const setPalette = useCallback((want: boolean) => {
    setHandover(true);
    setOpen(want);
    if (!want) setQuery("");
  }, []);

  // The shortcut and the search buttons: an open palette without focus takes focus rather than closing.
  const summon = useCallback(
    (v: boolean | ((o: boolean) => boolean)) => {
      const input = root.current?.querySelector<HTMLInputElement>("input[role='combobox']");
      const want = typeof v === "function" ? v(openRef.current) : v;
      if (openRef.current && input && document.activeElement !== input) {
        setHandover(true);
        input.focus();
        return;
      }
      setPalette(want);
    },
    [setPalette],
  );

  const when = useCallback(() => !!root.current && inView.current && (root.current.checkVisibility?.() ?? root.current.offsetParent !== null), []);
  useCommandPaletteShortcut(summon, when);

  // Seen once: open, type “read”, move down one, then hand over.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      inView.current = e.isIntersecting && e.intersectionRatio > 0.25;
      el.toggleAttribute("data-in-view", inView.current);
    }, { threshold: [0, 0.25, 0.5] });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!autoplay) return;
    const el = root.current;
    if (!el) return;
    const timers: number[] = [];
    let started = false;
    const stop = (e: Event) => e.isTrusted && setHandover(true);
    const run = () => {
      if (started) return;
      started = true;
      const word = "read";
      let t = 900;
      timers.push(window.setTimeout(() => setQuery(""), 380));
      for (let i = 1; i <= word.length; i++) {
        t += 120 + (i === 2 ? 60 : 0);
        timers.push(window.setTimeout(() => setQuery(word.slice(0, i)), t));
      }
      timers.push(
        window.setTimeout(() => {
          el.querySelector<HTMLInputElement>("input[role='combobox']")?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
        }, t + 1300),
      );
      timers.push(
        window.setTimeout(() => {
          el.querySelector<HTMLInputElement>("input[role='combobox']")?.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
          setHandover(true);
        }, t + 2900),
      );
    };
    const io = new IntersectionObserver(([e]) => e.isIntersecting && e.intersectionRatio > 0.4 && run(), { threshold: [0.4] });
    io.observe(el);
    el.addEventListener("pointerdown", stop);
    el.addEventListener("keydown", stop);
    return () => {
      io.disconnect();
      timers.forEach(clearTimeout);
      el.removeEventListener("pointerdown", stop);
      el.removeEventListener("keydown", stop);
    };
  }, [autoplay]);

  const shortcutLabel = isMac ? "⌘K" : "Ctrl K";
  const selRoom = ROOMS.find((r) => r.id === st.selected && r.level === level);
  const plan: PlanOptions = { level, grid: st.grid, areas: st.areas, tags: st.tags, selected: st.selected, measure: st.measure && level === 0, cloud: st.cloud, pin: st.pin && level === 0, zoom: st.zoom };
  const revs = st.rev > "C" ? [...REVS, { r: st.rev, note: "Issued from the palette", date: "14.12.26" }] : REVS;

  const searchButton = (phone: boolean) => (
    <button type="button" className={phone ? x.searchPhone : x.search} onClick={() => summon(true)} aria-haspopup="dialog">
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="7" cy="7" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path d="M10.4 10.4l3.2 3.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span>{phone ? "Search rooms, sheets, actions" : "Search or run a command"}</span>
      {phone ? null : <kbd>{shortcutLabel}</kbd>}
    </button>
  );

  return (
    <div ref={root} className={`${x.root} ${inter.variable}`} data-own-palette="" data-palette-experience="" data-dark={st.dark ? "" : undefined} data-still={still ? "" : undefined}>
      <div className={x.app}>
        <header className={x.top}>
          <span className={x.mark} aria-hidden="true">
            <svg viewBox="0 0 20 20">
              <path d="M10 3.5L3.5 15h13z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path d="M1.5 15h17" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </span>
          <p className={x.crumbs}>
            <span className={x.product}>Datumvale Plan</span>
            <span className={x.crumbSep} aria-hidden="true">
              /
            </span>
            <span>Harbour Street Library</span>
            <span className={x.crumbSep} aria-hidden="true">
              /
            </span>
            <b>
              {sheet.id} {sheet.title}
            </b>
          </p>
          <p className={x.phoneTitle}>
            <b>{sheet.title}</b>
            <span>
              Harbour Street Library · {sheet.id} · Rev {st.rev}
            </span>
          </p>
          {searchButton(false)}
          <span className={x.revChip}>Rev {st.rev}</span>
        </header>

        <div className={x.phoneSearch}>{searchButton(true)}</div>

        <nav className={x.side} aria-label="Sheets and layers">
          <p className={x.sideHead}>Sheets</p>
          <ul className={x.sheets}>
            {SHEETS.map((sh) => (
              <li key={sh.id}>
                <button type="button" aria-current={st.sheet === sh.id ? "page" : undefined} onClick={() => act((s) => ({ ...s, sheet: sh.id, zoom: null }), `Opened ${sh.id} ${sh.title}`)}>
                  <span className={x.sheetNo}>{sh.id}</span>
                  <span>{sh.title}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className={x.sideHead}>Layers</p>
          <ul className={x.layers}>
            {(
              [
                ["grid", "Grid lines"],
                ["areas", "Room areas"],
                ["tags", "Door tags"],
              ] as const
            ).map(([k, l]) => (
              <li key={k}>
                <label>
                  <input type="checkbox" checked={st[k]} onChange={() => act((s) => ({ ...s, [k]: !s[k] }), `${st[k] ? "Hiding" : "Showing"} ${l.toLowerCase()}`)} />
                  <span>{l}</span>
                </label>
              </li>
            ))}
          </ul>
          <p className={x.sideNote}>
            Press <kbd>{shortcutLabel}</kbd> anywhere here. With the drawing focused, <kbd>Shift</kbd> and a letter runs a view command.
          </p>
        </nav>

        <main className={x.canvasWrap}>
          <div className={x.levels} role="group" aria-label="Level">
            {SHEETS.filter((s) => s.level !== null).map((sh) => (
              <button key={sh.id} type="button" aria-pressed={st.sheet === sh.id} onClick={() => act((s) => ({ ...s, sheet: sh.id, zoom: null }), `Opened ${sh.id}`)}>
                L{sh.level}
              </button>
            ))}
            <button type="button" aria-pressed={st.sheet === "A-301"} onClick={() => act((s) => ({ ...s, sheet: "A-301" }), "Opened A-301 Door schedule")}>
              Doors
            </button>
          </div>
          {st.sheet === "A-301" ? (
            <div className={x.scheduleSheet}>
              <p className={x.scheduleTitle}>A-301 Door schedule</p>
              <Schedule />
            </div>
          ) : (
            <div className={x.canvas} tabIndex={0} role="group" aria-label={`${sheet.id} ${sheet.title}. Shift and G, A, T, D, R or 1 run view commands.`} onKeyDown={onCanvasKey}>
              <PlanDrawing className={x.plan} o={plan} label={`${sheet.title}, Harbour Street Library, example drawing`} />
            </div>
          )}
          <aside className={x.titleBlock} aria-label="Title block">
            <p className={x.tbName}>Harbour Street Library</p>
            <p className={x.tbSheet}>
              {sheet.id} · {sheet.title} · {sheet.level === null ? "Schedule" : "1:100"}
            </p>
            <table className={x.revTable}>
              <caption className={x.sr}>Revisions</caption>
              <tbody>
                {revs.map((r) => (
                  <tr key={r.r} data-new={r.r === st.rev && st.rev > "C" ? "" : undefined}>
                    <th scope="row">{r.r}</th>
                    <td>{r.note}</td>
                    <td className={x.num}>{r.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </aside>
        </main>

        <aside className={x.inspector} aria-label="Inspector">
          {selRoom ? (
            <>
              <p className={x.sideHead}>Room</p>
              <p className={x.inName}>{selRoom.name}</p>
              <p className={x.inNo}>
                {selRoom.no} · Level {selRoom.level}
              </p>
              <dl className={x.inFacts}>
                <dt>Area</dt>
                <dd>{area(selRoom)} m²</dd>
                <dt>Size</dt>
                <dd>
                  {fmt(selRoom.w)} × {fmt(selRoom.h)}
                </dd>
                <dt>Use</dt>
                <dd>{selRoom.use}</dd>
                <dt>Finish</dt>
                <dd>{selRoom.finish}</dd>
              </dl>
            </>
          ) : (
            <>
              <p className={x.sideHead}>Inspector</p>
              <p className={x.inEmpty}>Nothing selected. Search for a room by name or number.</p>
            </>
          )}
        </aside>

        <footer className={x.status}>
          <span className={x.statusFacts}>
            {sheet.level === null ? "Schedule" : `Level ${sheet.level} · 1:100 · Grid A to E, 1 to 4`}
          </span>
          <span role="status" className={x.said}>
            {said}
          </span>
          {prev && said !== "Example data · a fictional library" ? (
            <button
              type="button"
              className={x.undo}
              onClick={() => {
                setSt(prev);
                setPrev(null);
                setSaid("Undone");
              }}
            >
              Undo
            </button>
          ) : null}
        </footer>

        <CommandPalette
          className={x.palette}
          modal={false}
          focusOnOpen={handover}
          open={open}
          onOpenChange={setPalette}
          commands={commands}
          query={query}
          onQueryChange={(q) => {
            if (q !== query) setHandover(true);
            setQuery(q);
          }}
          label="Datumvale Plan commands"
          placeholder="Search rooms, sheets and actions"
          limit={40}
          renderPreview={(cmd) => <Preview kind={cmd ? kinds.get(cmd.id) : undefined} st={st} />}
          empty={
            <span>
              Nothing matches “{query}”. Try a room number such as 1.03, or “doors”.
            </span>
          }
        />
      </div>
      <p className={x.caption}>Datumvale Plan and Harbour Street Library are fictional. Example data: commands change this drawing only.</p>
    </div>
  );
}
