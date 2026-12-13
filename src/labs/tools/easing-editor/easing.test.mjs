/* MIT licence · Copyright (c) 2026 Ascervon
 * Self-test for easing.ts. Run from the repository root with Node 22.18 or later
 * (type stripping is on by default there; on older 22.x add --experimental-strip-types):
 *   node src/labs/tools/easing-editor/easing.test.mjs
 */
import { selfTest } from "./easing.ts";

const rows = selfTest();
let failed = 0;
for (const r of rows) {
  if (!r.ok) failed++;
  console.log(`${r.ok ? "ok  " : "FAIL"} ${r.name}  got ${r.got}  want ${r.want}`);
}
console.log(`${rows.length - failed}/${rows.length} checks passed`);
process.exit(failed ? 1 : 0);
