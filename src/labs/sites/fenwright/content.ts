/* Copyright (c) 2026 Ascervon. Fictional demonstration brand assets. Not licensed under MIT; terms of use are proposed and pending legal review. Code in other files is MIT.
 *
 * Words for the Fenwright example website. Fenwright is a fictional
 * architecture practice and every project here is a fictional, unbuilt
 * example made by Ascervon Labs. No real people, places, clients or
 * buildings are described. Facts marked "Example data" are invented for the
 * example or computed from the example drawings.
 */

export const PRACTICE = {
  name: "Fenwright",
  descriptor: "Architects",
  line: "Drawn to be built.",
  email: "studio@fenwright.example",
  notice: "Fictional example by Ascervon Labs",
  noticeLong: "Fenwright is a fictional architecture practice. This website is an example made by Ascervon Labs to show a complete identity in use. The projects are unbuilt and the facts are example data.",
};

export type Project = {
  slug: string;
  no: string;
  name: string;
  line: string;
  type: string;
  site: string;
  client: string;
  structure: string;
  status: string;
  year: string;
  /** Paragraphs for the narrative, in the essay face. */
  story: { heading?: string; text: string; note?: string }[];
  /** Which plates to show, in order. */
  plates: ("axo" | "plan0" | "plan1" | "section" | "elevation")[];
};

export const PROJECTS: Project[] = [
  {
    slug: "four-yards",
    no: "01",
    name: "Four Yards",
    line: "A terrace of four gabled houses, each with a walled yard to the street.",
    type: "Housing",
    site: "A corner plot in a small market town (fictional)",
    client: "A community land trust (fictional)",
    structure: "Loadbearing brick, timber first floor, slate-coloured roof",
    status: "Unbuilt example",
    year: "2026",
    plates: ["axo", "plan0", "plan1", "section", "elevation"],
    story: [
      {
        text: "The plot had been a builder's yard, then a car park, then nothing. The street around it is made of narrow houses with their gables turned to the pavement, and the brief asked for four homes that would stand in that row without pretending to be old.",
      },
      {
        heading: "A yard before the door",
        text: "Each house is set back six metres behind a brick wall the height of a person. The wall gives the street its edge back; the yard behind it is a room without a roof, with a gate, a tree and a place to sit in the sun. You pass through it to reach the front door, so arriving home has a threshold rather than a step off the pavement.",
        note: "Plate 02 · the ground floor plan shows the yards and gates.",
      },
      {
        heading: "Two rooms down, two rooms up",
        text: "The plans are deliberately plain: a front room on the street, a kitchen at the back that opens its whole width to a strip of garden, a straight stair against the party wall, and two bedrooms above. Plain plans are easy to furnish, easy to adapt and cheap to build well. The money that a complicated plan would have spent goes into thicker walls, timber windows and a roof that will last.",
        note: "Plate 04 · section A–A, cut through the kitchens and the stairs.",
      },
      {
        heading: "Four gables, one roof line",
        text: "Each house has its own pitched roof, ridge running front to back, so the terrace reads from the street as four houses rather than one long block. The gables are the same height and the same brick as the walls below them, and the windows line up across all four, which is what makes them a terrace.",
      },
    ],
  },
  {
    slug: "the-weighhouse",
    no: "02",
    name: "The Weighhouse",
    line: "A brick shed from the age of carts, kept as it was, with a new gallery set inside it.",
    type: "Reuse · workshop",
    site: "The edge of a goods yard by a canal (fictional)",
    client: "A cooperative of furniture makers (fictional)",
    structure: "Existing brick and timber; new steel and plywood gallery",
    status: "Unbuilt example",
    year: "2025",
    plates: ["section", "plan0", "plan1", "axo", "elevation"],
    story: [
      {
        text: "The shed is twenty-two metres long and ten wide, built of brick with a timber roof, tall windows down both sides and a cart door at the south end. Our first drawing of it was a measured survey, and the survey changed the brief: the building was sound, well lit and already shaped like a workshop. It needed very little.",
      },
      {
        heading: "Red is new",
        text: "On these drawings everything existing is drawn in black and everything new in red, as alterations have long been drawn. The red is small: a gallery across the north third of the shed, a stair to it, two steel columns, a store and a WC, new doors in the old cart opening and new glazing in the north gable. Everything else is repair.",
        note: "Plate 01 · section A–A, cut through the gallery: the new work is red.",
      },
      {
        heading: "A gallery that could be taken away",
        text: "The gallery stands on its own columns and is bolted, not built, to the old walls. It is where the makers keep their drawings and where visitors can watch the bench work below. If the shed is needed for something else in fifty years, the gallery comes out in a week and the brick is as it was.",
        note: "Plate 03 · the gallery plan: open to the workshop below.",
      },
      {
        heading: "Light from the north",
        text: "The north gable was blind brick with a small loading door. We have opened it into one large window, so the benches get the even, shadowless light that woodworkers ask for, and the long south windows are left as they were.",
      },
    ],
  },
  {
    slug: "long-room",
    no: "03",
    name: "Long Room",
    line: "A reading room for a village school: one table, eight bays, light from the roof.",
    type: "Education · library",
    site: "A school field at the edge of a village (fictional)",
    client: "A primary school governing body (fictional)",
    structure: "Timber frame on a timber floor, saw-tooth roof",
    status: "Unbuilt example",
    year: "2026",
    plates: ["axo", "section", "plan0", "elevation"],
    story: [
      {
        text: "The school asked for a library that children would choose to sit in. We drew one room, twenty-five metres long, with a single table down the middle and shelves along the north wall, and a lobby at the east end where coats and boots come off.",
      },
      {
        heading: "Eight bays",
        text: "The building is eight bays of three point six metres, each with its own window to the field and its own tooth of roof. A bay is about the size of a reading corner, so the long room is also eight small rooms, and a class can spread out along it without anyone being far from the table or the shelves.",
        note: "Plate 02 · section A–A shows the saw-tooth roof in profile.",
      },
      {
        heading: "Light from above",
        text: "The steep face of each roof tooth is glazed and the shallow face is boarded, so daylight falls into every bay from high on one side. On a bright day the light on the table is soft and even; on a grey one the room is still lighter than the classrooms.",
      },
      {
        heading: "Built by people who can be found locally",
        text: "Everything is timber that a local joiner can cut and fix: posts, boards, rafters and the long table itself. Nothing in the building needs a crane, and every piece can be replaced on its own.",
      },
    ],
  },
];

export const PRINCIPLES: { title: string; text: string }[] = [
  { title: "Survey before scheme.", text: "We measure what is on the site before we propose anything. Most good ideas are already there." },
  { title: "Draw the joint, not only the room.", text: "A building is built from where things meet. We draw those meetings early, at a scale someone could build from." },
  { title: "Red is for what is new.", text: "On every drawing of an existing building, our additions are drawn in red, so everyone can see what we are changing and what we are keeping." },
  { title: "Keep the drawing set readable.", text: "Fewer drawings, each one complete, are better than many that disagree. Every view of a project is cut from one model." },
  { title: "Design for the second owner.", text: "Plain rooms, sound materials and parts that can be replaced one at a time outlast the people who commissioned them." },
  { title: "Say it plainly.", text: "Our reports are written so that a client, a planner and a builder can all read the same page and agree on what it means." },
];

export const STAGES: { no: string; name: string; draw: string; receive: string }[] = [
  { no: "1", name: "Brief and survey", draw: "A measured survey of the site and any building on it", receive: "Survey drawings and a written brief we have agreed together" },
  { no: "2", name: "Scheme", draw: "Plans, sections and a card model, in two or three options", receive: "One chosen scheme and a cost check from a quantity surveyor" },
  { no: "3", name: "Permission", draw: "The drawings a planning authority asks for, and no more", receive: "An application, and our help through it" },
  { no: "4", name: "Technical design", draw: "Construction details, specification and a schedule of work", receive: "A tender package a builder can price precisely" },
  { no: "5", name: "On site", draw: "Answers to questions, revisions marked in red", receive: "Site visits, instructions and certificates" },
  { no: "6", name: "After", draw: "Record drawings of what was actually built", receive: "A drawing set for the building's next owner" },
];

export const ROLES: { role: string; text: string }[] = [
  { role: "Project architect", text: "Leads your project from the first survey to the last site visit, and is the person you call." },
  { role: "Architectural technologist", text: "Draws the details and the specification, and checks that what is drawn can be built." },
  { role: "Model maker", text: "Builds the card and timber models we design with and show you at each stage." },
  { role: "Practice manager", text: "Looks after fees, appointments and the programme, so the architects can draw." },
];

export const ESSAY = {
  slug: "the-red-line",
  title: "The red line",
  dek: "On drawing new work in red, and why a practice would build its identity out of drawing conventions.",
  date: "2026-11-02",
  dateLabel: "2 November 2026",
  minutes: 6,
  paragraphs: [
    "There is a convention in architectural drawing so old that nobody we know can say where it started. When you draw an alteration to an existing building, the existing fabric is drawn in black and the new work in red. A wall to be built is red. An opening to be made is red. A floor inserted into an old shed is a red line across a black section.",
    "It is a modest rule, and it does a great deal of work. It lets anyone who picks up the drawing (a client, a planning officer, a bricklayer, a neighbour) see at a glance what is being changed and what is being kept. It makes the architect's ambition visible, and so it makes the architect accountable for it. You cannot hide a large intervention in red ink.",
    "When we were asked what our practice should look like, we kept coming back to that rule. The question of identity for an architecture practice is awkward. The work is the identity, and the work takes years to build and is owned by other people. What we can show, from the first day, is how we draw.",
    "So the identity is made from drawing conventions. The mark is a section marker: a circle cut by the line of a section, with a solid triangle that says which way to look. The wordmark is lettered on a construction grid with a single pen, the way titles were lettered with a stencil before drawings were typed. The red in our palette is survey red, the colour of the site boundary and of new work, and we use it for exactly those things and for very little else.",
    "None of this is decoration. Each convention is there because it carries information. A dimension string tells you how far. A level datum tells you how high. A hatch tells you what something is made of when it is cut. A title block tells you what the drawing is, who drew it, at what scale and how many times it has been revised. A drawing that obeys these conventions can be read by anyone who has learned them, in any office, on any site.",
    "That is the quality we want in everything we make, including the website you are reading. It should be clear what each thing is. Labels should carry real information: the number of the drawing, the scale, the date. Nothing should be there only to look busy.",
    "There is a discipline in drawing to be built. A drawing for a competition can be beautiful and vague; a drawing for a builder cannot. Every line has to be somewhere, and every line costs money to build. We find that discipline improves the design rather than restricting it. When you have to draw the joint between the old brick and the new steel, you start to care about that joint, and the building is better for it.",
    "The red line is also a kind of promise. It says: this is all we intend to change. When the project is finished, the red becomes black on the record drawings, and the new work becomes part of the existing building for whoever alters it next. We like the idea that our additions will one day be drawn in black by someone else, and that they will be easy to read.",
  ],
};
