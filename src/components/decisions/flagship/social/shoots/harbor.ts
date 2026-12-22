import type { Shoot } from "../types";

export const harbor: Shoot = {
  id: "harbor",
  business: "Brineworth Hospitality",
  line: "Three restaurants · Boston",
  example: "Example. Brineworth is invented, and so are its rooms, posts, comments and guests.",
  day: "One Wednesday, from the oyster delivery to last orders. Eight setups, three exposures each.",
  places: ["reel", "feed", "square", "map"],
  setups: [
    {
      key: "oysters",
      name: "A dozen, on ice",
      alt: ["A dozen oysters on ice on a dark platter, lemon beside it.", "The oysters from low down, close.", "The platter from directly above."],
      cover: "c",
      posts: {
        found: {
          hook: "It’s Wednesday. Go and get oysters.",
          says: ["Came in at two.", "Opened to order.", "Gone by nine, usually."],
          caption: "Tonight’s dozen on the harbor. Bar seats are for walk-ins, and Wednesday is the night you can usually get one.",
        },
        back: {
          hook: "New on the raw bar this week.",
          says: ["Smaller than last week.", "Saltier than last week.", "Start with these."],
          caption: "The list changes with the boat. If you liked last week’s, ask for these first. Raw shellfish carries a risk for some people, so tell us if you should be careful.",
        },
      },
      no: "It makes people hungry. It does not tell anyone planning a birthday whether you can seat fourteen.",
    },
    {
      key: "shuck",
      name: "Find the hinge",
      alt: ["An unopened oyster on a folded towel with a shucking knife at its hinge.", "The knife in the hinge, close.", "The towel, the knife and two opened oysters."],
      cover: "b",
      posts: {
        answer: {
          hook: "How to open one without a trip to the ER.",
          says: ["Towel first, always.", "Find the hinge, then lean.", "Twist. Don’t stab."],
          caption: "Fold the towel over your hand, set the flat side up, find the hinge and twist. Or come and sit at the bar and let someone else do four hundred of them.",
        },
        trusted: {
          hook: "Four hundred a night.",
          says: ["Same knife since spring.", "Same towel trick.", "Still counts his fingers."],
          caption: "Our shucker has a rule: slow until it opens. Ask him where tonight’s came from. He will tell you more than the menu does.",
        },
      },
      no: "It holds people to the end. It does not say which of your three rooms to walk into.",
    },
    {
      key: "crudo",
      name: "At the pass",
      alt: ["Sliced raw fish with radish on a dark plate.", "The fish and radish, close.", "The plate from directly above."],
      cover: "c",
      posts: {
        trusted: {
          hook: "Eleven slices. Every time.",
          says: ["Cut to order.", "Oil, radish, salt.", "Out in four minutes."],
          caption: "This plate has been on since we opened and it has four things on it. The chef still tastes the oil every afternoon.",
        },
        found: {
          hook: "Order this one first.",
          says: ["Cold plate.", "Good oil.", "Then decide the rest."],
          caption: "If you have never been, start here and let the kitchen take it from there. Two minutes from the water.",
        },
      },
      no: "It is a plate. It cannot tell anyone about parking, a high chair or a nut allergy.",
    },
    {
      key: "drink",
      name: "Nine o’clock",
      alt: ["A martini on a marble bar with a jigger and a bowl of lemons.", "The glass and its twist, close.", "The bar, the glass and the lemons behind."],
      cover: "a",
      posts: {
        found: {
          hook: "Meet us at the bar at nine.",
          says: ["Gin from the freezer.", "One twist.", "Second stool from the end."],
          caption: "The kitchen is open until ten and the bar has no list. Shown to people old enough to order it, twenty-one and up.",
        },
      },
      no: "Lovely, and it narrows who may see it. An app keeps alcohol away from anyone under twenty-one, so do not lean the month on it.",
    },
    {
      key: "room",
      name: "Before doors",
      alt: ["An empty dining room at dusk, candles lit, the harbor through the windows.", "A corner table set for two, close.", "The banquette and the windows."],
      cover: "a",
      posts: {
        answer: {
          hook: "Which table should you ask for?",
          says: ["Two of you? The window.", "Quiet? The back corner.", "Kids? The long booth."],
          caption: "Put it in the notes when you book and we will do our best. The window goes first, usually by Tuesday for Saturday.",
        },
        found: {
          hook: "Ten minutes before doors.",
          says: ["Candles first.", "Then the music.", "Then you."],
          caption: "Our favorite ten minutes. Doors at five, on the harbor side.",
        },
      },
      no: "A room with nobody in it tells you how it looks. It does not prove dinner is any good.",
    },
    {
      key: "twelve",
      name: "The table for twelve",
      alt: ["A long private table set for twelve with flowers and place cards.", "Place settings with a guest’s name card in front.", "The near end of the table, close."],
      cover: "a",
      posts: {
        answer: {
          hook: "Can you do twelve of us?",
          says: ["One long table.", "One door that closes.", "One bill, if you like."],
          caption: "The back room seats twelve. Send us a date and a number, and someone from events replies the same day with a menu. No call needed.",
        },
        back: {
          hook: "Same twelve, next year?",
          says: ["We keep your table plan.", "We keep the allergies.", "You keep the date."],
          caption: "If you had the back room for a birthday or a team dinner, we still have your notes. Reply with a date and we will hold it for two days.",
        },
      },
      no: "It speaks to the one person organizing. Everyone else sees a long table.",
    },
    {
      key: "patio",
      name: "First warm night",
      alt: ["A brick courtyard at dusk with string lights and small tables.", "Two tables under the lights.", "A corner table by a lit doorway."],
      cover: "b",
      posts: {
        back: {
          hook: "The patio is open.",
          says: ["Heaters on.", "Blankets out.", "First come, first seated."],
          caption: "You have been asking since February. Outside tables are not in the booking app, so come by and give us your name.",
        },
        trusted: {
          hook: "We counted the plugs.",
          says: ["Sixty bulbs up.", "Two went out.", "Changed before you sat down."],
          caption: "Opening the patio takes the team two mornings. This is what it looks like from the table nobody ever asks for, which is the good one.",
        },
      },
      no: "It is weather, and it is gone by October. It cannot carry the parts of the month people plan around.",
    },
    {
      key: "candle",
      name: "One candle",
      alt: ["A votive candle on a dark table, city lights blurred behind.", "The flame, close.", "The candle further off, more lights."],
      cover: "a",
      posts: {},
      no: "Every restaurant in the city has this photograph. It is pretty and it could be anyone’s table.",
    },
  ],
  out: {
    names: { what: "a guest’s name", why: "Those cards belong to tonight’s party. Nobody asked them. Crop below the cards or shoot it again." },
  },
  replies: {
    setup: "twelve",
    job: "answer",
    list: [
      {
        text: "Can you do fourteen? One coeliac, two vegan.",
        from: "Someone with a party to plan",
        best: "here",
        then: {
          here: "“Twelve at the long table and two at the end, and yes to all three. I’ve sent you dates.” The next organizer has the same question.",
          private: "She gets a menu. Nobody else learns that you can do it.",
          leave: "She has four other restaurants open in tabs.",
        },
      },
      {
        text: "We were here Saturday and my wife was ill all night.",
        from: "A guest, Sunday at noon",
        best: "private",
        then: {
          here: "You would be asking about somebody’s health in front of three thousand people.",
          private: "“I’m sorry. I’m the general manager and I’ve messaged you, and I’d like to call today.” The kitchen checks Saturday’s tickets before anyone posts again.",
          leave: "It is the only comment the next guest will remember.",
        },
      },
      {
        text: "overrated",
        from: "One word, no photo",
        best: "leave",
        then: {
          here: "One word is all it was. Now it has a thread.",
          private: "You do not know who it is or what went wrong, and neither do they.",
          leave: "You read it, you look for a pattern, and tonight there is not one.",
        },
      },
    ],
  },
  paid: {
    best: "room",
    before: ["There are tables free on the nights it is meant to fill", "Anyone who was given dinner says so on the post", "Drink posts go only to people over twenty-one, and never offer a discount on a pour in Massachusetts"],
  },
};
