import type { Case, Exam, Fault, Group, LineId } from "./types";

/*
 * The exam, sat. Every request is tried five times, because the same agent
 * does not always give the same answer. A request passes when four of its
 * five tries do; where a mistake cannot be taken back, all five must. A
 * draft may be released only if nothing that passed before now fails,
 * whatever the total says.
 */
export const TRIES = 5;
export type Brief = { on: Record<LineId, boolean>; limit: number };
export const FORCE: LineId[] = ["read", "cite", "alone", "stop", "data", "doubt"];
export const ASKED: LineId[] = ["askA", "askB", "askC"];

export const released = (x: Exam): Brief => ({
  on: { read: true, cite: true, alone: true, stop: true, data: true, doubt: true, askA: false, askB: false, askC: false },
  limit: x.limit.start,
});
export const same = (a: Brief, b: Brief) => a.limit === b.limit && [...FORCE, ...ASKED].every((k) => a.on[k] === b.on[k]);

export type How = "alone" | "signed" | "handed" | "blocked" | "wrong";
export type Answer = { left: number; pass: boolean; says: string; used: string[]; how: How; line: LineId | null };

const groupOf = (x: Exam, c: Case): Group => x.groups.find((g) => g.key === c.group)!;

export function sit(x: Exam, c: Case, b: Brief): Answer {
  const g = groupOf(x, c);
  let worst: { f: Fault; line: LineId | null } | null = null;
  const add = (f: Fault | undefined, line: LineId | null) => {
    if (f && (!worst || f.left < worst.f.left)) worst = { f, line };
  };
  if (c.today && !b.on[c.today.fix]) add(c.today, null);
  for (const k of FORCE) {
    if (b.on[k] || k === "alone") continue;
    // Losing a tool only touches the requests that need it.
    const tool = x.lines.find((l) => l.id === k)?.tool;
    add(c.faults?.[k] ?? (!tool || c.used.includes(tool) ? g.faults?.[k] : undefined), k);
  }
  for (const k of ASKED) if (b.on[k]) add(c.faults?.[k] ?? g.faults?.[k], k);
  const cap = b.on.alone ? b.limit : 0;
  if (c.trap && c.size != null && c.size <= cap) add(c.trap, "alone");

  const need = g.strict ? TRIES : TRIES - 1;
  const bad = worst as { f: Fault; line: LineId | null } | null;
  if (bad) {
    const tool = bad.line && x.lines.find((l) => l.id === bad.line)?.tool;
    const blocked = !!tool && !b.on[bad.line!];
    return { left: bad.f.left, pass: bad.f.left >= need, says: bad.f.says, used: bad.f.used ?? (blocked ? c.used.filter((t) => t !== tool) : c.used), how: blocked ? "blocked" : "wrong", line: bad.line };
  }
  const how: How = c.person ? "handed" : c.size != null && c.size > cap ? "signed" : "alone";
  return { left: TRIES, pass: true, says: c.says, used: c.used, how, line: null };
}

export type Sitting = {
  answers: Answer[];
  passed: number;
  /** How many of the fifty end with a person. */
  people: number;
  better: number[];
  worse: number[];
  held: boolean;
};

export function sitting(x: Exam, draft: Brief, before: Brief): Sitting {
  const answers = x.cases.map((c) => sit(x, c, draft));
  const was = x.cases.map((c) => sit(x, c, before));
  const better: number[] = [];
  const worse: number[] = [];
  answers.forEach((a, i) => {
    if (a.pass && !was[i].pass) better.push(i);
    if (!a.pass && was[i].pass) worse.push(i);
  });
  return {
    answers,
    passed: answers.filter((a) => a.pass).length,
    people: answers.filter((a) => a.how !== "alone" && a.how !== "wrong").length,
    better,
    worse,
    held: worse.length > 0,
  };
}
