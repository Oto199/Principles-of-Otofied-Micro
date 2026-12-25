// Extra example (not from the problem set).
import * as THREE from 'three';
import { C, Chart, gsap } from '../../ch12/src/kit.js';
import { big } from './plot.js?v=13';

// ---------- extra example (not from the problem set): revenue is highest where MR = 0, profit where MR = MC ----------
export const extra = { n: 'extra', q: 'A monopolist faces demand P = 20 − 2Q. Each unit costs $4 to make (MC = $4). Which price brings the highest <b>revenue</b>, and which brings the highest <b>profit</b>?',
  o: ['Revenue $10, profit $12', 'Revenue $12, profit $10', '$10 for both', 'Revenue $20, profit $4'], a: 0,
  s: ['<b>MR:</b> keep the 20, double the slope. MR = 20 − 4Q.', '<b>Highest revenue: MR = 0.</b> 20 − 4Q = 0, so Q = 5 and P = <b>$10</b>. Revenue is 10 × 5 = $50.', '<b>Above $10</b> demand is elastic: a price cut raises revenue. <b>Below $10</b> it is inelastic: a price cut lowers revenue.', '<b>Highest profit: MR = MC.</b> 20 − 4Q = 4, so Q = 4 and P = <b>$12</b>. Profit is (12 − 4) × 4 = $32.'],
  fin: 'Revenue: <b>$10</b>. Profit: <b>$12</b>. With MC above 0, a monopolist sells where demand is <b>elastic</b>.',
  scene(ctx) {
    const c = new Chart({ w: 13.5, h: 9.6, xMax: 10.8, yMax: 21.5, title: 'Demand: P = 20 − 2Q', sub: 'MC = $4', color: C.cs, xt: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => [x]), yt: [4, 8, 12, 16, 20].map((y) => [y]) });
    const g = new THREE.Group(), top = big(g, 12.9); g.add(c.group); const S = { mr: 0, z: 0, e: 0, m: 0, t: 0 };
    const r = () => {
      c.line('d', [0, 20], [10, 0], { color: C.cs, r: 0.075, text: 'D', tx: 0.1, ty: 1 }); c.line('mc', [0, 4], [10.5, 4], { color: C.mc, r: 0.05, text: 'MC', tx: -0.4, ty: 0.4 });
      c.line('mr', [0, 20], [5, 0], { color: C.mr, r: 0.055, text: 'MR', tx: -0.75, ty: 0.9, grow: S.mr, o: S.mr > 0.01 ? 1 : 0 });
      c.line('el', [0, 20], [5, 10], { color: C.gain, r: 0.11, z: 0.08, o: S.e }); c.line('in', [5, 10], [10, 0], { color: C.loss, r: 0.11, z: 0.08, o: S.e });
      c.text('elt', 3.1, 17, 'elastic', { color: C.gain, o: S.e }); c.text('int', 8.4, 6.8, 'inelastic', { color: C.loss, o: S.e });
      c.area('rev', [[0, 0], [5, 0], [5, 10], [0, 10]], { color: C.cs, o: S.z * (1 - S.m), text: 'revenue $50', alpha: 0.35 }); c.area('pr', [[0, 4], [4, 4], [4, 12], [0, 12]], { color: C.profit, o: S.m, text: 'profit $32', alpha: 0.45 });
      c.point('z', 5, 10, { color: C.lo, o: S.z, xt: '5', yt: '$10' }); c.point('m', 4, 12, { color: C.profit, o: S.m, xt: '4', yt: '$12', z: 0.3 });
      top.set('Revenue: $10. Profit: $12.').op(S.t);
    }; r();
    const T = [[0, 0, 0, 0, 0], [1, 0, 0, 0, 0], [1, 1, 0, 0, 0], [1, 1, 1, 0, 0], [1, 1, 1, 1, 0], [1, 1, 1, 1, 1]].map(([mr, z, e, m, t]) => ({ mr, z, e, m, t }));
    const tb = (k) => `<table class="ar"><tr><th>Price</th><th>Quantity</th><th>Revenue</th>${k > 3 ? '<th>Profit</th>' : ''}</tr>${[14, 12, 10, 8, 6].map((p) => { const q = (20 - p) / 2, hi = (v, on) => (on ? `<b class="qm">${v}</b>` : v); return `<tr><td>$${p}</td><td>${q}</td><td>${hi('$' + p * q, p === 10)}</td>${k > 3 ? `<td>${hi('$' + (p - 4) * q, p === 12)}</td>` : ''}</tr>`; }).join('')}</table>`;
    return { group: g, extra: (k) => (k > 1 ? tb(k) : ''), show(k) { gsap.killTweensOf(S); gsap.to(S, { ...T[k], duration: ctx.reduced ? 0.01 : 1.2, ease: 'power2.inOut', onUpdate: r }); } };
  } };
