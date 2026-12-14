import type { MegaSection } from "@/labs/ui/mega-menu/MegaMenu";

/* Datumvale: a fictional building-records company. Its navigation, shared by
   the Experience and the Developer demo. Every link has a drawing
   (drawings.tsx). Example data. */
export const SECTIONS: MegaSection[] = [
  {
    id: "platform",
    label: "Platform",
    href: "#platform",
    statement: "Survey, model and hand over a building with one record that stays true.",
    groups: [
      {
        title: "Capture",
        links: [
          { label: "Site survey", href: "#survey", note: "Scans to measured plans" },
          { label: "Condition reports", href: "#condition", note: "Defects pinned to rooms" },
          { label: "Photo records", href: "#photos", note: "Every photo placed on the plan" },
        ],
      },
      {
        title: "Model",
        links: [
          { label: "Plan editor", href: "#plans", note: "Walls, openings and levels" },
          { label: "Sections", href: "#sections", note: "Cut anywhere, stay in step" },
          { label: "Schedules", href: "#schedules", note: "Doors, finishes, areas", badge: "New" },
        ],
      },
      {
        title: "Hand over",
        links: [
          { label: "Asset register", href: "#assets", note: "Everything installed, and where" },
          { label: "Operations manual", href: "#manual", note: "Manuals that open at the room" },
        ],
      },
    ],
  },
  {
    id: "solutions",
    label: "Solutions",
    href: "#solutions",
    statement: "The same record, arranged for each person on a project.",
    groups: [
      {
        title: "By role",
        links: [
          { label: "Architects", href: "#architects", note: "Drawings that stay current" },
          { label: "Contractors", href: "#contractors", note: "Snags closed on site" },
          { label: "Building owners", href: "#owners", note: "A building you can ask questions of" },
          { label: "Heritage surveyors", href: "#heritage", note: "Stone by stone" },
        ],
      },
      {
        title: "By building",
        links: [
          { label: "Libraries and archives", href: "#libraries", note: "Stacks, reading rooms, stores" },
          { label: "Schools", href: "#schools", note: "Classrooms and corridors" },
          { label: "Housing", href: "#housing", note: "Terraces to towers" },
        ],
      },
    ],
  },
  {
    id: "resources",
    label: "Resources",
    href: "#resources",
    statement: "How to measure well, written down by people who do it.",
    groups: [
      {
        title: "Learn",
        links: [
          { label: "Field guide", href: "#guide", note: "A building surveyed in a day" },
          { label: "Drawing standards", href: "#standards", note: "Layers, names and title blocks" },
          { label: "Release notes", href: "#releases", note: "What changed, and why" },
        ],
      },
    ],
  },
  {
    id: "company",
    label: "Company",
    statement: "A small team of surveyors and engineers.",
    groups: [
      {
        title: "Company",
        links: [
          { label: "About", href: "#about", note: "Why a datum matters" },
          { label: "Careers", href: "#careers", note: "Open roles" },
          { label: "Contact", href: "#contact", note: "Talk to a person" },
        ],
      },
    ],
  },
];
