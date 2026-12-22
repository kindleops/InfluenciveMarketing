import type { Shoot } from "../types";

export const dogs: Shoot = {
  id: "dogs",
  business: "Burrowell",
  line: "Dog walking gear · Asheville, NC",
  example: "Example. Burrowell is invented, and so are its products, posts, comments and customers.",
  day: "One day with the harness, the leash and no dog. Eight setups, three exposures each.",
  places: ["reel", "feed", "square", "pin"],
  setups: [
    {
      key: "fit",
      name: "The harness, on the form",
      alt: ["A rust colored harness on a canvas dog form on a stand.", "The harness from the front, leash clipped at the chest.", "The chest strap and side buckle, close."],
      cover: "b",
      posts: {
        found: {
          hook: "For the dog who backs out of everything.",
          says: ["Two buckles.", "Four places to adjust.", "One clip at the chest."],
          caption: "Fitted on a form because our tester would not sit still. If your dog has reversed out of a harness in a parking lot, start with the fit guide.",
        },
        answer: {
          hook: "Front clip or back clip?",
          says: ["Back clip for easy walkers.", "Front clip for pullers.", "This one has both."],
          caption: "A clip at the chest turns a pulling dog back toward you. A clip on the back is kinder for a long, loose walk. No harness trains a dog by itself.",
        },
      },
      no: "It shows the shape and nothing about how it wears. Nobody trusts a harness that has never been outside.",
    },
    {
      key: "girth",
      name: "Where to measure",
      alt: ["A yellow tape measure around the chest of a canvas dog form.", "The tape where it meets, just behind the front legs, close.", "The harness on the form with the tape hanging beside it."],
      cover: "b",
      posts: {
        answer: {
          hook: "You are probably measuring the wrong place.",
          says: ["Not the neck. The chest.", "Just behind the front legs.", "Two fingers under the tape."],
          caption: "Almost every return starts with a neck measurement. Go round the deepest part of the chest, leave room for two fingers, and choose the size from that number.",
        },
        back: {
          hook: "Puppy? Measure again this month.",
          says: ["They grow at the chest first.", "Two fingers under the strap.", "Fewer than that? Size up."],
          caption: "If your harness arrived in spring, measure again now. Exchanges for a bigger size are easy, and the old one goes to the shelter down the road.",
        },
      },
      no: "It is a lesson. It earns a save from people who have the problem, and a shrug from everyone else.",
    },
    {
      key: "clip",
      name: "Leash and ring",
      alt: ["A steel leash clip joined to the ring of an orange leather strap on navy cloth.", "The gate of the clip, close.", "The stitching and the ring, from above."],
      cover: "b",
      posts: {
        trusted: {
          hook: "Listen for the second click.",
          says: ["Steel, one piece.", "The gate closes on itself.", "Stitched, then stitched again."],
          caption: "The clip and the stitching around the ring take the whole pull, so that is where we spend the money. Pull tests are on the product page, with the ones we failed.",
        },
      },
      no: "A clip is a clip to anyone who has not lost a leash. It proves quality to a shopper who is nearly there.",
    },
    {
      key: "lengths",
      name: "Four, eight, fifteen",
      alt: ["Three coiled leashes, tan, orange and navy, with cards reading 4, 8 and 15 feet.", "The orange coil, closer.", "The long navy coil with its card."],
      cover: "a",
      posts: {
        answer: {
          hook: "How long should a leash be?",
          says: ["Four feet for the sidewalk.", "Eight for the park.", "Fifteen for coming when called."],
          caption: "Four feet keeps a dog beside you in town. Eight gives room to sniff. Fifteen is for practice, in a field, with a pocket full of something good. Check your local leash rules.",
        },
        found: {
          hook: "Pick your walk.",
          says: ["Coffee run.", "Sunday park.", "Whole field."],
          caption: "Three lengths, three kinds of Saturday. Which one is yours?",
        },
      },
      no: "Neat and clear. It has nothing for someone who bought one last month.",
    },
    {
      key: "mud",
      name: "The hallway, after",
      alt: ["Muddy paw prints crossing a wooden hallway from the front door.", "The prints from low down, boots by the wall.", "The trail of prints from above."],
      cover: "c",
      posts: {
        found: {
          hook: "He was quiet for eleven seconds.",
          says: ["Eleven seconds.", "Front door to kitchen.", "No regrets at all."],
          caption: "No product in this one. Tag the dog.",
        },
        back: {
          hook: "Harness first, floor second.",
          says: ["Cold water, no soap.", "Hang it, no dryer.", "Then find a mop."],
          caption: "Mud season. Rinse the harness in cold water and hang it up. The dryer is what ruins the webbing. The floor is between you and the dog.",
        },
      },
      no: "Everyone with a dog knows this hallway. It proves nothing about your stitching, and it does not have to.",
    },
    {
      key: "rain",
      name: "Rain on the jacket",
      alt: ["Water beading on orange coated fabric.", "Drops on the fabric, close.", "Drops beside a navy zip."],
      cover: "a",
      posts: {
        trusted: {
          hook: "Ten minutes under the hose.",
          says: ["It beads.", "It runs off.", "The zip is the weak spot."],
          caption: "We hosed it for ten minutes. The fabric held and a little came in at the zip, so the next batch has a flap over it. Water resistant, and we will keep saying that until it is more.",
        },
      },
      no: "Rain on cloth could be anybody’s jacket. It is evidence, and evidence needs a reader who already cares.",
    },
    {
      key: "trail",
      name: "Up on the rocks",
      alt: ["A harness and bowl on a boulder in pine woods.", "The harness and navy leash on the rock, closer.", "The boulder among the trees, late light."],
      cover: "b",
      posts: {
        found: {
          hook: "Water break. Yours too.",
          says: ["Two miles in.", "Bowl out.", "Leash off your wrist."],
          caption: "Carry a bowl, stop before they ask, and keep the leash on where the trail says so. What is your two mile spot?",
        },
        trusted: {
          hook: "A year on the same dog.",
          says: ["Two hundred walks.", "The color has faded.", "The stitching has not."],
          caption: "This one belongs to our packer. She has had it for a year and we asked to borrow it. It is meant to look like this.",
        },
      },
      no: "It is all mood. Someone deciding on a size will learn nothing here.",
    },
    {
      key: "bed",
      name: "The empty bed",
      alt: ["A round dog bed on a wooden floor in window light.", "The bed closer, a loop of leash on it.", "A tennis ball beside the bed."],
      cover: "c",
      posts: {},
      no: "Quiet, well lit, and you do not sell beds. People would ask for the one thing you cannot ship.",
    },
  ],
  out: {},
  replies: {
    setup: "girth",
    job: "answer",
    list: [
      {
        text: "Mine is between a medium and a large. Which one?",
        from: "A shopper, on her phone",
        best: "here",
        then: {
          here: "“Go up. The large has room to come in, and the medium has nowhere to go.” The most useful line on the page, and half the readers needed it.",
          private: "She finds out. Everyone else between two sizes sends the same message.",
          leave: "She closes the tab with one in her cart.",
        },
      },
      {
        text: "The buckle on ours snapped and my dog got into the road. Do you people test anything?",
        from: "A customer, order from May",
        best: "private",
        then: {
          here: "You would be guessing at a safety fault in public, before anyone has seen the buckle.",
          private: "“That should never happen. Is he all right? I’ve messaged you and we want that buckle back today.” Then stop using that batch until you know.",
          leave: "A safety complaint left alone is the one people screenshot.",
        },
      },
      {
        text: "Dogs don’t need any of this, mine walks fine on a rope",
        from: "A man with a rope",
        best: "leave",
        then: {
          here: "You will not sell him a harness. You will spend an afternoon.",
          private: "He did not ask for anything.",
          leave: "Good for the dog. Nobody is confused by it, and nobody is hurt.",
        },
      },
    ],
  },
  paid: {
    best: "fit",
    before: ["You hold the right to use it in an ad, and a creator’s post says it is paid", "Every claim in it has something behind it on the product page", "That size and color are in stock"],
  },
};
