/* The three photographs: file name and pixel size in each shape. Made in Blender from the studio's own marks (flagship/brand/marks.ts). */
export type Shot = { name: string; wide: [number, number]; tall: [number, number]; tallWhen: string };

/** An upright screen gets the tall picture and the tall layout. brand.module.css asks the same question. */
export const TALL = "(max-width: 53.6875em), (max-aspect-ratio: 1/1)";

export const FUNNEL: Shot = { name: "funnel", wide: [2000, 1182], tall: [1000, 1800], tallWhen: TALL };
export const WALL: Shot = { name: "wall", wide: [1920, 1134], tall: [873, 1134], tallWhen: "(max-width: 37.4375em)" };
export const PROGRAM: Shot = { name: "program", wide: [2000, 1182], tall: [1200, 1009], tallWhen: TALL };

/** Resolves once every picture in `el` can be painted, so a light never moves over a picture that is still arriving. */
export const developed = (el: Element) => Promise.allSettled([...el.querySelectorAll("img")].map((p) => p.decode()));
