import type { Shoot } from "../types";

export const clinic: Shoot = {
  id: "clinic",
  business: "Umberfield Dental",
  line: "Fort Collins, Colorado",
  example: "Example. Umberfield Dental is invented, and so are its posts, comments and schedule. No patient appears, real or otherwise.",
  day: "One morning before the first patient. Eight setups, three exposures each.",
  places: ["reel", "feed", "square", "map"],
  setups: [
    {
      key: "chair",
      name: "Room two, seven a.m.",
      alt: ["A dental treatment room in morning light, the chair empty.", "The teal chair, closer.", "The chair and window from the other side."],
      cover: "b",
      posts: {
        found: {
          hook: "Nobody has been in this chair for a while?",
          says: ["No lecture.", "No list on day one.", "Just a look."],
          caption: "If it has been years, you are who we had in mind. Tell us when you book and we will add ten minutes. Fort Collins, on College Avenue.",
        },
        trusted: {
          hook: "Room two gets the good light.",
          says: ["You face the window.", "Tell us to stop, any time.", "We stop."],
          caption: "Raise a hand and everything stops. That is the only rule in room two.",
        },
      },
      no: "A clean room is the least people expect. It does not explain a single thing we do in it.",
    },
    {
      key: "bridge",
      name: "Under the bridge",
      alt: ["A model of teeth with a three tooth bridge.", "Floss beginning to pass under the bridge.", "Teal floss held under the false tooth, close."],
      cover: "c",
      posts: {
        answer: {
          hook: "You can’t floss a bridge the normal way.",
          says: ["The teeth are joined.", "Go in from the side.", "Then hug the underside."],
          caption: "A floss threader takes the floss under the false tooth, where the trouble starts. Ask your hygienist for one at your next visit. General information, and your mouth may differ.",
        },
        trusted: {
          hook: "Our hygienist teaches this ten times a day.",
          says: ["On a model first.", "Then in a mirror.", "Then you do it."],
          caption: "Nobody goes home with a leaflet. We show you on this model, and you try it before you leave.",
        },
      },
      no: "A plastic jaw will not charm a stranger. It is for people who have a bridge, and they will save it.",
    },
    {
      key: "guards",
      name: "Six sports guards",
      alt: ["Six mouthguards in team colors laid out in two rows.", "The orange and yellow guards, close.", "The guards and a case with a strap."],
      cover: "a",
      posts: {
        found: {
          hook: "Tryouts are in two weeks.",
          says: ["Ten minute scan.", "Pick the color.", "Ready in a week."],
          caption: "A guard made for your mouth stays in, so it gets worn. Which color is your school?",
        },
        back: {
          hook: "Did they grow?",
          says: ["New teeth.", "Old guard.", "Bring it with you."],
          caption: "If your child’s guard is from last season, bring it to the next cleaning. We check the fit while they are in the chair.",
        },
      },
      no: "Bright and quick to read. It is a product, and it does not tell anyone whether we are kind.",
    },
    {
      key: "quiet",
      name: "The quiet room",
      alt: ["A dim treatment room with the blind down and a lamp on low.", "The chair with a weighted blanket folded on it.", "Headphones and dark glasses on a small table."],
      cover: "c",
      posts: {
        found: {
          hook: "One room here has the lights down.",
          says: ["Blind closed.", "Lamp on low.", "Take your time."],
          caption: "Ask for the quiet room when you book. It is the same dentistry in a calmer place, for anyone who would like it. You do not have to say why.",
        },
        answer: {
          hook: "What if the noise is the worst part?",
          says: ["Headphones.", "Dark glasses.", "A blanket with some weight."],
          caption: "All of it is on the table in the quiet room. You can bring your own playlist, and someone to sit with you.",
        },
      },
      no: "It speaks gently to a few people. It is no use to a parent asking about a chipped tooth tonight.",
    },
    {
      key: "pouch",
      name: "Opened in front of you",
      alt: ["Three sterile instrument pouches on a steel tray.", "The pouches from the side, the seals visible.", "One pouch and its indicator mark, close."],
      cover: "a",
      posts: {
        trusted: {
          hook: "Ask to see the seal.",
          says: ["Cleaned.", "Sealed, then sterilized.", "Opened when you sit down."],
          caption: "The mark on the pouch changes color when it has been through the full cycle. We open it in front of you. You can always ask, here or anywhere.",
        },
        answer: {
          hook: "How do you know it is clean?",
          says: ["Look for the mark.", "Look for the date.", "Look for an unbroken seal."],
          caption: "Three things any patient can check at any practice, in five seconds, without feeling awkward about it.",
        },
      },
      no: "Reassuring, and a little chilly. Nobody has ever sent a friend a picture of a pouch.",
    },
    {
      key: "desk",
      name: "Welcome in",
      alt: ["A reception desk with flowers, a monitor showing the day’s schedule.", "The desk and the monitor, closer.", "The bell and a bowl of toothbrushes, the monitor out of view."],
      cover: "c",
      posts: {
        back: {
          hook: "Your two minutes at the desk.",
          says: ["Check your insurance.", "Pick the next date.", "Take a brush."],
          caption: "Before you go, we book the next one so you do not have to remember. Moved, or changed plans? Tell us at the desk and it is done.",
        },
        trusted: {
          hook: "A person answers this phone.",
          says: ["Before eight, leave a message.", "After eight, a person.", "Usually the same one."],
          caption: "She has been at this desk since we opened and she knows which chair you like.",
        },
      },
      no: "A front desk is a front desk. It means something once you have walked past it.",
    },
    {
      key: "brushes",
      name: "Four brushes",
      alt: ["Toothbrushes in a glass in morning light.", "The brush heads, close.", "The glass and a tube of toothpaste."],
      cover: "b",
      posts: {
        answer: {
          hook: "Soft, medium or hard?",
          says: ["Soft.", "Always soft.", "You are pressing too hard."],
          caption: "Hard bristles wear gums and do not clean any better. If yours are splayed after a month, that is your hand and not the brush.",
        },
        found: {
          hook: "You are holding it too tight.",
          says: ["Three fingers.", "Not a fist.", "Try it tonight."],
          caption: "Hold your toothbrush with three fingers and you cannot press too hard. Try it tonight, then make somebody else in the house try it.",
        },
        back: {
          hook: "Three months old? Swap it.",
          says: ["January.", "April.", "July. October."],
          caption: "New season, new brush. If you are due a cleaning too, we have one waiting for you with your visit.",
        },
      },
      no: "Anyone could post this, and everyone has. It is useful, and it is not about us.",
    },
    {
      key: "view",
      name: "The foothills",
      alt: ["Foothills in layers through a waiting room window.", "The window and the bench beneath it.", "A plant on the bench, the hills beyond."],
      cover: "a",
      posts: {},
      no: "We are lucky with the view. It gets the most hearts and nobody has ever booked a cleaning because of a hill.",
    },
  ],
  out: {
    names: { what: "this morning’s schedule, with names", why: "A name on a dentist’s schedule is protected health information. This exposure does not run anywhere." },
  },
  replies: {
    setup: "bridge",
    job: "answer",
    list: [
      {
        text: "Does this work for implants too?",
        from: "A general question",
        best: "here",
        then: {
          here: "“For many, yes, with a softer floss. Ask your own dentist which kind you have.” It teaches everyone and it is about nobody.",
          private: "The next person with an implant asks again on Thursday.",
          leave: "A clear question under a post that promised answers.",
        },
      },
      {
        text: "You did my crown in June and it still hurts",
        from: "Someone who may be a patient",
        best: "private",
        then: {
          here: "“Sorry about your crown” confirms in public that this person is your patient. That alone can break health privacy law.",
          private: "“We can’t talk about anyone’s care here, and we’d like to help. Please call the desk and ask for the office manager.” It confirms nothing and it opens the door.",
          leave: "She is in pain. Whoever she is, someone should pick up a phone.",
        },
      },
      {
        text: "dentists are a scam",
        from: "Someone with a sore wallet",
        best: "leave",
        then: {
          here: "You would be debating a stranger under a picture of a jaw.",
          private: "He did not ask for help.",
          leave: "Keep teaching. That is a better answer than the one you wanted to type.",
        },
      },
    ],
  },
  paid: {
    best: "guards",
    before: ["No patient, photo or review appears without a signed authorization", "The ad is aimed at a place and never at a condition", "There is room in the schedule for new patients this month"],
  },
};
