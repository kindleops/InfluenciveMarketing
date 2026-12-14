/* Builds the downloadable example: one ready-to-paste .tsx file that renders
   the component with the settings on the stage. It imports the component
   from where the shadcn CLI installs it (components/ascervon/<slug>/), the
   same path the clean-app verifier uses. */

export type ExampleSpec = {
  /** Component title, for the header comment. */
  title: string;
  slug: string;
  /** The exported component name, e.g. "OpticalGlass". The function is named <component>Example. */
  component: string;
  /** Import lines, written with the installed paths. Use `from(slug, file)` to build them. */
  imports: string[];
  /** Module-level code before the component (constants, example data). */
  before?: string;
  /** Lines at the top of the function body (hooks). */
  hooks?: string;
  /** The returned JSX. */
  jsx: string;
};

/** The installed module path for a file of an item. */
export const installed = (slug: string, file: string) => `@/components/ascervon/${slug}/${file}`;

const indent = (text: string, n: number) =>
  text
    .split("\n")
    .map((l) => (l ? " ".repeat(n) + l : l))
    .join("\n");

export function exampleFile(spec: ExampleSpec, settingsUrl: string): string {
  const lines = [
    `"use client";`,
    ``,
    `/*`,
    ` * ${spec.title}: example with the settings chosen in Ascervon Labs.`,
    ` * Settings: ${settingsUrl.replace(/\*\//g, "*%2F")}`,
    ` *`,
    ` * Install the component first, from its registry item file:`,
    ` *   npx shadcn@latest add ./${spec.slug}.json`,
    ` * then render this component on any page. Names and figures are example data.`,
    ` */`,
    ...spec.imports,
    ``,
  ];
  if (spec.before) lines.push(spec.before.trim(), ``);
  lines.push(`export default function ${spec.component}Example() {`);
  if (spec.hooks) lines.push(indent(spec.hooks.trim(), 2), ``);
  lines.push(`  return (`, indent(spec.jsx.trim(), 4), `  );`, `}`, ``);
  return lines.join("\n");
}

/** Hand the browser a text file to save. Returns false where that is not possible. */
export function saveText(filename: string, text: string, type = "text/plain"): boolean {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch {
    return false;
  }
}

/** A JS string literal for generated code. */
export const lit = (v: string) => JSON.stringify(v);

/** Data as a readable TypeScript literal: JSON, with plain identifier keys unquoted. */
export const literal = (v: unknown) => JSON.stringify(v, null, 2).replace(/^(\s*)"([A-Za-z_$][\w$]*)":/gm, "$1$2:");
