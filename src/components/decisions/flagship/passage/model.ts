/*
 * One supplier's bill on its way through a heating company (the business in
 * the page's film), and what the workflow does when the bill, or a system
 * it passes, is in trouble. Pure: the same bill and the same answers always
 * give the same passage.
 *
 * Three rules hold throughout: it stops at the first thing it can't settle
 * by itself, it asks one person one question, and it carries on from there
 * without repeating a step.
 */
export type Fault = "order" | "price" | "total" | "twice" | "down";
export type Faults = Record<Fault, boolean>;
export type Ask = "order" | "price" | "total";
export type Answers = Partial<Record<Ask, "yes" | "no">>;
export type StopId = "mail" | "read" | "orders" | "post" | "pay";

export const CLEAN: Faults = { order: false, price: false, total: false, twice: false, down: false };
export const BILL = { from: "Colby Supply", to: "Thistlerock Heating & Air", number: "7714", order: "3308", igniters: 152, motor: 412, raised: 489 };
export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
/** The bill's first two digits change places, the way a tired hand types them. */
export const swapped = (n: number) => Number(String(n).replace(/^(.)(.)/, "$2$1"));

export type Stop = { id: StopId; place: string; at: string; state: "done" | "asking" | "back" | "ahead"; mark: string; says: string };
export type Question = { id: Ask; who: string; text: string; yes: string; no: string };
export type Passage = {
  /** What is printed on the paper as it came. */
  printed: { motor: number; total: number };
  stops: Stop[];
  question: Question | null;
  /** People asked so far, the open question included. */
  asked: number;
  back: boolean;
  /** What is paid in the end. */
  amount: number;
};

export function pass(f: Faults, a: Answers): Passage {
  const motor = f.price ? BILL.raised : BILL.motor;
  const lines = BILL.igniters + motor;
  const printed = { motor, total: f.total ? swapped(lines) : lines };
  const amount = f.price && a.price === "no" ? BILL.igniters + BILL.motor : lines;
  const stops: Stop[] = [];
  let question: Question | null = null;
  let back = false;
  let asked = 0;
  const add = (s: Omit<Stop, "state">, state: Stop["state"] = "done") => stops.push(question || back ? { ...s, state: "ahead", mark: "", says: "", at: "" } : { ...s, state });
  /** Something only a person can settle. True once they have. */
  const settled = (q: Question) => {
    if (question || back) return true;
    asked++;
    const said = a[q.id];
    if (!said) question = q;
    return !!said;
  };

  add({ id: "mail", place: "Mailbox", at: "8:02 AM", mark: f.twice ? "First copy" : "New", says: f.twice ? "It came twice. The second copy is set aside, and nobody is asked." : "Taken from the email it came in." });

  const read = { id: "read" as const, place: "Reader", at: "8:02 AM" };
  if (f.total && !settled({ id: "total", who: "The office manager", text: `The lines add up to ${usd(lines)}. The bill says ${usd(printed.total)}. Which do we pay?`, yes: `${usd(lines)}, the lines`, no: "Send it back" })) stops.push({ ...read, state: "asking", mark: "Bad sum", says: "Read, added up, and stopped here." });
  else if (f.total && a.total === "no") {
    stops.push({ ...read, state: "back", mark: "Sent back", says: "Back to Colby Supply, with the sum that doesn’t add up." });
    back = true;
  } else add({ ...read, mark: usd(lines), says: f.total ? "The office manager chose the lines. It carried on from here." : "Every line read, and the total added up again." });

  const orders = { id: "orders" as const, place: "Orders", at: "8:02 AM" };
  if (f.order && !settled({ id: "order", who: "The parts counter", text: "No order number on this one. Is it the blower motor that came on Tuesday?", yes: "Yes, order 3308", no: "Not ours" })) stops.push({ ...orders, state: "asking", mark: "No order", says: "One open order looks right. It doesn’t guess." });
  else if (f.order && !back && !question && a.order === "no") {
    stops.push({ ...orders, state: "back", mark: "Sent back", says: "Back to Colby Supply: nobody here ordered it." });
    back = true;
  } else if (f.price && !settled({ id: "price", who: "The buyer", text: `The motor was ordered at ${usd(BILL.motor)} and billed at ${usd(BILL.raised)}. Pay the new price?`, yes: `Pay ${usd(BILL.raised)}`, no: `Pay ${usd(BILL.motor)}` })) stops.push({ ...orders, state: "asking", mark: "Price is up", says: `${usd(BILL.raised - BILL.motor)} more than the order says.` });
  else add({ ...orders, mark: "Order 3308", says: f.price ? (a.price === "no" ? "The buyer held the ordered price. Colby is told why." : "The buyer took the new price. It carried on from here.") : f.order ? "The parts counter knew it. It carried on from here." : "Matches what was ordered and what came." });

  add({ id: "post", place: "Accounting", at: f.down ? "8:17 AM" : "8:03 AM", mark: "Posted once", says: f.down ? "It was down. Tried at 8:03, 8:05, 8:09 and 8:17, then posted. Nobody is asked." : "Entered under its own key, so it can’t go in twice." });
  add({ id: "pay", place: "Bank", at: "January 14", mark: `Paid ${usd(amount)}`, says: "On the day it’s due. Paid once." });
  return { printed, stops, question, asked, back, amount };
}

/* ---- Which platform carries it --------------------------------------------------- */
export type Who = "ops" | "dev";
export type Pick = "zapier" | "make" | "n8n" | "code";
export const PLATFORMS: { id: Pick; name: string; good: string }[] = [
  { id: "zapier", name: "Zapier", good: "Quickest to start, with the largest catalog of apps." },
  { id: "make", name: "Make", good: "A visual builder with fine control over mapping and branches." },
  { id: "n8n", name: "n8n", good: "Self-hostable, with code inside a workflow when you need it." },
  { id: "code", name: "Code", good: "Tests, code review and no per-task pricing on the critical path." },
];
/** The same reasoning as the page's first question, from four facts. */
export function choose(runs: number, branching: boolean, ownCloud: boolean, who: Who): { pick: Pick; why: string } {
  if (ownCloud) return who === "dev" && runs >= 50000 ? { pick: "code", why: "The data stays in your cloud and the volume is high: code your developers own, in your own account." } : { pick: "n8n", why: "The data has to stay in your cloud, and n8n can be self-hosted there." };
  if (who === "dev" && (runs >= 50000 || branching)) return { pick: "code", why: "Your developers will maintain it, and at this volume or complexity a canvas gets hard to read and per-task pricing adds up." };
  if (runs >= 50000) return { pick: "n8n", why: "At this volume, per-task pricing becomes significant. n8n counts a whole run as one execution, not each step as a task." };
  if (branching) return { pick: "make", why: "Branches and retries you can see, maintained by the people who run the process." };
  return { pick: "zapier", why: "A straight line between a few apps, at a modest volume. The quickest to build and to hand over." };
}
