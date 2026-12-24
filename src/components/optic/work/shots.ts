import type { WorkItem } from "@/content/work";

/** One capture, as the page needs it: its file and the words that stand in for it. */
export type Picture = { src: string; alt: string };

/** Finds a capture in the content entry by its file name, so no path or alt text is typed twice. */
export const shotOf =
  (item: WorkItem) =>
  (name: string): Picture => {
    const x = item.shots?.find((k) => k.src.endsWith(`/${name}.webp`));
    if (!x) throw new Error(`The ${item.slug} entry has no capture called ${name}.`);
    return { src: x.src, alt: x.alt };
  };
