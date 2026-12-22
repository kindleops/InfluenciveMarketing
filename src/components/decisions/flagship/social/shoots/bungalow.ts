import type { Shoot } from "../types";

export const bungalow: Shoot = {
  id: "bungalow",
  business: "Quaymont Realty",
  line: "Sacramento, California",
  example: "Example. Quaymont Realty is invented, and so are the house, the posts, the comments and the people.",
  day: "One bungalow in Land Park, the day before it is listed. Eight setups, three exposures each.",
  places: ["reel", "feed", "square", "listing"],
  setups: [
    {
      key: "front",
      name: "From the street, dusk",
      alt: ["A bungalow at dusk with its lights on, a parked car in the corner.", "The bungalow from the path.", "The porch, the blue door and warm windows."],
      cover: "b",
      posts: {
        found: {
          hook: "Land Park, twenty minutes before dark.",
          says: ["Built in 1926.", "Two bedrooms.", "One very good porch."],
          caption: "Coming to the market tomorrow, and on the MLS before you see it here. Two bedrooms, one bath, a studio out back. Quaymont Realty, license number in our profile.",
        },
        back: {
          hook: "This one sold. Here is what we learned.",
          says: ["Priced once.", "Shown for one weekend.", "The porch did the work."],
          caption: "Sold, and shown with the new owners’ blessing. If you own something near here and wonder what it is worth today, we will tell you, and we will tell you why.",
        },
      },
      no: "A house at dusk makes people feel something. It does not answer whether they could afford it.",
    },
    {
      key: "kitchen",
      name: "The kitchen at eight",
      alt: ["A green kitchen with an oak island and lemons in a bowl.", "The range and tiled wall behind the island.", "Lemons in a blue bowl, window light."],
      cover: "a",
      posts: {
        found: {
          hook: "The kitchen gets the morning.",
          says: ["Eight o’clock sun.", "Original window.", "New range."],
          caption: "East window, oak counter, room for three people who are all in the way. Open house Sunday, noon to three. Quaymont Realty, license number in our profile.",
        },
        answer: {
          hook: "What is worth fixing before you sell?",
          says: ["Paint, yes.", "Handles, yes.", "A new kitchen? Usually no."],
          caption: "These cabinets were painted and the handles were changed. That was the whole budget. Ask before you spend money on a house you are about to leave.",
        },
      },
      no: "A kitchen sells itself. It does not say why anyone should trust you with theirs.",
    },
    {
      key: "lemon",
      name: "The lemon tree",
      alt: ["A lemon tree beside a stepping stone path, a wooden studio behind.", "The tree full of fruit, closer.", "Lemons and leaves, close."],
      cover: "b",
      posts: {
        found: {
          hook: "It comes with the lemon tree.",
          says: ["Planted in the sixties.", "Fruit until March.", "It stays."],
          caption: "Somebody planted this about sixty years ago and every owner since has kept it alive. Would you make marmalade, or give them away?",
        },
        back: {
          hook: "Prune yours this month.",
          says: ["After the frost.", "Dead wood first.", "Leave the skirt."],
          caption: "For everyone who bought a house with a lemon tree from us: this is the month. If you need someone with a ladder, we have a name for you.",
        },
      },
      no: "People love it. It cannot tell them a thing about the price, the roof or you.",
    },
    {
      key: "keys",
      name: "The night before",
      alt: ["Two keys, a tag reading Back door and a handwritten checklist on a counter.", "The keys, close.", "The checklist beside the keys."],
      cover: "c",
      posts: {
        trusted: {
          hook: "The list we leave on the counter.",
          says: ["Lights on, blinds up.", "Family photos down.", "MLS first. Then we post."],
          caption: "Every seller gets this list the night before the photographer comes. The last line is a rule we keep: the listing service first, then everywhere else.",
        },
        back: {
          hook: "Got your keys this year?",
          says: ["Change the locks.", "Find the water shutoff.", "Meet next door."],
          caption: "Three things for your first month. If we handed you the keys, you can ask us for the plumber’s number for as long as you live there.",
        },
      },
      no: "Keys are in everyone’s feed. The list is what makes it yours, and a stranger will not read a list.",
    },
    {
      key: "living",
      name: "Ten in the morning",
      alt: ["A living room with a gray sofa, family photographs on the wall.", "The sofa and the photographs, closer.", "The sofa and rug, sun across the floor, the wall out of view."],
      cover: "c",
      posts: {
        found: {
          hook: "Watch the sun cross the floor.",
          says: ["Ten o’clock.", "Two big windows.", "Nothing added."],
          caption: "Two tall windows on the east side and oak floors that have been here from the start. No filters. Quaymont Realty, license number in our profile.",
        },
        answer: {
          hook: "Do you need to empty the house to sell it?",
          says: ["No. Half of it.", "Start with the photographs.", "Then every second chair."],
          caption: "Take the family pictures down first, for your privacy and so other people can picture themselves. Then remove every second thing. We bring boxes.",
        },
      },
      no: "It is a room. It shows the light, and it says nothing about how the sale would go.",
    },
    {
      key: "plan",
      name: "Measured twice",
      alt: ["A printed floor plan with a tape measure and pencil.", "The plan from the side, the tape across the corner.", "The studio on the plan, close."],
      cover: "a",
      posts: {
        answer: {
          hook: "Will your sofa fit?",
          says: ["Living room, 14 by 17.", "Bedroom, 12 by 11.", "Door, ask us."],
          caption: "We measure every room ourselves and post the plan with the photos. Buyers should still check anything that matters to them. The full plan is on the listing.",
        },
        trusted: {
          hook: "We measure it ourselves.",
          says: ["Every wall.", "Twice.", "Then we draw it."],
          caption: "The old listing had one bedroom a foot too long. Ours has a tape measure in the photo.",
        },
      },
      no: "Useful to a buyer on this street this week. Nobody else needs the size of this bedroom.",
    },
    {
      key: "yard",
      name: "The studio",
      alt: ["A small cedar studio with glass doors across a lawn.", "The glass doors, closer.", "The studio from under the lemon tree."],
      cover: "b",
      posts: {
        answer: {
          hook: "Can you rent out a studio like this?",
          says: ["Ask about the permit.", "Ask about the meter.", "Then ask the city."],
          caption: "Some backyard studios are permitted homes and some are very nice sheds. This one is permitted as an office. Check with the city before you plan on rent.",
        },
        trusted: {
          hook: "We asked for the permit first.",
          says: ["Built in 2019.", "Permit on file.", "It is an office, so we say office."],
          caption: "It would sell faster as a guest house. It is permitted as an office, so that is the word in the listing.",
        },
      },
      no: "Handsome, and it raises more questions than a stranger will stop to ask.",
    },
    {
      key: "staged",
      name: "Coffee, placed there",
      alt: ["A coffee cup and an open book on a tray on a bed.", "The cup, close.", "The open book beside the tray."],
      cover: "a",
      posts: {},
      no: "Nobody lives like this and everybody knows. It says staged, about a house that did not need it.",
    },
  ],
  out: {
    plate: { what: "a neighbor’s license plate", why: "It is not your car and not your plate. Wait for it to move, or crop it out." },
    family: { what: "the sellers’ family photographs", why: "Their children are on that wall. This exposure does not run anywhere." },
  },
  replies: {
    setup: "front",
    job: "found",
    list: [
      {
        text: "Is this a good area for families?",
        from: "A buyer from out of town",
        best: "here",
        then: {
          here: "“I can tell you about the house, the park and the commute. For schools and safety, here is where to look it up yourself.” Fair housing rules are why, and you can say so kindly.",
          private: "The rule is the same in a message, and now nobody saw you handle it well.",
          leave: "She reads it as a no, or worse, as an answer.",
        },
      },
      {
        text: "We’re the sellers’ cousins. They’d take less, trust me.",
        from: "Someone with a theory",
        best: "private",
        then: {
          here: "Anything you say about the price here, you have said to every buyer.",
          private: "Hide the comment, and call the sellers before they see it. That is their negotiation in there.",
          leave: "It is the first thing a buyer’s agent will screenshot.",
        },
      },
      {
        text: "Prices are insane, I give up",
        from: "Someone who is tired",
        best: "leave",
        then: {
          here: "Whatever you say, you are the one selling the house.",
          private: "A sales message to someone who just gave up.",
          leave: "He is not wrong and he is not asking. People in the thread are kinder than you could be.",
        },
      },
    ],
  },
  paid: {
    best: "lemon",
    before: ["It runs as a housing ad, so age, ZIP code and gender are off the table", "The house is on the MLS and the sellers have agreed to an ad", "The license number is on the ad, and somebody can show the house this week"],
  },
};
