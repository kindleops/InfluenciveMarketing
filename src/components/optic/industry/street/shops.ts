/*
 * The eight doors of an invented coffee company, and one day over their
 * street. Hours run 0 to 24. Seven shops keep the hours the map shows; Pier
 * Avenue closes at five since the season ended, and nobody told the map.
 */
export type Shop = {
  street: string;
  from: number;
  to: number;
  /** What the map still says. */ map?: number;
  since?: string;
  team: string;
  photos: number;
  parking: string;
  only: string;
};

export const SHOPS: Shop[] = [
  {
    street: "Harbor St",
    from: 7,
    to: 20,
    team: "Rena and six baristas",
    photos: 14,
    parking: "Rear lot, off Mill Lane",
    only: "Same-day bean pickup",
  },
  {
    street: "Mill Lane",
    from: 8,
    to: 19,
    team: "Mats and four baristas",
    photos: 9,
    parking: "On the street, metered",
    only: "Step-free entrance",
  },
  {
    street: "Station Rd",
    from: 6,
    to: 20,
    team: "Ana and eight baristas",
    photos: 22,
    parking: "Station lot",
    only: "Open for the first train",
  },
  {
    street: "Elm Row",
    from: 9,
    to: 19,
    team: "Samir and three baristas",
    photos: 6,
    parking: "Two spaces in front",
    only: "Tastings by appointment",
  },
  {
    street: "Pier Ave",
    from: 8,
    to: 17,
    map: 21,
    since: "since the season ended",
    team: "Jo and five baristas",
    photos: 11,
    parking: "Pier Avenue garage",
    only: "Terrace over the water",
  },
  {
    street: "Market Sq",
    from: 8,
    to: 20,
    team: "Lena and five baristas",
    photos: 17,
    parking: "None, the bus stops opposite",
    only: "A stand on market days",
  },
  {
    street: "Bridge St",
    from: 7,
    to: 19,
    team: "Phuong and four baristas",
    photos: 12,
    parking: "Customer spaces, rear",
    only: "Grinder repairs on site",
  },
  {
    street: "Orchard Way",
    from: 9,
    to: 19,
    team: "Kai and three baristas",
    photos: 8,
    parking: "Shopping center, free",
    only: "A corner for children",
  },
];
export const PIER = 4;

export const openAt = (s: Shop, h: number) => h >= s.from && h < s.to;
export const saysOpen = (s: Shop, h: number, synced: boolean) =>
  h >= s.from && h < (synced ? s.to : (s.map ?? s.to));

export const clock = (h: number) => {
  const m = Math.round((h % 1) * 60);
  return `${((Math.floor(h) + 11) % 12) + 1}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h % 24 < 12 ? "am" : "pm"}`;
};

/* ---- The light over the street, hour by hour -------------------------------- */
type Rgb = [number, number, number];
type Hour = {
  at: number;
  top: Rgb;
  mid: Rgb;
  low: Rgb;
  wall: Rgb;
  shade: Rgb;
  roof: Rgb;
  walk: Rgb;
};
const DAY: Hour[] = [
  {
    at: 5.5,
    top: [22, 24, 54],
    mid: [62, 70, 150],
    low: [214, 160, 170],
    wall: [92, 94, 140],
    shade: [58, 60, 104],
    roof: [34, 35, 66],
    walk: [30, 31, 56],
  },
  {
    at: 7,
    top: [112, 124, 210],
    mid: [190, 188, 240],
    low: [252, 214, 188],
    wall: [214, 208, 230],
    shade: [160, 158, 200],
    roof: [96, 98, 150],
    walk: [150, 150, 190],
  },
  {
    at: 10,
    top: [172, 180, 238],
    mid: [218, 218, 248],
    low: [246, 242, 252],
    wall: [244, 242, 250],
    shade: [198, 197, 224],
    roof: [128, 131, 180],
    walk: [214, 213, 232],
  },
  {
    at: 14,
    top: [170, 176, 236],
    mid: [222, 218, 246],
    low: [252, 238, 228],
    wall: [246, 242, 248],
    shade: [198, 194, 220],
    roof: [126, 127, 176],
    walk: [214, 210, 228],
  },
  {
    at: 16.5,
    top: [92, 102, 200],
    mid: [178, 164, 226],
    low: [248, 184, 152],
    wall: [216, 198, 218],
    shade: [140, 134, 186],
    roof: [78, 78, 132],
    walk: [132, 122, 166],
  },
  {
    at: 18,
    top: [26, 28, 66],
    mid: [66, 72, 158],
    low: [206, 142, 152],
    wall: [104, 104, 156],
    shade: [64, 65, 112],
    roof: [36, 37, 72],
    walk: [36, 36, 66],
  },
  {
    at: 19.5,
    top: [11, 11, 22],
    mid: [24, 26, 58],
    low: [62, 68, 140],
    wall: [62, 63, 104],
    shade: [38, 39, 72],
    roof: [22, 23, 46],
    walk: [19, 19, 36],
  },
  {
    at: 23,
    top: [8, 8, 11],
    mid: [14, 15, 32],
    low: [34, 38, 86],
    wall: [46, 47, 82],
    shade: [28, 29, 56],
    roof: [17, 18, 36],
    walk: [14, 14, 26],
  },
];
const mix = (a: Rgb, b: Rgb, k: number) =>
  `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(" ")})`;

/** The colors of sky, plaster and pavement at one hour, as custom properties. */
export function light(h: number) {
  const i = Math.max(
    0,
    Math.min(DAY.length - 2, DAY.findIndex((d) => d.at > h) - 1),
  );
  const [a, b] = [DAY[i], DAY[i + 1]];
  const k = Math.max(0, Math.min(1, (h - a.at) / (b.at - a.at)));
  const at = (key: Exclude<keyof Hour, "at">) => mix(a[key], b[key], k);
  return {
    "--top": at("top"),
    "--mid": at("mid"),
    "--low": at("low"),
    "--wall": at("wall"),
    "--shade": at("shade"),
    "--roof": at("roof"),
    "--walk": at("walk"),
    "--over": h >= 6.5 && h < 16.75 ? "#14142a" : "#f7f5ff",
  };
}
