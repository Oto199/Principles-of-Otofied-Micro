# Principles of Otofied Micro

Interactive 3D microeconomics, one planet per chapter.

**Live:** https://oto199.github.io/PrinciplesofOtofiedMicro/

The home page is a small 3D solar system. Hover over a planet to see what the chapter covers, and click it to fly into that chapter. The bar at the bottom lists the same chapters for phones, or when WebGL is off.

| Chapter | Topic | Folder | Link |
|---|---|---|---|
| 8 | Externalities | [`ch8/`](ch8/) | [/ch8/](https://oto199.github.io/PrinciplesofOtofiedMicro/ch8/) (quiz: [/ch8/quiz.html](https://oto199.github.io/PrinciplesofOtofiedMicro/ch8/quiz.html)) |
| 9 | International Trade & Trade Restrictions | [`ch9/`](ch9/) | [/ch9/](https://oto199.github.io/PrinciplesofOtofiedMicro/ch9/) |
| 10 | Coming soon | | |
| 11 | Coming soon | | |

## Layout

```
index.html        home page (3D chapter planets + contact)
home/             home page script and styles
ch8/              Externalities: source in src/, `npm run build` writes index.html and quiz.html
ch9/              International Trade: runs straight from src/, `npm run build:css` rebuilds Tailwind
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
