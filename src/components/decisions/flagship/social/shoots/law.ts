import type { Shoot } from "../types";

export const law: Shoot = {
  id: "law",
  business: "Oxenhurst Law",
  line: "Employment law · Milwaukee",
  example: "Example. Oxenhurst Law is invented, and so are its posts, comments and documents. General information, never legal advice.",
  day: "One morning at the office, before the phones. Eight setups, three exposures each.",
  places: ["reel", "feed", "square", "link"],
  setups: [
    {
      key: "seat",
      name: "The empty chair",
      alt: ["A leather chair in a paneled office, a camera in front of it.", "The chair by the window, closer.", "A small microphone laid ready on the arm of the chair."],
      cover: "b",
      posts: {
        trusted: {
          hook: "This is where you would sit.",
          says: ["Nobody sits behind a desk.", "There is water, and time.", "Nothing leaves the room."],
          caption: "A first conversation is an hour in this chair. You tell us what happened in your own order. General information from Oxenhurst Law, Milwaukee.",
        },
        found: {
          hook: "A lawyer sits here on Fridays and answers one.",
          says: ["Send a general question.", "One lawyer.", "One minute, plain words."],
          caption: "Every Friday one of our lawyers answers a question about work. Keep it general and leave out names. Oxenhurst Law, Milwaukee.",
        },
      },
      no: "A chair cannot explain a rule. It lowers the temperature, and that is its whole job.",
    },
    {
      key: "question",
      name: "Written down first",
      alt: ["A yellow legal pad with a handwritten question about hours being cut.", "The handwriting, close.", "The pad with two notes in red underneath."],
      cover: "a",
      posts: {
        answer: {
          hook: "Can they cut my hours after I complained?",
          says: ["If you reported harassment,", "federal law protects you", "from being punished for it."],
          caption: "Cut hours can count as retaliation. So can a worse shift. Write down the dates while you remember them. General information, not legal advice. Oxenhurst Law, Milwaukee.",
        },
        found: {
          hook: "We heard this one three times this week.",
          says: ["Same question.", "Three different jobs.", "One plain answer."],
          caption: "If more than one person is asking, more than one person is wondering. The answer is a minute long. Oxenhurst Law, Milwaukee.",
        },
      },
      no: "Handwriting on a pad does not show who you are. It asks a good question and leaves the room.",
    },
    {
      key: "stub",
      name: "Line two of a pay stub",
      alt: ["A specimen earnings statement on a dark desk with a calculator.", "The overtime line, close.", "The overtime rate circled in red."],
      cover: "c",
      posts: {
        answer: {
          hook: "Look at line two.",
          says: ["Forty hours at one rate.", "Nine and a half more", "at the same rate. Ask why."],
          caption: "For most hourly jobs, time past forty hours a week is paid at time and a half. Some jobs are exempt. Find your line two. General information, not legal advice. Oxenhurst Law, Milwaukee.",
        },
        back: {
          hook: "Save every one of these.",
          says: ["Paper or phone photo.", "One folder, at home.", "Start with this month."],
          caption: "If you follow us for one reason, let it be this. Keep your own copies of your pay stubs, away from work. Oxenhurst Law, Milwaukee.",
        },
      },
      no: "It is a form with a circle on it. The people who need it will stop. Nobody else should.",
    },
    {
      key: "clock",
      name: "Two minutes to six",
      alt: ["A time clock and a rack of time cards on a gray wall.", "The clock face reading half past six.", "One card standing out of the rack."],
      cover: "a",
      posts: {
        found: {
          hook: "Clocked out at six. Left at seven.",
          says: ["The card says six.", "The lights say seven.", "That hour is work."],
          caption: "Closing up, counting the drawer, waiting for the alarm. If you had to be there, it is usually paid time. Send this to whoever closes. Oxenhurst Law, Milwaukee.",
        },
        answer: {
          hook: "Does setting up before a shift count?",
          says: ["If you are told to do it,", "it is usually work.", "Work is usually paid."],
          caption: "The rules turn on who asked and how long it takes. Keep a note of your real start time for two weeks. General information, not legal advice. Oxenhurst Law, Milwaukee.",
        },
      },
      no: "People recognize it at once. It says nothing about the firm, and it should not try to.",
    },
    {
      key: "letter",
      name: "Read it twice",
      alt: ["A severance agreement with three flags, a client folder behind it.", "Three flags marked 21 days, release and pay, close.", "The agreement with a pair of reading glasses."],
      cover: "b",
      posts: {
        answer: {
          hook: "Handed a severance agreement? Don’t sign it today.",
          says: ["Look for the deadline.", "Look for what you give up.", "Look for when they pay."],
          caption: "If you are forty or over, federal rules often give you at least twenty-one days to consider it. Take them. General information, not legal advice. Oxenhurst Law, Milwaukee.",
        },
        trusted: {
          hook: "Three flags on every one we read.",
          says: ["The clock.", "The release.", "The money."],
          caption: "This is how our lawyers mark a severance agreement before they talk to you about it. The page here is a specimen. Oxenhurst Law, Milwaukee.",
        },
      },
      no: "Nobody wants to see this until the day they need it. Keep it where a search can find it.",
    },
    {
      key: "meet",
      name: "The room with a door",
      alt: ["A small meeting room seen through an open door, two blue chairs.", "The table, water and two chairs.", "One chair and a box of tissues."],
      cover: "b",
      posts: {
        trusted: {
          hook: "It has a door, and the door closes.",
          says: ["You talk to a lawyer.", "You can bring someone.", "You can stop at any time."],
          caption: "Most people are nervous the first time. You can bring a friend, ask what it costs, and leave without deciding anything. Oxenhurst Law, Milwaukee.",
        },
        back: {
          hook: "Something changed at work? Call us again.",
          says: ["New manager.", "New contract.", "Same number."],
          caption: "If we helped you before, you do not start over. Tell the intake team you have been here and they will find you the right lawyer. Oxenhurst Law, Milwaukee.",
        },
      },
      no: "It is calm, and calm does not stop a thumb. It works on people who already have your name.",
    },
    {
      key: "phone",
      name: "Who picks up",
      alt: ["A desk phone lit by a lamp, a handwritten note beside it.", "The handset, close.", "The note: listen first, no details until conflicts are clear."],
      cover: "c",
      posts: {
        found: {
          hook: "Everyone rehearses this call.",
          says: ["You do not need the words.", "You need roughly when,", "and who you worked for."],
          caption: "People tell us they practiced in the car. You do not have to. Send this to someone who has been putting it off. Oxenhurst Law, Milwaukee.",
        },
        answer: {
          hook: "What happens when you call?",
          says: ["We ask who you worked for.", "We check we can help.", "Then you tell us the rest."],
          caption: "The first five minutes are a conflict check. Please hold your story until it clears, for your own protection. A call does not make you a client yet. Oxenhurst Law, Milwaukee.",
        },
        trusted: {
          hook: "Rule one is on the desk.",
          says: ["Listen first.", "Write down the dates.", "Never rush a person."],
          caption: "The note has been beside this phone since we opened. The tape has been replaced. Oxenhurst Law, Milwaukee.",
        },
      },
      no: "A telephone on a desk. It works on someone about to call, and it is invisible to everyone else.",
    },
    {
      key: "gavel",
      name: "The gavel",
      alt: ["A gavel in front of law books and brass scales.", "The head of the gavel, close.", "The gavel, the scales and the books from above."],
      cover: "a",
      posts: {},
      no: "Every law firm has posted this. Lawyers do not use one, and nobody at work has ever needed a picture of it.",
    },
  ],
  out: {
    name: { what: "a client’s name on a folder", why: "That tab is confidential. No version of this frame runs with the folder in it." },
  },
  replies: {
    setup: "question",
    job: "answer",
    list: [
      {
        text: "I got fired the day after I complained about overtime. Do I have a case??",
        from: "Someone in Milwaukee, at lunch",
        best: "private",
        then: {
          here: "Any real answer is advice to a stranger, and he has just been asked for his facts in public.",
          private: "“I’m sorry, that’s a hard week. Nobody can answer that properly in a comment, and please don’t post details. Our intake team is at the number on our page.” The invitation is public. The story is private.",
          leave: "He asked the exact question the post was made for.",
        },
      },
      {
        text: "Is this only for full time?",
        from: "A general question",
        best: "here",
        then: {
          here: "“No. Part time workers are covered by the same protection.” It is about the rule, it is about nobody in particular, and everyone reading learned something.",
          private: "A two line answer that a hundred people wanted, given to one.",
          leave: "The rest of them will guess, and guess wrong.",
        },
      },
      {
        text: "Lawyers just want your money",
        from: "Someone who has met one",
        best: "leave",
        then: {
          here: "There is no version of this reply that makes you look better.",
          private: "A lawyer sliding into a stranger’s messages is how firms get letters from the bar.",
          leave: "He may be right about somebody. Keep answering questions well and let that be the reply.",
        },
      },
    ],
  },
  paid: {
    best: "question",
    before: ["A lawyer at the firm has approved the words, and kept a copy", "The ad names the firm responsible for it, and promises nothing", "It opens on a page that says what a first call costs and what it is not"],
  },
};
