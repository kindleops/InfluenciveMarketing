/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
   Halvarre kit: the launch campaign pieces that are not on the pack, as SVG
   in millimetres (or plate units): three botanical plates, the letterhead
   and the shopfront with its blade sign. The same builders draw the page
   and the downloads. Fictional brand · example by Ascervon Labs; products,
   addresses and dates are example data. */

import { cartonModel, disp, lab, productModel, serif, text, type Ctx } from "./art";
import { FICTIONAL_LINE, NUMBER_WORDS } from "./brand";
import { berrySection, birchBract, birchDrawn, lingonberryDrawn, needleSection, spruceDrawn, type Drawn, type P } from "./botanicals";
import { mix } from "./color";
import { markGroup, svgDoc, wordmarkGroup, WORDMARK_W } from "./marks";

const n = (v: number) => (Math.round(v * 100) / 100).toString();
const hair = (x1: number, y1: number, x2: number, y2: number, stroke: string, w = 0.4) => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${stroke}" stroke-width="${n(w)}" fill="none"/>`;

/* ------------------------------------------------------ botanical plates */

export type PlateId = "lingonberry" | "birch" | "spruce";

type PlateSpec = {
  no: string;
  name: string;
  latin: string;
  draw: (c: Ctx) => Drawn;
  detail: (c: Ctx) => string;
  detailNote: string;
  parts: { key: string; anchor: string; dx: number; dy: number; label: string }[];
};

const PLATES: Record<PlateId, PlateSpec> = {
  lingonberry: {
    no: "I",
    name: "Lingonberry",
    latin: "Vaccinium vitis-idaea",
    draw: (c) => lingonberryDrawn({ ink: c.pal.ink, accent: c.pal.accent, paper: c.pal.paper }),
    detail: (c) => berrySection(c.pal.ink, c.pal.accent, c.pal.paper),
    detailNote: "berry in section",
    parts: [
      { key: "a", anchor: "berry", dx: 34, dy: -26, label: "berry, stippled from the light" },
      { key: "b", anchor: "underside", dx: -40, dy: -10, label: "leaf turned, dotted underside" },
      { key: "c", anchor: "leaf", dx: -34, dy: 6, label: "leathery leaf, rolled margin" },
    ],
  },
  birch: {
    no: "II",
    name: "Birch",
    latin: "Betula pendula",
    draw: (c) => birchDrawn({ ink: c.pal.ink, accent: c.pal.accent, paper: c.pal.paper }),
    detail: (c) => birchBract(c.pal.ink, c.pal.paper),
    detailNote: "fruit scale and nutlets",
    parts: [
      { key: "a", anchor: "leaf", dx: -30, dy: 52, label: "leaf, doubly serrate" },
      { key: "b", anchor: "catkin", dx: 18, dy: 14, label: "male catkin" },
      { key: "c", anchor: "lenticel", dx: 10, dy: -30, label: "lenticels on the twig" },
    ],
  },
  spruce: {
    no: "III",
    name: "Spruce",
    latin: "Picea abies",
    draw: (c) => spruceDrawn({ ink: c.pal.ink, accent: c.pal.accent }),
    detail: (c) => needleSection(c.pal.ink, c.pal.paper),
    detailNote: "needle in section",
    parts: [
      { key: "a", anchor: "bud", dx: 30, dy: 6, label: "terminal bud" },
      { key: "b", anchor: "needle", dx: 26, dy: 34, label: "needle, four-angled" },
      { key: "c", anchor: "shoot", dx: -14, dy: 46, label: "side shoot" },
    ],
  },
};

export const PLATE_IDS: PlateId[] = ["lingonberry", "birch", "spruce"];
export const PLATE_W = 400;
export const PLATE_H = 520;

export function plateInfo(id: PlateId): { no: string; name: string; latin: string } {
  const p = PLATES[id];
  return { no: p.no, name: p.name, latin: p.latin };
}

/** A botanical plate, 400 × 520 units: the drawing, a detail at ten times,
    lettered parts with a key, and the plate's title. */
export function botanicalPlate(c: Ctx, id: PlateId): string {
  const { pal } = c;
  const spec = PLATES[id];
  const drawn = spec.draw(c);
  const S = 1.55;
  const ox = 34;
  const oy = 52;
  const at = (p: P): P => [ox + p[0] * S, oy + p[1] * S];
  const out: string[] = [];
  out.push(`<rect width="${PLATE_W}" height="${PLATE_H}" fill="${pal.paper}"/>`);
  out.push(`<rect x="14" y="14" width="${PLATE_W - 28}" height="${PLATE_H - 28}" fill="none" stroke="${pal.ink}" stroke-width="0.5"/>`);
  out.push(lab(c, 28, 34, `Plate ${spec.no}`, 7, pal.ink));
  out.push(lab(c, PLATE_W - 28, 34, "Halvarre · what is in the bottle", 6, pal.ink2, "end"));
  out.push(hair(28, 42, PLATE_W - 28, 42, pal.ink, 0.3));
  out.push(`<g transform="translate(${ox} ${oy}) scale(${S})">${drawn.svg}</g>`);
  // lettered parts
  for (const part of spec.parts) {
    const a = drawn.anchors[part.anchor];
    if (!a) continue;
    const p = at(a);
    const q: P = [p[0] + part.dx, p[1] + part.dy];
    out.push(`<circle cx="${n(p[0])}" cy="${n(p[1])}" r="1.2" fill="${pal.ink}"/>`);
    out.push(hair(p[0], p[1], q[0], q[1], pal.ink, 0.35));
    out.push(`<circle cx="${n(q[0])}" cy="${n(q[1])}" r="6.4" fill="${pal.paper}" stroke="${pal.ink}" stroke-width="0.4"/>`);
    out.push(serif(c, q[0], q[1] + 2.6, part.key, 8, pal.ink, "middle"));
  }
  // the detail, at ten times
  const dx = PLATE_W - 74;
  const dy = 386;
  out.push(`<circle cx="${dx}" cy="${dy}" r="40" fill="${pal.paper}" stroke="${pal.ink}" stroke-width="0.45"/>`);
  out.push(`<g transform="translate(${dx} ${dy}) scale(1.6)">${spec.detail(c)}</g>`);
  out.push(lab(c, dx, dy + 52, `d · ${spec.detailNote} · ×10`, 5.2, pal.ink2, "middle"));
  // title and key
  out.push(hair(28, 448, PLATE_W - 28, 448, pal.ink, 0.3));
  out.push(serif(c, 28, 474, spec.name, 22, pal.ink, "start", 360));
  out.push(lab(c, 28, 490, spec.latin, 6.2, pal.ink2));
  spec.parts.forEach((part, i) => {
    out.push(lab(c, 214, 462 + i * 11, part.key, 5.6, pal.ink));
    out.push(serif(c, 224, 462 + i * 11, part.label, 7.4, pal.ink));
  });
  out.push(lab(c, 28, PLATE_H - 22, FICTIONAL_LINE, 4.8, pal.ink2));
  out.push(lab(c, PLATE_W - 28, PLATE_H - 22, "Drawn, not photographed", 4.8, pal.ink2, "end"));
  return out.join("");
}

export function botanicalPlateSvg(c: Ctx, id: PlateId, forFile = false): string {
  const spec = PLATES[id];
  return svgDoc(PLATE_W, PLATE_H, botanicalPlate(c, id), {
    title: `Halvarre botanical plate ${spec.no}: ${spec.name}, ${spec.latin}`,
    desc: `${FICTIONAL_LINE}. An original pen drawing with lettered parts and a detail at ten times.`,
    bg: forFile ? "#ffffff" : undefined,
    width: forFile ? "200mm" : undefined,
    height: forFile ? "260mm" : undefined,
  });
}

/* ------------------------------------------------------------- letterhead */

/** Letterhead, A4 (210 × 297 mm), with an example letter and the label grid as its footer. */
export function letterhead(c: Ctx, drawing: string): string {
  const { pal, prod } = c;
  const W = 210;
  const H = 297;
  const out: string[] = [];
  out.push(`<rect width="${W}" height="${H}" fill="${pal.paper}"/>`);
  out.push(wordmarkGroup(20, 20, 6, pal.ink));
  out.push(markGroup(W - 32, 16, 12, pal.ink, { accent: pal.accent }));
  out.push(hair(20, 34, W - 20, 34, pal.ink, 0.25));
  out.push(lab(c, 20, 40, "Batch office · skincare, from the north", 2.1, pal.ink2));
  out.push(lab(c, W - 20, 40, "Example data", 2.1, pal.ink2, "end"));
  out.push(serif(c, 20, 62, "4 December 2026", 3.6, pal.ink));
  out.push(serif(c, 20, 76, "Dear customer,", 3.8, pal.ink));
  const body = [
    `Thank you for asking what is in the ${prod.name.toLowerCase()}. The answer is`,
    `on the label, and it is short: ${NUMBER_WORDS[prod.ingredients.length]} ingredients, each one named, in order`,
    "of quantity. We have enclosed the full formula with plain names, and",
    "the batch record for the bottle you have.",
    "",
    "We make in small batches through the cold months and number each one.",
    "If anything about a batch is not as it should be, write to us with the",
    "number from the base of the bottle and we will reply ourselves.",
  ];
  body.forEach((line, i) => line && out.push(serif(c, 20, 88 + i * 6, line, 3.8, pal.ink)));
  out.push(serif(c, 20, 148, "With thanks,", 3.8, pal.ink));
  out.push(serif(c, 20, 166, "The studio", 3.8, pal.ink));
  out.push(`<g transform="translate(${W - 66} 170) scale(0.26)" opacity="0.96">${drawing}</g>`);
  // footer on the label grid: three rows, index, key, value
  out.push(hair(20, 246, W - 20, 246, pal.ink, 0.25));
  [
    ["01", "Write", "studio@halvarre.example"],
    ["02", "Visit", "Workshop visits by appointment"],
    ["03", "Read", "halvarre.example/ingredients"],
  ].forEach(([i, k, v], r) => {
    const y = 254 + r * 7;
    out.push(lab(c, 20, y, i, 2, pal.ink2));
    out.push(lab(c, 30, y, k, 2, pal.ink));
    out.push(serif(c, 54, y, v, 3.2, pal.ink));
    out.push(hair(20, y + 2.6, W - 20, y + 2.6, pal.line, 0.15));
  });
  out.push(lab(c, 20, 284, FICTIONAL_LINE, 1.9, pal.ink2));
  out.push(lab(c, W - 20, 284, "Not a real business · example letter", 1.9, pal.ink2, "end"));
  return out.join("");
}

export function letterheadSvg(c: Ctx, drawing: string, forFile = false): string {
  return svgDoc(210, 297, letterhead(c, drawing), { title: "Halvarre letterhead, A4, with an example letter", desc: FICTIONAL_LINE, bg: forFile ? "#ffffff" : undefined, width: forFile ? "210mm" : undefined, height: forFile ? "297mm" : undefined });
}

/* ------------------------------------------------------------- shopfront */

export const SHOP = { w: 4300, h: 2700 };

/** The shopfront in elevation (mm, drawn at 1:20 on the page): fascia on
    Polar night, a frost-lettered window with the products on a shelf, the
    door, and, beside it, the birch blade sign that hangs at right angles. */
export function shopfront(c: Ctx): string {
  const { pal, prod } = c;
  const out: string[] = [];
  const wall = mix(pal.paper, pal.board, 0.35);
  const words = NUMBER_WORDS[prod.ingredients.length];
  out.push(`<rect width="${SHOP.w}" height="${SHOP.h}" fill="${pal.paper}"/>`);
  out.push(`<rect x="100" y="120" width="3000" height="2300" fill="${wall}" stroke="${pal.ink}" stroke-width="3"/>`);
  // coursing on the render, very light
  for (let y = 220; y < 2400; y += 100) out.push(hair(100, y, 3100, y, pal.ink, 0.8).replace("/>", ' stroke-opacity="0.12"/>'));
  // fascia
  out.push(`<rect x="200" y="200" width="2800" height="380" fill="${pal.night}"/>`);
  out.push(markGroup(300, 250, 280, pal.onNight, { accent: pal.accentOnNight }));
  const wmH = 130;
  out.push(wordmarkGroup(1480 - (WORDMARK_W * wmH) / 100 / 2, 325, wmH, pal.onNight));
  out.push(lab(c, 2900, 405, "Skincare, from the north", 30, pal.onNight, "end"));
  // window, with a shelf and the products
  out.push(`<rect x="200" y="700" width="1800" height="1620" fill="${pal.frost}" stroke="${pal.ink}" stroke-width="8"/>`);
  out.push(`<polygon points="380,700 900,700 560,2320 40,2320" fill="#ffffff" fill-opacity="0.32"/>`);
  out.push(`<rect x="200" y="1880" width="1800" height="22" fill="${mix(pal.board, pal.ink, 0.2)}"/>`);
  out.push(`<g transform="translate(330 860) scale(5.1)">${cartonModel(c, "shop-carton")}</g>`);
  out.push(`<g transform="translate(1100 840) scale(5.2)">${productModel(c, "shop-bottle", -0.6)}</g>`);
  out.push(disp(c, 300, 2060, `${words.charAt(0).toUpperCase() + words.slice(1)} ingredients.`, 118, pal.ink));
  out.push(disp(c, 300, 2180, "Each one named.", 118, pal.ink));
  out.push(lab(c, 300, 2270, `${prod.name} ${prod.no} · ${prod.batch} · example data`, 30, pal.ink));
  // door
  out.push(`<rect x="2200" y="700" width="800" height="1700" fill="${pal.night}" stroke="${pal.ink}" stroke-width="8"/>`);
  out.push(`<rect x="2290" y="800" width="620" height="980" fill="${pal.frost}"/>`);
  out.push(`<rect x="2880" y="1460" width="18" height="200" fill="${pal.onNight}"/>`);
  out.push(lab(c, 2600, 920, "Workshop", 34, pal.ink, "middle"));
  out.push(lab(c, 2600, 970, "by appointment", 34, pal.ink, "middle"));
  out.push(text(2600, 1700, "studio@halvarre.example", { size: 30, fill: pal.ink, fam: c.f.serif, anchor: "middle" }));
  // ground and dimensions
  out.push(hair(0, 2420, 3300, 2420, pal.ink, 6));
  out.push(`<path d="M100 2520H3100M100 2490V2550M3100 2490V2550" stroke="${pal.ink2}" stroke-width="3" fill="none"/>`);
  out.push(lab(c, 1600, 2500, "3000", 34, pal.ink2, "middle"));
  out.push(lab(c, 100, 2620, `Shopfront, elevation · 1:20 at A3 · ${FICTIONAL_LINE}`, 34, pal.ink2));
  // blade sign, seen face on
  out.push(hair(3500, 300, 3500, 820, pal.ink, 3).replace("/>", ' stroke-dasharray="20 12"/>'));
  out.push(`<rect x="3400" y="300" width="760" height="22" fill="${pal.ink}"/>`);
  out.push(hair(3560, 322, 3560, 420, pal.ink, 5) + hair(4000, 322, 4000, 420, pal.ink, 5));
  out.push(`<circle cx="3780" cy="660" r="250" fill="${pal.board}" stroke="${mix(pal.board, pal.ink, 0.35)}" stroke-width="6"/>`);
  for (const rr of [60, 120, 180, 225]) out.push(`<circle cx="3780" cy="660" r="${rr}" fill="none" stroke="${mix(pal.board, pal.ink, 0.25)}" stroke-width="1.6"/>`);
  out.push(markGroup(3780 - 150, 510, 300, pal.boardInk, { accent: pal.accent }));
  out.push(lab(c, 3780, 990, "Blade sign", 34, pal.ink, "middle"));
  out.push(lab(c, 3780, 1040, "500 mm disc · birch · both faces", 28, pal.ink2, "middle"));
  out.push(lab(c, 3780, 1086, "hangs at right angles to the wall", 28, pal.ink2, "middle"));
  return out.join("");
}

export function shopfrontSvg(c: Ctx, forFile = false): string {
  return svgDoc(SHOP.w, SHOP.h, shopfront(c), {
    title: "Halvarre shopfront in elevation: fascia, window, door and blade sign",
    desc: `${FICTIONAL_LINE}. Dimensions in millimetres. Example data: not a real shop.`,
    bg: forFile ? "#ffffff" : undefined,
    width: forFile ? `${SHOP.w / 20}mm` : undefined,
    height: forFile ? `${SHOP.h / 20}mm` : undefined,
  });
}
