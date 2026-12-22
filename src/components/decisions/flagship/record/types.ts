/*
 * One record, the four screens that read and change it, and the repository
 * under them. A world is one business's version: who holds a screen, what
 * each may see, and one rule in the code that somebody wants changed.
 */
export type Field = {
  key: string;
  name: string;
  value: string;
  /** The people whose screens are sent this field. */
  sees: string[];
};
export type File = {
  path: string;
  /** Why the owner would care that it exists. */
  why: string;
  lines: string[];
};
export type Test = { name: string; /** What it says when the rule breaks it. */ fails?: (n: number) => string };

export type World<S, A extends string> = {
  title: [string, string];
  lead: string;
  label: string;
  business: string;
  people: { id: string; name: string; at: string; /** One line of what this screen is never sent. */ never: string }[];
  start: S;
  act: (s: S, a: A) => S;
  /** Whose move it is, for a strip that shows one screen at a time. */
  turn: (s: S, rule: number) => string | null;
  record: { id: string; fields: (s: S, rule: number) => Field[]; last: (s: S) => string };
  rule: {
    /** Who asks, and what for, in their own words. */
    from: string;
    ask: string;
    path: string;
    name: string;
    constant: string;
    first: number;
    wanted: number;
    values: number[];
    show: (n: number) => string;
    /** The rest of the rule, before and after the exception is let in. */
    body: { before: string[]; after: string[] };
    tests: Test[];
    /** Which tests pass with the rule at this value. */
    passes: (n: number, excepted: boolean) => boolean[];
    except: string;
    shipped: (n: number) => string;
  };
  files: File[];
};
