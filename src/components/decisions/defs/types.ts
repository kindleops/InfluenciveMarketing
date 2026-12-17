import type { StageScene } from "../stage/Stage";

/*
 * A page's demonstration, as its definition gives it: the account the film
 * is set in, the headline's quieter second line, and two or three scenes.
 * Every business named in a definition is fictional and appears nowhere
 * else on the site; its names stay inside the screens.
 */
export interface Demo {
  /** The h1's second, quieter line. */
  tagline: string;
  /** The account the film is set in. */
  identity?: { mark: string; name: string; line?: string; color?: string };
  /** The region's name for assistive technology. */
  label: string;
  scenes: StageScene[];
}
