import * as THREE from 'three';
import { Diagram, fmt } from '../../shared/map.js';
import { C14, slab, phoneView } from '../kit.js';

// From individuals to a market (PS 11, Problem 6a, honey): demand Q = 100 − p, supply Q = p − 20, p* = 60.
// N buyers and N sellers each trade one lot of 100/N; their staircases approach the curves.
const P0 = 60;

export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 100, yMax: 100, xLabel: 'Q (thousand kg)', yLabel: 'p (Lari)', w: 20, d: 19 });
  group.add(D.group);
  const st = { n: 5, smooth: false };
  let root = null, lastK = '';

  function stairs(N) {
    const d = 100 / N, buy = [], sell = [];
    for (let i = 0; i < N; i++) { const r = 100 - i * d; if (r >= P0) buy.push([i * d, r]); }
    for (let j = 0; j < N; j++) { const c = 20 + j * d; if (c <= P0) sell.push([j * d, c]); }
    return { d, buy, sell };
  }
  function render() {
    const N = Math.round(st.n), { d, buy, sell } = stairs(N);
    const k = `${N}|${st.smooth}`, draw = k !== lastK; lastK = k;
    if (draw) {
    D.polyline('dem', [[0, 100], [100, 0]], { color: C14.demand, r: 0.07 });
    D.polyline('sup', [[0, 20], [80, 100]], { color: C14.supply, r: 0.07 });
    D.clear('csS'); D.clear('psS'); D.clear('csT'); D.clear('psT');
    if (st.smooth) {
      slab(D, 'csT', [[0, 100], [0, 60], [40, 60]], { color: C14.cs, h: 0.35, text: 'CS = 800' });
      slab(D, 'psT', [[0, 60], [0, 20], [40, 60]], { color: C14.ps, h: 0.35, text: 'PS = 800' });
    } else {
      buy.forEach(([x, r]) => slab(D, 'csS', [[x, P0], [x + d, P0], [x + d, r], [x, r]], { color: C14.cs, h: 0.35, keep: true }));
      sell.forEach(([x, c]) => slab(D, 'psS', [[x, c], [x + d, c], [x + d, P0], [x, P0]], { color: C14.ps, h: 0.35, keep: true }));
    }
    D.polyline('price', [[0, P0], [100, P0]], { color: '#fbbf24', r: 0.035, dashed: true, opacity: 0.7 });
    D.flag('eq', 40, 60, { color: '#fbbf24', text: 'p* = 60, Q* = 40', h: 2.2 });
    }
    if (!root) return;
    const cs = buy.reduce((s, [, r]) => s + (r - P0) * d, 0), ps = sell.reduce((s, [, c]) => s + (P0 - c) * d, 0);
    const set = (id, v) => { root.querySelector(id).innerHTML = v; };
    set('#s6-nv', N); root.querySelector('#s6-n').value = N; root.querySelector('#s6-sm').checked = st.smooth;
    set('#s6-cs', st.smooth ? '<b>800</b>' : `${fmt(cs, 1)} → 800`); set('#s6-ps', st.smooth ? '<b>800</b>' : `${fmt(ps, 1)} → 800`);
    set('#s6-tot', st.smooth ? '<b>1,600</b>' : `${fmt(cs + ps, 1)} → 1,600`);
  }
  function play() {
    gsap.killTweensOf(st); st.smooth = false; st.n = 4; render();
    gsap.to(st, { n: 80, duration: 3.5, ease: 'power1.in', onUpdate: render, onComplete: () => { st.smooth = true; render(); } });
  }
  render();

  return {
    group, title: 'From one buyer to a whole market', kicker: 'CS + PS',
    view: phoneView({ pos: [3, 27, 27], target: [0.5, 0, 2] }),
    html: `
      <div><button class="sl" data-sol="6">Full solution: Problem 6 →</button></div>
      <p>Stack every buyer's reservation price from high to low and you get the market demand curve. Each buyer's surplus is a green step; added up they make
      <b>consumers'</b> surplus (plural: all consumers). Each seller's cost is a step on the supply curve; price minus cost, added up, is
      <span class="c-ps">producers' surplus</span>.</p>
      <label class="slider"><span>Buyers and sellers N = <b id="s6-nv"></b></span><input id="s6-n" type="range" min="2" max="80" step="1"></label>
      <label class="chk2"><input type="checkbox" id="s6-sm"> Smooth curves (N → ∞)</label>
      <table class="calc">
        <tr class="se"><td>Consumers' surplus</td><td id="s6-cs"></td></tr>
        <tr class="ie"><td>Producers' surplus</td><td id="s6-ps"></td></tr>
        <tr class="te"><td>Total gains to trade</td><td id="s6-tot"></td></tr>
      </table>
      <button class="btn" id="s6-go">Add more traders <kbd>Space</kbd></button>
      <div class="note"><b>PS 11, Problem 6(a), honey:</b> 100 − p = p − 20 gives <b>p* = 60 Lari, Q* = 40</b> thousand kg.
      CS = ½ × 40 × 40 = <b>800</b>, PS = ½ × 40 × 40 = <b>800</b>, gains to trade <b>1,600</b> (thousand Lari).</div>
      <div class="rule"><b>Producer's surplus</b> = revenue − <b>variable</b> cost: the area above supply (MC) and below the price.
      So PS = profit + fixed cost: it is <b>not</b> profit.</div>
      <div class="tf">
        <button><b class="v">?</b>"Consumer's surplus" and "consumers' surplus" mean the same thing.<span>False. Consumer's (singular) is one person's;
        consumers' (plural) adds them all up.</span></button>
        <button><b class="v">?</b>Producer's surplus is the same as profit.<span>False. PS = revenue − variable cost = profit + fixed costs.</span></button>
      </div>`,
    mount(el) {
      root = el;
      el.querySelector('#s6-n').oninput = (e) => { gsap.killTweensOf(st); st.n = +e.target.value; st.smooth = false; render(); };
      el.querySelector('#s6-sm').onchange = (e) => { gsap.killTweensOf(st); st.smooth = e.target.checked; render(); };
      el.querySelector('#s6-go').onclick = play;
      el.querySelectorAll('.tf button').forEach((b) => (b.onclick = () => { b.classList.add('open', 'f'); b.querySelector('.v').textContent = 'False'; }));
      render();
    },
    leave() { root = null; gsap.killTweensOf(st); },
    space: play, spaceLabel: 'More traders',
  };
}
