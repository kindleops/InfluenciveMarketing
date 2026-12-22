/** One email, as written. `worth`: how much it is worth to this reader, 0 to 1. `from`: not before this day. */
export type Letter = { subject: string; body: string; act?: string; worth: number; from?: number };

export type Year = {
  mark: string;
  name: string;
  color: string;
  /** Who she is, in a line. */
  who: string;
  /** She, he or they, for the sentences about the reader. */
  she: string;
  her: string;
  /** What answering a need is called: "ordered". */
  did: string;
  lead: string;
  /** What she does when it goes well, and how a sentence counts it. */
  act: { one: string; many: string; anyway: string };
  /** The switches, in this business's words. */
  say: { aimed: string; need: string };
  welcome: Letter;
  /** The letters that answer a need, in turn. */
  reminder: Letter[];
  /** The last one, before going quiet. */
  last: Letter;
  /** Days she needs something: `anyway` when she would have done it with no email at all. */
  needs: { day: number; anyway: boolean; letter?: Letter }[];
  /** What goes to everyone. */
  campaigns: Letter[];
  /** What suits her, in order. */
  aimed: Letter[];
};
