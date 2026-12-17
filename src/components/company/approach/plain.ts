import type { Stage } from "@/content/process";

/*
 * The process content (content/process.ts) is shared with the homepage and
 * the consultant's knowledge. A few of its lines read as a promise of how
 * often work happens ("weekly increments", "every week", "Monthly review");
 * the company pages make no cadence commitments, so these pages show the
 * same stages with those words dropped. The content file is unchanged.
 */
const DROP: [RegExp, string][] = [
  [/, shipped in weekly increments with /, ", shipped with "],
  [/, every week\.$/, "."],
  [/^Monthly review$/, "Regular review"],
];

const clean = (t: string) => DROP.reduce((x, [a, b]) => x.replace(a, b), t);

export function plainStage(s: Stage): Stage {
  return { ...s, line: clean(s.line), detail: clean(s.detail), outputs: s.outputs.map(clean) };
}
