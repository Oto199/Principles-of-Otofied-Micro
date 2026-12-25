// Chapter 11 building blocks: graphs described as lists of items, and slides that hold several questions.
import * as THREE from 'three';
import { C, Chart, fmt, gsap, label, usd } from '../../ch12/src/kit.js';
import { dn, qm, up } from './theory.js?v=17';
import { clearBack, helpButton, helpMenu } from './links.js?v=17';

const FRONT = [-0.1, 0.13, 1], GREY = '#7f8ea8', VIEW = { dir: FRONT, target: [0, 5.9, 0], w: 18.5, h: 17.5 };
export const big = (g, y) => { const l = label('', 'big', C.profit); l.position.set(0, y, 0); g.add(l); return l; };

// ---------- graph items: f = first step that shows it (0 = with the question), u = last step ----------
export const L = (a, b, col, text = '', e = {}) => ({ k: 'line', a, b, col, text, ...e });
export const P = (x, y, col, xt, yt, f = 0, e = {}) => ({ k: 'point', x, y, col, xt, yt, f, ...e });
export const A = (pts, col, text, f = 0, e = {}) => ({ k: 'area', pts, col, text, f, ...e }); // col may be { step: colour }
export const T = (x, y, text, col, f = 0, e = {}) => ({ k: 'text', x, y, text, col, f, ...e });
export const U = (fn, x0, x1, col, name, e = {}) => ({ k: 'curve', pts: Array.from({ length: 41 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / 40; return [x, fn(x)]; }), col, text: name, ...e });
export const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
// straight curves: demand a − bQ, its marginal revenue, and marginal cost m + nQ out to x
export const D = (a, b, e = {}) => { const x = e.x ?? a / b; return L([0, a], [x, a - b * x], C.cs, e.t ?? 'D', { r: 0.075, ...(e.x ? { tx: 0.1, ty: 0.55 } : { tx: -0.4, ty: 1.1 }), ...e }); };
export const MR = (a, b, f = 0, e = {}) => { const x = e.x ?? a / (2 * b); return L([0, a], [x, a - 2 * b * x], C.mr, e.t ?? 'MR', { f, r: 0.055, tx: 0.55, ty: 0.7, ...e }); };
export const MC = (m, n, x, e = {}) => L([0, m], [x, m + n * x], C.mc, e.t ?? 'MC', { r: 0.055, tx: -0.4, ty: 0.45, ...e });

const pickAt = (o, k) => { let v; for (const i of Object.keys(o)) if (+i <= k) v = o[i]; return v; };
// x, y = [axis end, grid step]; top = { step: headline }
export const plot = ({ title, sub = '', x, y, xt, yt, it, top = {} }) => (ctx) => {
  const ticks = ([m, s]) => Array.from({ length: Math.ceil(m / s) - 1 }, (_, i) => [(i + 1) * s]);
  const c = new Chart({ w: 13.5, h: 9.6, xMax: x[0], yMax: y[0], title, sub, color: C.cs, xt: xt ?? ticks(x), yt: yt ?? ticks(y) }), g = new THREE.Group(), head = big(g, 12.9); g.add(c.group);
  const S = { t: 0 }; it.forEach((o, i) => (S[i] = 0)); let k = 0;
  const r = () => { it.forEach((o, i) => { const v = S[i], id = 'i' + i, col = typeof o.col === 'object' ? pickAt(o.col, k) : o.col;
    if (o.k === 'line') c.line(id, o.a, o.b, { ...o, color: col, grow: o.f ? v : 1, o: v > 0.01 ? (o.f ? Math.min(1, v * 3) : v) : 0 });
    else if (o.k === 'point') c.point(id, o.x, o.y, { color: col, o: v, xt: o.xt, yt: o.yt, z: o.z ?? 0.12 + i * 0.01 });
    else if (o.k === 'area') c.area(id, o.pts, { color: col, o: v, text: o.text, alpha: o.alpha ?? 0.45, at: o.at, min: 0.1, depth: o.depth ?? 0.5 });
    else if (o.k === 'text') c.text(id, o.x, o.y, o.text, { color: col, o: v });
    else { c.curve(id, o.pts, { color: col, r: o.r ?? 0.065, o: v, reveal: o.f ? v : 1 }); if (o.text) { const [ex, ey] = o.pts.at(-1); c.text(id + 't', ex, ey, o.text, { color: col, o: v, cls: 'curve' }).position.add(new THREE.Vector3(o.tx ?? 0.4, o.ty ?? 0.4, 0)); } } });
    head.op(S.t); };
  r();
  return { group: g, show(n) { k = n; const h = pickAt(top, n); if (h) head.set(h); const to = { t: h ? 1 : 0 }; it.forEach((o, i) => (to[i] = n >= (o.f ?? 0) && n <= (o.u ?? 99) ? 1 : 0)); gsap.killTweensOf(S); gsap.to(S, { ...to, duration: ctx.reduced ? 0.01 : 1.1, ease: 'power2.inOut', onUpdate: r }); } };
};
// several graphs in one question: [[first step, graph], …]
export const seq = (...list) => (ctx) => { const g = new THREE.Group(), Z = list.map(([f, m]) => [f, m(ctx)]); Z.forEach(([, z]) => g.add(z.group)); return { group: g, show(k) { const on = Z.filter(([f]) => f <= k).at(-1); Z.forEach((z) => (z[1].group.visible = z === on)); on[1].show(k); } }; };

// ---------- a slide with several questions ----------
// items: { n, l?, q, o?, a?, s: [steps], fin, scene(ctx) → { group, show(step), extra?(step), wire?(root) } }. Step 0 = question, the last step = result.
export function questions({ sec, mark, title, kicker, items }) {
  const nums = [...new Set(items.map((q) => q.n))].filter((n) => typeof n === 'number');
  return { sec, mark, title, kicker, nums: nums.length ? nums : undefined, create(ctx) {
    const group = new THREE.Group(), Z = [], st = items.map(() => ({ k: 0, pick: -1 })); let i = 0, root = null;
    const N = () => items[i].s.length + 1, lab = (q) => (q.l ? `(${q.l})` : q.n);
    const scene = () => { if (!Z[i]) { Z[i] = items[i].scene(ctx); group.add(Z[i].group); } Z.forEach((z, j) => z && (z.group.visible = j === i)); return Z[i]; };
    function draw(fresh) {
      if (!root) return; const { q, o, a, s, fin, n } = items[i], { k, pick } = st[i], end = N(), z = scene(), done = k === end || pick >= 0;
      const row = (h, j, no, c = '') => `<li class="stp ${c}" ${fresh && j === k - 1 ? '' : 'style="animation:none"'}><i>${no}</i><div>${h}</div></li>`;
      root.querySelector('#pz').innerHTML = `${items.length > 1 ? `<div class="qnav">${items.map((x, j) => `<button data-k="${j}" class="${j === i ? 'on' : ''} ${st[j].pick >= 0 ? (st[j].pick === x.a ? 'ok' : 'no') : st[j].k > x.s.length ? 'ok' : ''}">${lab(x)}</button>`).join('')}</div>` : ''}
        <div class="stw"><div class="stem">${n === 'extra' || items[i].l ? '' : `<b>${n}.</b> `}${q}</div>${helpButton(n)}</div>${helpMenu(n)}
        ${o ? `<div class="opts ${done ? 'done' : ''}">${o.map((t, j) => `<button data-o="${j}" class="${done ? (j === a ? 'ok' : j === pick ? 'no' : 'off') : ''}"><b>${'ABCD'[j]}</b><span>${t}</span></button>`).join('')}</div>` : ''}
        ${k ? `<div class="sol fresh"><div class="solt">Solution</div><ol class="stps">${s.slice(0, k).map((t, j) => row(t, j, j + 1)).join('')}${k === end ? row(fin, end - 1, '✓', 'fin') : ''}</ol></div>` : ''}${z.extra?.(k) ?? ''}`;
      root.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => move(+b.dataset.k)));
      root.querySelectorAll('#pz [data-o]').forEach((b) => (b.onclick = () => { if (done) return; st[i].pick = +b.dataset.o; if (st[i].pick === a) ctx.cheer?.(); draw(); }));
      z.wire?.(root); if (k) { const e = root.querySelector('#pz').lastElementChild, b = ctx.reduced ? 'auto' : 'smooth'; if (e.offsetHeight < root.clientHeight * 0.9) e.scrollIntoView({ block: 'nearest', behavior: b }); else e.querySelector('.stps').lastElementChild.scrollIntoView({ block: 'end', behavior: b }); }
    }
    const set = (k) => { st[i].k = k; draw(true); scene().show(k); ctx.paint?.(); };
    const move = (j) => { i = j; draw(); root?.parentElement && (root.scrollTop = 0); scene().show(st[i].k); ctx.paint?.(); };
    return { group, view: VIEW, html: '<div id="pz"></div>', mount(el) { root = el; clearBack(); draw(); scene().show(st[i].k); }, leave() { root = null; },
      open(n) { if (items[i].n !== n) move(items.findIndex((q) => q.n === n)); },
      next() { if (st[i].k < N()) { set(st[i].k + 1); return true; } if (i < items.length - 1) { move(i + 1); return true; } return false; },
      foot() { const k = st[i].k, e = N(), nx = items[i + 1]; return { n: e + 1, k, jump: set, label: k === 0 ? 'Solve it' : k < e - 1 ? 'Next step' : k < e ? 'Show the result' : nx ? (nx.l ? `Part (${nx.l})` : `Question ${nx.n}`) : null }; } };
  } };
}

// ---------- two shifts at once (32, 34, 35, 36) ----------
// Illustrative firm: P = 100 − Q, MC = $40, so Q = 30 and P = $70. dir: +1 or −1 for demand and for marginal cost.
// The slider moves size from one shift to the other: one answer never changes sign, the other can go either way.
const ar = (v) => (v > 0 ? up : v < 0 ? dn : qm);
export function twoShifts(dD, dC, order, names) {
  return (ctx) => {
    const v20 = [20, 40, 60, 80, 100, 120].map((x) => [x]), g = new THREE.Group();
    const c = new Chart({ w: 13.5, h: 9.6, xMax: 132, yMax: 132, title: ' ', sub: ' ', color: C.cs, xt: v20, yt: v20 }), top = big(g, 13.1); g.add(c.group);
    const S = { a: 100, m: 40, on: 0 }; let bal = 0, stage = 0, root = null;
    const r = () => {
      const { a, m } = S, q = (a - m) / 2, p = (a + m) / 2, R = Math.round, moved = Math.abs(a - 100) > 0.5, movedC = Math.abs(m - 40) > 0.5;
      c.titleL.set(`<b>Demand: P = ${R(a)} − Q</b><span>MC = $${R(m)} (illustrative numbers)</span>`);
      c.line('d0', [0, 100], [100, 0], { color: GREY, r: 0.04, dashed: true, o: moved ? 0.8 : 0 }); c.line('m0', [0, 40], [128, 40], { color: GREY, r: 0.04, dashed: true, o: movedC ? 0.8 : 0 });
      c.line('d', [0, a], [a, 0], { color: C.cs, r: 0.075, text: 'D', tx: -0.4, ty: 1.1 }); c.line('mr', [0, a], [a / 2, 0], { color: C.mr, r: 0.05, text: 'MR', tx: 0.5, ty: 0.7 }); c.line('mc', [0, m], [128, m], { color: C.mc, r: 0.05, text: 'MC', tx: -0.5, ty: 0.4 });
      c.point('p0', 30, 70, { color: GREY, o: moved || movedC ? 0.9 : 0 }); c.point('p', q, p, { color: C.profit, o: 1, xt: fmt(q, 0), yt: usd(p), z: 0.3 });
      top.set(`Price $70 → ${usd(p)}, quantity 30 → ${fmt(q, 0)}`).op(S.on);
    }; r();
    const to = (k) => { const b = k > 2, D = b || order[k - 1] === 'D', M = b || order[k - 1] === 'C'; return { a: 100 + (k && D ? dD * (16 - 10 * bal) : 0), m: 40 + (k && M ? dC * (16 + 10 * bal) : 0), on: k ? 1 : 0 }; };
    const go = (d) => { gsap.killTweensOf(S); gsap.to(S, { ...to(stage), duration: ctx.reduced ? 0.01 : d, ease: 'power2.inOut', onUpdate: r }); };
    const P = { D: [names.D, dD, dD], C: [names.C, dC, -dC] }, both = ['Together', dD === dC ? dD : 0, dD === -dC ? dD : 0];
    return { group: g, show(k) { stage = k; go(1.3); }, wire(el) { root = el; const s = root.querySelector('#bal'); if (s) s.oninput = () => { bal = +s.value; go(0.25); }; },
      extra: (k) => (!k ? '' : `<table class="ar"><tr><th>Shift</th><th>Price</th><th>Quantity</th></tr>${[...order.map((x) => P[x]), both].slice(0, k).map(([t, p, q], i) => `<tr class="${i === 2 ? 'hl' : ''}"><td>${t}</td><td>${ar(p)}</td><td>${ar(q)}</td></tr>`).join('')}</table>
        ${k > 2 ? `<label class="sl"><span><em>Demand shift is bigger</em><em>Cost shift is bigger</em></span><input id="bal" type="range" min="-1" max="1" step="0.1" value="${bal}" aria-label="Which shift is bigger"></label><p class="note">Move the slider. The ${both[1] ? 'price' : 'quantity'} always ${(both[1] || both[2]) > 0 ? 'rises' : 'falls'}. The ${both[1] ? 'quantity' : 'price'} depends on which shift is bigger.</p>` : ''}`) };
  };
}
