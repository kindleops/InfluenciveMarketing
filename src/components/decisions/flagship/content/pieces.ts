import type { Piece } from "./types";

const roof: Piece = {
  key: "service",
  business: "Tarrowby Roofing",
  kind: "commercial roofs, Ohio",
  rivals: ["Ashgrove Roofing", "Penloft Roofing"],
  title: "How long does a commercial roof actually last?",
  asked: "Asked by a facilities manager, on a sales call",
  expert: "site manager",
  signer: "head of estimating",
  checked: "Checked against two manufacturers’ warranty terms and the building code",
  figure: { key: "roof", alt: "A flat roof cut open: a pool around the drain, wet insulation under it, and a round core lifted out beside it", caption: "The water by the drain, and the core that tells you what is under it." },
  draft: [
    { id: "d1", text: "A commercial roof is one of the most important investments a building owner can make." },
    { id: "d2", text: "Most commercial roofs last between 15 and 30 years, depending on a number of factors." },
    { id: "d3", text: "These include the material, the climate and the quality of the installation." },
    { id: "own", text: "Last spring our crew cut into a nine-year-old roof in Dayton and wrung water out of the insulation.", own: true },
    { id: "d4", text: "Regular maintenance is key to extending the life of your roof." },
    { id: "d5", text: "At {us}, we take pride in quality workmanship and outstanding service." },
    { id: "d6", text: "Contact {us} today to find out how we can help." },
  ],
  ours: "Ours. The crew was there.",
  gaps: [
    {
      id: "warranty",
      easy: { q: "Can you tell us about warranties?", min: 3, gives: "A range of warranties is available to suit every building." },
      real: { q: "What do owners believe about the warranty that costs them money?", min: 5, gives: "The warranty tells you what the manufacturer will pay for. It doesn’t tell you how long the roof will last.", backed: "Two manufacturers’ warranty terms, read side by side" },
    },
    {
      id: "drain",
      easy: { q: "What makes a roof last?", min: 4, gives: "It comes down to good materials and skilled people." },
      real: {
        q: "You walk onto a roof you have never seen. Where do you go first?", min: 6,
        gives: "I go to the drains first. A ring of dirt around one means water has been sitting there. If it sits for a day, the roof is finished.",
        backed: "48 hours is the usual definition of ponding in the trade",
        check: { was: "If it sits for a day, the roof is finished.", now: "If it is still there 48 hours after the rain, somebody should look underneath.", why: "Standing water is a warning. The usual test is 48 hours, and it does not condemn a roof by itself." },
      },
    },
    {
      id: "dry",
      easy: { q: "When should a roof be replaced?", min: 3, gives: "When the time comes to replace your roof, call a professional." },
      real: {
        q: "When do you tell somebody not to replace it?", min: 5,
        gives: "If the insulation is dry and the deck is sound, don’t replace it. Patch it, or go over the top. You find out by cutting a core, and that takes an hour.",
        backed: "The building code, on roof recovering",
        check: { was: "or go over the top.", now: "or, if there is only one roof up there already, go over the top.", why: "The code generally stops at two roofs. A third means taking everything off." },
      },
    },
    {
      id: "ask",
      easy: { q: "Any tips for choosing a contractor?", min: 3, gives: "Always choose a licensed and insured contractor." },
      real: { q: "What should they ask you that nobody asks?", min: 4, gives: "Ask who comes back in year two. And ask for photographs of the insulation, taken before it was covered.", backed: "What the crew already photographs on every job" },
    },
  ],
  cuts: [
    { key: "reply", name: "The reply", to: "To the facilities manager who asked", title: "Your question about the roof", open: "You asked how long yours has left. I can’t say from here, but you can find out a good deal yourself.", lines: ["drain", "dry"], close: "Send me the last inspection report and I will mark it up for you." },
    { key: "letter", name: "The newsletter", to: "To building managers, on Thursday", title: "Go and look at your drains", open: "Rain is forecast, so here is a job for the day after.", lines: ["drain", "ask"], close: "The whole piece is on the site, with the part about warranties." },
    { key: "talk", name: "The talk", to: "Ten minutes at a property managers’ breakfast", title: "One roof in Dayton", open: "I want to tell you about one roof.", lines: ["own", "warranty", "dry"], close: "Who has cut a core this year?" },
  ],
  after: "Three building managers who read it already had a quote open. Two of them brought up the drains on a call.",
};

const saas: Piece = {
  key: "b2b-saas",
  business: "Trundlewick",
  kind: "warehouse software for 3PLs",
  rivals: ["Stowgrain", "Binlark"],
  title: "How should a 3PL bill for storage?",
  asked: "Asked by a warehouse owner, in a demo",
  expert: "sales engineer",
  signer: "head of billing product",
  checked: "Checked against three example contracts and one invoice",
  figure: { key: "month", alt: "One pallet received on May 22, billed three ways: split month charges a half and then a whole, anniversary one month, daily one day at a time", caption: "One pallet, received on May 22. By June 1, split month has billed it twice." },
  draft: [
    { id: "d1", text: "The logistics industry is changing faster than ever, and billing is no exception." },
    { id: "d2", text: "There are several ways for a 3PL to bill for storage." },
    { id: "d3", text: "The right one depends on your business and your customers." },
    { id: "own", text: "In May one of our customers was asked by a furniture importer in Ohio why a pallet had been billed twice in ten days.", own: true },
    { id: "d4", text: "Accurate billing builds trust and improves cash flow." },
    { id: "d5", text: "{us} makes storage billing simple, fast and accurate." },
    { id: "d6", text: "Book a demo of {us} today." },
  ],
  ours: "Ours. It was our customer’s invoice.",
  gaps: [
    {
      id: "split",
      easy: { q: "Can you explain storage billing?", min: 4, gives: "Storage can be billed by the pallet, the square foot or the cubic foot." },
      real: { q: "Why was the furniture importer billed twice?", min: 5, gives: "The pallet came in on the 22nd, so it was charged half a month. On the 1st it was charged a whole one. Nobody made a mistake. That is what split month billing does.", backed: "The invoice itself, with the names removed" },
    },
    {
      id: "anniversary",
      easy: { q: "What are the pros and cons of each method?", min: 4, gives: "Every method has its advantages and disadvantages." },
      real: {
        q: "If you were the one paying, which would you ask for?", min: 6,
        gives: "If your stock sits, ask for anniversary billing. Each pallet gets its own month, from the day it came in. Warehouses hate it, because they have to send an invoice every day.",
        backed: "Terms in three example contracts",
        check: { was: "because they have to send an invoice every day.", now: "because every receipt then has a billing date of its own to track.", why: "Most still send one invoice a month. The work is in tracking the dates." },
      },
    },
    {
      id: "daily",
      easy: { q: "When does daily billing make sense?", min: 3, gives: "Daily billing offers flexibility for fast-moving stock." },
      real: { q: "When do you talk somebody out of daily billing?", min: 5, gives: "Don’t bill by the day if you can’t count every day. A daily bill is only as honest as last night’s count. If the count is a week old, the bill is a guess.", backed: "The sales engineer’s own rule, given as opinion" },
    },
    {
      id: "received",
      easy: { q: "Any best practices?", min: 3, gives: "Review your contracts regularly." },
      real: { q: "What should be in the contract and never is?", min: 4, gives: "Write down what “received” means. The truck arrives on Friday the 15th and is put away on Monday the 18th. Under split month, that weekend is worth half a month of storage.", backed: "Worked from the split month rule: by the 15th a full month, after it a half" },
    },
  ],
  cuts: [
    { key: "reply", name: "The reply", to: "To the warehouse owner from the demo", title: "The storage question", open: "Here is what we would tell a friend with your kind of stock.", lines: ["anniversary", "daily"], close: "If you send last month’s receipts, we will bill them all three ways so you can compare." },
    { key: "letter", name: "The newsletter", to: "To warehouse finance teams, on Tuesday", title: "What does “received” mean in your contract?", open: "One word, and it can be worth half a month.", lines: ["received"], close: "The piece also covers when daily billing goes wrong." },
    { key: "talk", name: "The talk", to: "Ten minutes at a regional 3PL meetup", title: "Billed twice in ten days", open: "I want to tell you about one pallet.", lines: ["own", "split", "anniversary"], close: "Hands up if your invoices say which method you use." },
  ],
  after: "Four warehouses that read it were already in a trial. One forwarded it to its own customer.",
};
const retirement: Piece = {
  key: "fintech",
  business: "Brimvale",
  kind: "401(k) plans, Milwaukee",
  rivals: ["Corvale Retirement", "Penmarch Plans"],
  title: "Does your state require you to offer a retirement plan?",
  asked: "Asked by a bakery owner, by email",
  expert: "plan consultant",
  signer: "chief compliance officer",
  checked: "Checked against the Illinois and Wisconsin rules, with the date on the page",
  figure: { key: "line", alt: "Two bakeries on either side of a state line, with seven people counted on the Illinois side", caption: "Two shops, one owner. Illinois counts the seven people on its own side." },
  draft: [
    { id: "d1", text: "Saving for retirement has never been more important." },
    { id: "d2", text: "More and more states now require employers to offer a way to save." },
    { id: "d3", text: "Requirements vary from state to state, so it pays to understand the rules." },
    { id: "own", text: "In January a bakery owner in Milwaukee, with a second shop across the line in Illinois, asked us which state’s rule she follows.", own: true },
    { id: "d4", text: "A 401(k) can help you attract and keep good people." },
    { id: "d5", text: "{us} makes offering a 401(k) easy and affordable." },
    { id: "d6", text: "Get started with {us} today." },
  ],
  ours: "Ours. She asked us.",
  gaps: [
    {
      id: "counts",
      easy: { q: "Can you explain state mandates?", min: 4, gives: "State mandates require certain employers to offer a retirement savings option." },
      real: {
        q: "What did you tell the bakery owner?", min: 6,
        gives: "Illinois counts the people who work in Illinois. She has seven there, so she has to sign up. Wisconsin asks nothing of her today.",
        backed: "The Illinois program’s own rules for employers",
        check: { was: "She has seven there, so she has to sign up.", now: "She has seven there, the business is over two years old and it has no plan, so the rule reaches her.", why: "The headcount is one of three tests. An employer with a plan of its own is exempt." },
      },
    },
    {
      id: "ira",
      easy: { q: "What are the options?", min: 3, gives: "Employers can choose from a range of options." },
      real: { q: "What do owners think the state program is, that it isn’t?", min: 5, gives: "Most owners take the state program for a 401(k). It’s an IRA that comes out of the paycheck. The owner can’t add a match, even if she wants to.", backed: "How state automatic IRA programs are set up" },
    },
    {
      id: "midnight",
      easy: { q: "Why is a 401(k) better?", min: 3, gives: "A 401(k) offers many benefits for employers and employees alike." },
      real: { q: "When do you send somebody to the state program instead of us?", min: 5, gives: "If nobody is going to look after a plan, take the state program. A 401(k) comes with a filing every year and a person who answers for it. That could be you, at midnight.", backed: "The plan consultant’s opinion, kept by compliance" },
    },
    {
      id: "letter",
      easy: { q: "Any tips for employers?", min: 2, gives: "Speak to a professional to find out more." },
      real: { q: "What goes wrong in the first month?", min: 4, gives: "Don’t leave the letter in a drawer. If you already have a plan, you still have to tell the state so, or the reminders keep coming.", backed: "How employers claim an exemption" },
    },
  ],
  cuts: [
    { key: "reply", name: "The reply", to: "To the bakery owner’s accountant", title: "Your client’s two shops", open: "You asked for this in writing. Two shops, two states, one answer each.", lines: ["counts", "midnight"], close: "If she would like one plan for both shops, I can show you both what the year looks like." },
    { key: "letter", name: "The newsletter", to: "To accountants we work with, on Monday", title: "The letter in the drawer", open: "Somebody you advise may have had one of these.", lines: ["letter", "ira"], close: "Forward the piece to anyone with staff in more than one state." },
    { key: "talk", name: "The talk", to: "Ten minutes at a small business lunch", title: "Two shops, two states", open: "I want to tell you about a bakery.", lines: ["own", "counts", "midnight"], close: "Who here has had the letter?" },
  ],
  after: "Five employers who read it were already talking to us. Two of them chose the state program, on our advice.",
  foot: "General information, checked in October 2026. State rules change, and this is not legal or tax advice.",
};

const sleep: Piece = {
  key: "healthcare",
  business: "Kellingrove Sleep Medicine",
  kind: "Omaha, Nebraska",
  rivals: ["Fernmoor Sleep", "Harrowmere Sleep"],
  title: "CPAP isn’t working for me. What now?",
  asked: "Heard at the front desk, most weeks",
  expert: "respiratory therapist",
  signer: "sleep physician",
  checked: "Read by a physician, and by the privacy officer: no patient is described",
  figure: { key: "night", alt: "The pressure over one night: a low start that climbs while you fall asleep, then level until morning", caption: "One night. When the mask comes off says where to look." },
  draft: [
    { id: "d1", text: "A good night’s sleep is essential to your health and wellbeing." },
    { id: "d2", text: "CPAP is an effective treatment for obstructive sleep apnea." },
    { id: "d3", text: "Some people find it difficult to get used to at first." },
    { id: "own", text: "The first visit after your machine arrives is with the therapist who fits masks, and you bring the machine with you.", own: true },
    { id: "d4", text: "It is important to use your device every night." },
    { id: "d5", text: "The caring team at {us} is here to help." },
    { id: "d6", text: "Contact {us} to learn more." },
  ],
  ours: "Ours. It is how this clinic does it.",
  gaps: [
    {
      id: "when",
      easy: { q: "What are the common problems with CPAP?", min: 4, gives: "Common problems include dryness, leaks and discomfort." },
      real: { q: "Somebody says it isn’t working. What do you ask first?", min: 5, gives: "I ask what time it comes off. If it’s in the first ten minutes, I look at the pressure. If it’s three in the morning and they never felt it, I look at the mask.", backed: "The therapist’s own order of questions" },
    },
    {
      id: "ramp",
      easy: { q: "How long does it take to get used to?", min: 3, gives: "Getting used to CPAP takes time and patience." },
      real: {
        q: "What is on the machine that nobody has shown them?", min: 5,
        gives: "Ask about the ramp. The pressure starts low and comes up while you fall asleep. Half the people I see have never been shown it.",
        backed: "The settings on the machine. No count was found, so none is given",
        check: { was: "Half the people I see have never been shown it.", now: "Plenty of people I see have never been shown it.", why: "Nobody has counted. Without a count it cannot be half." },
      },
    },
    {
      id: "stop",
      easy: { q: "What are the alternatives?", min: 3, gives: "There are a number of alternatives to CPAP therapy." },
      real: { q: "When do you stop trying to make the mask work?", min: 6, gives: "If the fit is right and the pressure is right and you still dread it, the doctor talks about other treatments, like a device from a dentist. What I don’t want is the machine in a closet and nobody told us.", backed: "Oral appliances are an accepted alternative for some patients" },
    },
    {
      id: "cure",
      easy: { q: "Does CPAP work?", min: 2, gives: "CPAP is a well-established treatment." },
      real: {
        q: "What do you say when they ask if they’re cured?", min: 4,
        gives: "People ask if they’re cured. I tell them yes, as long as you wear it.",
        backed: "The wording is the physician’s",
        check: { was: "I tell them yes, as long as you wear it.", now: "I tell them it treats the apnea on the nights they wear it. It doesn’t cure it.", why: "CPAP treats apnea while it is in use. It is not a cure, and we cannot say so." },
      },
    },
  ],
  cuts: [
    { key: "reply", name: "The reply", to: "To anyone who calls about returning a machine", title: "Before you send it back", open: "Lots of people get to this point, and there are things to try first.", lines: ["when", "ramp"], close: "Bring the machine in. The visit is with the person who fits masks." },
    { key: "letter", name: "The newsletter", to: "To patients who asked for it, in the spring", title: "The button nobody showed you", open: "Have a look at your machine tonight.", lines: ["ramp", "cure"], close: "If something is wrong with the fit, call us before you stop." },
    { key: "talk", name: "The talk", to: "Ten minutes at a library health evening", title: "What time does it come off?", open: "Most of us know somebody with a mask in a drawer.", lines: ["when", "stop", "cure"], close: "Bring your questions, and your masks." },
  ],
  after: "The front desk now sends it to people who ask about returning a machine. Some come in for a fitting first.",
  foot: "General information for patients of an example clinic. It does not replace a visit. Talk to your own clinician before you change a treatment.",
};

export const PIECES: Record<string, Piece> = { service: roof, "b2b-saas": saas, fintech: retirement, healthcare: sleep };
