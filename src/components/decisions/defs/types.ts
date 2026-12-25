import type { StageScene } from "../stage/Stage";

/*
 * A page's demonstration, as its definition gives it: the account the film
 * is set in, what it shows in one line, and two or three scenes.
 * Every business named in a definition is fictional and appears nowhere
 * else on the site; its names stay inside the screens.
 */
export interface Demo {
  /** What the film shows: the heading of its room. */
  film: string;
  /** The account the film is set in. */
  identity?: { mark: string; name: string; line?: string; color?: string };
  /** The region's name for assistive technology. */
  label: string;
  scenes: StageScene[];
}
