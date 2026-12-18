import type { ChapterSet } from "./types";
import { chaptersPilot } from "./chapters-pilot";
import { chaptersA } from "./chapters-a";

/*
 * Chapters by combo page ("service/industry"). A page with an entry here
 * shows its case in chapters; a page without one keeps the editorial and
 * measure block. A new batch adds a file, one import and one spread line.
 */
export const CHAPTERS: ChapterSet = {
  ...chaptersPilot,
  ...chaptersA,
};

export type { Chapter, ChapterSet, Visual, VisualType } from "./types";
