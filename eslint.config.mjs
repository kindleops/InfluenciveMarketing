import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

/*
 * Baseline: the Next.js core-web-vitals and TypeScript rule sets
 * (Next 16 removed `next lint`; this is the supported flat config).
 * `npm run lint` fails on errors; warnings are reported for follow-up.
 */
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // The React Compiler rules in eslint-plugin-react-hooks assume the
    // compiler is enabled. This app does not enable it (next.config has no
    // reactCompiler), and its simulations deliberately read refs and set state
    // from effects driven by IntersectionObserver and timers. The classic
    // rules-of-hooks and exhaustive-deps rules stay as they are.
    files: ["**/*.{js,jsx,mjs,ts,tsx,mts,cts}"],
    rules: {
      "react-hooks/refs": "warn",
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/static-components": "warn",
    },
  },
  {
    // Domain tests and scripts are CommonJS by design (they load compiled output).
    files: ["**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  globalIgnores([
    ".next/**",
    ".open-next/**",
    ".wrangler/**",
    ".data/**",
    ".private-portfolio/**",
    "out/**",
    "build/**",
    "coverage/**",
    "test-results/**",
    "playwright-report/**",
    "next-env.d.ts",
    "cloudflare-env.d.ts",
  ]),
]);
