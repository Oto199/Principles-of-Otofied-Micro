# Project guide (for any AI assistant or developer continuing this work)

Read this file first. It explains what this repository is, how it is built, and the quality bar the existing work meets,
so new chapters look and behave like the old ones. Keep it up to date when you change conventions.

## 0. Our way of building (applies to any course, chapter or subject)

This is the general method. Sections 1–8 show how it is applied in this repository.

**The idea:** each course is a small interactive 3D *world* whose metaphor *is* a core idea of the subject
(solar system with supply and demand rings; a mountain whose height is utility). Chapters are places in that world.
Each chapter is a 3D slide deck the TA presents live, which students can also open on their phones afterwards.

**Workflow**
1. The TA supplies the content: lecture notes or a NotebookLM summary with notation, definitions, worked examples, and the problem set with solutions.
   Use **only** that content and its exact numbers and notation. Anything invented (an application, an example) is labelled "illustrative".
2. Before building, propose the world/metaphor, the step list and one or two "wow" moments; wait for the TA's OK on big decisions.
   Small polish can be done without asking.
3. Build, then check every step yourself in a real browser (screenshots at laptop and phone size, no console errors), fix, and only then deploy.
4. Explain what changed in short, plain language. Keep commits small so any change can be reverted.

**A good deck**
- 6–9 steps. Each step has one idea: a short text card (2–4 sentences), a 3D visual that *shows* the idea, and something to interact with
  (a button that animates the next stage, a slider, presets, a toggle). Space runs that step's main animation.
- Typical arc: intuition in 3D → the core mechanism animated in stages → interpretation/classification → special cases →
  a calculator with a preset for every problem-set question → comparison/extension → a real-world application → wrap-up map
  (every problem-set question → the step that answers it).
- Numbers always visible and exact; colours mean the same thing on every step and in the text.
- Works as a static projection too (readable without touching anything), and on a phone.

**A good home page**
- 3D world + a chapter bar (works without WebGL), locked/coming chapters shown minimally (🔒 + number), one feedback button, no byline; on phones the bar is one slim row.
- One tasteful, subject-themed easter egg that also teaches something.
- A switch between courses when there is more than one.

**Style**
- Each course gets its own visual identity (palette, fonts, panel style) so courses feel different, while the layout and controls stay familiar.
- English on screen; concise; no clutter; nothing overlapping.

## 1. What this is

Interactive 3D slide sites for microeconomics recitations at ISET, built by the TA (Otar Kantidze).
The TA presents in Georgian; **all on-screen text is English** (students study in English).
Live at **https://microbyoto.me** (GitHub Pages, repo `Oto199/Principles-of-Otofied-Micro`, branch `main`, root folder, `CNAME` file).

Two courses, each with its own 3D home page and a **course switch** (top-left pill: 🚀 Principles | 🏔️ Micro 1) on both homes:

| Course | Home | World / metaphor | Chapters |
|---|---|---|---|
| **Principles of Otofied Micro** (intro micro) | `/` → `index.html`, `home/` | Space: solar system. Sun = stylized star with thin **Demand (blue) / Supply (pink)** Saturn-style rings; planets = chapters | Ch. 8 Externalities (`ch8/`), Ch. 9 International Trade (`ch9/`), Ch. 11 Monopoly (`ch11/`, 11 theory slides, then all 44 questions of Problem set 11 grouped by figure, and one extra example), Ch. 12 Price Discrimination (`ch12/`), Ch. 13 Game Theory (`ch13/`, a 2D notepad); Ch. 10 coming soon |
| **Micro 1** (intermediate, Varian) | `/micro1/` → `micro1/index.html` | **The Utility Mountain**: terrain height = Cobb-Douglas utility, contour lines = indifference curves; chapters = camps on a trail to the summit | Ch. 8 Slutsky Equation (`micro1/ch8/`), Ch. 9 Buying and Selling (`micro1/ch9/`), Ch. 10 Intertemporal Choice (`micro1/ch10/`), Ch. 14 Consumer's Surplus (`micro1/ch14/`), Ch. 15 Market Demand (`micro1/ch15/`): every chapter = 7–10 short theory slides, then its whole problem set, part by part; locked: 12, 16 |

## 2. Tech stack and rules

- Plain **ES modules + three.js r170 + GSAP 3.12**, no framework. Libraries are vendored in `ch9/vendor/`
  (`three.module.js`, `OrbitControls.js`, `CSS2DRenderer.js`, `gsap.min.js`, `qrcode.js`). Pages load three via an import map
  (`{"imports":{"three":"<relative path>/ch9/vendor/three.module.js"}}`) and GSAP as a classic `<script>` (`window.gsap`).
- **Everything uses relative paths** so it works in a subfolder and on the custom domain. Never use absolute `/...` paths.
- **No build step** for the homes, `ch9/`, `ch12/` and `micro1/`. Exceptions: `ch8/` (Principles) is bundled with esbuild
  (`cd ch8 && npm run build` writes `index.html` + `quiz.html` from `src/`); `ch9` Tailwind CSS is rebuilt with `npm run build:css`.
- Labels are HTML via `CSS2DRenderer` (crisp text, KaTeX-free math using `<sub>/<sup>`).
  Gotcha: when you remove a group that contains `CSS2DObject`s, also call `obj.element.remove()` on each, or the labels stay on screen
  (see `Diagram.clear()` in `micro1/shared/map.js`). Hidden ancestors hide labels correctly.
- **Visitor statistics:** `analytics.js` (repo root) loads Umami Cloud (cookieless) on every page; each page includes it with a
  relative `<script src=".../analytics.js">` in `<head>`. It sends nothing unless `ID` is set and the host is microbyoto.me.
  The slide engines (`micro1/shared/deck.js`, `ch9/src/main.js`, `ch8/src/app.js`, `ch12/src/engine.js`) call `window.trackStep?.(n, title)` on each
  step change, giving events like `micro1/ch10 · step 5`. New pages must include the script; new engines must call `trackStep`.
- **Ch. 12 bloom is off by default** (`?glow` turns it on for testing): on some graphics cards it turned one invalid pixel into a black box.
  `?v=` on `main.js` and `engine.js` forces browsers past their cache; raise it when these files change.
- **Ch. 12 theory slides stay simple:** short stage text, a `how()` box with the solving steps and jump buttons to the questions that use them,
  and the longer lecture text folded in `more()`.
- **Ch. 11** (`ch11/src/`: `theory.js`, `slope.js` = slides 5–7 (slope and elasticity: demand as a row of people with maximum prices, the same row at two possible prices of one seller, then a seesaw), `problems.js` = questions, steps and graphs as data, `plot.js` = graph items with a first/last step and the question slides, `links.js` = the "?" menus; slide indexes in `data-go` count from 0) imports `ch12/src/engine.js` and `kit.js` and links `ch12/style.css`: keep the `?v=` numbers equal, and check Ch. 11 after changing them.
- **Micro 1 chapters (8, 9, 10, 14, 15) share one format**, `micro1/shared/ps.js` + `ps-text.js` + `ps.css`, on the Principles Ch. 12 engine, `kit.js` and `style.css` (check them too after changing Ch. 12 files). A chapter folder has `src/theory.js` (slides, plus `S` = slide titles and `M` = which theory slides the "?" of each part opens), `src/problems.js` (question texts and graphs), `src/steps.js` (solutions in words: idea, one small calculation per click `'words :: calculation :: note'`, answer, meaning) and `src/main.js` (`setup({ STEPS, S, M })`, then `startDeck`). In a graph, item `f` = the list of steps that reveals it; lists + 1 = the result. All imports of `ps.js` must use the same `?v=`, or two copies load and `setup` is lost. Ch. 15 re-exports it through `graph.js` / `text.js` and keeps `S`, `M` in `links.js`.
- **`micro1/ch{8,9,10,14}/3d.html`** = the earlier 3D decks (`main.js`, `slides/`, `solutions.js`, engine `micro1/shared/deck.js`), linked from the first theory slide. Keep them working. Problem sets 7, 8, 9 and 11 came with solutions; for Problem set 12 the solutions were worked out here.
- **Ch. 12 “?” buttons:** `ch12/src/links.js` maps every question and problem part to its theory slides; keep it in step with the `how()` boxes.
- **Summary quiz:** `quiz/` (`questions.js` holds the questions, solutions and graphs; `index.html` is the student page: the solution opens as soon as an answer is picked or "Show solution" is tapped). The last Ch. 12 slide has a button to `quiz/`. Same questions in the same order for everyone; by request nothing is tracked, so this page does not load `analytics.js`.
- **Ch. 13** (`ch13/`) is 2D on purpose: a hand-drawn notepad like `ask/` (made for the last office hour; the TA asked for a look far from the 3D decks). `game.js` = drawings
  (`mat`, `tree`, `findp`, `bars`, `free`; each step redraws the sheet, only new marks are drawn with the pen; underlines and equilibria are computed from the payoffs),
  `deck.js` = the notepad engine, content in `theory.js`, `recitation.js`, `problems.js`, `quizdata.js`; `end.js` = cover, evaluation page (link and last day from `feedback/evaluation.js`), AISET, goodbye. Mixed strategies use `findp`: the matrix with p and 1 − p next to the rows, arrows from p to the numbers and down to the equation, then solve. The TA found line graphs and tables of counted rounds unclear. Row player = red, column player = blue,
  equilibrium = yellow, better for both = green. The hand font has no digits (its 5 looks like an S). Raise every `?v=` in `ch13/` and `quiz/game-theory/` together.
- **README** is the public story of the project (course facts, teaching method, screenshots in `docs/img/`). Only facts confirmed by the TA; no student names, messages or made-up results, and Micro 1 only as the site the TA made for personal study and for classmates (the TA does not teach it).
- **Game theory quiz:** `quiz/game-theory/` shows the questions of `ch13/src/quizdata.js` with the Ch. 13 notepad; no tracking there either.
- **Feedback:** `feedback/` (question, bug, chapter request, idea; the name is optional). Messages are Umami events `feedback · bug` etc. with the text in the event data;
  `?about=ch10` preselects a chapter request. `feedback/evaluation.js` holds the end-of-semester reminder on both home pages (`URL` is the Moodle form; it stops after `UNTIL`).
- **Office-hour form:** `ask/`, "the last office hour" as a note on a hand-drawn notepad: 2D only, no three.js, on purpose different from the decks. `ask.js` = questions and flow,
  `doodles.js` = the drawings (`SCENES['<question key> <answer>']`, rough.js in `ask/vendor/`, with the Gochi Hand and Patrick Hand fonts). For another one edit `EVENT` (new `id` and
  `tag`), `STEPS`, the `ticket`, and the description and noscript text in `ask/index.html`. Votes are Umami events (`last office hour · coming: yes`, also `focus`, `mode`, `length`, `bura`);
  written questions (and the optional name) are the data of `last office hour · question`. If Umami is blocked, the page says so and offers Gmail.
- Respect `prefers-reduced-motion` (skip fly-in animations, no autorotate).
- Contact email is assembled at runtime (`['otar.kantidze','iset.ge'].join('@')`) to avoid scrapers. "Oto Kant" (Facebook) and the email are on `feedback/`, not on the home pages.
  Home pages have **no "by Otar Kantidze" byline**; slides have a small "by Otar Kantidze" watermark in the footer.

## 3. Slide-deck architecture (the earlier Micro 1 3D decks, now `3d.html`; Principles ch9 is the same idea)

The current Micro 1 format is described in section 2 (`shared/ps.js`). The earlier 3D decks share their engine in `micro1/shared/`;
a chapter folder only holds the page (`3d.html`) and its slides:

```
shared/deck.js    startDeck([...slide makers]): one scene; slides are laid out along x every SPACING=80 units; camera flies
                  between them (GSAP); only the current slide's group is visible after a flight; keys ← → Space R F 1–9;
                  URL hash = step number; setViewOffset shifts the 3D view right by half the card width on desktop
shared/map.js     COL palette, fmt/sgn number formatting, Diagram class (3D indifference-map diagram: axes, budget lines,
                  polylines, flags with labels, effect arrows), cd() = Cobb-Douglas Slutsky/Hicks maths, Decomp view
shared/bars.js    3D effect bars: default substitution / income / total, or any names + colors (ch9 uses four)
shared/slides.css topographic theme for all chapter decks
shared/mountain.js the utility-mountain mesh (home page and slides)
chN/3d.html       top bar (back link "Micro 1", crumb, step trail markers, prev/next, Space action button, reset, fullscreen),
                  #card side panel (text + controls), footer with key hints and watermark; links ../shared/slides.css
                  plus an optional chN/style.css for chapter-only classes
chN/main.js       imports the slide modules and calls startDeck([...])
shared/endow.js   endowment maths (ch9, ch10): endow() = three-effect Slutsky (A, B, D, C), drawEndow() on a Diagram
chN/slides/sN-*.js one module per step; chapter-only helpers in chN/kit.js (e.g. ch10's interest-rate labels)
Diagram({ yMin: -k }) shows negative values (e.g. saving < 0); its x-axis then runs through the middle
chN/solutions.js   every PS problem and part (a, b, c…) with the worked answer, as `export const PS` (Ch. 8, 9, 10, 14)
shared/solutions.js solutionsHTML(PS) + wireSolutions(el, go) for the last step; solButtons(n…) on a step; enableSolLinks() in main.js
ch14/kit.js       slab(D, id, polygon): a filled area (CS, PS, R, T, DWL) raised as a translucent slab with a value label;
                  partsUI(P, onPart): a problem's parts (a, b…) with working + answer; the open part drives the scene, Space = next part
ch14              Problem set 11 ONLY (the TA's request): steps = Problems 1–6 in order, no lecture/textbook examples or theory-only steps;
                  ch14/solutions.js holds every part as { l, q, w: [working], a: answer }
view.phone        optional camera { pos, target } used below 700 px wide (ch14 builds it with phoneView(view))
```

A slide module exports `default function create({ gsap })` returning:
`{ group, title, kicker, view: { pos:[x,y,z], target:[x,y,z] }, html, mount(el), enter(), leave(), update?(dt,t,active), space?(), spaceLabel? }`.
`html` is the card content; `mount` wires its buttons/sliders; `space` is what Space (and the green button) does on that step.

Typical step list for a chapter (what the Slutsky deck does):
1. Intuition in 3D (the mountain) → 2. core mechanism animated in stages → 3. classification / interpretation →
4. special cases from the problem set → 5. **calculator** with presets for every problem-set question → 6. comparison
(e.g. Slutsky vs Hicks) → 7. real-world application → 8. **summit / wrap-up**: map of every problem-set question → the step that solves it, links back to homes.

### Economics conventions (Varian, Lecture/PS numbering from the course)
- Slutsky: compensated income m′ = p_x′·x* + p_y·y*; Δx^s = x_s − x*; Δx^n = x** − x_s; Δx = Δx^s + Δx^n.
- Hicks: m_h keeps utility constant. Cobb-Douglas demand x = a·m/p_x.
- Endowments (ch9): m = p₁ω₁ + p₂ω₂; m′ = m + x₁Δp₁; m″ = m + ω₁Δp₁. Δx^s = x(p′,m′) − x(p,m); ordinary
  Δx^n = x(p′,m) − x(p′,m′); endowment Δx^w = x(p′,m″) − x(p′,m); total = sum of the three. Points A, B, D, C in that order.
- Intertemporal (ch10): future-value form (1 + r)c₁ + c₂ = (1 + r)m₁ + m₂, so p₁ = 1 + r and the ch9 decomposition applies;
  real rate 1 + ρ = (1 + r)/(1 + π); threshold r* where saving is 0.
- Consumer's surplus (ch14): ΔCS = R + T (R = rectangle on units still bought, T = units gained/lost). CV at the new prices,
  EV at the old prices; price rise |EV| < |ΔCS| < |CV|, price fall CV < ΔCS < EV, quasilinear CV = EV = ΔCS.
  Colours: CS mint, PS sky, R amber, T pink, DWL rose, tax amber, coupon rent violet; CV mint, EV sky.
- Always show the worked numbers from the problem set/lecture exactly (students check them), and label any invented
  illustrative numbers as "illustrative".

### Principles ch12 (the newest Principles engine; start here for a new Principles chapter)

```
ch12/src/engine.js   startDeck(slides, sections): slides built on first visit, bloom (off on phones and slow machines), camera flights,
                     view = { dir, target, w, h } → the camera distance is computed so the box fits next to the card on any screen,
                     beats (Space plays a slide's next stage), "Find a problem" panel, #7 = slide 7, #q20 = question 20
ch12/src/kit.js      colours, labels, Chart (upright 3D chart: lines, extruded areas, points, price sheets), pawns, tokens, beams, bars
ch12/src/scenes.js   Markets (P = a − bQ in one or two markets), Stairs (willingness-to-pay staircase), Blocks (separate vs bundle).
                     Each draws itself from a flat numeric state S, so any stage can be tweened into any other
ch12/src/props.js    small procedural models and the hologram pedestal
ch12/src/ui.js       quick questions, quizSlide (multiple choice), problemSlide (parts a, b, c…)
ch12/src/mcq.js      the 34 multiple-choice questions, word for word; long problems are in slides/problems.js
ch12/vendor/         three.js r170 bloom passes and RoomEnvironment (their imports are flattened to ./)
```

- Price discrimination (ch12): less elastic group = pink (pays more), more elastic group = teal (pays less), profit gold,
  consumer surplus sky, deadweight loss rose, MR lavender. Metaphor: a prism splits one price into many.

## 4. Visual identity

| | Principles | Micro 1 |
|---|---|---|
| Background | deep space `#060913`, stars | alpine dusk gradient (navy → plum → rose), dark green `#0a1512` in slides with faint contour-line SVG pattern |
| Accent | cyan `#22d3ee`, violet, amber `#fbbf24`, pink `#f472b6` | mint `#34d399`, amber `#fbbf24`, lavender contour `#c4b5fd` |
| Type | system sans, heavy bold titles | serif headings (`Iowan Old Style/Palatino/Georgia`), system sans body, monospace numbers |
| Panels | glass cards, blur | `rgba(11,26,22,.82)` panels with mint hairline borders |

Effect colours (Micro 1): substitution = mint `#34d399`, income = sky `#60a5fa`, total = amber `#fbbf24`, Hicks = pink `#f472b6`,
old budget = `#e2e8f0`, new budget = amber, pivoted/compensated = mint dashed.

Quality bar: every slide is interactive (buttons, sliders, presets) **and** readable as a static projection; nothing overlaps
the card or top bar at 1440×860 and at phone width (390px: card becomes a bottom sheet at ≤980px); no console errors.

## 5. Easter eggs (keep one per home, keep them tasteful and econ-themed)
- Principles home: spam-click the sun → it heats up, explodes into debris, then reforms (`pokeSun`/`explode`/`reform` in `home/home.js`).
- Micro 1 home: click the mountain → jelly bounce; 6 clicks in 2.5 s → squash flat (shockwave + light ripple), stretch tall
  (rainbow contours + sparkles), wobble back: "Utility is ordinal…" (`pokeMountain`/`jellyShow` in `micro1/home.js`).

## 6. How to add things

**New Micro 1 chapter N**
1. Copy `micro1/ch9/index.html` and `micro1/ch9/src/` to `micro1/chN/`; write `theory.js` (with `S`, `M`), `problems.js`, `steps.js`; update titles, crumb and
   counts in `index.html` and the section names in `main.js`. Theory: 7–10 short slides, idea before numbers, one calculation per step.
2. In `micro1/home.js` `CHAPTERS`, set that chapter `open: true` with `url: 'chN/'`, `title`, `short` (label on the mountain) and `pts` (hover bullets).
3. In `micro1/index.html`, add an open chip `<a class="chip open" data-ch="N" href="chN/">…` and update the locked chip text (e.g. `Ch. 12–16`). Chip titles sit in `<span class="ct">`, hidden on phones.
4. Update the README tables.

**New Principles chapter**: see "Adding a chapter" in `README.md` (planet entry in `home/home.js`, chip in `index.html`, optional QR in both `finale.js`).

**Materials (PDFs)**: `materials/chN/` and the Materials menu on the Principles home + chapter pages. Micro 1 currently has no PDFs or quiz (TA's choice).

## 7. Run and check

```bash
python3 -m http.server 8140      # from the repo root, then open http://localhost:8140/ and /micro1/
```
Check with a headless browser (Playwright + SwiftShader works: `--use-gl=angle --use-angle=swiftshader`): screenshot every step at
1440×860 and 390×844, and fail on any `pageerror`.

## 8. Working style the TA expects
- Ask before big redesigns; small polish can just be done. Explain changes briefly in plain language.
- Deploy = commit and push to `main` (GitHub Pages rebuilds in ~1 min). Keep commits focused so a change is easy to revert.
- Commit as the owner (`Oto199 <91625542+Oto199@users.noreply.github.com>`), with no AI co-author or session lines.
