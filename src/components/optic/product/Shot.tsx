import s from "./shot.module.css";

/*
 * The small product photographs inside the demonstrations: a bag of coffee
 * in a shop, a tin of tea in an email, a plumber's own pictures. They are
 * decoration inside a tool that says in words what is sold, so they carry no
 * alternative text. A picture fills the box it is given and is cropped by it;
 * `at` says which part stays in sight when the box is narrow.
 */

const SIZE = {
  "quenby-huila": [720, 840],
  "merrivane-earl-grey": [900, 354],
  "tervale-van": [1140, 400],
  "tervale-heater": [600, 280],
  "tervale-condenser": [360, 320],
  "tervale-sink": [640, 342],
  "tervale-valve": [368, 320],
  stoneware: [800, 500],
  "okenfold-low-ridge": [800, 500],
  "saltmere-jar": [800, 500],
  "trovella-frames": [800, 500],
  "trovella-pair": [800, 500],
  "wendle-boxes": [800, 500],
  "wendle-print": [800, 500],
  "rain-shell": [800, 500],
  pump: [800, 500],
  courthouse: [800, 500],
  "sitting-room": [800, 500],
  "house-dusk": [800, 500],
  "house-day": [800, 500],
  "row-houses": [800, 500],
  clinic: [800, 500],
} as const;

export type ShotId = keyof typeof SIZE;

export function Shot({ id, at }: { id: ShotId; at?: string }) {
  const [width, height] = SIZE[id];
  return (
    <picture className={s.shot}>
      <source type="image/avif" srcSet={`/optic/product/${id}.avif`} />
      <img src={`/optic/product/${id}.webp`} alt="" width={width} height={height} decoding="async" draggable={false} style={at ? { objectPosition: at } : undefined} />
    </picture>
  );
}
