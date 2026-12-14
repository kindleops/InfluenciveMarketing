/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
 *
 * The three Fenwright example projects as building models. Fictional and
 * unbuilt: Example data. Dimensions are plausible for the building types so
 * the drawings read correctly, and every area quoted on the site is computed
 * from these rooms, not typed in.
 */

import { type Building, type Opening, type Room, type Solid, column, fit, perimeter, roof, run, slab, stair } from "./geometry";

/* ---------- Four Yards: a terrace of four gabled houses with walled yards ---------- */

function fourYards(): Building {
  const W = 5.4;
  const D = 9.6;
  const N = 4;
  const L = W * N;
  const t = 0.3;
  const g1 = 2.9;
  const eave = 5.5;
  const s: Solid[] = [];
  s.push({ kind: "ground", x: [-3, L + 3], y: [-8, D + 4], z: [-0.3, 0], layer: 0 });
  // yards: low brick walls to the south, a gate in each
  for (let i = 0; i <= N; i++) s.push(...run([i * W, -6], [i * W, -t / 2], { t: 0.22, z: [0, 1.8], layer: 0, mat: "brick" }));
  for (let i = 0; i < N; i++) s.push(...run([i * W + 0.11, -6], [(i + 1) * W - 0.11, -6], { t: 0.22, z: [0, 1.8], layer: 0, mat: "brick", openings: [{ at: 1.3, w: 1.1, type: "void", head: 1.8 }] }));
  for (let i = 0; i < N; i++) s.push(fit([i * W + 3.2, i * W + 4.8], [-4.6, -3.2], [0, 0.45], 0));
  // ground floor
  s.push(slab([-t / 2, L + t / 2], [-t / 2, D + t / 2], [-0.25, 0], 1));
  const sGround: Opening[] = [];
  const sFirst: Opening[] = [];
  const nGround: Opening[] = [];
  const nFirst: Opening[] = [];
  for (let i = 0; i < N; i++) {
    const o = i * W;
    sGround.push({ at: o + 1.3, w: 1.0, type: "door", head: 2.2, hinge: "start", side: 1 }, { at: o + 3.6, w: 1.9, type: "window", sill: 0.45, head: 2.3 });
    sFirst.push({ at: o + 2.7, w: 2.6, type: "window", sill: 0.35, head: 2.25 });
    nGround.push({ at: o + 3.0, w: 3.2, type: "window", sill: 0, head: 2.3 });
    nFirst.push({ at: o + 1.5, w: 1.1, type: "window", sill: 0.9, head: 2.1 }, { at: o + 3.9, w: 1.1, type: "window", sill: 0.9, head: 2.1 });
  }
  s.push(...perimeter([0, L], [0, D], { t, z: [0, g1 - 0.3], layer: 2, mat: "brick", s: sGround, n: nGround, e: [{ at: 4.8, w: 0.9, type: "window", sill: 1.0, head: 2.1 }] }));
  for (let i = 1; i < N; i++) s.push(...run([i * W, t / 2], [i * W, D - t / 2], { t: 0.25, z: [0, g1 - 0.3], layer: 2, mat: "brick" }));
  for (let i = 0; i < N; i++) {
    const o = i * W;
    s.push(...run([o + 0.15, 4.2], [o + W - 0.15, 4.2], { t: 0.12, z: [0, g1 - 0.3], layer: 2, openings: [{ at: 3.4, w: 0.9, type: "door", head: 2.1, hinge: "end", side: 1 }] }));
    s.push(stair([o + 0.3, o + 1.2], [4.4, 7.9], [0, g1], 2));
    s.push(fit([o + W - 0.8, o + W - 0.15], [5.0, 8.6], [0, 0.9], 2));
    s.push(fit([o + 2.0, o + 3.6], [6.0, 7.0], [0, 0.75], 2));
  }
  // first floor
  s.push(slab([-t / 2, L + t / 2], [-t / 2, D + t / 2], [g1 - 0.3, g1], 3));
  s.push(...perimeter([0, L], [0, D], { t, z: [g1, eave], layer: 4, mat: "brick", s: sFirst, n: nFirst }));
  for (let i = 1; i < N; i++) s.push(...run([i * W, t / 2], [i * W, D - t / 2], { t: 0.25, z: [g1, eave], layer: 4, mat: "brick" }));
  for (let i = 0; i < N; i++) {
    const o = i * W;
    s.push(...run([o + 0.15, 4.6], [o + W - 0.15, 4.6], { t: 0.12, z: [g1, eave], layer: 4, openings: [{ at: 3.2, w: 0.8, type: "door", head: 2.1, hinge: "start", side: -1 }, { at: 4.4, w: 0.8, type: "door", head: 2.1, hinge: "end", side: 1 }] }));
    s.push(...run([o + 1.5, 4.6], [o + 1.5, D - 0.15], { t: 0.1, z: [g1, eave], layer: 4 }));
    s.push(fit([o + 2.2, o + 3.8], [1.0, 3.0], [g1, g1 + 0.5], 4));
    s.push(fit([o + 2.4, o + 4.0], [6.6, 8.6], [g1, g1 + 0.5], 4));
  }
  // roofs: a gable to each house, ridges running north–south
  for (let i = 0; i < N; i++) s.push(roof([i * W - 0.15, (i + 1) * W + 0.15], [-0.4, D + 0.4], [eave, 8.3], "y", 5, 0.5, { mat: "brick" }));

  const rooms: Room[] = [];
  for (let i = 0; i < N; i++) {
    const o = i * W;
    rooms.push({ name: "Front room", x: [o + 0.15, o + W - 0.15], y: [0.15, 4.14], level: 0 });
    rooms.push({ name: "Kitchen", x: [o + 1.3, o + W - 0.15], y: [4.26, D - 0.15], level: 0 });
    rooms.push({ name: "Bedroom", x: [o + 0.15, o + W - 0.15], y: [0.15, 4.54], level: 1 });
    rooms.push({ name: "Bedroom", x: [o + 1.55, o + W - 0.15], y: [4.66, D - 0.15], level: 1 });
    rooms.push({ name: "Yard", x: [o + 0.11, o + W - 0.11], y: [-6, -0.15], level: 0, note: true });
  }
  return {
    id: "four-yards",
    name: "Four Yards",
    levels: [
      { name: "Ground", z: 0 },
      { name: "First", z: g1 },
    ],
    solids: s,
    rooms,
    trees: [0, 1, 2, 3].map((i) => ({ x: i * W + 1.4, y: -3.6, r: 1.3 })),
    site: { x: [-2.4, L + 2.4], y: [-7.2, D + 2.4] },
    grid: { x: [0, 5.4, 10.8, 16.2, 21.6], y: [0, 4.2, 9.6] },
    cut: 6.6,
    planCut: 1.2,
  };
}

/* ---------- The Weighhouse: an old brick shed, a new gallery inside it ---------- */

function weighhouse(): Building {
  const W = 10;
  const D = 22;
  const t = 0.45;
  const eave = 5.2;
  const s: Solid[] = [];
  s.push({ kind: "ground", x: [-5, W + 5], y: [-6, D + 4], z: [-0.3, 0], layer: 0 });
  s.push(slab([-t / 2, W + t / 2], [-t / 2, D + t / 2], [-0.3, 0], 1, { mat: "concrete" }));
  const side: Opening[] = [2, 5.6, 9.2, 12.8, 16.4, 20].map((at) => ({ at, w: 1.4, type: "window", sill: 1.2, head: 4.3 }));
  s.push(
    ...perimeter([0, W], [0, D], {
      t,
      z: [0, eave],
      layer: 2,
      mat: "brick",
      s: [
        { at: 5, w: 3.4, type: "door", head: 3.9, hinge: "start", side: 1, isNew: true },
        { at: 1.7, w: 1.2, type: "window", sill: 1.4, head: 4.2 },
        { at: 8.3, w: 1.2, type: "window", sill: 1.4, head: 4.2 },
      ],
      n: [{ at: 5, w: 6.4, type: "window", sill: 0.4, head: 4.9, isNew: true }],
      w: side,
      e: side,
    }),
  );
  // new work: a gallery on the north third, on four steel columns, with its stair
  for (const x of [3.2, 6.8]) s.push(column(x, 13.8, 0.22, [0, 2.8], 3, { isNew: true }));
  s.push(slab([t / 2, W - t / 2], [13.6, D - t / 2], [2.8, 3.05], 4, { isNew: true }));
  s.push(...run([t / 2, 13.7], [W - t / 2, 13.7], { t: 0.06, z: [3.05, 4.15], layer: 5, isNew: true }));
  s.push(stair([0.45, 1.55], [9.6, 13.6], [0, 3.05], 3, { isNew: true }));
  // new work: a WC and store pod
  s.push(...run([W - 3.2, 14.6], [W - 3.2, D - t / 2], { t: 0.12, z: [0, 2.6], layer: 3, isNew: true, openings: [{ at: 1.6, w: 0.9, type: "door", head: 2.1, hinge: "start", side: -1, isNew: true }] }));
  s.push(...run([W - 3.2, 18.2], [W - t / 2, 18.2], { t: 0.12, z: [0, 2.6], layer: 3, isNew: true }));
  s.push(...run([W - 3.2, 14.6], [W - t / 2, 14.6], { t: 0.12, z: [0, 2.6], layer: 3, isNew: true }));
  // workbenches
  for (const y of [3.2, 6.4]) s.push(fit([2.4, 7.6], [y, y + 1.1], [0, 0.9], 3));
  s.push(fit([0.4, 1.0], [2, 8.8], [0, 1.8], 3));
  s.push(fit([2.2, 7.8], [16.4, 17.6], [3.05, 3.8], 5, { isNew: true }));
  s.push(roof([-0.5, W + 0.5], [-0.3, D + 0.3], [eave, 8.4], "y", 6, 0.5, { mat: "brick" }));
  return {
    id: "the-weighhouse",
    name: "The Weighhouse",
    levels: [
      { name: "Workshop floor", z: 0 },
      { name: "Gallery", z: 3.05 },
    ],
    solids: s,
    rooms: [
      { name: "Workshop", x: [0.225, W - 0.225], y: [0.225, 13.6], level: 0 },
      { name: "Store", x: [W - 3.14, W - 0.225], y: [14.66, 18.14], level: 0 },
      { name: "WC", x: [W - 3.14, W - 0.225], y: [18.26, D - 0.225], level: 0 },
      { name: "Bench room", x: [0.225, W - 3.26], y: [13.6, D - 0.225], level: 0 },
      { name: "Gallery", x: [0.225, W - 0.225], y: [13.73, D - 0.225], level: 1 },
      { name: "Open to the workshop", x: [0.225, W - 0.225], y: [0.225, 13.6], level: 1, note: true },
    ],
    trees: [
      { x: W + 2.6, y: 3.2, r: 1.8 },
      { x: W + 2.9, y: 9.4, r: 2.1 },
      { x: 2.2, y: -3.2, r: 1.4 },
    ],
    site: { x: [-4.2, W + 4.6], y: [-5, D + 3] },
    grid: { x: [0, W], y: [0, 5.5, 11, 16.5, 22] },
    cut: 17,
    planCut: 1.4,
  };
}

/* ---------- Long Room: a timber reading room with a saw-tooth roof ---------- */

function longRoom(): Building {
  const bay = 3.6;
  const N = 8;
  const L = bay * N;
  const D = 7.2;
  const t = 0.25;
  const eave = 3.2;
  const s: Solid[] = [];
  s.push({ kind: "ground", x: [-3, L + 3], y: [-6, D + 3], z: [-0.3, 0], layer: 0 });
  s.push(slab([-t / 2, L + t / 2], [-t / 2, D + t / 2], [-0.2, 0], 1, { mat: "timber" }));
  const south: Opening[] = [];
  for (let i = 0; i < N - 1; i++) south.push({ at: i * bay + bay / 2, w: 2.7, type: "window", sill: 0.7, head: 2.6 });
  south.push({ at: (N - 1) * bay + 1.4, w: 1.2, type: "door", head: 2.4, hinge: "end", side: -1 });
  const north: Opening[] = [];
  for (let i = 0; i < N; i++) north.push({ at: i * bay + bay / 2, w: 1.6, type: "window", sill: 2.3, head: 2.9 });
  s.push(...perimeter([0, L], [0, D], { t, z: [0, eave], layer: 2, mat: "board", s: south, n: north, w: [{ at: D / 2, w: 3.2, type: "window", sill: 0.4, head: 2.6 }] }));
  s.push(...run([L - bay, t / 2], [L - bay, D - t / 2], { t: 0.12, z: [0, eave], layer: 2, openings: [{ at: 1.7, w: 1.0, type: "door", head: 2.1, hinge: "start", side: -1 }] }));
  s.push(...run([L - bay, 4.4], [L - t / 2, 4.4], { t: 0.1, z: [0, 2.4], layer: 2, openings: [{ at: 1.0, w: 0.8, type: "door", head: 2.1, hinge: "start", side: 1 }] }));
  // the long table and the shelves
  s.push(fit([2.4, L - bay - 2.4], [3.0, 4.2], [0, 0.74], 2));
  for (let i = 0; i < N - 1; i++) s.push(fit([i * bay + 0.4, (i + 1) * bay - 0.4], [D - 0.6, D - t / 2], [0, 2.2], 2));
  s.push(slab([-t / 2, L + t / 2], [-t / 2, D + t / 2], [eave, eave + 0.25], 3, { mat: "timber" }));
  for (let i = 0; i < N; i++) s.push(roof([i * bay - (i === 0 ? 0.25 : 0), (i + 1) * bay + (i === N - 1 ? 0.25 : 0)], [-0.35, D + 0.35], [eave + 0.25, eave + 2.1], "y", 4, 0.82, { mat: "board" }));
  return {
    id: "long-room",
    name: "Long Room",
    levels: [{ name: "Floor", z: 0 }],
    solids: s,
    rooms: [
      { name: "Reading room", x: [t / 2, L - bay - 0.06], y: [t / 2, D - t / 2], level: 0 },
      { name: "Lobby", x: [L - bay + 0.06, L - t / 2], y: [t / 2, 4.35], level: 0 },
      { name: "WC", x: [L - bay + 0.06, L - t / 2], y: [4.45, D - t / 2], level: 0 },
    ],
    trees: [2, 9, 16, 23].map((x, i) => ({ x, y: -3.4 - (i % 2) * 0.8, r: 1.6 })),
    site: { x: [-2.6, L + 2.6], y: [-5.6, D + 2.4] },
    grid: { x: Array.from({ length: N + 1 }, (_, i) => +(i * bay).toFixed(2)), y: [0, D] },
    cut: 3.6,
    planCut: 1.2,
  };
}

export const BUILDINGS: Record<string, Building> = {
  "four-yards": fourYards(),
  "the-weighhouse": weighhouse(),
  "long-room": longRoom(),
};
