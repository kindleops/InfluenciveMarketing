# 14 · Complete example websites

Status: strategy (F-13D-LABS §05). The first site, **Fenwright** (fictional architecture
practice), is built in the Founding Collection.

## 1. What an example website is

It is a complete, premium website for one of the fictional Brand Studio businesses. It is
built to the standard of Ascervon's commercial work and connected to that brand's kit. A
visitor can do four things with it:

1. explore the fictional identity (the kit);
2. examine its website (a live preview at every breakpoint);
3. customise the design system (the kit's tokens drive the site);
4. download the permitted source and run it.

Every page carries a persistent "Fictional example by Ascervon Labs" marker. No client work
and no internal or commercial Ascervon software is used or exposed.

## 2. What ships with each site

| Item | Detail |
|---|---|
| Live preview | Every route, at desktop, tablet and phone widths |
| Responsive layouts | Recomposed at 390 px, not shrunk |
| Editable source | A standalone Next.js app (App Router, TypeScript, CSS Modules) generated from `src/labs/sites/<slug>/`, which imports nothing from this repository |
| Component inventory | Every component in the site, with its file and purpose, in the site README |
| Design tokens | One tokens file (DTCG JSON and CSS custom properties), shared with the kit |
| Customisation instructions | README: tokens, fonts, content, adding a page |
| Assets | Original only: drawn SVG and CSS, plus the OFL fonts with their licence. No stock imagery and no AI imagery presented as real. |
| Installation | `npm install` and `npm run dev`. Verified by building the packaged app in a clean directory (doc 15). |
| Licensing | Code under MIT. Brand assets (marks, imagery) under the kit's licence. They may not be used as a real business's identity. The kit's licence allows commercial use, but not redistribution or resale of the unchanged assets (D3, pending counsel). |

## 3. The programme

| # | Site | Kit | World | Collection |
|---|---|---|---|---|
| W1 | **Fenwright**: architecture practice | K3 | Engineering and editorial | C0 |
| W2 | Halvarre: small-batch skincare (product pages, cart preview) | K5 | Luxury | C6 |
| W3 | An AI and technology product (fictional) | new kit | Intelligence | later |
| W4 | A hospitality property (fictional) | new kit | Luxury | later, after the hospitality flagship is reviewed, to avoid echoing an unapproved direction |
| W5 | Real estate, a creative studio, professional services, e-commerce | new kits | Commercial and creative | later |

Each later site needs:

- a kit first, with its name checked (D12);
- the same verification as a component;
- the founder's review.
