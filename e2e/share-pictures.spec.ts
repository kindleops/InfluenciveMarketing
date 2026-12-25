import { expect, test } from "@playwright/test";

// What somebody sees when a link to a page is sent to them: a picture that is there, and in most cases the page's own.
test("every shared link shows a picture that exists", async ({ request }) => {
  test.setTimeout(300_000);
  const paths = [...(await (await request.get("/sitemap.xml")).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const pictures = new Map<string, string>();
  const problems: string[] = [];
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const at = (key: string) => html.match(new RegExp(`<meta (?:property|name)="${key}" content="([^"]*)"`))?.[1];
    const [shared, card] = [at("og:image"), at("twitter:image")];
    if (!shared || !card) problems.push(`${path}: no picture`);
    for (const url of [shared, card]) if (url) pictures.set(new URL(url).pathname, path);
    if (!at("og:image:alt")) problems.push(`${path}: the picture is not described`);
  }
  expect(pictures.size).toBeGreaterThan(50);
  for (const [picture, path] of pictures) {
    const answer = await request.get(picture);
    if (answer.status() !== 200 || !answer.headers()["content-type"]?.startsWith("image/")) problems.push(`${path}: ${picture} answers ${answer.status()}`);
  }
  expect(problems).toEqual([]);
});
