/*
 * The concierge desk at Wrenmoor House (fictional). A guest's message is read
 * for what she is asking; the system drafts an arrangement from what the house
 * already knows (her guest card, the room plan, the kitchen's notes) and hands
 * it to the person who decides. Nothing reaches the guest until that person
 * confirms. Anything the reader does not recognise goes to a person unread by
 * the system, with no draft. Deterministic; example data only.
 */

export type Kind = "table" | "car" | "flowers" | "picnic" | "late" | "spa" | "unknown";
export type Status = "awaiting" | "confirmed" | "declined";

export type Arrangement = {
  id: string;
  kind: Kind;
  title: string;
  when: string;
  /** Who decides. Roles, not names. */
  confirmer: string;
  /** What the system checked and prepared. */
  prepared: string[];
  /** A conflict or judgement the person must make. */
  question?: string;
  reply: string;
  status: Status;
  at: string;
};

export type Message = { from: "guest" | "house"; text: string; at: string };

/** What the house already knows about this guest (from her guest card). */
export const GUEST = {
  name: "Mrs E. Hart",
  room: "304",
  stay: "Fri 12 to Sun 14 March",
  diet: "no shellfish",
  occasion: "wedding anniversary on Saturday",
};

const DAY_WORDS: [RegExp, string][] = [
  [/\btonight\b/, "Friday"],
  [/\btomorrow\b/, "Saturday"],
  [/\bfri(day)?\b/, "Friday"],
  [/\bsat(urday)?\b/, "Saturday"],
  [/\bsun(day)?\b/, "Sunday"],
];
const NUM_WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, noon: 12 };

function findDay(t: string, fallback: string) {
  for (const [re, d] of DAY_WORDS) if (re.test(t)) return d;
  return fallback;
}

function findTime(t: string, fallback: string, evening = false) {
  const m = t.match(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\b/);
  let h: number | null = null;
  let min = 0;
  if (m && Number(m[1]) <= 24) {
    h = Number(m[1]);
    min = m[2] ? Number(m[2]) : 0;
    if (m[3] === "pm" && h < 12) h += 12;
    if (!m[3] && evening && h < 12) h += 12;
  } else {
    const w = t.match(/\b(half past |quarter past |quarter to )?(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon)\b/);
    if (w) {
      h = NUM_WORDS[w[2]];
      if (w[1]?.startsWith("half")) min = 30;
      if (w[1]?.startsWith("quarter past")) min = 15;
      if (w[1]?.startsWith("quarter to")) { h -= 1; min = 45; }
      if (evening && h < 12) h += 12;
    }
  }
  if (h === null) return fallback;
  return `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}`;
}

export function draft(text: string, at: string): Arrangement {
  const t = text.toLowerCase();
  const id = `${at}|${t.slice(0, 32)}`;
  const base = { id, at, status: "awaiting" as Status };

  if (/\b(table|dinner|restaurant|supper|eat out|anniversary)\b/.test(t)) {
    const day = findDay(t, "Saturday");
    const time = findTime(t, "20:00", true);
    return {
      ...base,
      kind: "table",
      title: "A table for two in town",
      when: `${day} ${time}`,
      confirmer: "Concierge",
      prepared: [
        `Two restaurants within twenty minutes have a table for two at ${time} (example data)`,
        `Her guest card: ${GUEST.diet}; the restaurant is told before she arrives`,
        /anniversar/.test(t) || day === "Saturday" ? `Her card notes a ${GUEST.occasion}: a quiet corner is asked for` : "No occasion noted on her card",
        `Car there and back pencilled in with the porter`,
      ],
      question: "Which of the two restaurants? The system does not choose for the guest.",
      reply: `A table for two is booked for ${day} at ${time}, in a quiet corner, and the kitchen there knows there is to be no shellfish. A car will be at the door twenty minutes before.`,
    };
  }
  if (/\b(car|taxi|driver|cab|station|airport|transfer|lift to)\b/.test(t)) {
    const day = findDay(t, "Sunday");
    const time = findTime(t, "11:00");
    const where = /airport/.test(t) ? "the airport" : /gallery/.test(t) ? "the gallery" : /town|village/.test(t) ? "town" : "the station";
    return {
      ...base,
      kind: "car",
      title: `A car to ${where}`,
      when: `${day} ${time}`,
      confirmer: "Head porter",
      prepared: [
        `The house car is free on ${day} from ${time}; the local firm is the fallback`,
        day === "Sunday" ? "Checkout is the same morning: luggage brought down at 10:40" : "Back by the evening; no clash with her supper",
        "Journey about thirty minutes in Sunday traffic (example)",
      ],
      reply: `A car will be at the front door on ${day} at ${time} to take you to ${where}. Your luggage will be brought down for you twenty minutes before.`,
    };
  }
  if (/\b(flower|flowers|peon|peonies|roses|bouquet|tulips)\b/.test(t)) {
    const what = /peon/.test(t) ? "peonies" : /rose/.test(t) ? "roses" : /tulip/.test(t) ? "tulips" : "seasonal flowers";
    return {
      ...base,
      kind: "flowers",
      title: `Flowers in Room ${GUEST.room}`,
      when: "Fri, before 17:00",
      confirmer: "Head housekeeper",
      prepared: [
        what === "peonies" ? "Peonies are out of season in March: the florist offers ranunculus, the nearest in look" : `The florist can deliver ${what} by Friday noon`,
        `Room ${GUEST.room} is cleaned by 14:00 Friday; flowers placed after inspection`,
        "A card from the house, unsigned until the housekeeper writes it",
      ],
      question: what === "peonies" ? "Offer ranunculus instead, or ask her first?" : undefined,
      reply: what === "peonies" ? "Peonies are not yet in season, so we have asked the florist for ranunculus, which are very like them. They will be in your room when you arrive." : `There will be ${what} in your room when you arrive.`,
    };
  }
  if (/\b(picnic|hamper|lunch outside|basket)\b/.test(t)) {
    const day = findDay(t, "Saturday");
    const time = findTime(t, "13:00");
    return {
      ...base,
      kind: "picnic",
      title: "A picnic for two",
      when: `${day} ${time}`,
      confirmer: "Head chef",
      prepared: [
        `Her guest card: ${GUEST.diet}; the crab tart becomes leek and Comté`,
        "Rugs and the hamper from the boot room; collected at the canal steps",
        "Forecast dry until 16:00 (example data)",
      ],
      reply: `A picnic for two will be ready at ${time} on ${day}, without shellfish, with rugs, at the canal steps. If the weather turns, it will be laid in the orangery instead.`,
    };
  }
  if (/(late check|check ?out late|later check|leave later|stay longer|extra hour)/.test(t)) {
    return {
      ...base,
      kind: "late",
      title: "A later checkout",
      when: "Sun, until 13:00",
      confirmer: "Front desk manager",
      prepared: [
        `Room ${GUEST.room} has no arrival on Sunday: it is next needed on Monday`,
        "Housekeeping can turn it on Sunday afternoon without moving anyone",
        "The car to the station moves to 13:20 if she has one booked",
      ],
      reply: "Of course: the room is yours until one o'clock on Sunday. Stay for lunch if you would like; a table on the terrace is held for you.",
    };
  }
  if (/\b(spa|massage|treatment|facial|sauna)\b/.test(t)) {
    const day = findDay(t, "Saturday");
    return {
      ...base,
      kind: "spa",
      title: "A treatment for two",
      when: day === "Saturday" ? "Sun 10:00 (offered)" : `${day} 10:00`,
      confirmer: "Spa lead",
      prepared: [
        day === "Saturday" ? "Saturday's treatment rooms are full from 10:00 to 16:00 (example data)" : `The treatment room is free on ${day} at 10:00`,
        "Sunday 10:00 is free and ends before checkout",
        "Pregnancy and allergy questions asked by the therapist, not stored for marketing",
      ],
      question: day === "Saturday" ? "Saturday is full. Offer Sunday at 10:00, or a later Saturday slot if one opens?" : undefined,
      reply: day === "Saturday" ? "Saturday is fully booked, I'm afraid, but we can offer two treatments together on Sunday at ten, finishing well before you leave." : `Two treatments are booked for ${day} at ten.`,
    };
  }
  return {
    ...base,
    kind: "unknown",
    title: "A note for the concierge",
    when: "Unscheduled",
    confirmer: "Concierge",
    prepared: ["No arrangement drafted: the request was not recognised", "Passed to the concierge to read and answer personally"],
    reply: "Thank you; the concierge will reply to you personally this morning.",
  };
}

export const OPENING: { messages: Message[]; arrangements: Arrangement[] } = {
  messages: [
    { from: "guest", text: "Good morning. Could we have a car to take us to the gallery at ten tomorrow?", at: "Fri 08:12" },
    { from: "house", text: "A car will be at the front door on Saturday at 10:00 to take you to the gallery. Your luggage will stay in your room.", at: "Fri 08:31" },
    { from: "guest", text: "Lovely, thank you. And somewhere nice for dinner on Saturday? It's our anniversary.", at: "Fri 08:40" },
  ],
  arrangements: [
    {
      id: "o1",
      kind: "car",
      title: "A car to the gallery",
      when: "Saturday 10:00",
      confirmer: "Head porter",
      prepared: ["The house car is free on Saturday from 10:00", "Back by 13:00 for the picnic slot", "Journey about twenty minutes (example)"],
      reply: "A car will be at the front door on Saturday at 10:00 to take you to the gallery.",
      status: "confirmed",
      at: "Fri 08:14",
    },
  ],
};
