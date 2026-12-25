// Micro 1 "theory, then the problem set" chapters: graphs described as lists of items, theory slides, and problem slides with parts.
// A chapter calls setup({ STEPS, S, M }) in its main.js: STEPS = solutions in words, S = theory slides [title, short text], M = the "?" of each part.
// Uses the engine and chart kit of Principles Ch. 12 (../../ch12/src/).
import * as THREE from 'three';
import { C, Chart, fmt, gsap, label, rod } from '../../ch12/src/kit.js';
import { nb } from './ps-text.js?v=1';
export * from './ps-text.js?v=1';
let STEPS = {}, S = {}, M = {};
export const setup = (o) => ({ STEPS, S, M } = o);

export const GREY = '#8b9ab4', RED = '#fb7185', PENCIL = '#e2e8f0';
// effect colours of Micro 1: substitution, income, endowment income, total, Hicks
export const SE = '#34d399', IE = '#60a5fa', EN = '#c084fc', TOT = '#fbbf24', HK = '#f472b6';
export const VIEW = { dir: [-0.1, 0.13, 1], target: [0, 5.9, 0], w: 18.5, h: 17.5 };

// ---------- graph items: f = first step that shows it (0 = from the start), u = last step ----------
export const L = (a, b, col, text = '', e = {}) => ({ k: 'line', a, b, col, text, ...e });
// { dot: true } = a point without the dashed guides to the axes
export const P = (x, y, col, xt = '', yt = '', f = 0, e = {}) => ({ k: 'point', x, y, col, xt, yt, f, ...e });
export const A = (pts, col, text, f = 0, e = {}) => ({ k: 'area', pts, col, text, f, ...e });
export const T = (x, y, text, col, f = 0, e = {}) => ({ k: 'text', x, y, text, col, f, ...e });
const span = (fn, a, b, n = 60) => Array.from({ length: n + 1 }, (_, i) => fn(a + ((b - a) * i) / n));
export const U = (fn, x0, x1, col, text, e = {}) => ({ k: 'curve', pts: span((x) => [x, fn(x)], x0, x1), col, text, ...e }); // y = fn(x)
export const Q = (fn, p0, p1, col, text, e = {}) => ({ k: 'curve', pts: span((p) => [fn(p), p], p0, p1), col, text, ...e }); // quantity = fn(price)
export const O = (make, f = 0, e = {}) => ({ k: 'obj', make, f, ...e }); // make(chart) → { g, show?(step) }
export const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

// budget line pₓx + p_y y = m; indifference curve xᵃyᵇ = u; L-shaped indifference curve with its corner at (k, k)
export const bl = (px, py, m, col, text = '', e = {}) => L([0, m / py], [m / px, 0], col, text, { tx: 0.8, ty: 0.4, ...e });
export const ic = (a, b, u, x0, x1, col, text = '', e = {}) => U((x) => (u / x ** a) ** (1 / b), x0, x1, col, text, { r: 0.05, ...e });
export const corner = (k, x1, y1, col, text = '', e = {}) => [L([k, k], [k, y1], col, '', { r: 0.05, ...e }), L([k, k], [x1, k], col, text, { r: 0.05, tx: -0.2, ty: 0.55, ...e })];
// an arrow with its label: sideways from x0 to x1 at height y, or up/down from y0 to y1 at x
const arrow = (from, to, col, text, f, e) => O((c) => {
  const g = new THREE.Group(), a = c.P(...from, 0.55), d = c.P(...to, 0.55).sub(a), n = Math.max(d.length(), 0.001), u = d.clone().divideScalar(n), h = Math.min(0.42, n), cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, h, 16), new THREE.MeshBasicMaterial({ color: col }));
  cone.position.copy(u).multiplyScalar(n - h / 2); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), u); g.position.copy(a); g.add(rod(col, 0.1).between(new THREE.Vector3(), u.clone().multiplyScalar(n - h)), cone);
  if (text) { const l = label(text, 'tag', col); l.position.copy(d).multiplyScalar(0.5).add(new THREE.Vector3(e.lx ?? 0, e.ly ?? 0.62, 0.1)); g.add(l); } return { g };
}, f, e);
export const ax = (x0, x1, y, col, text, f = 0, e = {}) => arrow([x0, y], [x1, y], col, text, f, e);
export const ay = (x, y0, y1, col, text, f = 0, e = {}) => arrow([x, y0], [x, y1], col, text, f, { lx: 1.4, ly: 0, ...e });

// bars on a quantity line, one row each: rows = [[name, value, colour, f, text]], arr = [[row, from, to, colour, text, f]] (arrow under that row, row 0 on top)
export const bars = ({ x, rows, arr = [], it = [], ...o }) => { const n = rows.length, Yv = (i) => n - i; return plot({ yl: '', ...o, x, y: [n + 0.7, rows.map((_, i) => n - i).reverse()], yf: (v) => rows[n - v][0], it: [
  ...rows.flatMap(([, v, col, f = 0, text = ''], i) => [A(rect(0, v, Yv(i) - 0.2, Yv(i) + 0.2), col, '', f, { alpha: 0.6 }), T(v + x[0] * 0.075, Yv(i), text, col, f)]),
  ...arr.map(([i, a, b, col, text, f, dy = 0]) => ax(a, b, Yv(i) - 0.52 - dy, col, text, f, { ly: 0, lx: (b < a ? 1 : -1) * 2.2 })), ...it] }); };

const pickAt = (o, k) => { let v; for (const i of Object.keys(o)) if (+i <= k) v = o[i]; return v; };
// x, y = [axis end, grid step] or [axis end, [ticks]]; top = { step: headline }; pre = unit before the price ticks; dx moves the graph (two graphs side by side)
export const plot = ({ title, sub = '', x, y, it, top = {}, xl = 'Quantity', yl = 'Price', pre = '', w = 13.5, dx = 0, xf, yf }) => (ctx) => {
  const ticks = ([m, s], f, p) => (Array.isArray(s) ? s : Array.from({ length: Math.ceil(m / s - 1e-9) - 1 }, (_, i) => (i + 1) * s)).map((v) => [v, f ? f(v) : p + fmt(v)]);
  const c = new Chart({ w, h: 9.6, xMax: x[0], yMax: y[0], title, sub, color: C.cs, xLabel: xl, yLabel: yl, xt: ticks(x, xf, ''), yt: ticks(y, yf, pre) }), g = new THREE.Group(), head = label('', 'big', C.profit);
  c.group.position.x = dx; head.position.set(0, 12.9, 0); g.add(c.group, head);
  const S = { t: 0 }, objs = it.map((o) => { if (o.k !== 'obj') return null; const m = o.make(c); c.group.add(m.g); return m; }); it.forEach((o, i) => (S[i] = 0));
  const r = () => { it.forEach((o, i) => { const v = S[i], id = 'i' + i, col = o.col;
    if (o.k === 'line') c.line(id, o.a, o.b, { ...o, color: col, grow: o.f ? v : 1, o: v > 0.01 ? (o.f ? Math.min(1, v * 3) : v) : 0 });
    else if (o.k === 'point') { const m = c.point(id, o.x, o.y, { color: col, o: v, xt: o.xt, yt: o.yt, z: o.z ?? 0.12 + i * 0.01 }); if (o.dot) m.dx.visible = m.dyy.visible = false; }
    else if (o.k === 'area') c.area(id, o.pts, { color: col, o: v, text: o.text, alpha: o.alpha ?? 0.45, at: o.at, min: 0.1, depth: o.depth ?? 0.5 });
    else if (o.k === 'text') c.text(id, o.x, o.y, o.text, { color: col, o: v });
    else if (o.k === 'obj') { objs[i].g.visible = v > 0.02; objs[i].g.scale.setScalar(Math.max(v, 0.01)); objs[i].g.traverse((n) => n.isCSS2DObject && n.op?.(v)); }
    else { c.curve(id, o.pts, { color: col, r: o.r ?? 0.065, o: v, reveal: o.f ? v : 1, z: o.z ?? 0.02 }); if (o.text) { const [ex, ey] = o.pts.at(-1); c.text(id + 't', ex, ey, o.text, { color: col, o: v, cls: 'curve' }).position.add(new THREE.Vector3(o.tx ?? 0.4, o.ty ?? 0.4, 0)); } } });
    head.op(S.t); };
  r();
  return { group: g, c, show(k) { const h = pickAt(top, k); if (h) head.set(h); objs.forEach((m) => m?.show?.(k)); const to = { t: h ? 1 : 0 }; it.forEach((o, i) => (to[i] = k >= (o.f ?? 0) && k <= (o.u ?? 99) ? 1 : 0)); gsap.killTweensOf(S); gsap.to(S, { ...to, duration: ctx.reduced ? 0.01 : 1.1, ease: 'power2.inOut', onUpdate: r }); } };
};
// several graphs one after another: [[first step, graph], …]; two graphs side by side
export const seq = (...list) => (ctx) => { const g = new THREE.Group(), Z = list.map(([f, m]) => [f, m(ctx)]); Z.forEach(([, z]) => g.add(z.group)); return { group: g, c: Z.at(-1)[1].c, show(k) { const on = Z.filter(([f]) => f <= k).at(-1); Z.forEach((z) => (z[1].group.visible = z === on)); on[1].show(k); } }; };
export const pair = (a, b) => (ctx) => { const g = new THREE.Group(), x = plot({ ...a, w: 6.6, dx: -4.2 })(ctx), y = plot({ ...b, w: 6.6, dx: 4.9 })(ctx); g.add(x.group, y.group); return { group: g, c: x.c, c2: y.c, show(k) { x.show(k); y.show(k); } }; };

// ---------- theory slide ----------
// beats: [[button, text], …]; use: [[problem, part], …]; tr: a slider { name, min, max, step, value, draw(z, value or null), info(value) → [shown value, html] }
export const how = (title, steps, use) => `<details class="more"><summary>In the problems: ${title}</summary><div class="how"><ol>${steps.map((x) => `<li>${x}</li>`).join('')}</ol><div class="use"><span>Use it in</span>${use.map(([n, l]) => `<button data-q="${n}" data-part="${l}">Problem ${n} (${l})</button>`).join('')}</div></div></details>`;
export const more = (title, h) => `<details class="more"><summary>${title}</summary>${h}</details>`;
export const old3d = '<p class="old3d"><a href="3d.html">⛰️ Open the 3D mountain version of this chapter</a></p>';
export const theory = ({ kicker, title, scene, beats, html, tr }) => ({ sec: 0, kicker, title, create(ctx) {
  const z = scene(ctx), S = {};
  return { group: z.group, S, render() {}, view: VIEW, beats: beats.map(([lab, say], k) => ({ label: lab, say: nb(say), run() { tr?.draw(z, null); z.show(k); } })),
    html: `<div class="say" aria-live="polite"></div>${nb(html)}${tr ? more(tr.title, `<label class="sl"><span><em>${tr.name}</em><b id="trv"></b></span><input id="tri" type="range" min="${tr.min}" max="${tr.max}" step="${tr.step}" value="${tr.value}"></label><div id="tro"></div>`) : ''}`,
    mount(el) { clearBack(true); const s = el.querySelector('#tri'); if (!s) return; const info = () => { const [v, h] = tr.info(+s.value); el.querySelector('#trv').textContent = v; el.querySelector('#tro').innerHTML = h; }; info(); s.oninput = () => { info(); z.show(beats.length - 1); tr.draw(z, +s.value); }; s.closest('details').ontoggle = (e) => { if (e.target.open) { s.oninput(); e.target.scrollIntoView({ block: 'nearest' }); } }; } };
} });

// ---------- a problem with its parts ----------
// parts: { l, q, scene(ctx) → { group, show(step) } }, words from STEPS (steps.js). One click = one row: the idea, every small calculation, the answer.
// The graph moves on when a list of small steps is finished.
const words = (h) => { const [t, sum, note] = h.split(' :: '); return `${t}${sum ? `<div class="ca">${sum}</div>` : ''}${note ? `<small>${note}</small>` : ''}`; };
export const problem = (n, title, intro, parts) => ({ sec: 1, mark: 'P' + n, title: `Problem ${n}: ${title}`, kicker: `Problem ${n}`, nums: [n], create(ctx) {
  const group = new THREE.Group(), Z = [], st = parts.map(() => 0); let i = 0, root = null;
  const rows = parts.map((x) => { const w = STEPS[n + x.l]; return [['💡', `<b>In simple words</b><br>${w.idea}`, 0, 'idea'], ...w.s.flatMap((z, j) => z.map((h, m) => [0, words(h), m === z.length - 1 ? j + 1 : j, ''])), ['✓', `${w.fin}<p class="why"><b>What does it mean?</b> ${w.why}</p>`, w.s.length + 1, 'fin']]; });
  const end = () => rows[i].length, at = () => (st[i] ? rows[i][st[i] - 1][2] : 0);
  const scene = () => { if (!Z[i]) { Z[i] = parts[i].scene(ctx); group.add(Z[i].group); } Z.forEach((z, j) => z && (z.group.visible = j === i)); return Z[i]; };
  function draw(fresh) {
    if (!root) return; const { q, l } = parts[i], k = st[i];
    const row = (h, j, no, c = '') => `<li class="stp ${c}" ${fresh && j === k - 1 ? '' : 'style="animation:none"'}><i>${no}</i><div>${nb(h)}</div></li>`;
    root.querySelector('#pz').innerHTML = `<div class="qnav">${parts.map((x, j) => `<button data-k="${j}" class="${j === i ? 'on' : ''} ${st[j] === rows[j].length ? 'ok' : ''}">(${x.l})</button>`).join('')}</div>
      <div class="stw"><div class="stem">${k ? `<details class="ctx"><summary>Problem text</summary>${intro}</details>` : `<span class="ctx">${intro}</span>`}<b>(${l})</b> ${q}</div>${helpButton(n + l)}</div>${helpMenu(n, l)}
      ${k ? `<div class="sol fresh"><div class="solt">Solution</div><ol class="stps">${rows[i].slice(0, k).map(([no, h, , c], j) => row(h, j, no || j, c)).join('')}</ol></div>` : ''}`;
    root.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => move(+b.dataset.k)));
    if (k) root.querySelector('.stps').lastElementChild.scrollIntoView({ block: 'end', behavior: ctx.reduced ? 'auto' : 'smooth' });
  }
  const set = (k) => { st[i] = k; draw(true); scene().show(at()); ctx.paint?.(); };
  const move = (j) => { i = j; draw(); if (root) root.scrollTop = 0; scene().show(at()); ctx.paint?.(); };
  return { group, view: VIEW, html: '<div id="pz"></div>', mount(el) { root = el; clearBack(); draw(); scene().show(at()); }, leave() { root = null; },
    open() { const w = wanted(), j = parts.findIndex((x) => x.l === w); if (j >= 0) move(j); },
    next() { if (st[i] < end()) { set(st[i] + 1); return true; } if (i < parts.length - 1) { move(i + 1); return true; } return false; },
    foot() { const k = st[i], e = end(), nx = parts[i + 1]; return { n: e + 1, k, jump: set, label: k === 0 ? 'Explain it' : k === 1 ? 'Start the steps' : k < e - 1 ? 'Next step' : k < e ? 'Show the result' : nx ? `Part (${nx.l})` : null }; } };
} });

// ---------- the "?" on each part: the theory slides that explain it, and the way back to the same part ----------
const helpButton = (id) => `<button class="th" data-menu="${id}" aria-expanded="false" aria-label="Theory for this part" title="Theory for this part">?</button>`;
const helpMenu = (n, l) => `<div class="thm" id="thm-${n + l}" hidden><span>Which theory do you want to see?</span>${M[n + l].map((i) => `<button data-go="${i - 1}" data-from="${n}" data-l="${l}"><i>${i}</i><div><b>${S[i][0]}</b>${S[i][1]}</div></button>`).join('')}</div>`;
let bar, came = false, want = null;
// the bar stays on the theory slide it opened, and goes away on the next slide
const clearBack = (keep) => { if (keep && came) came = false; else bar?.remove(); };
const wanted = () => { const w = want; want = null; return w; };
document.addEventListener('click', (e) => { const p = e.target.closest('[data-part]'); want = p ? p.dataset.part : null; }, true);
document.addEventListener('click', (e) => {
  const m = e.target.closest('[data-menu]'), f = e.target.closest('[data-from]');
  if (m) { const x = document.getElementById('thm-' + m.dataset.menu); x.hidden = !x.hidden; m.setAttribute('aria-expanded', !x.hidden); if (!x.hidden) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  if (f) { bar ??= document.createElement('button'); bar.id = 'backq'; bar.dataset.q = f.dataset.from; bar.dataset.part = f.dataset.l; bar.textContent = `← Back to Problem ${f.dataset.from} (${f.dataset.l})`; came = true; document.getElementById('card').prepend(bar); }
});
