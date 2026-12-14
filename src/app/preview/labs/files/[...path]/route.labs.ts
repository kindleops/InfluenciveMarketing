import { notFound } from "next/navigation";
import { stage3Preview } from "@/server/env-guard";
import { hostedEnv } from "@/server/platform";

/* Serves labs-static/ to the LOCAL preview only. Route handlers do not run
   layouts, so this repeats both Labs gates: the Stage 3 preview switch, and
   a development server with no hosted environment. Anything else is a 404,
   and nothing outside labs-static/ can be read. */

const TYPES: Record<string, string> = {
  json: "application/json; charset=utf-8",
  webp: "image/webp",
  svg: "image/svg+xml",
  css: "text/css; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  zip: "application/zip",
  woff2: "font/woff2",
  png: "image/png",
  jpg: "image/jpeg",
};

export async function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  if (!stage3Preview() || process.env.NODE_ENV !== "development" || hostedEnv() !== null) notFound();
  const { path } = await ctx.params;
  if (!path.length || path.some((p) => !/^[A-Za-z0-9._-]+$/.test(p) || p.startsWith("."))) notFound();
  const ext = path[path.length - 1].split(".").pop() ?? "";
  const type = TYPES[ext];
  if (!type) notFound();
  const [{ readFile }, { join }] = await Promise.all([import("node:fs/promises"), import("node:path")]);
  try {
    const body = await readFile(join(process.cwd(), "labs-static", ...path));
    return new Response(new Uint8Array(body), {
      headers: { "content-type": type, "cache-control": "no-store", "x-robots-tag": "noindex", "x-content-type-options": "nosniff" },
    });
  } catch {
    notFound();
  }
}
