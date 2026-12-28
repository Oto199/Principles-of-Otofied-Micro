# Principles of Otofied Micro

Interactive 3D microeconomics, one planet per chapter.

**Live:** https://microbyoto.me

The home page is a small 3D solar system. Hover over a planet to see what the chapter covers, and click it to fly into that chapter. The bar at the bottom lists the same chapters for phones, or when WebGL is off.

| Chapter | Topic | Folder | Link |
|---|---|---|---|
| 8 | Externalities | [`ch8/`](ch8/) | [/ch8/](https://microbyoto.me/ch8/) (quiz: [/ch8/quiz.html](https://microbyoto.me/ch8/quiz.html)) |
| 9 | International Trade & Trade Restrictions | [`ch9/`](ch9/) | [/ch9/](https://microbyoto.me/ch9/) |
| 10 | 🔒 | | |
| 11 | Monopoly (theory and all of Problem set 11) | [`ch11/`](ch11/) | [/ch11/](https://microbyoto.me/ch11/) |
| 12 | Price Discrimination and Pricing Strategy (Lecture 12, Cowen & Tabarrok ch. 14, Problem set 12) | [`ch12/`](ch12/) | [/ch12/](https://microbyoto.me/ch12/) |
| 13 | Game Theory (theory, recitation and the whole problem set) | [`ch13/`](ch13/) | [/ch13/](https://microbyoto.me/ch13/) (quiz: [/quiz/game-theory/](https://microbyoto.me/quiz/game-theory/)) |

## Micro 1 (intermediate microeconomics)

A second course lives at **https://microbyoto.me/micro1/**: the *Utility Mountain*. Its contour lines are indifference curves, and each chapter is a camp on the trail to the summit. A switch in the top-left corner of both home pages jumps between the two courses.

| Chapter | Topic | Folder | Link |
|---|---|---|---|
| 8 | The Slutsky Equation: 7 theory slides, then Problem set 7, Problems 1–7 (Varian ch. 8) | [`micro1/ch8/`](micro1/ch8/) | [/micro1/ch8/](https://microbyoto.me/micro1/ch8/) |
| 9 | Buying and Selling: 8 theory slides, then Problem set 8, Problems 1–8 (Varian ch. 9) | [`micro1/ch9/`](micro1/ch9/) | [/micro1/ch9/](https://microbyoto.me/micro1/ch9/) |
| 10 | Intertemporal Choice: 8 theory slides, then Problem set 9, Problems 1–7 (Varian ch. 10) | [`micro1/ch10/`](micro1/ch10/) | [/micro1/ch10/](https://microbyoto.me/micro1/ch10/) |
| 12 | 🔒 | | |
| 14 | Consumer's Surplus: 9 theory slides, then Problem set 11, Problems 1–6 (Varian ch. 14) | [`micro1/ch14/`](micro1/ch14/) | [/micro1/ch14/](https://microbyoto.me/micro1/ch14/) |
| 15 | Market Demand: 10 theory slides (elasticity, revenue, Laffer curve), then Problem set 12, Problems 1–8 (Varian ch. 15) | [`micro1/ch15/`](micro1/ch15/) | [/micro1/ch15/](https://microbyoto.me/micro1/ch15/) |
| 16 | 🔒 | | |

## Exercise PDFs

Exercise statements to project before revealing each answer slide, plus answer keys for the TA.

| Chapter | Exercises (no answers) | Answer key |
|---|---|---|
| 8 Externalities | [Ch8_Externalities_Exercises.pdf](materials/ch8/Ch8_Externalities_Exercises.pdf) | [Ch8_Externalities_Answer_Key.pdf](materials/ch8/Ch8_Externalities_Answer_Key.pdf) |
| 9 International Trade | [Ch9_International_Trade_Exercises.pdf](materials/ch9/Ch9_International_Trade_Exercises.pdf) | [Ch9_International_Trade_Answer_Key.pdf](materials/ch9/Ch9_International_Trade_Answer_Key.pdf) |

## Layout

```
index.html        home page (3D chapter planets)
analytics.js      visitor statistics (Umami Cloud, cookieless): page views + which step people reach
home/             home page script and styles
feedback/         anonymous questions, bug reports and chapter requests at /feedback/ (stored as Umami events)
quiz/             summary quizzes at /quiz/ (Ch. 12) and /quiz/game-theory/ (Ch. 13), questions with solutions
ask/              office-hour form at /ask/ (not linked from the home page): votes and written questions are stored as Umami events
ch8/              Externalities: source in src/, `npm run build` writes index.html and quiz.html
materials/         exercise PDFs and answer keys, one folder per chapter
ch9/              International Trade: runs straight from src/, `npm run build:css` rebuilds Tailwind
ch11/             Monopoly: eleven theory slides and all of Problem set 11, reusing the ch12 engine, chart kit and style sheet
ch12/             Price Discrimination: runs straight from src/, no build step (15 theory slides, 34 multiple-choice questions, problems 35–38)
ch13/             Game Theory: a hand-drawn 2D notepad (rough.js and fonts from ask/vendor/), no build step
micro1/           Micro 1 course: home page (index.html, home.js, home.css)
micro1/shared/    ps.js, ps-text.js, ps.css: the "theory + problem set" format of all Micro 1 chapters (on the engine of ch12/); the other files belong to the earlier 3D decks
micro1/chN/       index.html + src/ (theory.js, problems.js, steps.js, main.js), no build step
micro1/chN/3d.html  the earlier 3D version of Ch. 8, 9, 10 and 14 (main.js + slides/ + solutions.js in the same folder)
```

The home page borrows three.js, OrbitControls, CSS2DRenderer and GSAP from `ch9/vendor/`, so no build step is needed.
Each chapter has an **All chapters** button that goes back to the home page.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## Adding a chapter

1. Put the new site in `chN/`, using relative paths so it works inside the folder.
2. In `home/home.js`, change that chapter's `CHAPTERS` entry from `kind: 'soon'` to an open chapter with `title`, `url: 'chN/'`, colours and `topics`.
3. In `index.html`, change its chip in the chapter bar from a "Coming soon" button to a link.
4. To give it a QR code on the closing slides, add it to `SITES` in `ch8/src/finale.js` and `ch9/src/finale.js`; the two files are kept identical.

## For contributors and AI assistants

Read [`AGENTS.md`](AGENTS.md): it describes the architecture, conventions, visual style and how to add a chapter.

## License

MIT, see [`LICENSE`](LICENSE). Bundled third-party libraries keep their own licenses.
