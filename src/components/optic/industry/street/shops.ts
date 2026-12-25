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

/**
 * How much of each sun stands over the street at an hour: the low one of the
 * morning, the high one of noon, the low one of the evening (0 to 1).
 */
export function daylight(h: number): [morning: number, noon: number, evening: number] {
  const hill = (from: number, top: number, to: number) => {
    const k = h < top ? (h - from) / (top - from) : (to - h) / (to - top);
    const q = Math.max(0, Math.min(1, k));
    return Math.round(q * q * (3 - 2 * q) * 100) / 100;
  };
  return [hill(5.25, 7.5, 11), hill(6.5, 12.5, 18), hill(13.5, 16.75, 19)];
}
