import * as THREE from 'three';
import { Diagram, COL, icPoints, fmt } from '../../shared/map.js';
import { C9, DEM } from '../../shared/endow.js';
import { solButtons } from '../../shared/solutions.js';

// Holding goods vs holding cash when a price changes (PS 8, Problems 1 and 2).
const EX = {
  mario: {
    name: 'Mario', kind: 'pc', w: [10, 30], p: 5, pn: 15, p2: 5, xMax: 45, yMax: 65, xL: 'tomatoes', yL: 'eggplant',
    u: (x) => Math.min(x[0], x[1]), uName: 'U = min(x<sub>t</sub>, x<sub>e</sub>)',
    head: '<b>PS 8, Problem 1 (Mario):</b> his garden gives 10 lb tomatoes and 30 lb eggplant, both $5. Tomatoes and eggplant are perfect 1:1 complements. Then tomatoes jump to $15.',
    moral: 'Holding goods he ends at <b>(15, 15)</b>, holding $200 cash only <b>(10, 10)</b>: his tomatoes became more valuable. Still worse off than <b>(20, 20)</b>, because he is a net <b>buyer</b> of tomatoes.',
  },
  lucetta: {
    name: 'Lucetta', kind: 'cd', w: [200, 100], p: 2, pn: 1, p2: 1, xMax: 300, yMax: 550, xL: 'B', yL: 'A',
    u: (x) => x[0] * x[1], uName: 'U = ab',
    head: '<b>PS 8, Problem 2 (Lucetta):</b> gifts of 100 A and 200 B, p<sub>A</sub> = 1, p<sub>B</sub> = 2. Then B falls to 1.',
    moral: 'Holding goods her gifts lose value (500 → 300): <b>(150, 150)</b>, U = 22,500. Holding cash she keeps 500: <b>(250, 250)</b>, U = 62,500. She is a net <b>seller</b> of B, so a fall in its price hurts her.',
  },
};

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 45, yMax: 65, w: 20, d: 20 });
  group.add(D.group);
  let ex = 'mario', mode = 'both', root = null;

  function calc(E) {
    const dem = E.kind === 'pc' ? DEM.pc(E.p2) : DEM.cd(0.5, E.p2);
    const m = E.p * E.w[0] + E.p2 * E.w[1], mG = E.pn * E.w[0] + E.p2 * E.w[1];
    return { m, mG, A: dem(E.p, m), G: dem(E.pn, mG), K: dem(E.pn, m) };
  }
  function ic(E, x) {
    if (E.kind === 'pc') { const v = Math.min(...x); return [[v, D.yMax], [v, v], [D.xMax, v]]; }
    return icPoints(0.5, Math.sqrt(x[0] * x[1]), D.xMax, D.yMax);
  }
  function draw(ghostP) {
    const E = EX[ex], r = calc(E);
    if (D.xMax !== E.xMax || D.xLabel !== E.xL) D.setRange(E.xMax, E.yMax, E.xL, E.yL);
    D.budget('b0', E.p, E.p2, r.m, { color: COL.old, text: `before, m = ${fmt(r.m)}`, at: 0.1 });
    D.polyline('icA', ic(E, r.A), { color: COL.ic, r: 0.05 });
    D.flag('fA', ...r.A, { color: COL.old, text: `before (${fmt(r.A[0])}, ${fmt(r.A[1])})`, side: -1 });
    D.flag('fW', ...E.w, { color: C9.omega, text: `ω (${E.w[0]}, ${E.w[1]})`, h: 1.4 });
    const g = mode !== 'cash', k = mode !== 'goods';
    if (ghostP !== undefined) {
      D.budget('bG', ghostP, E.p2, ghostP * E.w[0] + E.p2 * E.w[1], { color: COL.new });
      if (k) D.budget('bK', ghostP, E.p2, r.m, { color: C9.cash, dashed: true });
      ['icG', 'fG', 'icK', 'fK'].forEach((id) => D.show(id, false));
      D.show('bG', g); D.show('bK', k);
      return;
    }
    D.budget('bG', E.pn, E.p2, r.mG, { color: COL.new, text: `hold goods: m″ = ${fmt(r.mG)}`, at: 0.82 });
    D.polyline('icG', ic(E, r.G), { color: COL.new, r: 0.04, opacity: 0.6 });
    D.flag('fG', ...r.G, { color: COL.new, text: `goods (${fmt(r.G[0])}, ${fmt(r.G[1])})`, h: 2.2 });
    D.budget('bK', E.pn, E.p2, r.m, { color: C9.cash, dashed: true, text: `hold cash: m = ${fmt(r.m)}`, at: 0.5 });
    D.polyline('icK', ic(E, r.K), { color: C9.cash, r: 0.04, opacity: 0.6 });
    D.flag('fK', ...r.K, { color: C9.cash, text: `cash (${fmt(r.K[0])}, ${fmt(r.K[1])})`, h: 1.8, side: -1 });
    ['bG', 'icG', 'fG'].forEach((id) => D.show(id, g));
    ['bK', 'icK', 'fK'].forEach((id) => D.show(id, k));
  }
  function render() {
    draw();
    if (!root) return;
    const E = EX[ex], r = calc(E);
    root.querySelectorAll('[data-e]').forEach((b) => b.classList.toggle('on', b.dataset.e === ex));
    root.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
    root.querySelector('#s2-head').innerHTML = E.head;
    root.querySelector('#s2-moral').innerHTML = E.moral;
    const pr = (x) => `(${fmt(x[0])}, ${fmt(x[1])})`;
    root.querySelector('#s2-tab').innerHTML = `
      <tr><th></th><th>Before</th><th>Hold goods</th><th>Hold cash</th></tr>
      <tr><td>Income</td><td>${fmt(r.m)}</td><td class="c-new">${fmt(r.mG)}</td><td class="c-cash">${fmt(r.m)}</td></tr>
      <tr><td>Bundle (${E.xL}, ${E.yL})</td><td>${pr(r.A)}</td><td class="c-new">${pr(r.G)}</td><td class="c-cash">${pr(r.K)}</td></tr>
      <tr><td>${E.uName}</td><td>${fmt(E.u(r.A))}</td><td class="c-new">${fmt(E.u(r.G))}</td><td class="c-cash">${fmt(E.u(r.K))}</td></tr>`;
  }
  function animate() {
    const E = EX[ex], k = { p: E.p };
    gsap.to(k, { p: E.pn, duration: 1.5, ease: 'power2.inOut', onUpdate: () => draw(k.p), onComplete: render });
  }

  return {
    group, title: 'Holding goods or holding cash?', kicker: 'Same price change, two outcomes',
    view: { pos: [2, 27, 28], target: [0, 0, 1.5] },
    html: `${solButtons(1, 2)}
      <p>When a price changes, <b>what you are holding</b> matters. If you hold <span class="c-new">goods</span>, their value moves with
      the price and the budget line swings <b>through ω</b>. If you already sold everything for <span class="c-cash">cash</span>,
      your income is frozen and the line swings around an <b>axis</b>, as in Chapter 8.</p>
      <div class="seg"><button data-e="mario">Mario (P1)</button><button data-e="lucetta">Lucetta (P2)</button></div>
      <div class="seg small"><button data-m="goods">Hold goods</button><button data-m="cash">Hold cash</button><button data-m="both">Compare</button></div>
      <p class="head" id="s2-head"></p>
      <table class="calc cmp" id="s2-tab"></table>
      <button class="btn" id="s2-go">Change the price <kbd>Space</kbd></button>
      <p class="out" id="s2-moral"></p>
      <div class="note"><b>Common mistake:</b> holding money income fixed when the consumer owns goods. With an endowment,
      <b>m = p·ω</b> changes every time a price changes.</div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-e]').forEach((b) => (b.onclick = () => { ex = b.dataset.e; render(); animate(); }));
      el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; render(); }));
      el.querySelector('#s2-go').onclick = animate;
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space: animate, spaceLabel: 'Change price',
  };
}
