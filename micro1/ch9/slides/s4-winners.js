import * as THREE from 'three';
import { Diagram, COL, icPoints, fmt } from '../../shared/map.js';
import { C9, sideOf } from '../../shared/endow.js';
import { solButtons } from '../../shared/solutions.js';

// Who gains from a price change? U = x1·x2, p2 = 1, p1 = 1 → p1′. The consumer's endowment
// ω slides along the original budget line x1 + x2 = 100, so the starting choice A = (50, 50)
// is the same for everyone; only what they OWN differs.
export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 110, yMax: 200, xLabel: 'x₁', yLabel: 'x₂', w: 20, d: 22 });
  group.add(D.group);
  const S = { w1: 80, pn: 2 };
  const uA = 2500, A = [50, 50];
  let root = null;

  const calc = () => {
    const m2 = S.pn * S.w1 + (100 - S.w1);
    const C = [m2 / (2 * S.pn), m2 / 2];
    return { m2, C, uC: C[0] * C[1] };
  };
  // ω1 above which (price rise) or below which (price fall) the consumer ends up better off
  const cut = () => { const mStar = Math.sqrt(4 * uA * S.pn); return (mStar - 100) / (S.pn - 1); };

  function render() {
    const r = calc(), better = r.uC > uA + 1e-6;
    D.budget('b0', 1, 1, 100, { color: COL.old, text: 'p₁ = 1', at: 0.06 });
    // the budget line coloured by the verdict for an endowment at each point
    const t = Math.max(0, Math.min(100, cut()));
    const good = S.pn > 1 ? [[t, 100 - t], [100, 0]] : [[0, 100], [t, 100 - t]];
    const bad = S.pn > 1 ? [[0, 100], [t, 100 - t]] : [[t, 100 - t], [100, 0]];
    D.polyline('zoneG', good, { color: C9.sell, r: 0.16, h: 0.12, opacity: 0.55 });
    D.polyline('zoneB', bad, { color: C9.bad, r: 0.16, h: 0.12, opacity: 0.55 });
    D.polyline('icA', icPoints(0.5, 50, D.xMax, D.yMax), { color: COL.ic, r: 0.05 });
    D.flag('fA', ...A, { color: COL.old, text: 'A (50, 50), U = 2,500', side: -1 });
    D.budget('b1', S.pn, 1, r.m2, { color: COL.new, text: `p₁′ = ${fmt(S.pn)}`, at: 0.85 });
    D.polyline('icC', icPoints(0.5, Math.sqrt(r.uC), D.xMax, D.yMax), { color: better ? C9.sell : C9.bad, r: 0.05 });
    D.flag('fC', ...r.C, { color: COL.new, text: `C (${fmt(r.C[0], 1)}, ${fmt(r.C[1], 1)}), U = ${fmt(r.uC, 0)}`, h: 2.2 });
    D.flag('fW', S.w1, 100 - S.w1, { color: C9.omega, text: `ω (${fmt(S.w1, 0)}, ${fmt(100 - S.w1, 0)})`, h: 2.8 });
    if (!root) return;
    const side = sideOf(A[0] - S.w1), b = root.querySelector('#s4-side');
    b.className = 'badge ' + side.cls; b.textContent = side.text.replace(/\(.*\)/, 'of good 1');
    const v = root.querySelector('#s4-v');
    v.className = 'badge ' + (better ? 'k-good' : 'k-bad'); v.textContent = better ? 'Better off' : 'Worse off';
    root.querySelector('#s4-wv').textContent = fmt(S.w1, 0);
    root.querySelector('#s4-w').value = S.w1;
    root.querySelector('#s4-why').innerHTML = `m″ = ${fmt(S.pn)}·${fmt(S.w1, 0)} + ${fmt(100 - S.w1, 0)} = <b>${fmt(r.m2, 1)}</b>,
      U: 2,500 → <b>${fmt(r.uC, 0)}</b>. Better off for ω₁ ${S.pn > 1 ? '>' : '<'} ${fmt(cut(), 1)}.`;
    root.querySelectorAll('[data-p]').forEach((x) => x.classList.toggle('on', +x.dataset.p === S.pn));
  }
  function sweep() {
    gsap.killTweensOf(S);
    gsap.timeline().to(S, { w1: 0, duration: 1.6, ease: 'power1.inOut', onUpdate: render })
      .to(S, { w1: 100, duration: 2.6, ease: 'power1.inOut', onUpdate: render })
      .to(S, { w1: 80, duration: 1, ease: 'power1.inOut', onUpdate: render });
  }

  return {
    group, title: 'Who wins when a price rises?', kicker: 'Net buyers vs net sellers',
    view: { pos: [2, 30, 32], target: [0, 0, 2.5] },
    html: `${solButtons(1, 2)}
      <p>Everyone here starts at the same best bundle <b>A = (50, 50)</b>, but they own different <span class="c-omega">backpacks ω</span>
      on the same budget line. Then p₁ changes. Slide ω and watch the verdict.</p>
      <div class="seg small"><button data-p="2">p₁ rises 1 → 2</button><button data-p="0.5">p₁ falls 1 → 0.5</button></div>
      <label class="slider"><span>Endowment of good 1: ω₁ = <b id="s4-wv"></b> &nbsp;(ω₂ = 100 − ω₁)</span>
        <input id="s4-w" type="range" min="0" max="100" step="1"></label>
      <div class="kind"><span id="s4-side" class="badge"></span><span id="s4-v" class="badge"></span></div>
      <p class="out" id="s4-why"></p>
      <button class="btn" id="s4-go">Sweep ω <kbd>Space</kbd></button>
      <div class="rule"><b>Rule:</b> a <b>net seller</b> of a good is always better off when its price <b>rises</b>
      (A is still affordable, and better bundles open up). A net buyer is worse off, unless the change is big enough to turn them into a seller.
      The <span class="c-se">green</span> part of the budget line marks every ω that wins.</div>
      <div class="note"><b>PS 8:</b> Mario's endowment value rises from $200 to $300, yet he is <b>worse off</b> (U 20 → 15):
      he is a net <b>buyer</b> of tomatoes (+10). Lucetta is a net <b>seller</b> of B, so the fall in p<sub>B</sub> hurts her (31,250 → 22,500).</div>
      <div class="qa">
        <details><summary>Review Q2: at p = (2, 3) you consume (4, 4). Do you prefer consuming (3, 5)? Owning it?</summary>
          <p>Not necessarily <b>consuming</b> it: (3, 5) costs 21 &gt; 20, so it was not affordable and your choice of (4, 4) reveals nothing about it.
          But you surely prefer <b>owning</b> it: sell it for 21, buy (4, 4) and still have 1 left over.</p></details>
        <details><summary>Review Q3: prices go from (2, 3) to (2, 4). Could you be better off?</summary>
          <p>Yes, if you are a <b>net seller</b> of good 2. Your endowment gains value faster than your consumption bundle costs more.</p></details>
        <details><summary>Review Q4: the US imports about half its oil. Could a high enough oil price make it better off?</summary>
          <p>Yes, but only if the price rose so much that the US switched to being a net <b>exporter</b> of oil.</p></details>
      </div>`,
    mount(el) {
      root = el;
      el.querySelector('#s4-w').oninput = (e) => { gsap.killTweensOf(S); S.w1 = +e.target.value; render(); };
      el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => { S.pn = +b.dataset.p; render(); }));
      el.querySelector('#s4-go').onclick = sweep;
      render();
    },
    enter() { render(); },
    leave() { root = null; gsap.killTweensOf(S); },
    space: sweep, spaceLabel: 'Sweep ω',
  };
}
