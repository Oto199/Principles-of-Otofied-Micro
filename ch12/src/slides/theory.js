// Lecture 12, in the lecture's order. Every slide: { sec, title, kicker, create(ctx) }.
import * as THREE from 'three';
import { C, Chart, Tokens, V, bar, beam, box, clamp, fmt, glass, glow, label, lerp, pawn, platform, rod, smooth, solid, usd } from '../kit.js';
import { Blocks, Markets, Stairs } from '../scenes.js';
import { cartridge, crate, pill, plane, printer, prismMesh, tooth } from '../props.js';
import { def, qq, say, slider, sync } from '../ui.js';

const FRONT = [-0.1, 0.13, 1];
const $ = (el, id) => el.querySelector('#' + id);
export const T = [];
const slide = (kicker, title, create) => T.push({ sec: 0, kicker, title, create });

// ---------- 1. the price prism ----------
slide('Introduction', 'One product, many prices', (ctx) => {
  const g = new THREE.Group(), S = { in: 0, two: 0, spec: 0 }, N = 9;
  const pr = prismMesh(2.7, 2.4); pr.position.set(-1.2, 4.2, 0); g.add(pr);
  const inB = beam('#ffffff', 1.5); inB.ends(V(-11, 3.3), V(-2.1, 4.1)); g.add(inB);
  const pl = pill(0.95); pl.position.set(-10.2, 5.6, 0); g.add(pl); const plL = label('Combivir<small>one anti-AIDS drug</small>', 'name'); plL.position.set(-9.6, 7.6, 0); g.add(plL);
  const hue = (i) => new THREE.Color().setHSL(lerp(0.92, 0.47, i / (N - 1)), 0.85, 0.62);
  const ends = Array.from({ length: N }, (_, i) => V(9.2, lerp(9, -0.6, i / (N - 1)), 0));
  const mid = beam('#ffffff', 1.4), two = [beam(C.hi, 1.7), beam(C.lo, 1.7)], sp = ends.map((_, i) => beam(hue(i), 1)); g.add(mid, ...two, ...sp);
  const from = V(-0.2, 4.2), midP = V(8.6, 4.2), A = V(8.2, 7.2), B = V(8.2, 1);
  const big = [C.hi, C.lo].map((c, i) => { const p = pawn(c, 1.9), l = label(i ? 'Africa: $0.50 a pill<small>poorer on average, more elastic demand</small>' : 'Europe: $12.50 a pill<small>less elastic demand</small>', 'name'); const e = i ? B : A; p.position.set(e.x + 1.2, e.y - 1.2, 0); l.position.set(e.x + 1.2, e.y - 2, 0); g.add(p, l); return { p, l }; });
  const tiny = ends.map((e, i) => { const p = pawn(hue(i), 0.72); p.position.set(e.x + 0.7, e.y - 0.4, 0); g.add(p); return p; });
  const one = label('one price for everyone', 'big', '#fff'); one.position.set(6.2, 5.1, 0); g.add(one);
  const all = label('a price for every customer', 'big', C.profit); all.position.set(5.6, 10.4, 0); g.add(all);
  const beats = [
    { say: 'A firm sends out one price, like one beam of white light. Every customer sees the same price.', to: { in: 1, two: 0, spec: 0 } },
    { label: 'Split the price', say: 'Now it passes through a prism. The <b>same pill</b> sells for <span class="h">$12.50 in Europe</span> and <span class="l">$0.50 in Africa</span>. GlaxoSmithKline can increase its profit this way.', to: { in: 1, two: 1, spec: 0 } },
    { label: 'Show the full spectrum', say: 'Taken to the limit, every customer gets their own price. That is <b>perfect price discrimination</b>. We come back to it on slide 10.', to: { in: 1, two: 0, spec: 1 } },
  ];
  return { group: g, S, beats, view: { dir: [-0.12, 0.06, 1], target: [0, 4.6, 0], w: 26, h: 13 },
    html: say + def('Price discrimination', 'Selling the same product at different prices to different customers.')
      + '<ul><li>Demand in Africa is lower and more elastic, because people on average are poorer.</li></ul>'
      + qq('The main reason why a firm uses price discrimination is to:', ['Decrease its costs.', 'Decrease its output.', 'Lower the price for every customer.', 'Increase its profits.'], 3, 'A firm with market power uses price discrimination to increase its profits.'),
    render() {
      const o = clamp(1 - S.two - S.spec); inB.set(1, S.in); mid.ends(from, midP).set(o, S.in); one.op(o); all.op(S.spec);
      [A, B].forEach((e, i) => { two[i].ends(from, e).set(S.two, S.two); const k = S.two; big[i].p.visible = k > 0.02; big[i].p.scale.setScalar(1.9 * Math.max(k, 0.01)); big[i].l.op(k * 2 - 1); });
      ends.forEach((e, i) => { const k = clamp(S.spec * 1.6 - i * 0.07); sp[i].ends(from, e).set(k, k); tiny[i].visible = k > 0.05; tiny[i].scale.setScalar(0.72 * Math.max(k, 0.01)); });
    },
    update(dt, t) { for (const b of [inB, mid, ...two, ...sp]) b.tick(t); pr.rotation.y = Math.sin(t * 0.35) * 0.3; pl.rotation.set(0.35, t * 0.7, 0.5); } };
});

// ---------- 2. Europe and Africa ----------
slide('Price discrimination', 'Two markets beat one price', (ctx) => {
  const M = new Markets({ mc: 20, gap: 3.4, mcText: 'MC = AC', markets: [
    { title: 'Europe', sub: 'larger market<br>less elastic demand', color: C.hi, a: 100, b: 2, xMax: 56, yMax: 104, w: 7.4, p: 60, dem: 'D', xLabel: 'Quantity' },
    { title: 'Africa', sub: 'smaller market<br>more elastic demand', color: C.lo, a: 50, b: 0.5, xMax: 106, yMax: 104, w: 11.6, p: 35, dem: 'D', xLabel: 'Quantity' }] });
  const base = { p0: 40, p1: 40 }; const T2 = M.txt;
  const beats = [
    { say: 'Two markets with different demand curves. The cost of one more unit is the same in both.', to: M.base({ ...base, dem: 1 }), run() { T2.tot = ''; } },
    { label: 'One world price', say: 'One world price of <b>$40</b> is a compromise: too low for Europe, too high for Africa. Profit is <span class="g">600 + 400 = $1,000</span>.', to: M.base({ ...base, q0: 1, q1: 1, sh0: 1, sh1: 1, pr0: 1, pr1: 1, tot: 1 }), run(f, q) { T2.tot = 'Profit: 600 + 400 = $1,000'; T2.sh0 = T2.sh1 = 'one price $40'; if (!q) M.pay(ctx); } },
    { label: 'Two prices', say: 'Each market gets its own MR = MC price: higher in <span class="h">Europe</span>, lower in <span class="l">Africa</span>. Profit rises to <span class="g">800 + 450 = $1,250</span>.', to: M.base({ p0: 60, p1: 35, q0: 1, q1: 1, sh0: 1, sh1: 1, mr0: 1, mr1: 1, pr0: 1, pr1: 1, tot: 1 }), dur: 2, run(f, q) { T2.tot = 'Profit: 800 + 450 = $1,250'; T2.sh0 = 'price in Europe'; T2.sh1 = 'price in Africa'; if (!q) ctx.gsap.delayedCall(1.4, () => M.pay(ctx)); } },
  ];
  return { group: M.g, S: M.S, beats, render: () => M.render(), view: { dir: FRONT, target: [-0.3, 5.2, 0], w: 25.5, h: 15 },
    html: say + '<ul><li><b>1a.</b> If the demand curves are different, it is more profitable to set different prices in different markets than a single price that covers all markets.</li><li><b>1b.</b> To maximize profit, the firm should set a higher price in markets with more inelastic demand.</li><li><b>2.</b> Resale (arbitrage) makes it difficult for a firm to set different prices in different markets.</li></ul>'
      + qq('A ski resort sells the same pass to tourists and to local residents. Tourists come for one week, only to ski. Residents can easily do something else that day. To maximize profit, the resort should:', ['Charge residents more, because they come more often.', 'Charge tourists more, because their demand is less elastic.', 'Charge everyone the same, because the cost of a pass is the same.', 'Charge tourists less, to attract more of them.'], 1, 'Tourists who have travelled to ski have few substitutes for the pass. The higher price goes where demand is less elastic.')
      + '<p class="note">The lecture’s figure gives only the profits and the $40 price. The curves here are drawn to match them.</p>' };
});

// ---------- 3. the cinema ----------
const cinema = (sA = 60, o = {}) => new Markets({ mc: 20, gap: 3.2, markets: [
  { title: 'Students', sub: `P = ${sA} − Q`, color: C.lo, a: sA, b: 1, xMax: 66, yMax: 104, w: 7.6, p: 40, xt: [[20], [40], [60]], yt: [[20], [40], [60], [80], [100]] },
  { title: 'Other adults', sub: 'P = 100 − Q', color: C.hi, a: 100, b: 1, xMax: 104, yMax: 104, w: 11.6, p: 60, xt: [[20], [40], [60], [80], [100]], yt: [[20], [40], [60], [80], [100]] }], ...o });
const cinView = { dir: FRONT, target: [-0.3, 5.2, 0], w: 25, h: 15 };
slide('Two markets in numbers', 'The cinema sets two prices', (ctx) => {
  const M = cinema(), X = M.txt;
  const beats = [
    { say: 'A cinema’s marginal cost is <b>$20</b> a ticket. Students and other adults have different demand curves.', to: M.base({}), run() { X.tot = ''; } },
    { label: 'Price for students', say: '<span class="l">Students:</span> MR = 60 − 2Q = 20. It sells <b>20 tickets at $40</b>.', to: M.base({ mr0: 1, q0: 1, pr0: 1 }) },
    { label: 'Price for others', say: '<span class="h">Others:</span> MR = 100 − 2Q = 20. It sells <b>40 tickets at $60</b>. Together: <span class="g">$2,000</span>.', to: M.base({ mr0: 1, q0: 1, pr0: 1, mr1: 1, q1: 1, pr1: 1, tot: 1 }), run(f, q) { X.tot = 'Profit: 400 + 1,600 = $2,000'; if (!q) M.pay(ctx); } },
    { label: 'One price instead', say: 'Below $60 both groups buy: Q = 160 − 2P, or P = 80 − Q/2. MR = 80 − Q = 20. It sells 60 tickets at <b>$50</b>: 10 to students and 50 to others. Profit falls to <span class="g">$1,800</span>.', to: M.base({ p0: 50, p1: 50, q0: 1, q1: 1, pr0: 1, pr1: 1, sh0: 1, sh1: 1, tot: 1 }), dur: 2, run(f, q) { X.tot = 'Profit: 30 × 60 = $1,800'; X.sh0 = X.sh1 = 'one price $50'; } },
  ];
  return { group: M.g, S: M.S, beats, render: () => M.render(), view: cinView,
    html: say + `<table><tr><th></th><th>Students</th><th>Others</th><th>Tickets</th><th>Profit</th></tr><tr class="hl"><td>Two prices</td><td>$40</td><td>$60</td><td>60</td><td>400 + 1,600 = $2,000</td></tr><tr><td>One price</td><td>$50</td><td>$50</td><td>60</td><td>30 × 60 = $1,800</td></tr></table>`
      + slider('ps', 'Try a price for students', 20, 60, 1, 40) + slider('po', 'Try a price for others', 20, 100, 1, 60) + '<div class="eq" id="pi"></div>',
    mount(el) {
      const a = $(el, 'ps'), b = $(el, 'po'), f = (go) => { const x = +a.value, y = +b.value; $(el, 'ps-v').textContent = usd(x); $(el, 'po-v').textContent = usd(y); const p = (x - 20) * (60 - x), q = (y - 20) * (100 - y); $(el, 'pi').innerHTML = `Profit: ${fmt(p)} + ${fmt(q)} = <b>${usd(p + q)}</b>`;
        if (go) { X.tot = `Profit: ${fmt(p)} + ${fmt(q)} = ${usd(p + q)}`; X.sh0 = X.sh1 = ''; ctx.manual(this, { ...M.base({ p0: x, p1: y, q0: 1, q1: 1, pr0: 1, pr1: 1, tot: 1 }) }); } };
      a.oninput = b.oninput = () => f(true); f();
    } };
});

// ---------- 4. the profit mountain ----------
slide('One price, with calculus', 'The profit mountain', (ctx) => {
  const g = new THREE.Group(), S = { ps: 50, po: 50, up: 0, diag: 0, ball: 0 }, W = 15, HH = 6.6, X = (p) => ((p - 60) / 80) * W, Z = (p) => -((p - 60) / 80) * W;
  const f = (a, b) => Math.max(0, (a - 20) * (60 - a)) + (b - 20) * (100 - b), Y = (v) => (v / 2000) * HH;
  const n = 80, geo = new THREE.PlaneGeometry(W, W, n, n); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, col = new Float32Array(pos.count * 3), c = new THREE.Color(), h0 = new Float32Array(pos.count);
  const stops = ['#1e3a8a', '#0e7490', '#2dd4bf', '#fbbf24', '#fff3c4'].map((x) => new THREE.Color(x));
  for (let i = 0; i < pos.count; i++) { const v = f(60 + (pos.getX(i) / W) * 80, 60 - (pos.getZ(i) / W) * 80); h0[i] = v; const u = clamp(v / 2000) * 4, k = Math.min(3, Math.floor(u)); c.copy(stops[k]).lerp(stops[k + 1], u - k); col.set([c.r, c.g, c.b], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.25, side: THREE.DoubleSide });
  // glowing contour lines every $200
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\nfloat q = vH / ${Y(200).toFixed(4)}; float d = abs(fract(q - .5) - .5) / max(fwidth(q), 1e-5); totalEmissiveRadiance += diffuseColor.rgb * (.1 + .7 * (1. - smoothstep(.4, 1.6, d)));`); };
  const mount = new THREE.Mesh(geo, mat); g.add(mount); let last = -1;
  const pts = Array.from({ length: 121 }, (_, i) => { const p = 20 + (80 * i) / 120; return V(X(p), Y(f(p, p)) + 0.09, Z(p)); });
  const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.1, 10), glow('#ffffff')); g.add(tube); const cnt = tube.geometry.index.count;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(W * Math.SQRT2, 7.4), glass('#ffffff', 0.09)); wall.position.y = 3.7; wall.rotation.y = Math.PI / 4; g.add(wall);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.34, 32, 24), glow('#ffffff')), stem = rod('#ffffff', 0.03, 0.7), bl = label('', 'tag', C.profit); g.add(ball, stem, bl);
  const e = W / 2 + 0.2; for (const p of [20, 40, 60, 80, 100]) { const a = label(p === 100 ? '' : usd(p), 'tick'); a.position.set(X(p), -0.35, e + 0.35); const b = label(usd(p), 'tick'); b.position.set(e + 0.6, -0.3, Z(p)); g.add(a, b); }
  const xa = label('price for students', 'axis', C.lo); xa.position.set(-1, -1.3, e + 0.9); const za = label('price for others', 'axis', C.hi); za.position.set(e + 1.3, -1.2, -0.6); za.center.set(0.45, 0.5); g.add(xa, za);
  const dl = label('one price: you must stay on this line', 'tag', '#fff'); dl.position.set(X(84), 3.6, Z(84)); g.add(dl);
  const base = platform(11.4, '#334155'); base.position.y = -0.12; g.add(base);
  const beats = [
    { say: 'Every spot on this map is a pair of prices. The <b>height is the cinema’s profit</b>.', to: { up: 1, diag: 0, ball: 0, ps: 20, po: 20 }, dur: 2 },
    { label: 'Walk with one price', say: 'With one price for everybody, both prices are equal. The cinema can only walk along the <b>white line</b>. Its highest point is <b>$50</b>, with a profit of <span class="g">$1,800</span>.', to: { up: 1, diag: 1, ball: 1, ps: 50, po: 50 }, dur: 2.6 },
    { label: 'The $60 point', say: 'From $60 up, only others buy. The best price there is <b>$60</b>, with a lower profit: <span class="g">$1,600</span>. The line has a kink here.', to: { up: 1, diag: 1, ball: 1, ps: 60, po: 60 } },
    { label: 'Allow two prices', say: 'Two prices let the cinema leave the line and climb to the summit: <span class="l">$40</span> and <span class="h">$60</span>, with a profit of <span class="g">$2,000</span>.', to: { up: 1, diag: 1, ball: 1, ps: 40, po: 60 }, dur: 2.2, run(fr, q) { if (!q) ctx.gsap.delayedCall(2.1, () => ctx.slide.group === g && ctx.fx.sparks(g.localToWorld(V(X(40), Y(2000) + 0.5, Z(60))), 80)); } },
  ];
  return { group: g, S, beats, view: { dir: [0.42, 0.52, 1], target: [0.6, 1.8, 0], w: 24.5, h: 16 },
    html: say + '<div class="eq">π = (P − 20)(160 − 2P)<br>= −2P² + 200P − 3,200</div><ul><li>Below $60 both groups buy.</li><li>dπ/dP = −4P + 200 = 0 at <b>P = $50</b>.</li><li>d²π/dP² = −4 &lt; 0: a maximum.</li></ul>' + slider('one', 'Walk along the line: one price', 20, 100, 1, 50),
    mount(el) { const r = $(el, 'one'), v = $(el, 'one-v'), p = () => (v.textContent = `${usd(+r.value)}, profit ${usd(f(+r.value, +r.value))}`); r.oninput = () => { p(); ctx.manual(this, { up: 1, diag: 1, ball: 1, ps: +r.value, po: +r.value }); }; p(); },
    render() {
      if (Math.abs(S.up - last) > 1e-3) { last = S.up; for (let i = 0; i < pos.count; i++) pos.setY(i, Y(h0[i]) * S.up); pos.needsUpdate = true; geo.computeVertexNormals(); }
      tube.visible = S.diag > 0.01; tube.geometry.setDrawRange(0, Math.floor((cnt * S.diag) / 6) * 6); wall.visible = S.diag > 0.02; wall.material.opacity = 0.06 * S.diag; dl.op(S.diag * 2 - 1);
      const y = Y(f(S.ps, S.po)), p = V(X(S.ps), y + 0.36, Z(S.po)); ball.visible = S.ball > 0.02; ball.position.copy(p); ball.scale.setScalar(Math.max(S.ball, 0.01)); stem.between(V(p.x, 0, p.z), p); stem.visible = S.ball > 0.02;
      if (Math.abs(S.ps - S.po) < 0.5) sync('one', S.ps, `${usd(S.ps)}, profit ${usd(f(S.ps, S.ps))}`); bl.position.set(p.x, p.y + 1.1, p.z); bl.set(`${Math.abs(S.ps - S.po) < 0.5 ? usd(S.ps) + ' for everyone' : usd(S.ps) + ' and ' + usd(S.po)}: ${usd(f(S.ps, S.po))}`).op(S.ball);
    } };
});

// ---------- 5. equal marginal revenues ----------
slide('Two markets with calculus', 'Move tickets until MR is equal', (ctx) => {
  const g = new THREE.Group(), S = { q: 10 }, N = 60, tk = new Tokens(N, { geo: new THREE.BoxGeometry(1.5, 0.36, 0.95), color: C.lo }); g.add(tk.mesh);
  const cx = [-3.6, 3.6], cA = new THREE.Color(C.lo), cB = new THREE.Color(C.hi), mix = new THREE.Color();
  const pl = cx.map((x, i) => { const p = platform(3.1, i ? C.hi : C.lo); p.position.x = x; g.add(p); const l = label('', 'name'); l.position.set(x, -1.1, 2.6); g.add(l); return l; });
  const mr = [bar(C.mr, 1.3, 1.3), bar(C.mr, 1.3, 1.3)]; mr[0].position.set(-8.6, 0, 0); mr[1].position.set(8.6, 0, 0); g.add(...mr);
  const mc = rod(C.mc, 0.04, 0.9); const k = 0.17; mc.between(V(-10, 20 * k, 0.8), V(10, 20 * k, 0.8)); g.add(mc); const ml = label('MC = $20', 'curve', C.mc); ml.position.set(0, 20 * k + 0.4, 0.8); g.add(ml);
  const tot = label('', 'big', C.profit); tot.position.set(0, 9, 0); g.add(tot);
  const spot = (i, s) => { const n = s ? N - 1 - i : i, L = Math.floor(n / 4), r = n % 4; return V(cx[s] + ((r % 2) - 0.5) * 1.75 + (L % 2 ? 0.07 : -0.07), 0.2 + L * 0.42, (Math.floor(r / 2) - 0.5) * 1.25); };
  const PI = (q) => q * (60 - q) + (60 - q) * (40 + q) - 1200;
  const beats = [
    { say: 'Start from one price of $50: 10 tickets for students and 50 for others. One more student ticket would bring <span class="m">$40</span>. The last ticket of others brings <span class="m">$0</span>.', to: { q: 10 } },
    { label: 'Move one ticket', say: 'Move one ticket to students. Total tickets and total cost stay the same, but revenue rises. MR<sub>1</sub> &gt; MR<sub>2</sub> means there is still money to gain.', to: { q: 11 }, dur: 1.4 },
    { label: 'Keep moving', say: 'The firm keeps moving tickets until <b>MR<sub>1</sub> = MR<sub>2</sub> = c</b>: 20 for students and 40 for others. Profit is <span class="g">$2,000</span>.', to: { q: 20 }, dur: 4, ease: 'none' },
    { label: 'Go too far', say: 'Move even more and MR for students drops below MR for others. Profit falls again. So the best split is where the two are equal.', to: { q: 28 }, dur: 3, ease: 'none' },
  ];
  return { group: g, S, beats, view: { dir: [0, 0.32, 1], target: [0, 3.4, 0], w: 21, h: 14 },
    html: say + '<div class="eq">π = TR<sub>1</sub>(Q<sub>1</sub>) + TR<sub>2</sub>(Q<sub>2</sub>) − c(Q<sub>1</sub> + Q<sub>2</sub>)</div><ul><li>Change Q<sub>1</sub> and keep Q<sub>2</sub> fixed. At the best quantity, MR<sub>1</sub> − c = 0. Do the same for Q<sub>2</sub>.</li></ul><div class="eq">MR<sub>1</sub> = MR<sub>2</sub> = c</div>' + slider('mv', 'Student tickets out of 60', 0, 40, 1, 10),
    mount(el) { const r = $(el, 'mv'), v = $(el, 'mv-v'), p = () => (v.textContent = r.value); r.oninput = () => { p(); ctx.gsap.killTweensOf(S); ctx.gsap.to(S, { q: +r.value, duration: 0.6, onUpdate: () => this.render() }); }; p(); },
    render() {
      const q = S.q; for (let i = 0; i < N; i++) { const u = smooth(q - i), a = spot(i, 1), b = spot(i, 0); a.lerp(b, u); a.y += Math.sin(u * Math.PI) * 3.2; tk.put(i, a.x, a.y, a.z, 1, mix.copy(cB).lerp(cA, u), u * Math.PI); } tk.done();
      const r = Math.round(q); pl[0].set(`Students: ${r} tickets<small>price ${usd(60 - r)}</small>`); pl[1].set(`Others: ${60 - r} tickets<small>price ${usd(40 + r)}</small>`);
      const a = 60 - 2 * q, b = 2 * q - 20; mr[0].set(a * k, `MR = ${usd(60 - 2 * r)}`); mr[1].set(b * k, `MR = ${usd(2 * r - 20)}`); tot.set(`Profit: ${usd(PI(r))}`); sync('mv', r);
    } };
});

// ---------- 6. the elasticity rule ----------
slide('Less elastic demand, higher price', 'The pricing rule', (ctx) => {
  const g = new THREE.Group(), S = { e1: 2, e2: 1.5, c: 20, two: 1, mk: 0 }, k = 0.115; const base = platform(6.6, C.mr); base.position.y = -0.05; g.add(base);
  const X = [-2.7, 2.7], cols = [C.lo, C.hi], cost = X.map((x) => { const b = bar('#64748b', 2.5, 2.2); b.position.x = x; g.add(b); return b; }), mk = X.map((x, i) => { const b = bar(cols[i], 2.5, 2.2); b.position.x = x; g.add(b); return b; });
  const inC = X.map((x) => { const l = label('', 'area', '#e2e8f0'); l.position.set(x, 1, 1.3); g.add(l); return l; }), inM = X.map((x, i) => { const l = label('', 'area', cols[i]); l.position.set(x, 1, 1.3); g.add(l); return l; }), nm = X.map((x) => { const l = label('', 'name'); l.position.set(x, -0.8, 2.6); g.add(l); return l; });
  const line = rod(C.mc, 0.04, 0.9); g.add(line); let names = ['Students', 'Others'];
  const beats = [
    { say: 'Marginal cost is <b>$20</b> for both groups. The best price adds a <b>markup</b> on top. How big should it be?', to: { e1: 2, e2: 1.5, c: 20, mk: 0 }, run() { names = ['Students', 'Others']; } },
    { label: 'Add the markups', say: '<span class="l">Students</span> have |E<sub>d</sub>| = 2, so the price is $40. <span class="h">Others</span> have |E<sub>d</sub>| = 1.5, so the price is $60. <b>The market with the lower |E<sub>d</sub>| gets the higher price.</b>', to: { e1: 2, e2: 1.5, c: 20, mk: 1 }, run() { names = ['Students', 'Others']; } },
    { label: 'Two countries', say: 'The drug company below: |E<sub>d</sub>| = 2 in X and 5 in Y, with a marginal cost of $10. Work out both prices, then check the towers.', to: { e1: 5, e2: 2, c: 10, mk: 1 }, run() { names = ['Country Y', 'Country X']; } },
  ];
  const P = (e) => S.c / (1 - 1 / e);
  return { group: g, S, beats, view: { dir: [-0.16, 0.2, 1], target: [0, 3.7, 0], w: 16, h: 13 },
    html: say + '<div class="eq">P<sub>1</sub>(1 − 1/|E<sub>1</sub>|) = P<sub>2</sub>(1 − 1/|E<sub>2</sub>|) = c</div><table><tr><th></th><th>Best price</th><th>|E<sub>d</sub>| there</th><th>P(1 − 1/|E<sub>d</sub>|)</th></tr><tr><td>Students</td><td>$40</td><td>2</td><td>40 × 1/2 = $20</td></tr><tr><td>Others</td><td>$60</td><td>1.5</td><td>60 × 1/3 = $20</td></tr></table>'
      + slider('e1', '|E<sub>d</sub>| in the left market', 1.4, 8, 0.1, 2) + slider('e2', '|E<sub>d</sub>| in the right market', 1.4, 8, 0.1, 1.5)
      + qq('A drug company sells a medicine in Countries X and Y. Its marginal cost is $10 in both. At the best prices, |E<sub>d</sub>| = 2 in X and |E<sub>d</sub>| = 5 in Y. What are the two prices?', ['$12.50 in X and $20 in Y', '$15 in X and $12 in Y', '$20 in X and $12.50 in Y', '$20 in X and $50 in Y'], 2, 'In X, P(1 − 1/2) = 10 gives $20. In Y, P(1 − 1/5) = 10 gives $12.50. Option b adds 1/2 and 1/5 of marginal cost, not of the price.'),
    mount(el) { const a = $(el, 'e1'), b = $(el, 'e2'), p = () => { $(el, 'e1-v').textContent = a.value; $(el, 'e2-v').textContent = b.value; }; a.oninput = b.oninput = () => { p(); names = ['Left market', 'Right market']; ctx.manual(this, { e1: +a.value, e2: +b.value, mk: 1 }); }; p(); },
    render() {
      [S.e1, S.e2].forEach((e, i) => { const p = P(e), m = (p - S.c) * S.mk; cost[i].set(S.c * k); mk[i].set(m * k, S.mk > 0.5 ? usd(p, 2) : '', S.c * k); inC[i].position.y = (S.c * k) / 2; inC[i].set(`cost ${usd(S.c)}`); inM[i].position.y = (S.c + m / 2) * k; inM[i].set(`markup ${usd(p - S.c, 2)}`).op(m * k > 0.7 ? 1 : 0); nm[i].set(`${names[i]}<small>|E<sub>d</sub>| = ${fmt(e, 1)}</small>`); });
      sync('e1', S.e1, fmt(S.e1, 1)); sync('e2', S.e2, fmt(S.e2, 1)); line.between(V(-5.4, S.c * k, 1.3), V(5.4, S.c * k, 1.3));
    } };
});

// ---------- 7. arbitrage ----------
slide('Arbitrage', 'Why the two markets must stay apart', (ctx) => {
  const g = new THREE.Group(), S = { flow: 0, wall: 0, p: 22 }, k = 0.27;
  const L = platform(3.4, C.lo), R = platform(3.4, C.hi); L.position.x = -6.4; R.position.x = 6.4; g.add(L, R);
  [[-7.4, 0.5, 0.3], [-6.1, 0.5, 0.8], [-6.7, 1.5, 0.5], [-7.9, 0.5, -1]].forEach(([x, y, z], i) => { const c = crate(1); c.position.set(x, y, z); c.rotation.y = i * 0.4; g.add(c); });
  const t1 = tooth(1); t1.position.set(6.2, 1.35, 1); g.add(t1);
  const bL = bar(C.lo, 0.9, 0.9), bR = bar(C.hi, 0.9, 0.9); bL.position.set(-4.7, 0, -1); bR.position.set(8.2, 0, -1); g.add(bL, bR);
  const n1 = label('Industry<small>85 cents a pound</small>', 'name'), n2 = label('Dentures<small>a slightly different version</small>', 'name'); n1.position.set(-6.4, -1, 2.8); n2.position.set(6.4, -1, 2.8); g.add(n1, n2);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 7, 5), glass('#a3e635', 0.28)); g.add(wall); const we = new THREE.LineSegments(new THREE.EdgesGeometry(wall.geometry), new THREE.LineBasicMaterial({ color: '#d9f99d' })); wall.add(we);
  const wl = label('the rumor: “laced with arsenic”', 'tag', '#d9f99d'); wl.position.set(0, 7.8, 0); g.add(wl);
  const fl = label('buy low, sell high', 'big', C.profit); fl.position.set(0, 6.4, 0); g.add(fl);
  const cr = Array.from({ length: 7 }, () => { const c = crate(0.75); g.add(c); return c; });
  const beats = [
    { say: 'Rohm and Haas produced a plastic (MM). For industry it sold at <span class="l">85 cents per pound</span>. A slightly different version for dentures sold at <span class="h">$22 per pound</span>.', to: { flow: 0, wall: 0, p: 22 } },
    { label: 'Let people resell', say: 'If buyers can resell, someone buys at 85 cents and sells to dentists for less than $22. The high price cannot survive: it falls toward the low one.', to: { flow: 1, wall: 0, p: 0.85 }, dur: 5, ease: 'power1.in' },
    { label: 'Block the resale', say: 'To reduce arbitrage, Rohm and Haas <b>spread a rumor</b> that industrial MM was laced with arsenic. The markets stay apart, and so do the prices.', to: { flow: 1, wall: 1, p: 22 }, dur: 1.6 },
  ];
  return { group: g, S, beats, view: { dir: [-0.38, 0.26, 1], target: [0, 3, 0], w: 20, h: 13 },
    html: say + def('Arbitrage', 'Taking advantage of price differences for the same good in different markets by buying low in one market and selling high in another market.')
      + qq('For which of the following would price discrimination be hardest to keep up?', ['Haircuts, cheaper for children.', 'Museum tickets, cheaper for students who show an ID at the door.', 'Gold coins, cheaper for pensioners.', 'Train rides, cheaper for passengers who book a month ahead.'], 2, 'A pensioner could buy gold coins at the low price and resell them to anyone. A haircut, a checked ticket or a named booking cannot be passed on.'),
    render() { bL.set(0.85 * k, '$0.85'); bR.set(S.p * k, usd(S.p, 2)); wall.visible = S.wall > 0.02; wall.scale.y = Math.max(S.wall, 0.01); wall.position.y = 3.5 * S.wall - 0.1; wl.op(S.wall * 2 - 1); fl.op(S.flow * 2 * (1 - S.wall)); },
    update(dt, t) { t1.rotation.y = Math.sin(t * 0.8) * 0.5; cr.forEach((c, i) => { const u = (t * 0.22 + i / 7) % 1, x = lerp(-5.6, 5.8, u), hit = S.wall > 0.5 && x > -0.7; const d = hit ? clamp((x + 0.7) / 3) : 0; c.visible = S.flow > 0.1 && d < 1; c.position.set(hit ? -0.7 - d * 1.6 : x, (hit ? 1.6 + Math.sin(0.43 * Math.PI) * 2.6 : 1.6 + Math.sin(u * Math.PI) * 2.6) - d * d * 6, 0.6); c.rotation.set(t + i, t * 0.7 + i, 0); c.scale.setScalar(0.75 * clamp(S.flow) * Math.min(1, u * 8, (1 - u) * 8 + 0.05) * (1 - d * 0.5)); }); } };
});

// ---------- 8. airline fares ----------
slide('Price discrimination is common', 'One flight, eight fares', (ctx) => {
  const g = new THREE.Group(), S = { up: 0, sort: 0 }, F = [[97.89, 0], [100, 90], [124.5, 60], [156.89, 7], [234.56, 5], [435, 16], [546.79, 21], [756.89, 12]], k = 0.0088, st = 1.95;
  const rank = F.map((a) => F.filter((b) => b[1] < a[1]).length), x = (i) => (i - 3.5) * st;
  const pl = plane(1.35); g.add(pl); const fl = box(17, 0.18, 4, '#16244a', { metalness: 0.6, roughness: 0.25, emissiveIntensity: 0.05 }); fl.position.y = -0.1; g.add(fl);
  const it = F.map(([p, d], i) => { const c = new THREE.Color().setHSL(lerp(0.47, 0.92, i / 7), 0.8, 0.62), b = bar('#' + c.getHexString(), 1.25, 1.25), w = pawn('#' + c.getHexString(), 0.8), l = label(d ? `${d} days` : 'same day', 'name dense'); b.lab.element.classList.add('dense'); g.add(b, w, l); return { b, w, l, p }; });
  const cap = label('', 'axis'); cap.position.set(0, -1.7, 2.4); g.add(cap);
  const beats = [
    { say: 'These passengers sit in economy on the <b>same flight</b>. They paid eight different fares, from <span class="l">$97.89</span> to <span class="h">$756.89</span>.', to: { up: 1, sort: 0 }, dur: 1.8 },
    { label: 'Sort by booking date', say: 'Sorted by how far ahead they booked, the fares jump up and down. Airlines use many characteristics that are correlated with willingness to pay, not just one.', to: { up: 1, sort: 1 }, dur: 2 },
  ];
  return { group: g, S, beats, view: { dir: [-0.12, 0.2, 1], target: [0, 4.2, 0], w: 18.5, h: 14.5 },
    html: say + '<ul><li>Movie theaters often charge seniors less.</li><li>Businesses often pay more for software than students do.</li><li>Airlines set different prices according to characteristics that are correlated with willingness to pay.</li></ul>'
      + `<table><tr><th>Fare</th><th>Booked ahead</th></tr>${F.map(([p, d]) => `<tr><td>$${p.toFixed(2)}</td><td>${d ? d + ' days' : 'same day'}</td></tr>`).join('')}</table><p class="note">Economy seats on one flight (Cowen & Tabarrok, Figure 14.3).</p>`,
    render() { cap.set(S.sort > 0.5 ? 'booked ahead: fewer days on the left, more on the right' : 'sorted by fare; label shows how far ahead the seat was booked'); it.forEach(({ b, w, l, p }, i) => { const X = lerp(x(i), x(rank[i]), smooth(S.sort)), z = Math.sin(S.sort * Math.PI) * ((i % 2) - 0.5) * 3, h = p * k * clamp(S.up * 1.7 - i * 0.09); b.position.set(X, 0, z); b.set(h); w.position.set(X, h, z); b.lab.position.y = h + 1.45; b.lab.set(S.up > 0.7 ? '$' + p.toFixed(2) : '').op(1); l.position.set(X, -0.6, z + 1.6); }); },
    update(dt, t) { pl.position.set(Math.sin(t * 0.3) * 1.2 + lerp(-3.5, 4.5, smooth(S.sort)), 8.5 + Math.sin(t * 0.9) * 0.25, -3); pl.rotation.set(Math.sin(t * 0.7) * 0.06, -0.35, 0.1); } };
});

// ---------- 9. Williams College ----------
slide('Perfect price discrimination', 'A price for every family', (ctx) => {
  const g = new THREE.Group(), S = { up: 0, no: 0 }, D = [['Low', '$0–$23,593', 1683], ['Lower middle', '$23,594–$40,931', 5186], ['Middle', '$40,932–$61,397', 7199], ['Upper middle', '$61,398–$91,043', 13764], ['High', '$91,044+', 22013], ['No aid', 'did not apply', 32470]], k = 0.000245, st = 2.7;
  const fl = box(17.4, 0.18, 4, '#16244a', { metalness: 0.6, roughness: 0.25, emissiveIntensity: 0.05 }); fl.position.y = -0.1; g.add(fl);
  const it = D.map(([n, r, p], i) => { const c = '#' + new THREE.Color().setHSL(lerp(0.47, 0.92, i / 5), 0.8, 0.62).getHexString(), b = bar(c, 1.6, 1.6), w = pawn(c, 0.95), l = label(`${n}<small>${r}</small>`, 'name dense'); b.lab.element.classList.add('dense'); b.position.x = (i - 2.5) * st; w.position.x = b.position.x; l.position.set(b.position.x, -0.95, 1.9); g.add(b, w, l); return { b, w, l, p }; });
  const beats = [
    { say: 'Williams College asks each family for detailed information about its income. Then it sets a net price for each: from <span class="l">$1,683</span> to <span class="h">$22,013</span>.', to: { up: 1, no: 0 }, dur: 2 },
    { label: 'Add students without aid', say: 'Students who did not apply for financial aid paid <b>$32,470</b>. The college comes close to charging each family what it can and will pay.', to: { up: 1, no: 1 } },
  ];
  return { group: g, S, beats, view: { dir: [-0.12, 0.17, 1], target: [0, 4, 0], w: 18.5, h: 13.5 },
    html: say + def('Perfect price discrimination', 'Each customer is charged his or her maximum willingness to pay.') + '<ul><li>Williams College uses detailed information about its customers to set many different prices.</li></ul>'
      + `<table><tr><th>Income quintile</th><th>Family income</th><th>Net price</th></tr>${D.slice(0, 5).map(([n, r, p]) => `<tr><td>${n}</td><td>${r}</td><td>${usd(p)}</td></tr>`).join('')}</table><p class="note">Williams College, 2001–2002, after financial aid. Source: Hill and Winston (2001), in Cowen & Tabarrok, Table 14.1.</p>`
      + qq('Perfect price discrimination means charging each customer:', ['Their maximum willingness to pay.', 'The same amount.', 'Their maximum ability to pay.', 'The firm’s marginal cost.'], 0, 'Perfect price discrimination means charging each customer their maximum willingness to pay.'),
    render() { it.forEach(({ b, w, l, p }, i) => { const o = i === 5 ? S.no : clamp(S.up * 1.6 - i * 0.12), h = p * k * o; b.set(h); b.visible = w.visible = o > 0.01; w.position.y = h; b.lab.position.y = h + 1.7; b.lab.set(o > 0.6 ? usd(p) : '').op(1); l.op(o); }); } };
});

// ---------- 10. one price or perfect ----------
slide('Perfect price discrimination', 'The whole triangle becomes profit', (ctx) => {
  const M = new Markets({ mc: 40, w: 13.5, h: 9.8, markets: [{ title: 'Demand: P = 120 − 2Q', color: C.cs, a: 120, b: 2, xMax: 64, yMax: 124, p: 80, xt: [[20], [40], [60]], yt: [[40], [80], [120]], xLabel: 'Quantity' }] }), X = M.txt, c = M.ch[0];
  X.hc0 = C.loss; const nm = [['Alex', 5], ['Tyler', 14], ['Robin', 25], ['Bryan', 36]].map(([n, q]) => { const l = label(`${n} pays their maximum`, 'tag', C.profit); l.position.copy(c.P(q, 120 - 2 * q, 1.4)).add(V(0.5, 0.75, 0)); l.center.set(0, 0.5); c.group.add(l); return [l, q]; });
  const on = M.base({ q0: 1, mr0: 1, cs0: 1, pr0: 1, hl0: 1, ha0: 20, hb0: 40 });
  const beats = [
    { say: 'With <b>one price</b> the firm sells 20 units at $80. Buyers get <span class="c">A ($400)</span>. The firm gets <span class="g">B ($800)</span>. <span class="r">C ($400)</span> is lost.', to: on, run() { X.cs0 = 'A = $400'; X.pr0 = 'B = $800'; X.ht0 = 'C = $400'; X.tot = 'Profit: $800'; }, },
    { label: 'Charge each their maximum', say: 'Slide down the demand curve. Each unit is sold at its own price, and the sale does not change the other prices. So <b>MR = P</b>.', to: M.base({ q0: 0, mr0: 0, sw0: 40, tot: 0 }), dur: 5, ease: 'none', run() { X.sw0 = ''; X.tot = ''; } },
    { label: 'Add it up', say: 'The last unit sold is the 40th, worth $40 = MC. The firm gets <span class="g">A + B + C = $1,600</span>. No consumer surplus, no deadweight loss: the efficient quantity.', to: M.base({ sw0: 40, tot: 1 }), run(f, q) { X.sw0 = 'A + B + C = $1,600'; X.tot = 'Profit: $1,600'; if (!q) M.pay(ctx); } },
  ];
  on.tot = 1;
  return { group: M.g, S: M.S, beats, view: { dir: FRONT, target: [0, 5.8, 0], w: 19, h: 17 },
    render() { M.render(); const s = M.S.sw0; nm.forEach(([l, q]) => l.op(s > 0.5 && s < 39.9 ? smooth((s - q) / 2) : 0)); },
    html: say + '<ul><li>With one price, MR = P + Q × dP/dQ. To sell one more unit, the firm cuts the price of all the others.</li><li>With perfect price discrimination the second term disappears: <b>MR = P</b>. Check: total revenue is 120Q − Q², and its derivative is 120 − 2Q = P.</li><li>MR = MC now means P = MC: 120 − 2Q = 40 at 40 units.</li></ul>'
      + qq('A firm can practice perfect price discrimination. Demand is P = 65 − Q, and total cost is TC = 40 + 5Q + Q²/2. How many units does it sell?', ['20', '30', '60', '65'], 1, 'MR = P and MC = 5 + Q. So 65 − Q = 5 + Q gives Q = 30. With one price, 65 − 2Q = 5 + Q gives 20.') };
});

// ---------- 11. five customers ----------
slide('Perfect price discrimination', 'Five customers, one ticket each', (ctx) => {
  const St = new Stairs({ v: [10, 8, 6, 4, 2], mc: 3, yMax: 11, w: 12, h: 8.6, yt: [[2], [4], [6], [8], [10]] }), tot = label('', 'big', C.profit); tot.position.set(0, 11.2, 0); St.g.add(tot);
  const pay = (n) => { for (let i = 0; i < n; i++) ctx.gsap.delayedCall(i * 0.3, () => ctx.fx.coins(St.g, V(St.c.X(i + 0.5), St.c.Y(St.v[i]) + 1, 1), V(0, 10.9, 0), 6)); };
  const beats = [
    { say: 'Five customers would pay <b>$10, $8, $6, $4 and $2</b> for one ticket each. Each ticket costs the firm <b>$3</b>.', to: St.base({ p: 10, sell: 0, sh: 0 }), run() { tot.set('').op(0); } },
    { label: 'Best single price', say: 'The best single price is <b>$8</b>. Two customers buy: 2 × (8 − 3) = <span class="g">$10</span>. The customers at $6 and $4 value a ticket above its cost, but do not get one.', to: St.base({ p: 8, sell: 1 }), run(f, q) { tot.set('Profit: $10').op(1); if (!q) pay(2); } },
    { label: 'Charge each their maximum', say: 'Now each pays their maximum. The four who value a ticket above $3 buy: 7 + 5 + 3 + 1 = <span class="g">$16</span>. That is <b>$6 more</b>.', to: St.base({ p: 8, sell: 1, sh: 0, sweep: 5 }), dur: 3, ease: 'none', run(f, q) { tot.set('Profit: $16').op(1); if (!q) pay(4); } },
  ];
  return { group: St.g, S: St.S, beats, render: () => St.render(), view: { dir: [-0.22, 0.2, 1], target: [0, 4.9, 0], w: 16.5, h: 14.5 },
    html: qq('Five customers would pay $10, $8, $6, $4 and $2 for one ticket each. Each ticket costs the firm $3. Compare perfect price discrimination with the best single price. How much more profit does it bring?', ['$0', '$4', '$6', '$16'], 2, 'Best single price $8: 2 × (8 − 3) = $10. Perfect discrimination sells to the four who value a ticket above $3: 7 + 5 + 3 + 1 = $16.') + say
      + '<ul><li>Every consumer pays exactly what the good is worth to them. Consumer surplus is zero.</li><li>All of the gains from trade go to the monopolist. So it sells every unit that is worth more than its marginal cost.</li><li>There is no deadweight loss.</li></ul>' };
});

// ---------- 12 and 13. is it bad? ----------
slide('Is price discrimination bad?', 'Case 1: both groups buy at one price', (ctx) => {
  const M = cinema(), X = M.txt; X.hc0 = C.gain; X.hc1 = C.loss; X.ht0 = '+$250'; X.ht1 = '−$350'; const two = { p0: 40, p1: 60, q0: 1, q1: 1, sh0: 1, sh1: 1 };
  const beats = [
    { say: 'At one price of <b>$50</b>, students buy 10 tickets and other adults buy 50.', to: M.base({ p0: 50, p1: 50, q0: 1, q1: 1, sh0: 1, sh1: 1 }), run() { X.sh0 = X.sh1 = 'one price $50'; X.tot = ''; } },
    { label: 'Students get more', say: 'With two prices, students buy 10 more tickets. Their average value is $45, so the gain is 10 × (45 − 20) = <span class="u">$250</span>.', to: M.base({ ...two, hl0: 1, ha0: 10, hb0: 20 }), run() { X.sh0 = 'students $40'; X.sh1 = 'others $60'; } },
    { label: 'Others get fewer', say: 'Others buy 10 fewer tickets. Their average value is $55, so the loss is 10 × (55 − 20) = <span class="r">$350</span>.', to: M.base({ ...two, hl0: 1, ha0: 10, hb0: 20, hl1: 1, ha1: 40, hb1: 50 }) },
    { label: 'Total surplus', say: 'Two prices move 10 tickets from other adults to students, who value them less. <b>Total surplus falls by 350 − 250 = <span class="r">$100</span>.</b>', to: M.base({ ...two, hl0: 1, ha0: 10, hb0: 20, hl1: 1, ha1: 40, hb1: 50, tot: 1 }), run() { X.tot = 'Total surplus: 250 − 350 = −$100'; M.tot.col(C.loss); } },
  ];
  return { group: M.g, S: M.S, beats, render: () => M.render(), view: cinView,
    html: say + '<ul><li>It raises the firm’s profit. Total surplus can rise or fall. Two things matter:</li><li><b>How many units are sold.</b> Extra units worth more than their marginal cost raise total surplus.</li><li><b>Who gets them.</b> Total surplus falls if units move to buyers who value them less.</li></ul>' };
});
slide('Is price discrimination bad?', 'Case 2: one price shuts students out', (ctx) => {
  const M = cinema(40), X = M.txt; X.hc0 = C.gain; X.ht0 = '+$150';
  const beats = [
    { say: 'Now students are willing to pay less. One price low enough for them would bring less profit. So the cinema charges <b>$60</b> and sells only to other adults. No student buys.', to: M.base({ p0: 60, p1: 60, q1: 1, sh0: 1, sh1: 1 }), run() { X.sh0 = X.sh1 = 'one price $60'; X.tot = ''; } },
    { label: 'Two prices', say: 'With two prices, students pay <b>$30</b> and buy 10 tickets: 10 × (35 − 20) = <span class="u">$150</span>. Others keep the same price and the same 40 tickets.', to: M.base({ p0: 30, p1: 60, q0: 1, q1: 1, sh0: 1, sh1: 1, hl0: 1, ha0: 0, hb0: 10 }), dur: 2, run() { X.sh0 = 'students $30'; X.sh1 = 'others $60'; } },
    { label: 'Total surplus', say: 'Students buy 10 tickets, and nobody loses one. <b>Total surplus rises by <span class="u">$150</span>.</b>', to: M.base({ p0: 30, p1: 60, q0: 1, q1: 1, sh0: 1, sh1: 1, hl0: 1, ha0: 0, hb0: 10, tot: 1 }), run() { X.tot = 'Total surplus: +$150'; M.tot.col(C.gain); } },
  ];
  return { group: M.g, S: M.S, beats, render: () => M.render(), view: cinView,
    html: say + '<ul><li>One price would shut a group out: two prices add sales. Total surplus <span class="u">rises</span>.</li><li>One price serves both groups, and total sales stay the same: total surplus <span class="r">falls</span>.</li><li>The good has a high fixed cost, such as research and development: higher profit can decide whether the good is made at all.</li></ul>'
      + qq('A firm changes from one price to two prices. Its marginal cost is constant. In which case does total surplus rise for sure?', ['New buyers pay more than marginal cost. Old prices stay the same.', 'Profit rises, and total sales stay the same.', 'One group pays less, the other more. Total sales do not change.', 'Total sales fall, so total cost falls too.'], 0, 'The new buyers value the good above its cost, and nobody loses a unit. In b, c and d there are no extra units to raise total surplus.') };
});

// ---------- 14. tying ----------
slide('Tying', 'A cheap printer, expensive ink', (ctx) => {
  const g = new THREE.Group(), S = { pr: 0, l: 0, h: 0 }, N = 16, k = 0.62, cols = ['#22d3ee', '#f472b6', '#fbbf24', '#475569'];
  const pr = printer(1.25); g.add(pr); pr.position.set(-7.2, 0, 0); const pp = platform(2.7, C.cs); pp.position.x = -7.2; g.add(pp);
  const pt = label('Printer: $50<small>it costs $80 to make</small>', 'name'); pt.position.set(-7.2, 3.1, 0); g.add(pt); const it = label('Ink: $25 a cartridge<small>it costs $5 to make</small>', 'name'); it.position.set(-7.2, -1.1, 2.4); g.add(it);
  const demo = cartridge(); demo.position.set(-7.2, 2, 0.6); g.add(demo);
  const us = [['Light user', C.lo, 0], ['Heavy user', C.hi, 5.6]].map(([n, c, x]) => { const p = platform(2.3, c), w = pawn(c, 1.5), l = label('', 'name'), t = label('', 'val', c), q = printer(0.72), st = Array.from({ length: N }, (_, i) => { const a = cartridge(cols[i % 4]); a.scale.setScalar(1.15); g.add(a); return a; }); p.position.x = x; w.position.set(x - 1.1, 0, 0.7); q.position.set(x + 0.7, 0, 0); l.position.set(x, -1.1, 2); g.add(p, w, l, t, q); return { n, x, l, t, st, q }; });
  const beats = [
    { say: 'Hewlett Packard sells printers <b>below cost</b> and ink <b>far above cost</b>. The printer will only work with HP ink cartridges.', to: { pr: 1, l: 0, h: 0 } },
    { label: 'Start printing', say: 'Those with a high willingness to pay probably want to print a lot of photos. The <span class="h">heavy user</span> buys more ink, so tying makes them <b>pay more in total</b> than the <span class="l">light user</span>.', to: { pr: 1, l: 2, h: 12 }, dur: 3.5, ease: 'none' },
  ];
  return { group: g, S, beats, view: { dir: [-0.06, 0.22, 1], target: [-0.9, 3.7, 0], w: 18.5, h: 13.5 },
    html: say + def('Tying', 'To use one good, a consumer must use a second good that is sold only by the same firm.') + slider('ink', 'Cartridges the heavy user buys', 0, 16, 1, 12) + '<div class="eq" id="hp"></div><ul><li>It may increase output by lowering the price for low-volume users.</li><li>It spreads the fixed cost of R&D over more users, encouraging innovation.</li><li>Extra money is spent to keep competitors out of the ink business.</li></ul><p class="note">The printer and ink prices, costs and quantities are illustrative.</p>',
    mount(el) { const r = $(el, 'ink'), p = () => { $(el, 'ink-v').textContent = r.value; $(el, 'hp').innerHTML = `Heavy user pays 50 + 25 × ${r.value} = <b>${usd(50 + 25 * r.value)}</b>`; }; r.oninput = () => { p(); ctx.gsap.killTweensOf(S); ctx.gsap.to(S, { l: 2, h: +r.value, duration: 0.8, onUpdate: () => this.render() }); }; p(); },
    render() { us.forEach((u, j) => { const n = j ? S.h : S.l; u.st.forEach((a, i) => { const v = clamp(n - i); a.visible = v > 0.02; a.position.set(u.x + 0.7, 1.12 + i * 0.41 + (1 - smooth(v)) * 4, 0); }); const r = Math.round(n); u.l.set(`${u.n}<small>${r} cartridges</small>`); u.t.position.set(u.x + 0.7, 1.75 + n * 0.41, 0); u.t.set(`pays ${usd(50 + 25 * r)}`); }); },
    update(dt, t) { demo.rotation.y = t; demo.position.y = 2.1 + Math.sin(t * 2) * 0.1; } };
});

// ---------- 15. bundling ----------
slide('Bundling', 'Word and Excel in one box', (ctx) => {
  const B = new Blocks({ buyers: ['Amanda', 'Yvonne'], goods: ['Word', 'Excel'], values: [[100, 20], [40, 90]], scale: 0.07 }), tot = label('', 'big', C.profit); tot.position.set(0, 12.2, 0); B.g.add(tot);
  const beats = [
    { say: 'Each block is the most a person would pay. <b>Amanda</b> values Word at $100 and Excel at $20. <b>Yvonne</b> values Word at $40 and Excel at $90. One more copy costs nothing.', to: B.base(), run() { tot.op(0); } },
    { label: 'Sell them separately', say: 'Best prices: $100 for Word and $90 for Excel. A high price loses one buyer. Revenue is 100 + 90 = <span class="g">$190</span>.', to: B.base({ so: 1, pa: 100, pb: 90 }), run() { tot.set('Revenue: 100 + 90 = $190').op(1); } },
    { label: 'Put them in one bundle', say: 'For each person, Office is worth Word plus Excel: <b>$120</b> to Amanda and <b>$130</b> to Yvonne. The values for each program differ a lot. The values for Office are almost equal.', to: B.base({ merge: 1 }), dur: 2.4, run() { tot.op(0); } },
    { label: 'Price the bundle', say: 'At <b>$120</b> both buy, and revenue is <span class="g">$240</span> instead of $190. One price takes nearly the full value from both.', to: B.base({ merge: 1, so: 1, pab: 120 }), run(f, q) { tot.set('Revenue: 2 × 120 = $240').op(1); if (!q) for (const x of [-1.6, 1.6]) ctx.fx.coins(B.g, V(x, 5, 1), V(0, 11.8, 0), 16); } },
  ];
  return { group: B.g, S: B.S, beats, render() { B.render(); }, update() { B.render(); }, view: { dir: [-0.14, 0.15, 1], target: [0, 5.5, 0], w: 17, h: 16.5 },
    html: say + def('Bundling', 'Requiring that products be bought together in a bundle or package.')
      + `<table><tr><th>Price</th><th>Who buys</th><th>Revenue</th></tr><tr class="hl"><td>Word $100</td><td>Amanda</td><td>$100</td></tr><tr><td>Word $40</td><td>both</td><td>$80</td></tr><tr class="hl"><td>Excel $90</td><td>Yvonne</td><td>$90</td></tr><tr><td>Excel $20</td><td>both</td><td>$40</td></tr><tr><td>Office $130</td><td>Yvonne</td><td>$130</td></tr><tr class="hl"><td>Office $120</td><td>both</td><td>$240</td></tr></table>`
      + '<p><b>When does a bundle raise profit?</b></p><ul><li>Buyers value different parts most, so the bundle is worth about the same to both.</li><li>One more copy costs little. If a copy cost $30, giving Excel to Amanda would lose money.</li><li>The bundle works like price discrimination. At $120, Amanda pays mostly for Word, and Yvonne pays mostly for Excel.</li></ul>'
      + qq('A sports club has three members, with these values for a month of gym and a month of pool. Ana: gym $30, pool $10. Beka: gym $20, pool $25. Cira: gym $15, pool $30. Serving a member costs nothing extra. Sold only together, the best price and revenue are:', ['$40 and $95', '$40 and $120', '$45 and $90', '$45 and $135'], 1, 'The bundle is worth $40, $45 and $45. At $40 all three buy. Sold separately: 45 + 50 = $95.')
      + qq('Requiring goods to be bought together in a single package is called:', ['Arbitrage.', 'Tying.', 'Perfect price discrimination.', 'Bundling.'], 3, 'Requiring goods to be bought together is called bundling.') };
});

// ---------- the end ----------
export const FINALE = { sec: 3, mark: '★', kicker: 'Lecture 12', title: 'What to remember', create() {
  const g = new THREE.Group(), pr = prismMesh(3, 2.6), N = 26, bs = []; pr.position.y = 4.5; g.add(pr);
  for (let i = 0; i < N; i++) { const c = '#' + new THREE.Color().setHSL(lerp(0.92, 0.47, i / N), 0.85, 0.62).getHexString(), b = beam(c, 0.9), p = pawn(c, 0.95), a = (i / N) * 6.283, x = Math.cos(a) * 9, y = 4.5 + Math.sin(a) * 6; b.ends(V(Math.cos(a) * 2.2, 4.5 + Math.sin(a) * 1.6, -0.6), V(x * 0.93, y, -0.6)); p.position.set(x, y - 0.5, 0); g.add(b, p); bs.push([b, p, y]); }
  return { group: g, view: { dir: [0, 0.03, 1], target: [0, 4.6, 0], w: 21, h: 15 }, update(dt, t) { pr.rotation.y = t * 0.4; bs.forEach(([b, p, y], i) => { b.tick(t + i * 0.2); p.position.y = y - 0.5 + Math.sin(t * 1.6 + i) * 0.14; }); },
    html: `<ul><li>Price discrimination is common. Firms often price goods based on characteristics correlated with willingness to pay, such as student and senior discounts.</li>
      <li>To maximize profit, the firm sets <b>MR = MC in every market</b>. The price is higher where demand is less elastic.</li><li>A firm must prevent <b>arbitrage</b> to price discriminate successfully.</li><li>The more a firm knows about its customers, the better it can price discriminate.</li>
      <li><b>Perfect price discrimination</b> means charging each customer their maximum willingness to pay.</li><li>Price discrimination can raise or lower total surplus. It helps most when one price would shut a group out.</li><li>Tying and bundling are different forms of price discrimination.</li><li>By increasing profits, price discrimination increases the incentive to engage in R&D.</li></ul>
      <p><b>Short videos from the lecture</b></p><div class="links"><a href="https://econ.video/2018/06/18/the-toys-that-made-us-two-part-tariffs-for-barbie/" target="_blank" rel="noopener">Tying pricing strategy to sell Barbies</a><a href="https://www.cbsnews.com/news/shopping-online-could-make-you-a-victim-of-price-discrimination/" target="_blank" rel="noopener">Can shopping online make you a victim of price discrimination?</a><a href="../">All chapters</a></div>
      <p class="note">Based on Lecture 12 by Giorgi Piriashvili, ISET 2026, and Cowen & Tabarrok, Chapter 14.</p><p class="contact">Questions? Write to me: <a id="mail"></a></p>`,
    mount(el) { const m = ['otar.kantidze', 'iset.ge'].join('@'), a = $(el, 'mail'); a.href = 'mailto:' + m; a.textContent = m; } };
} };
