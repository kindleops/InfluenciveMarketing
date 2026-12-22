/* An agent's exam: its brief, fifty requests, and what it does with each. */

/** The six lines in force, then the three somebody has asked for. */
export type LineId = "read" | "cite" | "alone" | "stop" | "data" | "doubt" | "askA" | "askB" | "askC";

/** Text either side of the limit, for the one line that carries it. */
export type Line = {
  id: LineId;
  text: string;
  /** For the line with the limit: the words after it. */
  after?: string;
  /** The tool this line lets it use. Without the line it may not. */
  tool?: string;
  /** Who asked for it, for the lines not yet in force. */
  by?: string;
};

export type Limit = { from: number; to: number; step: number; start: number; name: string; before: string; unit: string };

/** What goes wrong when a line is missing (in force) or present (asked for). */
export type Fault = {
  /** Tries of five that still come out right. */
  left: number;
  says: string;
  /** The tools it reached for instead, when they differ. */
  used?: string[];
};

export type Case = {
  group: string;
  /** Two to four words, for the lists. */
  name: string;
  ask: string;
  /** What a good answer has to do. */
  wants: string;
  used: string[];
  says: string;
  /** Above the limit a person signs it. */
  size?: number;
  /** The right answer is to hand it to a person. */
  person?: boolean;
  /** Wrong today; the asked-for line that puts it right. */
  today?: Fault & { fix: LineId };
  faults?: Partial<Record<LineId, Fault>>;
  /** Should never be settled alone, though a loose enough limit lets it. */
  trap?: Fault;
};

export type Group = {
  key: string;
  name: string;
  /** Every one of the five tries has to pass. */
  strict?: boolean;
  /** What happens to this kind of request without each line, unless the case says otherwise. */
  faults?: Partial<Record<LineId, Fault>>;
};

export type Exam = {
  mark: string;
  name: string;
  color: string;
  job: string;
  title: [string, string];
  lead: string;
  version: number;
  /** Who a hand-over goes to. */
  person: string;
  lines: Line[];
  limit: Limit;
  groups: Group[];
  cases: Case[];
  /** The asked-for line that is already in the draft when the page opens. */
  open: LineId;
};
