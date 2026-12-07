import * as THREE from 'three';
import { Diagram, COL, icPoints, fmt } from '../../shared/map.js';

// Voluntary real-time pricing: illustrative numbers with U = xy, m = 100, p = 1 → 2 at the peak.
export default function create() {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 110, yMax: 160, xLabel: 'electricity', yLabel: 'other goods', w: 20, d: 22 });
  group.add(D.group);
  let mode = 'rtp', root = null;
  const Bx = 50, By = 50;

  function render() {
    D.budget('b0', 1, 1, 100, { color: COL.old, text: 'normal price', at: 0.15 });
    D.polyline('icB', icPoints(0.5, 50, 110, 160), { color: COL.ic, r: 0.05 });
    D.flag('fB', Bx, By, { color: COL.old, text: 'Baseline B (50, 50)' });
    const spike = mode === 'spike';
    D.budget('b1', 2, 1, 100, { color: COL.new, text: 'peak price, no rebate', at: 0.8 });
    D.show('b1', spike);
    D.polyline('icC', icPoints(0.5, Math.sqrt(25 * 50), 110, 160), { color: COL.icNew, r: 0.04, opacity: 0.8 });
    D.flag('fC', 25, 50, { color: COL.new, text: 'C (25, 50): worse off', side: -1 });
    D.show('icC', spike); D.show('fC', spike);
    D.budget('bR', 2, 1, 150, { color: COL.comp, text: 'RTP: pivot around B', at: 0.3 });
    D.polyline('icR', icPoints(0.5, Math.sqrt(37.5 * 75), 110, 160), { color: COL.comp, r: 0.04, opacity: 0.8 });
    D.flag('fR', 37.5, 75, { color: COL.comp, text: 'R (37.5, 75): better off', side: -1, h: 2.4 });
    D.show('bR', !spike); D.show('icR', !spike); D.show('fR', !spike);
    if (!root) return;
    root.querySelectorAll('[data-r]').forEach((b) => b.classList.toggle('on', b.dataset.r === mode));
    root.querySelector('#s7-out').innerHTML = spike
      ? `<b class="c-new">Price spike, no rebate:</b> electricity 50 → 25, utility 2,500 → ${fmt(1250, 0)}. Usage falls, but the customer is <b>worse off</b>.`
      : `<b class="c-comp">RTP:</b> electricity 50 → 37.5, utility 2,500 → ${fmt(2812.5, 1)}. Usage falls <b>and</b> the customer is <b>better off</b>, because B is still affordable.`;
  }

  return {
    group, title: 'Real-time pricing', kicker: 'Application',
    view: { pos: [2, 29, 31], target: [0, 0, 3.2] },
    html: `
      <p>Power plants struggle at peak demand. Under <b>voluntary real-time pricing</b> each customer gets a <b>baseline B</b> (their normal usage). When power is short:</p>
      <ul class="dots"><li>above B, you <b>pay</b> the high real-time price;</li><li>below B, you are <b>paid</b> that same price for every unit you save.</li></ul>
      <p>So the budget line <span class="c-comp">pivots around B</span>, exactly a Slutsky pivot: B stays affordable, the line gets steeper.</p>
      <div class="seg"><button data-r="rtp">RTP (pivot at B)</button><button data-r="spike">Plain price spike</button></div>
      <p id="s7-out" class="out"></p>
      <div class="note">Numbers are illustrative (U = xy, m = 100, peak price 1 → 2). Varian reports over 1,600 voluntary participants:
      customers only join if it makes them better off, which is why the pivot matters.</div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-r]').forEach((b) => (b.onclick = () => { mode = b.dataset.r; render(); }));
      render();
    },
    enter() { render(); },
    leave() { root = null; },
    space() { mode = mode === 'rtp' ? 'spike' : 'rtp'; render(); }, spaceLabel: 'Compare',
  };
}
