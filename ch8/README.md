# Externalities in 3D: Recitation 8

An interactive, slide-based 3D web app for a one-hour microeconomics recitation on **Chapter 8: Externalities** and **Problem Set 08**.

| # | Slide | What students can do |
|---|-------|----------------------|
| 1 | Foundations | Drop the external cost onto a 3D balance scale (Social cost = Private + External) |
| 2 | Pigouvian tax | Paper mill (P = 120 − 2Q, MC = 2Q, $24/tonne damage): tax slider shrinks the smoke, Q 30 → 24, DWL $72 → $0 |
| 3 | Subsidy | Tree planting: subsidy slider grows trees, Q 30 → 45, city cost $1,350 |
| 4 | Coase theorem | Club vs. hotel: switch the legal right, try soundproofing ($3,000) or windows ($4,500), let them bargain |
| 5 | Cap-and-trade | Plants A ($20/ton) and B ($50/ton): permit trade cuts cost from $3,500 to $2,000 |
| 6 | Quiz | QR code opens `quiz.html` on students' phones: 7 practice-final questions (Q7, Q8, Q16, Q31a–d) with instant feedback and a score. Space reveals each answer on the projector with Figure 4, Coase profit bars and the cigarette market in 3D |
| 7 | Calculator | Enter any linear demand/supply and external harm or benefit to get Q market, Q*, tax/subsidy, revenue and DWL |
| 8 | Keep exploring | Space assembles real QR codes for this site and the International Trade site (smoke condenses, containers stack); Q switches to dark-on-white scan mode; contact card |

## Launch

**Easiest:** download `index.html` and double-click it. It is fully self-contained (Three.js, OrbitControls and GSAP are bundled in), so it works offline in Chrome, Edge, Firefox or Safari.

**Online:** enable GitHub Pages (Settings → Pages → Deploy from branch → `main` / root) and open `https://oto199.github.io/Principles-of-Otofied-Micro/ch8/`.

**Controls:** ← / → switch slides · Space runs the slide's animation · drag to orbit, scroll to zoom · ◎ resets the camera · `#slide-3` in the URL opens a slide directly.

## Edit and rebuild

Source lives in `src/` (`page.html` for the slide text and layout, `app.js` for the 3D scenes and economics). `quiz-data.js` holds the quiz questions (used by both the deck and `quiz.html`; source `src/quiz.html` + `src/quiz.js`). `finale.js` (the last slide) is shared with the International Trade repo: change it in one, copy it to the other. After editing:

```bash
npm install
npm run build   # writes index.html
npm start       # builds and serves on http://localhost:8080
```

## Modelling notes

- Tree slide uses private benefit P = 60 − Q, supply P = Q and a $30 external benefit, which reproduces Q 30 → 45 and the $1,350 subsidy bill.
- Coase slide starts with $6,000 of noise damage (adjustable); any value above $3,000 gives the same result.
- Permit slide: each plant emits 100 tons and 100 tons must be cut in total.
