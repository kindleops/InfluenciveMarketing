import { readFile } from "node:fs/promises";
import path from "node:path";
import { SHARE_IMAGE, abs } from "@/seo/site";

/*
 * The picture of the whole site when a link to it is shared: the home page's
 * sentence on its own sky, taken from the page itself. Pages with an object
 * of their own name another picture (src/seo/share.ts).
 */
export const alt = SHARE_IMAGE.alt;
export const size = { width: SHARE_IMAGE.width, height: SHARE_IMAGE.height };
export const contentType = "image/png";

const FILE = "/optic/share/home.png";

export default async function OpengraphImage() {
  try {
    const picture = await readFile(path.join(process.cwd(), "public", FILE));
    return new Response(new Uint8Array(picture), { headers: { "content-type": contentType } });
  } catch {
    // Where the files of the build cannot be read, the asset itself answers.
    return Response.redirect(abs(FILE), 307);
  }
}
