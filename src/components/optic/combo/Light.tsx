/*
 * The light of one hour on the wall and its paper, rendered for the three
 * layouts of the scene: beside the words, under them, and on a phone. The
 * morning is asked for early, after everything else, so that a jump to the
 * end of the page finds it there.
 */
const PHONE = "(max-width: 43.6875em)";
const UPRIGHT = "(max-width: 68.6875em), (max-aspect-ratio: 4/3)";
const at = (name: string) => `/optic/law-firms/${name}`;

export function Light({ hour, className, first }: { hour: "night" | "morning"; className: string; first?: boolean }) {
  return (
    <picture className={className}>
      <source media={PHONE} srcSet={at(`${hour}-phone.avif`)} type="image/avif" />
      <source media={PHONE} srcSet={at(`${hour}-phone.webp`)} type="image/webp" />
      <source media={UPRIGHT} srcSet={at(`${hour}-tall.avif`)} type="image/avif" />
      <source media={UPRIGHT} srcSet={at(`${hour}-tall.webp`)} type="image/webp" />
      <source srcSet={at(`${hour}.avif`)} type="image/avif" />
      <img src={at(`${hour}.webp`)} alt="" width={1900} height={1360} {...(first ? { fetchPriority: "high" } : hour === "morning" ? { fetchPriority: "low", decoding: "async" } : { loading: "lazy", decoding: "async" })} />
    </picture>
  );
}
