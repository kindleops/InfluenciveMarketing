import type { Shoot } from "../types";

export const porch: Shoot = {
  id: "porch",
  business: "Gildmere Painting",
  line: "Painting · Cincinnati, Ohio",
  example: "Example. Gildmere Painting is invented, and so are its posts, comments and customers.",
  day: "One porch in Northside, from first scrape to last coat. Eight setups, three exposures each.",
  places: ["reel", "feed", "square", "map"],
  setups: [
    {
      key: "before",
      name: "The porch, before",
      alt: ["A small house with a porch, its gray paint peeling.", "The porch closer, bare wood showing on the boards.", "The porch post and steps, paint flaking."],
      cover: "a",
      posts: {
        found: {
          hook: "Northside, what color would you go?",
          says: ["Thirty years of gray.", "It is coming off this week.", "Tell us your color."],
          caption: "A porch in Northside, the day before we start. The owners have picked, and we are not telling yet. What would you do?",
        },
      },
      no: "A tired porch proves nothing on its own, and it answers nothing. It is half of a story.",
    },
    {
      key: "scrape",
      name: "Wet scraping",
      alt: ["A scraper against peeling clapboard, plastic sheeting below.", "The scraper and the bare wood behind it, close.", "The sheeting on the ground, holding the flakes."],
      cover: "a",
      posts: {
        trusted: {
          hook: "This is the part you are paying for.",
          says: ["Mist it, so there is no dust.", "Scrape by hand.", "Everything lands on plastic."],
          caption: "A house this age can have lead under the top coat. We work wet, scrape by hand and take every flake away with us. Our crew is trained and certified to do it.",
        },
        answer: {
          hook: "House older than 1978? Read this first.",
          says: ["Old paint can hold lead.", "Sanding it dry spreads dust.", "Ask who is certified."],
          caption: "Before anyone scrapes an old house, ask two things. Is your firm certified for lead-safe work? How will you keep the dust in? Any painter you hire should have an answer.",
        },
      },
      no: "Slow, careful and gray. It earns trust from people already choosing. It will not stop a stranger.",
    },
    {
      key: "primer",
      name: "Bare wood, primed",
      alt: ["A small patch of white primer on bare clapboard.", "The primer covering more of the boards.", "Most of the bare wood now white."],
      cover: "b",
      posts: {
        answer: {
          hook: "Why does paint peel off the same spot?",
          says: ["Water gets behind bare wood.", "New paint over it lifts again.", "Primer is what holds."],
          caption: "If the same boards peel every few years, it is rarely the paint. It is bare wood that never got primed, or water coming from above. We look up before we paint down.",
        },
        trusted: {
          hook: "Two days in, and it still looks worse.",
          says: ["Day one, bare wood.", "Day two, primer.", "The color comes last."],
          caption: "This is what day two looks like, and it is the day people start to worry. Everything that lasts is already on the wall.",
        },
      },
      no: "It makes sense to someone living through it. It says nothing to people who have never met you.",
    },
    {
      key: "swatch",
      name: "Three grays",
      alt: ["Three painted samples, warm, blue and green gray, on white clapboard.", "The samples closer, each with a number beside it.", "The samples in late light, each reading differently."],
      cover: "a",
      posts: {
        found: {
          hook: "One of these three will look purple by five.",
          says: ["Same wall, noon.", "Same wall, closer.", "Same wall, late sun."],
          caption: "Paint your samples on the wall, on the side of the house you see most, and look at them at five in the afternoon. The number of the winner is in the comments.",
        },
        answer: {
          hook: "How big should a paint sample be?",
          says: ["Bigger than the card.", "Two feet across, two coats.", "Look at it twice in a day."],
          caption: "A chip the size of a stamp has never helped anyone. Two coats, two feet across, on the real wall. We leave three samples up overnight before we order a gallon.",
        },
      },
      no: "It gets people talking. It is no proof of a straight line or a clean yard.",
    },
    {
      key: "trim",
      name: "Cutting in",
      alt: ["A brush beside a cream window trim against blue siding.", "The brush at the edge of the trim, close.", "The finished corner, one clean line."],
      cover: "b",
      posts: {
        trusted: {
          hook: "No tape.",
          says: ["Load the brush.", "Set the edge once.", "Do not stop until the corner."],
          caption: "Our trim is cut in by hand. Tape leaves a ridge and lifts the coat under it. A good brush and a steady morning do not.",
        },
        found: {
          hook: "Watch the line.",
          says: ["One brush.", "One edge.", "No tape anywhere."],
          caption: "Four seconds of a window in Northside. That is the whole post.",
        },
      },
      no: "Satisfying to watch, and nobody types a question that this answers.",
    },
    {
      key: "after",
      name: "The porch, after",
      alt: ["The same house at dusk, painted blue with cream trim, lights on.", "The finished porch, closer.", "The front steps and post, freshly painted."],
      cover: "a",
      posts: {
        found: {
          hook: "It was gray for thirty years.",
          says: ["Nine working days.", "Two coats, every board.", "Same house."],
          caption: "Northside, finished on a Thursday. Shown with the owners’ permission. If you walk past, look at the window trim.",
        },
        back: {
          hook: "One year on, we come back and look.",
          says: ["We walk the whole house.", "We touch up what moved.", "You keep the leftover can."],
          caption: "If we painted your house last year, your walk-round is due. It takes half an hour and you do not have to be home. Reply with a week that suits you.",
        },
      },
      no: "It is the picture everyone wants, and it explains nothing about how you got there.",
    },
    {
      key: "jar",
      name: "The last cup",
      alt: ["A jar of blue paint with a handwritten label beside a brush.", "The label on the jar, close.", "The jar and brush on a porch step."],
      cover: "b",
      posts: {
        back: {
          hook: "Did you keep your jar?",
          says: ["Every house gets one.", "Labeled by room and date.", "It saves a phone call."],
          caption: "We leave a labeled jar with every job. If yours has dried out, send us a photo of the label and we will mix another for the scuff by the door.",
        },
        trusted: {
          hook: "What we leave behind.",
          says: ["No flakes in the grass.", "No drips on the step.", "One labeled jar."],
          caption: "The last thing we do is pick up. The second to last is this jar, with the color, the room and the date on it.",
        },
      },
      no: "It is a joke between you and your customers. Strangers will not get it, and that is fine.",
    },
    {
      key: "evening",
      name: "Off the porch, dusk",
      alt: ["The street at dusk seen from a porch.", "A violet and orange sky between porch posts.", "Rooftops across the street, two windows lit."],
      cover: "b",
      posts: {},
      no: "A lovely sky, taken after a long day. It has nothing to do with paint. Send it to the crew.",
    },
  ],
  out: {
    number: { what: "the house number", why: "With the number in it, this is a public post about where somebody lives. Crop it out." },
  },
  replies: {
    setup: "after",
    job: "found",
    list: [
      {
        text: "Looks great. What would you charge for a two story in Clifton?",
        from: "A stranger, under the finished porch",
        best: "private",
        then: {
          here: "A number typed under a photo is a quote nobody measured. The next person will hold you to it.",
          private: "“Depends on the prep more than the size. I’ve sent you a message, and we can look at it this week.” Everyone sees how you work. One person gets the visit.",
          leave: "He asked for a price. He will ask someone else by dinner.",
        },
      },
      {
        text: "Did you test for lead before you scraped? My kids play next door.",
        from: "A neighbor",
        best: "here",
        then: {
          here: "“Yes, before we started. We worked wet, kept everything on plastic and took it with us. Happy to show you the report.” That is worth more than the photo.",
          private: "The question was public, so the silence is too.",
          leave: "The one thing a parent needs to know, unanswered under a pretty picture.",
        },
      },
      {
        text: "Should have left it gray",
        from: "Someone with opinions",
        best: "leave",
        then: {
          here: "You would be arguing about a color your customer chose, in front of your customer.",
          private: "There is nothing to put right.",
          leave: "People are allowed not to like blue. The owner has already replied with a photo of the front door.",
        },
      },
    ],
  },
  paid: {
    best: "after",
    before: ["The owners have agreed in writing to an ad, which is more than a post", "It only runs in the ZIP codes your crew drives to", "The license and the lead-safe certification are on the page it opens"],
  },
};
