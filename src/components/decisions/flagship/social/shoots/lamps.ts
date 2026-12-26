import type { Shoot } from "../types";

export const lamps: Shoot = {
  id: "lamps",
  business: "Tallowmere Lamps",
  line: "Lamp repair · Troy, New York",
  example: "Example. Tallowmere Lamps is invented, and so are its posts, comments and customers.",
  day: "One Thursday at the bench. Eight setups, three exposures each.",
  places: ["reel", "feed", "square", "map"],
  setups: [
    {
      key: "row",
      name: "Five mended lamps",
      alt: ["Five table lamps in a row on a dark bench, unlit.", "The same row with two lamps lit, one orange and one coral.", "All five lamps lit against a deep blue wall."],
      cover: "c",
      posts: {
        found: {
          hook: "Troy still has a lamp repair shop.",
          says: ["These five came in dead.", "New sockets, new cord.", "All five go home this week."],
          caption: "Five lamps came in on Monday and none of them worked. If yours is in a closet waiting for someone who still does this, we are on River Street, open Tuesday to Saturday.",
        },
        back: {
          hook: "Yours might be on this bench.",
          says: ["Waiting on pickup:", "a green one, a coral one,", "and three we would happily keep."],
          caption: "Five lamps are finished and waiting. If you dropped one off in the last month, check your messages. We hold everything for sixty days, and we like the company.",
        },
      },
      no: "It is the prettiest proof of the work, but it explains nothing. Someone with a question would scroll past it.",
    },
    {
      key: "parts",
      name: "One lamp, apart",
      alt: ["Every part of a brass table lamp laid out in order on gray felt.", "The base, neck and socket parts seen from the bench.", "Small parts and a cotton cord, close."],
      cover: "a",
      posts: {
        trusted: {
          hook: "This is one lamp.",
          says: ["Everything comes apart.", "Everything gets cleaned.", "Only the worn parts are replaced."],
          caption: "One table lamp from the forties, in the order it goes back together. We replace the cord, the socket and the felt. The rest is older than we are and in better shape.",
        },
        answer: {
          hook: "What are you paying for in a rewire?",
          says: ["The cord is the cheap part.", "The hour is in the taking apart", "and the putting back."],
          caption: "People ask why a rewire costs more than a new cord. Here is the whole job on one piece of felt. We quote before we start, and we send back anything we replace.",
        },
      },
      no: "Beautiful from above, and it needs someone who already cares about lamps. A stranger has no way in.",
    },
    {
      key: "cord",
      name: "Old cord, new cord",
      alt: ["A cracked black lamp cord with bare copper showing.", "The cracked cord above a new red cloth-covered cord.", "The new red twisted cord, close, with the old one behind it."],
      cover: "a",
      posts: {
        answer: {
          hook: "If your cord looks like this, unplug it.",
          says: ["Cracked rubber, bare copper.", "It can short, or shock you.", "A new cord ends the problem."],
          caption: "Run a dry hand along the cord with the lamp unplugged. If it is stiff, cracked or shedding, stop using it. Any repair shop can replace it. It does not have to be ours.",
        },
        found: {
          hook: "Check this on every old lamp you own.",
          says: ["Unplug it first.", "Feel for cracks near the base.", "That is where they start."],
          caption: "A two minute check for any lamp older than you are. Send this to whoever just inherited one.",
        },
      },
      no: "It worries people, usefully. It is no reason to come back once the lamp is safe.",
    },
    {
      key: "socket",
      name: "Rewired socket",
      alt: ["A lamp socket with its brass shell off, two red wires on the screws.", "The two screws and the wires wrapped around them, close.", "The finished socket from the side, its shell beside it."],
      cover: "b",
      posts: {
        trusted: {
          hook: "The part nobody sees.",
          says: ["Wire wrapped clockwise,", "so the screw pulls it tight.", "Then we test it, twice."],
          caption: "This goes back inside the shell and nobody looks at it again for thirty years. That is why it is worth doing slowly.",
        },
        answer: {
          hook: "Can you do this yourself?",
          says: ["Yes, if the lamp is unplugged.", "Neutral goes to the silver screw.", "Not sure? Bring it in."],
          caption: "Plenty of people rewire a lamp at the kitchen table. The ribbed wire goes to the silver screw. If the socket is cracked, or anything here surprises you, ask someone who does it every day.",
        },
      },
      no: "Too close to say who you are. A stranger sees a socket.",
    },
    {
      key: "brass",
      name: "Half polished",
      alt: ["A tarnished brass lamp base on a wooden bench.", "The same base, half dull and half bright, split down the middle.", "The base fully polished."],
      cover: "b",
      posts: {
        found: {
          hook: "Stop here, or keep going?",
          says: ["Eighty years of hands.", "Halfway there.", "Some people ask us to stop."],
          caption: "Half of our customers want it bright and half want it left alone. Both are right. Which side is yours?",
        },
        trusted: {
          hook: "We ask before we polish.",
          says: ["You cannot put the age back.", "So we do one side,", "send a picture, and wait."],
          caption: "Polishing takes off something you cannot put back. We do a small patch, send you a photo and wait for a yes.",
        },
      },
      no: "It stops people, and that is its job. It does not answer anything they would search for.",
    },
    {
      key: "bulbs",
      name: "Three bulbs",
      alt: ["Three glowing bulbs with cards reading 2200 K, 2700 K and 4000 K.", "The two warmer bulbs, closer.", "The three bulbs from the side, orange to blue."],
      cover: "a",
      posts: {
        answer: {
          hook: "Which bulb for a bedside lamp?",
          says: ["2200 K looks like candlelight.", "2700 K is the one you know.", "4000 K is for a workbench."],
          caption: "The number on the box is color, and lower is warmer. For a bedside lamp we fit 2700 K. For an amber shade, try 2200 K and thank us in the evening.",
        },
        found: {
          hook: "Same lamp. Three different evenings.",
          says: ["This is candlelight.", "This is home.", "This is the dentist."],
          caption: "Nothing changed here except a bulb. Which one is your living room, and which one did you mean it to be?",
        },
        back: {
          hook: "Your lamp is fine. Try the bulb.",
          says: ["If it looks cold at home,", "it is probably the bulb.", "Ask us for a warmer one."],
          caption: "If we fixed your lamp and it looks different at home, bring in the bulb. We keep warm ones at the counter and we will swap yours while you wait.",
        },
      },
      no: "It is useful, and any lamp shop could post it. It does not show what your hands can do.",
    },
    {
      key: "parcel",
      name: "Packed to travel",
      alt: ["An amber glass shade in tissue inside an open box with an address label.", "The shade from above, nested in tissue.", "The box from the side, its label facing the camera."],
      cover: "b",
      posts: {
        answer: {
          hook: "How do you mail a glass shade?",
          says: ["Tissue inside the shade first.", "Two inches of give all round.", "Shake it. Nothing should move."],
          caption: "Fill the shade before you wrap it, leave two inches on every side, and shake the closed box. If you hear it, open it and start again. We send packing notes with every quote.",
        },
        back: {
          hook: "On its way home.",
          says: ["Fixed on Tuesday.", "Packed on Thursday.", "Lit by the weekend."],
          caption: "One more amber shade going home. If yours is on a shelf in two pieces, send a photo first. We will tell you honestly whether it can travel.",
        },
      },
      no: "A parcel looks like every other parcel. On its own it does not say what you do or how well.",
    },
    {
      key: "window",
      name: "From the bench, dusk",
      alt: ["Rooftops at dusk through a paned window, a plant and a mug on the sill.", "The window closer, a few lights on across the street.", "The mug, the plant and a violet sky."],
      cover: "a",
      posts: {},
      no: "The best picture of the day, and nobody needs it. It could belong to anyone with a window. Keep it for the About page.",
    },
  ],
  out: {
    address: { what: "a customer’s address", why: "That label is somebody’s front door. Crop it out or do not run it." },
  },
  replies: {
    setup: "cord",
    job: "answer",
    large: "lamps-cord",
    list: [
      {
        text: "Mine looks exactly like the first picture. Is it ok if I just wrap it in tape?",
        from: "A question, twenty minutes after posting",
        best: "here",
        then: {
          here: "“Please don’t. Tape hides it and the copper is still loose. Unplug it until the cord is replaced.” Everyone else with the same lamp reads it too.",
          private: "She gets her answer. The next forty people with a taped cord do not.",
          leave: "A safety question sits there unanswered under your own safety post.",
        },
      },
      {
        text: "You’ve had my grandmother’s lamp for five weeks and nobody has called me back.",
        from: "A customer, the same evening",
        best: "private",
        then: {
          here: "Her order, her address and the reason for the delay would all have to be public to answer this properly.",
          private: "“That’s too long, and I’m sorry. I’ve sent you a message and I’m calling you tomorrow at nine.” People see that you answered. The details stay between you.",
          leave: "It becomes the most read thing on the page.",
        },
      },
      {
        text: "lol just buy a new lamp",
        from: "Nobody you know",
        best: "leave",
        then: {
          here: "Now it is a conversation about him, and the app shows it to more people.",
          private: "There is nothing to sort out.",
          leave: "He is not a customer and he did not ask anything. Your regulars usually get there first.",
        },
      },
    ],
  },
  paid: {
    best: "brass",
    before: ["The hook held people without any money behind it", "The page it leads to shows prices and takes a photo of the lamp", "Somebody is there to answer quotes the same day"],
  },
};
