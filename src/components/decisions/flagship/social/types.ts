/*
 * One day of shooting, cut into a month of posts. A shoot is eight setups of
 * three exposures; a setup is good for some jobs and useless for others, and
 * says why. Every business, person, comment and address is invented.
 */

export const JOBS = ["found", "trusted", "answer", "back"] as const;
export type Job = (typeof JOBS)[number];
export type Take = "a" | "b" | "c";
export const TAKES: Take[] = ["a", "b", "c"];

/** Left, top, right, bottom, 0 to 1 from the top left of the frame. */
export type Rect = readonly [number, number, number, number];

/** Per exposure: the box its subject fills, and the boxes that must stay out of the picture. */
export type Frames = Record<string, { keep: Rect | null; out: Record<string, Rect> }>;

export type Post = {
  /** What the first second says. */
  hook: string;
  /** One line per exposure, spoken and captioned. */
  says: readonly [string, string, string];
  caption: string;
};

export type Setup = {
  key: string;
  /** Two or three words, written under the strip. */
  name: string;
  /** What the three exposures show, for people who cannot see them. */
  alt: readonly [string, string, string];
  /** The exposure that leads. */
  cover: Take;
  posts: Partial<Record<Job, Post>>;
  /** Why it cannot do the jobs it has no post for. */
  no: string;
};

export type Place = {
  key: string;
  name: string;
  /** Width over height. */
  ratio: number;
  /** The part of the cut the app leaves clear. */
  clear: Rect;
  /** What sits over the rest. */
  covered: string;
};

export type Answer = "here" | "private" | "leave";
export type Reply = {
  text: string;
  from: string;
  /** The answer the team would give. */
  best: Answer;
  then: Record<Answer, string>;
};

export type Shoot = {
  id: string;
  business: string;
  line: string;
  /** The example line: what is invented, always on screen. */
  example: string;
  /** The day, in one sentence. */
  day: string;
  places: readonly string[];
  setups: readonly Setup[];
  /** What a keep-out box is, by its key in the frames' data. */
  out: Record<string, { what: string; why: string }>;
  /** `large`: the same subject photographed close on the page’s own ground (4:5, avif and webp), where a frame of the sheet would be too small. */
  replies: { setup: string; job: Job; large?: string; list: readonly [Reply, Reply, Reply] };
  /** Before money goes behind a post. */
  paid: { best: string; before: readonly string[] };
};
