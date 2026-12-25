/*
 * Twelve inquiries, two people who can call, and the rule that decides who
 * gets one. Everything the instrument says is worked out here from the
 * twelve: nothing is looked up, estimated or rounded.
 *
 * The rule asks three things. Whoever meets all three is called today, in the
 * order they wrote. Whoever misses one is sent something useful. Whoever
 * misses two or more is politely declined. `buyer` is what the call would
 * have found, which is the one thing nobody knows at 9:30.
 */

/** 0 neither, 1 recommends, 2 decides. */
export type Say = 0 | 1 | 2;

export type Inquiry = {
  id: string;
  asked: string;
  from: string;
  people: number;
  say: Say;
  /** Asked about something Cindral does. */
  ours: boolean;
  /** Set for the five who would have bought: how the cost names one who was missed. */
  buyer?: string;
};

/** In the order they arrived. */
export const INQUIRIES: Inquiry[] = [
  { id: "student", asked: "Could I interview someone for my dissertation on shift work?", from: "Graduate student", people: 0, say: 0, ours: false },
  { id: "agency", asked: "We rank HR software on Google. Do you have ten minutes?", from: "Founder, marketing agency", people: 6, say: 2, ours: false },
  { id: "office", asked: "Our finance director wants both plants on one timesheet.", from: "Office manager, parts maker", people: 340, say: 1, ours: true, buyer: "a\u00a0finance director" },
  { id: "cafe", asked: "Can I plan shifts for eleven people?", from: "Owner, café", people: 11, say: 2, ours: true },
  { id: "job", asked: "Are you hiring in customer support?", from: "Job seeker", people: 0, say: 0, ours: false },
  { id: "bakery", asked: "We open a second bakery in March. How long is setup?", from: "HR director, bakery group", people: 240, say: 2, ours: true, buyer: "a\u00a0bakery group opening its second site" },
  { id: "rival", asked: "Could you send me the full price list?", from: "Product manager, HR software company", people: 90, say: 0, ours: true },
  { id: "hospital", asked: "Can three unions each keep their own overtime rule?", from: "Payroll manager, hospital group", people: 880, say: 1, ours: true, buyer: "a\u00a0hospital group with three unions" },
  { id: "germany", asked: "Do you run payroll in Germany?", from: "HR manager, engineering firm", people: 1200, say: 1, ours: false },
  { id: "courier", asked: "We go from 160 people to 260 by summer. Will it keep up?", from: "General manager, courier company", people: 160, say: 2, ours: true, buyer: "a\u00a0growing courier" },
  { id: "food", asked: "Can supervisors approve shift swaps from a phone?", from: "Operations director, food distributor", people: 640, say: 2, ours: true, buyer: "a\u00a0food distributor with 640 people" },
  { id: "october", asked: "We signed with someone in October. How do you compare?", from: "HR director, retailer", people: 450, say: 2, ours: true },
];

export type Rule = { size: 0 | 50 | 200 | 500; say: Say; ours: boolean };

/** `more` is what a narrow screen leaves to the ear. */
export const SIZES: { value: Rule["size"]; label: string; more?: string }[] = [
  { value: 0, label: "Any" },
  { value: 50, label: "50", more: "or more" },
  { value: 200, label: "200", more: "or more" },
  { value: 500, label: "500", more: "or more" },
];
export const SAYS: { value: Say; label: string; more?: string }[] = [
  { value: 0, label: "Anyone" },
  { value: 1, label: "Recommends", more: "or decides" },
  { value: 2, label: "Decides" },
];
export const TOPICS: { value: boolean; label: string; more?: string }[] = [
  { value: false, label: "Anything" },
  { value: true, label: "What Cindral does" },
];

/** No rule, then one more thing agreed at a time, down to the rule the instrument rests on. */
export const STEPS: Rule[] = [
  { size: 0, say: 0, ours: false },
  { size: 0, say: 0, ours: true },
  { size: 0, say: 1, ours: true },
  { size: 200, say: 1, ours: true },
];

export const FATES = ["called", "useful", "declined"] as const;
export type Fate = (typeof FATES)[number];

const misses = (q: Inquiry, r: Rule) => Number(q.people < r.size) + Number(q.say < r.say) + Number(r.ours && !q.ours);
const fate = (q: Inquiry, r: Rule): Fate => FATES[Math.min(misses(q, r), 2)];

const CALLERS = 2;
const FIRST = 9 * 60 + 30;
const EACH = 30 + 10;
/** When the nth call starts, counting from 0. */
const startOf = (n: number) => {
  const m = FIRST + Math.floor(n / CALLERS) * EACH;
  return `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")}`;
};

export type Placed = Inquiry & { fate: Fate; at?: string };

/** The twelve under a rule: called first, in the order they wrote, then the useful, then the declined. */
export function place(r: Rule): Placed[] {
  let n = 0;
  const all = INQUIRIES.map((q): Placed => {
    const f = fate(q, r);
    return { ...q, fate: f, at: f === "called" ? startOf(n++) : undefined };
  });
  return FATES.flatMap((f) => all.filter((q) => q.fate === f));
}

/** The rule in one line, part by part, for a pane that is folded. `more` is what the narrowest screens leave out. */
export const inShort = (r: Rule): { text: string; more?: string }[] => [
  r.size ? { text: String(r.size), more: " or more" } : { text: "Any size" },
  { text: ["anyone", "recommends", "decides"][r.say] },
  { text: r.ours ? "what Cindral does" : "anything" },
];

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const Word = (n: number) => WORDS[n][0].toUpperCase() + WORDS[n].slice(1);

/** What the rule costs, counted and then said. */
export function cost(r: Rule) {
  const all = place(r);
  const buyers = (f: Fate) => all.filter((q) => q.fate === f && q.buyer);
  const calls = all.filter((q) => q.fate === "called").length;
  const [reached, guided, declined] = FATES.map(buyers);
  const nowhere = calls - reached.length;
  const last = reached.at(-1)!.at!;
  const total = INQUIRIES.filter((q) => q.buyer).length;

  const called = reached.length === 1 ? `One buyer is called at ${last}` : `${reached.length === total ? `All ${WORDS[total]}` : Word(reached.length)} buyers are called ${last === startOf(0) ? "at" : "by"} ${last}`;
  const price = [
    nowhere ? `${WORDS[nowhere]} ${nowhere === 1 ? "call goes" : "calls go"} nowhere` : !declined.length && "no call is wasted",
    guided.length === 1 ? `${guided[0].buyer} gets a guide` : guided.length > 1 && `${WORDS[guided.length]} more get a guide`,
    declined.length > 0 && `you turn away ${declined.map((q) => q.buyer).join(" and ")}`,
  ].filter((t): t is string => Boolean(t));
  const [first, ...rest] = [price.length > 1 ? `${price.slice(0, -1).join(", ")} and ${price.at(-1)}` : price[0]].join("");
  const said = [`${called}.`, `${first.toUpperCase()}${rest.join("")}.`];
  return { calls, reached: reached.length, nowhere, last, guided: guided.map((q) => q.id), declined: declined.map((q) => q.id), said, text: said.join(" ") };
}

/** The two sentences that take the most room, told by the longer second one: the room is kept, so nothing moves when they change. */
export const LONGEST = SIZES.flatMap((a) => SAYS.flatMap((b) => TOPICS.map((c) => cost({ size: a.value, say: b.value, ours: c.value }).said)))
  .reduce((a, b) => (b[1].length > a[1].length ? b : a))
  .join("\n");
