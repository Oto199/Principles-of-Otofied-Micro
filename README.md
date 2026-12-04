# Chapter 9: International Trade & Trade Restrictions (3D office-hour slides)

An interactive, slide-based 3D web presentation for a microeconomics TA office hour on world prices, tariffs, import quotas and the arguments against trade.

It is built with **Three.js** (WebGL), **GSAP** and **Tailwind CSS**, plus inlined **Lucide** icons. All libraries are vendored, so it runs offline with no build step.

## Run it

Serve the folder with any static server. ES modules don't load from `file://`, so a server is required:

```bash
python3 -m http.server 8080
```

Then open <http://localhost:8080>.

**Live site:** https://oto199.github.io/MircoeconomicsInternationalTrade3Dpresentation/ The site also works as-is on **GitHub Pages**: Settings → Pages → deploy from `main`, root folder.

## Slides

| # | Slide | 3D scene | Interaction |
|---|-------|----------|-------------|
| 1 | Autarky vs. Free Trade | Globe floating on a horizontal **P<sub>World</sub>** plane that slices through the supply/demand sheets; animated trade routes | World-price slider, Autarky ⇄ Free-trade toggle. Shows Q<sub>D</sub>, Q<sub>S</sub>, imports/exports, CS, PS and the gain-from-trade triangle |
| 2 | Tariff Simulator & DWL | Supply/demand diagram with a movable **P<sub>W</sub> + t** plane and extruded areas A, B, C, D | Tariff slider, lecture preset ($2), prohibitive-tariff toggle. Hover an area tile to isolate it in 3D |
| 3 | Tariffs vs. Import Quotas | Port with cargo ship, gantry crane, customs gate and treasury | Tariff / Quota / Auctioned-quota toggle. "Unload" shows 3 of 7 containers admitted and where the $600M of Area C ends up |
| 4 | Arguments Against Trade | 3D decision matrix (claim → economics → better policy) with argument-strength pillars | Click a tile or press Space to step through Jobs, Child Labor and National Security |
| 5 | Live Calculator | Auto-scaling 3D diagram of your market | Enter Q<sub>D</sub> = a − bP, Q<sub>S</sub> = c + dP, P<sub>W</sub> and t. Get autarky, free trade, post-tariff results, A/B/C/D, total DWL and the worked steps |
| 6 | Thank you: keep exploring | Two planets (Trade and Externalities) whose cubes assemble into real QR codes for both lecture sites, plus a contact card | Space assembles or scatters the codes; Q switches to dark-on-white scan mode. `src/finale.js` is shared with the Externalities repo |

## Controls

| Key | Action |
|-----|--------|
| ← / → | Previous / next slide (smooth camera flight) |
| Space | Run the slide's animation |
| 1–6 | Jump to slide |
| Q | Scan mode on the last slide (dark-on-white QR codes) |
| R | Reset camera |
| F | Fullscreen |
| Mouse | Drag to orbit, scroll to zoom, right-drag to pan |

## The lecture market

The lecture data points (P = $2 → Q<sub>S</sub> = 0, Q<sub>D</sub> = 700M; P = $4 → Q<sub>S</sub> = 200M, Q<sub>D</sub> = 500M) imply the linear curves

- Demand: Q<sub>D</sub> = 900 − 100P
- Supply: Q<sub>S</sub> = 100P − 200

With a $2 tariff this gives A = $200M, B = $200M, C = $600M, D = $200M, and a consumer loss of $1.2B, matching the lecture.

With these curves, autarky is P\* = $5.50 and Q\* = 350M. Any tariff of **$3.50 or more** is therefore prohibitive and returns the market to autarky. If the lecture uses a different prohibitive threshold (e.g. $7), its curves are not linear beyond $4, so update `LECTURE` in `src/econ.js`.

## Project layout

```
index.html              page shell (sidebar, top bar, content panel)
assets/styles.css       compiled Tailwind CSS (committed)
src/styles.css          Tailwind source + component styles
src/main.js             renderer, camera transitions, navigation, keyboard, thumbnails
src/econ.js             trade model: surplus, tariff areas A–D, polygons
src/graph3d.js          reusable 3D supply/demand diagram (sheets, planes, areas, labels)
src/ui.js               icons and panel widgets
src/slides/s1–s5        one module per slide
vendor/                 three.js r170, OrbitControls, CSS2DRenderer, GSAP 3.12
```

## Development

```bash
npm install
npm run build:css    # rebuild assets/styles.css after changing classes
npm run vendor       # refresh vendored libraries from node_modules
```
