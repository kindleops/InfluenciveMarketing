/** One person's first message to the firm, as the new form takes it. */
export type Inquiry = { name: string; other: string; phone: string; when: "Morning" | "Afternoon" | "Evening"; matter: number };

export const WHEN = ["Morning", "Afternoon", "Evening"] as const;

/** The inquiry the page opens with. The people and the bakery are invented. */
export const FIRST: Inquiry = { name: "Ilinca Vorden", other: "Dellamarsh Bakery", phone: "(718) 555-0139", when: "Evening", matter: 0 };

export const lastFirst = (name: string) => {
  const w = name.trim().split(/\s+/);
  return w.length > 1 ? `${w[w.length - 1]}, ${w.slice(0, -1).join(" ")}` : name.trim();
};
