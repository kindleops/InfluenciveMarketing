/*
 * A second look at the object a page opens on, for its room of problems
 * (rooms.tsx, set="picture"): public/optic/details/<slug>. The camera has
 * moved in; it is never the first picture enlarged. `at` is the part that has
 * to stay in the frame.
 */
export const DETAILS: Record<string, { alt: string; at?: string }> = {
  ecommerce: { alt: "The shop’s peach tag, tied around the neck of the Tide vase. Behind it, the teal glaze and the open carton.", at: "20% 44%" },
  healthcare: { alt: "The intake form from the patient’s side. The front desk is ticked in peach, and the pen rests beside the empty box for an ad platform.", at: "36% 50%" },
};
