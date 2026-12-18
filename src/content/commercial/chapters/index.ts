import type { ChapterSet } from "./types";
import { chaptersPilot } from "./chapters-pilot";
import { chaptersB } from "./chapters-b";

/*
 * Chapters by combo page ("service/industry"). A page with an entry here
 * shows its case in chapters; a page without one keeps the editorial and
 * measure block. A new batch adds a file, one import and one spread line.
 */
export const CHAPTERS: ChapterSet = {
  ...chaptersPilot,
  ...chaptersB,
};

export type { Chapter, ChapterSet, Visual, VisualType } from "./types";
