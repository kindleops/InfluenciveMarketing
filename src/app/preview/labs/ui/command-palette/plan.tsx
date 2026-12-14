/* Northline · Harbour Street Library: the drawing the command palette works
   on. A fictional building, drawn from one small model (rooms, doors,
   windows) so that search, selection, areas and tags all agree with the
   picture. Units are metres; the SVG viewBox is in metres too. Example data. */

import type { CSSProperties, ReactNode } from "react";

export type Room = { id: string; no: string; name: string; level: 0 | 1; x: number; y: number; w: number; h: number; use: string; finish: string; outdoor?: boolean };
export type Door = { id: string; level: 0 | 1; x: number; y: number; dir: "h" | "v"; w: number; s: 1 | -1; type: string; size: string; fire: string };

export const W = 48;
export const H = 30;

const ROOMS_L0: Omit<Room, "level">[] = [
  { id: "r002", no: "0.02", name: "Reading room", x: 0, y: 12, w: 18, h: 18, use: "Open reading, 64 seats", finish: "Oak floor, lime plaster" },
  { id: "r001", no: "0.01", name: "Entrance hall", x: 18, y: 20, w: 12, h: 10, use: "Arrival and returns", finish: "Terrazzo" },
  { id: "r003", no: "0.03", name: "Children’s library", x: 30, y: 14, w: 18, h: 16, use: "Picture books and story corner", finish: "Cork floor" },
  { id: "r004", no: "0.04", name: "Stair core", x: 18, y: 12, w: 6, h: 8, use: "Escape stair S1", finish: "Precast concrete" },
  { id: "r005", no: "0.05", name: "Lift and risers", x: 24, y: 12, w: 6, h: 8, use: "Lift L1, risers", finish: "Sheet vinyl" },
  { id: "r006", no: "0.06", name: "Workroom", x: 0, y: 0, w: 14, h: 12, use: "Staff, sorting and repair", finish: "Sheet vinyl" },
  { id: "r007", no: "0.07", name: "Study rooms", x: 14, y: 0, w: 16, h: 12, use: "Four bookable rooms", finish: "Carpet tile" },
  { id: "r008", no: "0.08", name: "Café", x: 30, y: 0, w: 18, h: 14, use: "40 covers, terrace access", finish: "Terrazzo" },
];

const ROOMS_L1: Omit<Room, "level">[] = [
  { id: "r102", no: "1.02", name: "Archive reading room", x: 0, y: 12, w: 18, h: 18, use: "Supervised reading, 24 seats", finish: "Oak floor" },
  { id: "r101", no: "1.01", name: "Gallery landing", x: 18, y: 20, w: 12, h: 10, use: "Exhibitions", finish: "Oak floor" },
  { id: "r103", no: "1.03", name: "Lecture room", x: 30, y: 14, w: 18, h: 16, use: "120 seats, retractable", finish: "Carpet tile" },
  { id: "r104", no: "1.04", name: "Stair core", x: 18, y: 12, w: 6, h: 8, use: "Escape stair S1", finish: "Precast concrete" },
  { id: "r105", no: "1.05", name: "Lift and risers", x: 24, y: 12, w: 6, h: 8, use: "Lift L1, risers", finish: "Sheet vinyl" },
  { id: "r106", no: "1.06", name: "Local history", x: 0, y: 0, w: 14, h: 12, use: "Maps and parish records", finish: "Oak floor" },
  { id: "r107", no: "1.07", name: "Quiet study", x: 14, y: 0, w: 16, h: 12, use: "Silent desks, 32 seats", finish: "Carpet tile" },
  { id: "r108", no: "1.08", name: "Roof terrace", x: 30, y: 0, w: 18, h: 14, use: "Outdoor reading", finish: "Timber deck", outdoor: true },
];

export const ROOMS: Room[] = [...ROOMS_L0.map((r) => ({ ...r, level: 0 as const })), ...ROOMS_L1.map((r) => ({ ...r, level: 1 as const }))];

export const DOORS: Door[] = [
  { id: "D01", level: 0, x: 22, y: 30, dir: "h", w: 2, s: -1, type: "Pair, glazed", size: "2000 × 2400", fire: "None" },
  { id: "D02", level: 0, x: 18, y: 23, dir: "v", w: 1.2, s: -1, type: "Single, oak", size: "1200 × 2100", fire: "None" },
  { id: "D03", level: 0, x: 30, y: 23, dir: "v", w: 1.2, s: 1, type: "Single, oak", size: "1200 × 2100", fire: "None" },
  { id: "D04", level: 0, x: 19.5, y: 20, dir: "h", w: 1, s: 1, type: "Single, steel", size: "1000 × 2100", fire: "FD60S" },
  { id: "D05", level: 0, x: 26, y: 20, dir: "h", w: 1, s: 1, type: "Single, steel", size: "1000 × 2100", fire: "FD30S" },
  { id: "D06", level: 0, x: 8, y: 12, dir: "h", w: 1, s: -1, type: "Single, oak", size: "1000 × 2100", fire: "FD30" },
  { id: "D07", level: 0, x: 20, y: 12, dir: "h", w: 0.9, s: -1, type: "Single, oak", size: "900 × 2100", fire: "None" },
  { id: "D08", level: 0, x: 40, y: 14, dir: "h", w: 1.8, s: -1, type: "Pair, glazed", size: "1800 × 2100", fire: "None" },
  { id: "D09", level: 0, x: 48, y: 4, dir: "v", w: 1.8, s: -1, type: "Pair, glazed", size: "1800 × 2400", fire: "None" },
  { id: "D10", level: 1, x: 18, y: 24, dir: "v", w: 1.2, s: -1, type: "Single, oak", size: "1200 × 2100", fire: "FD30" },
  { id: "D11", level: 1, x: 30, y: 24, dir: "v", w: 1.8, s: 1, type: "Pair, oak", size: "1800 × 2100", fire: "FD30" },
  { id: "D12", level: 1, x: 19.5, y: 20, dir: "h", w: 1, s: 1, type: "Single, steel", size: "1000 × 2100", fire: "FD60S" },
  { id: "D13", level: 1, x: 8, y: 12, dir: "h", w: 1, s: -1, type: "Single, oak", size: "1000 × 2100", fire: "FD30" },
  { id: "D14", level: 1, x: 22, y: 12, dir: "h", w: 0.9, s: -1, type: "Single, oak", size: "900 × 2100", fire: "None" },
  { id: "D15", level: 1, x: 40, y: 14, dir: "h", w: 1.8, s: -1, type: "Pair, glazed", size: "1800 × 2400", fire: "None" },
];

export const area = (r: Room) => r.w * r.h;

/* Windows along the outside walls: [x, y, dir, width]. */
const WINDOWS: [number, number, "h" | "v", number][] = [
  [2, 30, "h", 3],
  [7.5, 30, "h", 3],
  [13, 30, "h", 3],
  [33, 30, "h", 3],
  [38.5, 30, "h", 3],
  [44, 30, "h", 3],
  [3, 0, "h", 3],
  [9, 0, "h", 3],
  [17, 0, "h", 3],
  [24, 0, "h", 3],
  [33, 0, "h", 4],
  [40, 0, "h", 4],
  [0, 4, "v", 3],
  [0, 16, "v", 3],
  [0, 23, "v", 3],
  [48, 18, "v", 3],
  [48, 24, "v", 3],
  [48, 9, "v", 3],
];

export type PlanOptions = {
  level: 0 | 1;
  grid: boolean;
  areas: boolean;
  tags: boolean;
  selected?: string | null;
  measure?: boolean;
  cloud?: string | null;
  pin?: boolean;
  /** Zoom to a room (scale and offset applied to the whole drawing). */
  zoom?: string | null;
};

/** The transform that frames a room in the view (viewBox -9 -9 66 48, centre 24, 15). */
function zoomFor(id: string | null | undefined): string | undefined {
  const r = ROOMS.find((x) => x.id === id);
  if (!r) return undefined;
  const sc = Math.min(2.4, 60 / (r.w + 10), 42 / (r.h + 8));
  const tx = 24 - sc * (r.x + r.w / 2);
  const ty = 15 - sc * (r.y + r.h / 2);
  return `translate(${tx.toFixed(3)}px, ${ty.toFixed(3)}px) scale(${sc.toFixed(3)})`;
}

const GRID_X: [string, number][] = [
  ["A", 0],
  ["B", 12],
  ["C", 24],
  ["D", 36],
  ["E", 48],
];
const GRID_Y: [string, number][] = [
  ["1", 0],
  ["2", 10],
  ["3", 20],
  ["4", 30],
];

function DoorMark({ d }: { d: Door }) {
  const { x, y, w, s } = d;
  if (d.dir === "h") {
    return (
      <g>
        <rect x={x} y={y - 0.3} width={w} height={0.6} className="pl-cut" />
        <path d={`M${x} ${y}v${s * w}`} className="pl-leaf" />
        <path d={`M${x + w} ${y}A${w} ${w} 0 0 ${s > 0 ? 1 : 0} ${x} ${y + s * w}`} className="pl-swing" />
      </g>
    );
  }
  return (
    <g>
      <rect x={x - 0.3} y={y} width={0.6} height={w} className="pl-cut" />
      <path d={`M${x} ${y}h${s * w}`} className="pl-leaf" />
      <path d={`M${x} ${y + w}A${w} ${w} 0 0 ${s > 0 ? 0 : 1} ${x + s * w} ${y}`} className="pl-swing" />
    </g>
  );
}

function Furniture({ level }: { level: 0 | 1 }) {
  const items: ReactNode[] = [];
  if (level === 0) {
    // Reading room: shelving runs and reading tables.
    for (let i = 0; i < 5; i++) items.push(<rect key={`sh${i}`} x={1.4} y={14.2 + i * 2.6} width={6} height={0.6} className="pl-fur" />);
    for (let i = 0; i < 3; i++) {
      items.push(<rect key={`tb${i}`} x={10} y={15 + i * 4.6} width={5.4} height={1.8} rx={0.2} className="pl-fur" />);
      for (let c = 0; c < 4; c++) {
        items.push(<circle key={`c${i}a${c}`} cx={10.7 + c * 1.35} cy={14.4 + i * 4.6} r={0.35} className="pl-fur" />);
        items.push(<circle key={`c${i}b${c}`} cx={10.7 + c * 1.35} cy={17.4 + i * 4.6} r={0.35} className="pl-fur" />);
      }
    }
    // Study rooms: four partitions.
    for (let i = 1; i < 4; i++) items.push(<path key={`sp${i}`} d={`M${14 + i * 4} 0v7`} className="pl-wall-thin" />);
    items.push(<path key="spc" d="M14 7h16" className="pl-wall-thin" />);
    // Café: round tables.
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) items.push(<circle key={`ct${i}${j}`} cx={34 + i * 4.6} cy={4 + j * 4.6} r={1} className="pl-fur" />);
    items.push(<rect key="bar" x={44} y={9} width={3.4} height={4.2} className="pl-fur" />);
    // Children's library: a story-corner arc and low shelves.
    items.push(<path key="story" d="M33 27a5 5 0 0 1 8 0" className="pl-fur-line" />);
    for (let i = 0; i < 3; i++) items.push(<rect key={`ls${i}`} x={42.5} y={16 + i * 3.6} width={4.5} height={0.6} className="pl-fur" />);
    // Entrance: returns desk.
    items.push(<path key="desk" d="M20 25.5h5.5v1.4" className="pl-fur-line" />);
  } else {
    for (let i = 0; i < 4; i++) items.push(<rect key={`at${i}`} x={3} y={15 + i * 3.6} width={10} height={1.5} rx={0.15} className="pl-fur" />);
    for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) items.push(<rect key={`ls${r}${c}`} x={32 + c * 1.9} y={16.6 + r * 2} width={1.4} height={0.6} className="pl-fur" />);
    items.push(<rect key="stage" x={32} y={28.2} width={14} height={1.2} className="pl-fur" />);
    for (let i = 0; i < 4; i++) items.push(<rect key={`qs${i}`} x={15.5 + i * 3.6} y={2} width={2.6} height={7.6} className="pl-fur" />);
    for (let i = 0; i < 5; i++) items.push(<rect key={`mc${i}`} x={1.5} y={1.5 + i * 2} width={4} height={1.2} className="pl-fur" />);
    items.push(<path key="deck" d="M30 3h18M30 6h18M30 9h18M30 12h18" className="pl-deck" />);
  }
  return <g>{items}</g>;
}

function Stair() {
  const t: ReactNode[] = [];
  for (let i = 0; i < 12; i++) t.push(<path key={i} d={`M${18.4} ${13 + i * 0.5}h2.4`} className="pl-tread" />);
  for (let i = 0; i < 12; i++) t.push(<path key={`b${i}`} d={`M${21.2} ${13 + i * 0.5}h2.4`} className="pl-tread" />);
  return (
    <g>
      {t}
      <path d="M21 12.6v6.4" className="pl-wall-thin" />
      <path d="M19.6 18.6V13.2m0 0l-0.5 0.8m0.5-0.8l0.5 0.8" className="pl-arrow" />
      <rect x={25} y={13.2} width={4} height={4} className="pl-fur" />
      <path d="M25 13.2l4 4m0-4l-4 4" className="pl-fur-line" />
    </g>
  );
}

/** A scalloped revision cloud around a rectangle. */
function cloudPath(x: number, y: number, w: number, h: number, r = 0.9) {
  const pts: [number, number][] = [];
  const nx = Math.max(2, Math.round(w / (r * 1.6)));
  const ny = Math.max(2, Math.round(h / (r * 1.6)));
  for (let i = 0; i < nx; i++) pts.push([x + (i * w) / nx, y]);
  for (let i = 0; i < ny; i++) pts.push([x + w, y + (i * h) / ny]);
  for (let i = 0; i < nx; i++) pts.push([x + w - (i * w) / nx, y + h]);
  for (let i = 0; i < ny; i++) pts.push([x, y + h - (i * h) / ny]);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i <= pts.length; i++) {
    const [px, py] = pts[i % pts.length];
    d += `A${r} ${r} 0 0 1 ${px.toFixed(2)} ${py.toFixed(2)}`;
  }
  return d;
}

export function PlanDrawing({ o, className, style, label }: { o: PlanOptions; className?: string; style?: CSSProperties; label?: string }) {
  const rooms = ROOMS.filter((r) => r.level === o.level);
  const doors = DOORS.filter((d) => d.level === o.level);
  const sel = rooms.find((r) => r.id === o.selected);
  const cloudRoom = rooms.find((r) => r.id === o.cloud);
  return (
    <svg viewBox="-9 -9 66 48" className={className} style={style} role="img" aria-label={label ?? `Plan, level ${o.level}`} preserveAspectRatio="xMidYMid meet">
      <g className="pl-world" style={{ transform: zoomFor(o.zoom) ?? "none" }}>
      {/* Structural grid */}
      <g className="pl-grid" data-on={o.grid ? "" : undefined}>
        {GRID_X.map(([n, x]) => (
          <g key={n}>
            <path d={`M${x} -5.4V35`} />
            <circle cx={x} cy={-6.6} r={1.2} />
            <text x={x} y={-6.2} textAnchor="middle">
              {n}
            </text>
          </g>
        ))}
        {GRID_Y.map(([n, y]) => (
          <g key={n}>
            <path d={`M-5.4 ${y}H53`} />
            <circle cx={-6.6} cy={y} r={1.2} />
            <text x={-6.6} y={y + 0.4} textAnchor="middle">
              {n}
            </text>
          </g>
        ))}
      </g>

      {/* Room fills (selection, outdoor) */}
      {rooms.map((r) => (
        <rect key={r.id} x={r.x} y={r.y} width={r.w} height={r.h} className={r.outdoor ? "pl-room pl-outdoor" : "pl-room"} data-selected={r.id === o.selected ? "" : undefined} />
      ))}

      <Furniture level={o.level} />
      <Stair />

      {/* Interior walls, then the outside wall on top */}
      <g className="pl-walls">
        {rooms.map((r) => (
          <rect key={r.id} x={r.x} y={r.y} width={r.w} height={r.h} />
        ))}
      </g>
      <rect x={0} y={0} width={W} height={H} className="pl-outer" />

      {/* Windows */}
      {WINDOWS.map(([x, y, d, w], i) =>
        d === "h" ? (
          <g key={i} className="pl-window">
            <rect x={x} y={y - 0.35} width={w} height={0.7} className="pl-cut" />
            <path d={`M${x} ${y - 0.12}h${w}M${x} ${y + 0.12}h${w}M${x} ${y - 0.35}v0.7M${x + w} ${y - 0.35}v0.7`} />
          </g>
        ) : (
          <g key={i} className="pl-window">
            <rect x={x - 0.35} y={y} width={0.7} height={w} className="pl-cut" />
            <path d={`M${x - 0.12} ${y}v${w}M${x + 0.12} ${y}v${w}M${x - 0.35} ${y}h0.7M${x - 0.35} ${y + w}h0.7`} />
          </g>
        ),
      )}

      {doors.map((d) => (
        <DoorMark key={d.id} d={d} />
      ))}

      {/* Room labels */}
      {rooms.map((r) => {
        const cx = r.x + r.w / 2;
        const cy = r.y + r.h / 2 + (r.id.endsWith("04") || r.id.endsWith("05") ? 3.2 : 0);
        const small = r.w < 8;
        return (
          <g key={r.id} className="pl-label" data-selected={r.id === o.selected ? "" : undefined}>
            <text x={cx} y={cy - (o.areas ? 0.3 : -0.3)} textAnchor="middle" className={small ? "pl-name pl-name-s" : "pl-name"}>
              {small ? r.name.split(" ")[0] : r.name}
            </text>
            <text x={cx} y={cy + (o.areas ? 0.9 : 1.5)} textAnchor="middle" className="pl-no">
              {r.no}
              {o.areas ? ` · ${area(r)} m²` : ""}
            </text>
          </g>
        );
      })}

      {/* Door tags */}
      {o.tags
        ? doors.map((d) => {
            const tx = d.dir === "h" ? d.x + d.w / 2 : d.x + d.s * -1.6;
            const ty = d.dir === "h" ? d.y + d.s * -1.6 : d.y + d.w / 2;
            return (
              <g key={d.id} className="pl-tag">
                <rect x={tx - 1.15} y={ty - 0.6} width={2.3} height={1.2} rx={0.6} />
                <text x={tx} y={ty + 0.32} textAnchor="middle">
                  {d.id}
                </text>
              </g>
            );
          })
        : null}

      {/* Selection outline */}
      {sel ? <rect x={sel.x + 0.25} y={sel.y + 0.25} width={sel.w - 0.5} height={sel.h - 0.5} className="pl-sel" /> : null}

      {/* Measured dimension */}
      {o.measure ? (
        <g className="pl-measure">
          <path d="M0.4 27.6H17.6M0.4 26.8v1.6M17.6 26.8v1.6" />
          <rect x={6.2} y={26.4} width={5.6} height={1.2} rx={0.2} />
          <text x={9} y={27.3} textAnchor="middle">
            18 000
          </text>
        </g>
      ) : null}

      {/* Revision cloud and its triangle */}
      {cloudRoom ? (
        <g className="pl-cloud">
          <path d={cloudPath(cloudRoom.x + 1, cloudRoom.y + 1, cloudRoom.w - 2, cloudRoom.h - 2)} />
          <path d={`M${cloudRoom.x + cloudRoom.w - 2.4} ${cloudRoom.y + 0.2}l1.4 -2.4l1.4 2.4z`} className="pl-cloud-tri" />
        </g>
      ) : null}

      {/* Comment pin */}
      {o.pin ? (
        <g className="pl-pin">
          <path d="M26 24.2c0-1.4 1-2.4 2.3-2.4s2.3 1 2.3 2.4c0 1.6-2.3 3.6-2.3 3.6S26 25.8 26 24.2z" transform="translate(-4 -1)" />
          <text x={24.3} y={23.7} textAnchor="middle">
            1
          </text>
        </g>
      ) : null}

      {/* Dimensions, north point */}
      <g className="pl-dim">
        <path d="M0 34.2H48" />
        {GRID_X.map(([n, x]) => (
          <path key={n} d={`M${x - 0.4} 34.6l0.8 -0.8M${x} 33.4v1.6`} />
        ))}
        {GRID_X.slice(1).map(([n, x]) => (
          <text key={n} x={x - 6} y={33.6} textAnchor="middle">
            12 000
          </text>
        ))}
        <path d="M51.4 0V30" />
        {GRID_Y.map(([n, y]) => (
          <path key={n} d={`M51 ${y + 0.4}l0.8 -0.8M50.6 ${y}h1.6`} />
        ))}
      </g>
      <g className="pl-north" transform="translate(53.6 -5.2)">
        <circle r={1.8} />
        <path d="M0 -1.6L0.8 1.2L0 0.6L-0.8 1.2z" />
        <text y={-2.4} textAnchor="middle">
          N
        </text>
      </g>
      </g>
    </svg>
  );
}

export function roomBox(id: string | null | undefined) {
  const r = ROOMS.find((x) => x.id === id);
  return r ?? null;
}
