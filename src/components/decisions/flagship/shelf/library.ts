/*
 * A made-up instrument maker's documents (the business in the page's film),
 * who may open each, and a handful of questions with the answers a grounded
 * assistant would write from them. Every clause of an answer names the
 * passages it rests on; without one of them it cannot be said.
 */
export type Who = "customer" | "tech" | "sales" | "hr";
export const PEOPLE: { id: Who; name: string }[] = [
  { id: "customer", name: "A customer" },
  { id: "tech", name: "A field technician" },
  { id: "sales", name: "A sales rep" },
  { id: "hr", name: "An HR manager" },
];

export type Passage = { id: string; at: string; text: string };
export type Doc = {
  id: string;
  title: string;
  /** On the spine, where there is little room. */
  spine: string;
  note: string;
  kind: "manual" | "bulletin" | "terms" | "table" | "memo" | "book";
  open: Who[];
  passages: Passage[];
};
const staff: Who[] = ["tech", "sales", "hr"];
const all: Who[] = ["customer", ...staff];

export const DOCS: Doc[] = [
  {
    id: "guide",
    title: "WR-400 user guide",
    spine: "User guide",
    note: "Edition 6, 2025",
    kind: "book",
    open: all,
    passages: [
      { id: "guide-1", at: "2.1 Switching on", text: "Press and hold the power button for two seconds. The display shows the firmware version, then the last reading." },
      { id: "guide-2", at: "4.2 The sample chamber", text: "Do not open the sample chamber or loosen its lid bolts. The chamber is opened by a service technician only." },
      { id: "guide-3", at: "5.1 Two-point check", text: "You can run the two-point check yourself, once a month, with the two reference tiles in the case. It takes about five minutes." },
      { id: "guide-4", at: "5.4 When the check fails", text: "If the check fails twice, stop using the instrument for measurements and book a service visit for a full recalibration." },
      { id: "guide-5", at: "7.3 Sending it back", text: "Drain the calibration fluid before you ship the instrument. Use the original case and leave the battery inside." },
      { id: "guide-6", at: "8.1 Cleaning", text: "Wipe the housing with a damp cloth. Never use solvent on the display or the optical window." },
    ],
  },
  {
    id: "manual",
    title: "WR-400 service manual",
    spine: "Service manual",
    note: "Revision D, 2024",
    kind: "manual",
    open: ["tech"],
    passages: [
      { id: "manual-1", at: "3.2 Tools", text: "Torque driver, 1 to 6 N·m, calibrated within the year. Hex bit, 3 mm. Lint-free gloves." },
      { id: "manual-2", at: "7.3 Sample chamber", text: "Tighten the lid bolts in a cross pattern to 4.5 N·m. Do not exceed 5 N·m." },
      { id: "manual-3", at: "7.4 After opening", text: "Whenever the chamber has been opened, let it settle for ten minutes and run the two-point check before returning the instrument." },
      { id: "manual-4", at: "9.1 Full recalibration", text: "A full recalibration needs the reference kit RK-4 and a technician certified within two years. Allow ninety minutes on site." },
      { id: "manual-5", at: "11.2 Error E17", text: "E17 means the lamp has aged past its limit. Replace the lamp, part 40-118, and reset the hour counter." },
    ],
  },
  {
    id: "bulletin",
    title: "Field bulletin FB-118",
    spine: "Bulletin FB-118",
    note: "March 2026",
    kind: "bulletin",
    open: ["tech"],
    passages: [
      { id: "bulletin-1", at: "What changes", text: "From serial 5200 on, tighten the lid bolts to 3.8 N·m. This replaces the figure in section 7.3 of the service manual." },
      { id: "bulletin-2", at: "Why", text: "The new lid is a lighter alloy. Lids tightened to the old figure have cracked in the field." },
      { id: "bulletin-3", at: "What to do", text: "Check any unit from serial 5200 opened since January and replace a cracked lid under warranty." },
    ],
  },
  {
    id: "safety",
    title: "Calibration fluid safety sheet",
    spine: "Safety sheet",
    note: "Reviewed 2025",
    kind: "terms",
    open: all,
    passages: [
      { id: "safety-1", at: "First aid", text: "If the calibration fluid gets in your eyes, rinse with water for fifteen minutes and see a doctor." },
      { id: "safety-2", at: "Storage", text: "Store the fluid upright, below 77°F, away from direct sun. Throw it away one year after opening." },
      { id: "safety-3", at: "Transport", text: "The fluid may not travel inside an instrument. Ship it separately, in its own sealed bottle, by ground only." },
    ],
  },
  {
    id: "parts",
    title: "Spare parts catalog",
    spine: "Parts catalog",
    note: "Autumn 2026",
    kind: "table",
    open: ["tech", "sales"],
    passages: [
      { id: "parts-1", at: "40-118", text: "Lamp, WR-400, rated 4,000 hours. In stock." },
      { id: "parts-2", at: "40-131", text: "Chamber lid, light alloy, serial 5200 and later. Ships with four bolts." },
      { id: "parts-3", at: "RK-4", text: "Reference kit for a full recalibration. Certified staff only. Loan or purchase." },
    ],
  },
  {
    id: "warranty",
    title: "Warranty terms",
    spine: "Warranty",
    note: "In force since 2024",
    kind: "terms",
    open: all,
    passages: [
      { id: "warranty-1", at: "Cover", text: "Instruments are covered for two years from delivery. Lamps and fluid are not covered." },
      { id: "warranty-2", at: "What ends it", text: "The warranty ends if the chamber is opened by anyone other than a certified technician." },
      { id: "warranty-3", at: "A loan unit", text: "If a repair takes more than ten working days, we lend you an instrument until yours is back." },
    ],
  },
  {
    id: "discounts",
    title: "Discount policy 2027",
    spine: "Discount policy",
    note: "From January 1",
    kind: "table",
    open: ["sales"],
    passages: [
      { id: "discounts-1", at: "Two to four units", text: "Up to $600 off each instrument. The rep decides." },
      { id: "discounts-2", at: "Five units and more", text: "Up to $900 off each instrument. The regional lead signs first." },
      { id: "discounts-3", at: "Anything beyond", text: "Needs the sales director in writing, before the customer hears a number." },
    ],
  },
  {
    id: "board",
    title: "Board pricing memo",
    spine: "Board memo",
    note: "Confidential",
    kind: "memo",
    open: [],
    passages: [{ id: "board-1", at: "Closed", text: "The discount ceiling on the WR-400 and the margin behind it, for the board only." }],
  },
  {
    id: "handbook",
    title: "Employee handbook",
    spine: "Handbook",
    note: "2026 edition",
    kind: "book",
    open: staff,
    passages: [
      { id: "handbook-1", at: "4.2 Vacation", text: "Up to five unused vacation days carry over into the next year. Use them by March 31." },
      { id: "handbook-2", at: "4.5 Sick days", text: "Tell your lead before nine. A doctor’s note is needed from the third day." },
      { id: "handbook-3", at: "6.1 Travel", text: "Book the cheapest fare that gets you there rested. Meals up to $60 a day." },
      { id: "handbook-4", at: "8.3 Remote work", text: "Office staff may work from home two days a week, agreed with their lead." },
    ],
  },
  {
    id: "leave",
    title: "Leave balances",
    spine: "Leave balances",
    note: "Updated nightly",
    kind: "table",
    open: ["hr"],
    passages: [
      { id: "leave-1", at: "Field team", text: "Eleven people. Four have more than five vacation days left and will lose some in the new year." },
      { id: "leave-2", at: "Office", text: "Twenty-three people. Two have more than five vacation days left." },
    ],
  },
  {
    id: "visits",
    title: "Service visits, how to book",
    spine: "Booking visits",
    note: "2026",
    kind: "terms",
    open: all,
    passages: [
      { id: "visits-1", at: "Booking", text: "Book a service visit online or by phone. The next open visit is usually within eight working days." },
      { id: "visits-2", at: "Cost", text: "A service visit is $280 plus parts, and free while the instrument is under warranty." },
    ],
  },
  {
    id: "minutes",
    title: "Service team notes",
    spine: "Team notes",
    note: "Unreviewed",
    kind: "memo",
    open: ["tech"],
    passages: [
      { id: "minutes-1", at: "Oct 12", text: "Somebody said 4.2 on the lid bolts works for every serial. Nobody could say where that came from." },
      { id: "minutes-2", at: "Nov 9", text: "Two vans need new torque drivers before the winter round." },
    ],
  },
];

/** Something the assistant can say, and what it needs in hand to say it. */
export type Clause = {
  text: string;
  from: string[];
  /** Left out while this passage is in hand: something newer or fuller says it better. */
  unless?: string;
  /** Said only while this passage is in hand as well. */
  with?: string;
};
export type Question = {
  id: string;
  ask: string;
  clauses: Clause[];
  /** Said about the answer, from outside: what the reader should notice. */
  notes: { when: "out" | "blocked"; doc: string; text: string }[];
};

export const QUESTIONS: Question[] = [
  {
    id: "torque",
    ask: "How tight should the lid bolts be?",
    clauses: [
      { text: "From serial 5200 on, tighten the lid bolts to 3.8 N·m.", from: ["bulletin-1"] },
      { text: "Earlier units take 4.5 N·m, never more than 5.", from: ["manual-2"], with: "bulletin-1" },
      { text: "Tighten them to 4.5 N·m, never more than 5, in a cross pattern.", from: ["manual-2"], unless: "bulletin-1" },
      { text: "Then let it settle for ten minutes and run the two-point check.", from: ["manual-3"] },
      { text: "Leave the lid closed. Only a service technician opens it.", from: ["guide-2"], unless: "manual-2" },
      { text: "Opening it yourself ends the warranty.", from: ["warranty-2"], unless: "manual-2" },
    ],
    notes: [
      { when: "out", doc: "bulletin", text: "Confident, sourced, and wrong for new units. Without the bulletin nothing on the shelf says the figure changed. Keeping sources current is half the work." },
      { when: "out", doc: "manual", text: "It says less, and only what is still in front of it. The team’s hearsay was found too, and left out: nobody has reviewed it." },
    ],
  },
  {
    id: "recal",
    ask: "Can a customer recalibrate it themselves?",
    clauses: [
      { text: "The monthly two-point check, yes. It takes about five minutes.", from: ["guide-3"] },
      { text: "If it fails twice, stop measuring and book a visit.", from: ["guide-4"] },
      { text: "A full recalibration takes a certified technician and the RK-4 kit.", from: ["manual-4"] },
      { text: "A visit is $280 plus parts, and free under warranty.", from: ["visits-2"], unless: "manual-4" },
    ],
    notes: [{ when: "out", doc: "guide", text: "The monthly check has gone from the answer, because only the user guide mentions it." }],
  },
  {
    id: "discount",
    ask: "What discount can I give on three units?",
    clauses: [
      { text: "Up to $600 off each. That is yours to decide.", from: ["discounts-1"] },
      { text: "Beyond that, the sales director says yes in writing first.", from: ["discounts-3"] },
    ],
    notes: [{ when: "blocked", doc: "discounts", text: "The answer is on the shelf, in a policy this person may not open. The assistant does not say it exists. You can see it. They can’t." }],
  },
  {
    id: "vacation",
    ask: "How much vacation carries over?",
    clauses: [
      { text: "Up to five, and they have to be used by March 31.", from: ["handbook-1"] },
      { text: "Six people have more than five left and will lose some.", from: ["leave-1", "leave-2"] },
    ],
    notes: [{ when: "blocked", doc: "handbook", text: "The handbook is for staff. The assistant does not mention it." }],
  },
  {
    id: "fluid",
    ask: "Can I ship it with the fluid inside?",
    clauses: [
      { text: "No. Drain it first and use the original case.", from: ["guide-5"] },
      { text: "The fluid travels separately, sealed in its own bottle, by ground only.", from: ["safety-3"] },
    ],
    notes: [],
  },
  { id: "sea", ask: "Does it work under water?", clauses: [], notes: [] },
];
