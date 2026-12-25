// Slides 5–7: why one straight line has one slope but many elasticities.
// 5: demand P = 20 − 2Q as nine people with maximum prices, so +$2 always loses exactly one of them. 6: two coffee carts on that line: the same step, different percents.
// 7: a cinema (Q = 120 − 10P) on a seesaw.
import * as THREE from 'three';
import { C, Chart, Tokens, clamp, fmt, label, pawn, rod, solid, usd, V } from '../../ch12/src/kit.js';

export const eq = (what, sum, note = '') => `<div class="eq"><span>${what}</span><b>${sum}</b>${note ? `<span>${note}</span>` : ''}</div>`, EL = '<span class="el">elastic</span>', IN = '<span class="in">inelastic</span>';
const side = (a, b) => `<div class="sd">${a}${b}</div>`; // two boxes next to each other, like the two carts
const say = '<div class="say" aria-live="polite"></div>', ONE = C.mr, TWO = C.cs, pct = (v) => fmt(v, 1) + '%';
const two = (rows, last) => `<table class="ar led wd"><tr><th></th><th>Expensive</th><th>Cheap</th></tr>${rows.map(([a, b, c], i) => `<tr class="${i === rows.length - 1 && last ? 'hl' : ''}"><td>${a}</td><td><b>${b}</b></td><td><b>${c}</b></td></tr>`).join('')}</table>`;
const box = (w, h, d, col, x, y, z, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), solid(col, o)); m.position.set(x, y, z); return m; };

// ---------- slide 5: the demand line is a row of people ----------
// Person q pays at most 20 − 2q. State: pr the price, sh the price sheet, ln the demand line, a2 / a8 person 2 / 8 leaves, gap the $2 steps between neighbours
const people = { sec: 0, kicker: 'Elasticity on a straight line', title: 'Who leaves when the price rises?', create() {
  const g = new THREE.Group(), c = new Chart({ w: 13.5, h: 9.6, xMax: 10.8, yMax: 21.5, title: 'Demand: P = 20 − 2Q', sub: 'one person at each point of the line', color: C.cs, xLabel: 'Person', yLabel: 'Maximum price', xt: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => [x]), yt: [4, 8, 12, 16, 20].map((y) => [y]) });
  const top = label('', 'big', C.profit); top.position.set(0, 12.9, 0); g.add(c.group, top); const Z = 0.75, W = 0.82;
  const P = Array.from({ length: 9 }, (_, i) => { const q = i + 1, max = 20 - 2 * q, h = c.Y(max), x = c.X(q), bar = box(W, h, 0.8, '#ffffff', x, h / 2, Z), m = pawn(C.cs, 0.78), l = label(usd(max), 'val', C.ink); l.position.set(x, Math.min(h / 2, h - 0.35), Z + 0.5); c.group.add(bar, m, l); return { q, max, h, x, bar, m, l }; });
  const base = { pr: 16, sh: 0, ln: 0, a2: 0, a8: 0, gap: 0, t: 0 }, S = { ...base }, on = new THREE.Color(C.cs), off = new THREE.Color('#334155'), red = new THREE.Color(C.loss), k = new THREE.Color(); let text = '';
  const render = () => {
    for (const { q, max, h, x, bar, m } of P) {
      const a = q === 2 ? S.a2 : q === 8 ? S.a8 : 0, buys = S.sh < 0.01 ? 1 : 1 - S.sh * (1 - clamp(1 + (max - S.pr) / 0.8));
      k.copy(off).lerp(on, buys); if (a > 0.02) k.lerp(red, clamp(a * 4)); bar.material.color.copy(k); bar.material.emissive.copy(k); m.tint('#' + k.getHexString()); m.lit(1);
      m.position.set(x, h + Math.sin(clamp(a) * Math.PI) * 0.8 - a * a * h, Z + a * 2.1); m.scale.setScalar(0.78 * Math.max(1 - clamp(a * 2.2 - 1.2), 0.001)); }
    c.line('d', [0, 20], [10, 0], { color: C.profit, r: 0.07, z: Z + 0.5, o: S.ln, grow: S.ln });
    c.sheet('s', S.pr, { o: S.sh, text: `Price ${usd(S.pr)}`, alpha: 0.22 });
    for (let q = 1; q <= 8; q++) c.line('g' + q, [q + 0.5, 20 - 2 * q], [q + 0.5, 18 - 2 * q], { color: C.loss, r: 0.07, z: Z + 0.6, o: S.gap, text: '$2', tx: 0.72, ty: 1.75 });
    top.set(text).op(S.t);
  };
  render();
  const beat = (lab, t, o, head, dur = 1.5) => ({ label: lab, say: t, to: { ...base, ...o, t: 1 }, dur, run() { text = head; } });
  return { group: g, S, render, view: { dir: [-0.1, 0.17, 1], target: [0, 5.8, 0], w: 18.5, h: 17.5 }, html: say, beats: [
    beat('', '<b>Nine people want a coffee.</b> Each one has a <b>maximum price</b>. The first pays up to $18, the second up to $16, and so on.', {}, 'Everyone has a maximum price'),
    beat('Connect the tops', '<b>This is the demand line!</b> Every point on it is a <b>person</b>.' + eq('Demand', 'P = 20 − 2Q') + eq('Person 2', '20 − 2 × 2 = $16', 'the maximum price of person 2'), { ln: 1 }, 'The demand line is a row of people'),
    beat('Set the price: $16', '<b>Who buys?</b> Everyone whose maximum is <b>$16 or more</b>.' + eq('Buyers', '$18, $16', '<b>2 people</b>'), { ln: 1, sh: 1 }, 'Price $16: 2 people buy'),
    beat('Raise it by $2', '<b>The price is $18 now.</b> The person with maximum $16 leaves. The other one stays.' + eq('Buyers', '2 → 1', '<b class="in">1 person left</b>'), { ln: 1, sh: 1, pr: 18, a2: 1 }, '+$2: one person leaves', 2),
    beat('Now a low price: $4', '<b>Go down to $4.</b> Many people can pay this.' + eq('Buyers', '$18, $16, $14, … $4', '<b>8 people</b>'), { ln: 1, sh: 1, pr: 4 }, 'Price $4: 8 people buy', 2.4),
    beat('Raise it by $2', '<b>The price is $6 now.</b> Only the person with maximum $4 leaves. All the others can pay more than that.' + eq('Buyers', '8 → 7', '<b class="in">1 person left again</b>'), { ln: 1, sh: 1, pr: 6, a8: 1 }, '+$2: one person leaves', 2),
    beat('Why always 1?', '<b>Neighbors are always $2 apart.</b> So a $2 step passes exactly <b>one</b> person, at the top and at the bottom.' + eq('This is the slope', '$2 for each person', 'the same everywhere, because the line is straight'), { ln: 1, gap: 1 }, 'Same slope: +$2 always loses 1 person'),
  ] };
} };

// ---------- slide 6: one cart with its price sign, customers and money ----------
// n customers at price p; after the step n − 1 customers at p + 2. State: up price step, lv the customer leaves, cs show the money, mx maximum prices over the heads, mo money recounted, bill what each customer changes, ps / pp percent labels, e elasticity
function cart(name, color, cx, n, p) {
  const g = new THREE.Group(); g.position.x = cx;
  g.add(box(8.3, 0.12, 5, '#13203f', 0, -0.06, 0.3), box(5.4, 1.5, 1.4, '#1c2b50', -1, 0.75, 0.1), box(4.6, 2.9, 0.9, '#22345f', -1, 1.45, -1.5));
  for (const x of [-3.2, 1.2]) g.add(rod('#94a3b8', 0.06).between(V(x, 2.9, -1.3), V(x, 4.6, -1.3)));
  for (let i = 0; i < 8; i++) g.add(box(0.62, 0.16, 1.9, i % 2 ? '#e2e8f0' : color, -3.17 + i * 0.62, 4.65, -1));
  const L = (cls, col, x, y, z = 1) => { const l = label('', cls, col); l.position.set(x, y, z); g.add(l); return l; };
  const nm = L('name', C.ink, -1, 3.75, -0.9), sign = L('big', C.ink, -1, 7.6), pp = L('val', C.loss, -1, 8.75), ps = L('val', C.loss, -1, -1.25, 2.6), cash = L('val', C.profit, 3.15, 1), el = L('big', C.profit, -0.4, 10.4);
  nm.set(name);
  // the price as a bar: the same red $2 on a long or on a short bar
  const u = 0.27, bar = box(1, 0.5, 0.5, color, 0, 6.5, 0), add = box(1, 0.5, 0.5, C.loss, 0, 6.5, 0); g.add(bar, add);
  const men = Array.from({ length: n }, (_, i) => { const m = pawn(color, 1.05), back = i > 3; m.position.set(-1 + ((i % 4) - (Math.min(n, 4) - 1) / 2) * 1.25, back ? 1.5 : 0, back ? 0.1 : 1.8); g.add(m); return m; });
  const go = men[Math.min(n, 4) - 1], home = go.position.clone(), spot = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.54, 40), new THREE.MeshBasicMaterial({ color: C.loss, side: THREE.DoubleSide })); spot.rotation.x = -Math.PI / 2; spot.position.copy(home).add(V(0, 0.03, 0)); g.add(spot);
  const bill = men.map((m) => { const out = m === go, l = L('pay', out ? C.loss : C.gain, m.position.x + (out ? 0.15 : 0), m.position.y + 1.7, m.position.z); return l.set(out ? `−$${p}` : '+$2'); }); // what each customer changes
  const tag = men.map((m, i) => L('pay', C.ink, m.position.x, m.position.y + 1.7, m.position.z).set(usd(m === go ? p : i > 3 ? 18 - 2 * (i - 4) : p + 2 * (Math.min(n, 4) - 1 - i)))); // the maximum price of each customer
  const coins = new Tokens(44, { geo: new THREE.CylinderGeometry(0.62, 0.62, 0.12, 28), color: C.profit }); g.add(coins.mesh);
  return { g, set(S) {
    const price = p + 2 * S.up, money = p * n + ((p + 2) * (n - 1) - p * n) * S.mo, w = p * u, a = Math.max(2 * u * S.up, 0.001);
    bar.scale.x = w; bar.position.x = -1 - (w + 2 * u) / 2 + w / 2; add.scale.x = a; add.position.x = bar.position.x + w / 2 + a / 2; add.visible = S.up > 0.01;
    sign.set(S.up > 0.5 ? `<s style="opacity:.5">$${p}</s> $${p + 2}` : `$${p}`).op(1);
    const l = S.lv; go.position.set(home.x + l * 1.2, home.y, home.z + l * 1.7); go.position.y += Math.abs(Math.sin(l * Math.PI * 4)) * 0.3; go.scale.setScalar(1.05 * Math.max(1 - l * l * l, 0.001)); go.tint(l > 0.05 ? C.loss : color); go.lit(1); spot.visible = l > 0.3;
    for (let i = 0; i < 44; i++) { const v = clamp(money - i) * S.cs; coins.put(i, 3.15, 0.08 + i * 0.145, 0.6, v); } coins.done();
    tag.forEach((x, i) => x.op(S.mx).col(men[i] === go && S.lv > 0.05 ? C.loss : C.ink)); bill.forEach((x) => x.op(S.bill)); nm.op(1); cash.position.y = money * 0.145 + 0.75; cash.set(usd(money)).op(S.cs);
    pp.set(`+$2 on $${p}: +${pct(200 / p)}`).op(S.pp); ps.set(`1 of ${n} left: −${pct(100 / n)}`).op(S.ps); el.set(`${pct(100 / n)} ÷ ${pct(200 / p)} = ${fmt(p / n / 2)}`).op(S.e);
  } };
}
const carts = { sec: 0, kicker: 'Elasticity on a straight line', title: 'Same step, different result', create() {
  const g = new THREE.Group(), W = new THREE.Group(), A = cart('Expensive cart', ONE, -4.75, 2, 16), B = cart('Cheap cart', TWO, 4.75, 8, 4), top = label('', 'big', C.profit), mid = label('', 'big', C.profit); W.add(A.g, B.g);
  const c = new Chart({ w: 13.5, h: 9.6, xMax: 10.8, yMax: 21.5, title: 'Demand: P = 20 − 2Q', color: C.cs, xLabel: 'Customers', xt: [2, 4, 5, 6, 8, 10].map((x) => [x]), yt: [4, 8, 10, 12, 16, 20].map((y) => [y]) });
  top.position.set(0, 12.9, 0); g.add(W, c.group, top, mid);
  const base = { cs: 0, mx: 0, up: 0, lv: 0, mo: 0, bill: 0, ps: 0, pp: 0, e: 0, ch: 0, st: 0, hue: 0, t: 0 }, S = { ...base }; let text = '';
  const render = () => {
    const k = clamp(1 - S.ch * 2), v = clamp(S.ch * 2 - 1); W.visible = k > 0.01; c.group.visible = v > 0.01; W.scale.setScalar(Math.max(k, 0.001)); c.group.scale.setScalar(Math.max(v, 0.001)); W.position.y = c.group.position.y = 0;
    A.set(S); B.set(S); if (k < 0.99) W.traverse((n) => n.isCSS2DObject && n.op?.(0)); for (const o of c.group.children) if (o.isCSS2DObject && /tick|axis|ctitle/.test(o.element.className)) o.op(v > 0.9 ? 1 : 0);
    const f = v > 0.9 ? 1 : 0, z = f * S.st, h = f * S.hue;
    c.line('d', [0, 20], [10, 0], { color: C.cs, r: 0.07, o: f }); c.line('el', [0, 20], [5, 10], { color: C.gain, r: 0.11, z: 0.08, o: h }); c.line('in', [5, 10], [10, 0], { color: C.loss, r: 0.11, z: 0.08, o: h }); c.point('m', 5, 10, { color: C.profit, o: h });
    for (const [id, q, p, col, name, e, e2] of [['a', 2, 16, ONE, 'Expensive cart', '4', 'elastic'], ['b', 8, 4, TWO, 'Cheap cart', '0.25', 'inelastic']]) {
      c.point(id, q, p, { color: col, o: f, xt: String(q), yt: usd(p), z: 0.3 });
      c.line(id + 'u', [q, p], [q, p + 2], { color: C.loss, r: 0.09, z: 0.25, o: z, grow: S.st, text: '+$2', tx: 0.75, ty: -0.45 }); c.line(id + 'l', [q, p + 2], [q - 1, p + 2], { color: C.gain, r: 0.09, z: 0.25, o: z, grow: S.st, text: '−1', tx: 0.45, ty: 0.55 });
      c.text(id + 't', q + 2, p + (S.st > 0.5 ? 5 : 2.6), S.hue > 0.5 ? `${name}<br>|E| = ${e}: ${e2}` : name, { color: S.hue > 0.5 ? (id === 'a' ? C.gain : C.loss) : col, o: f }).col(S.hue > 0.5 ? (id === 'a' ? C.gain : C.loss) : col); }
    top.set(text).op(S.t);
  };
  render();
  const beat = (lab, t, o, head = '', dur = 1.4) => ({ label: lab, say: t, to: { ...base, ...o, t: head ? 1 : 0 }, dur, run() { text = head; } });
  const s1 = { mx: 1, up: 1, lv: 1 }, s2 = { ...s1, ps: 1 }, s3 = { ...s2, pp: 1 }, s4 = { ...s3, e: 1 };
  return { group: g, S, render, view: { dir: [-0.06, 0.2, 1], target: [0, 5.6, 0], w: 19.5, h: 17.5 }, html: say, beats: [
    beat('', '<b>The same people, two coffee carts.</b> The number over each head is the <b>maximum price</b>.' + side(eq('Expensive: $16', '2 people buy'), eq('Cheap: $4', '8 people buy')), { mx: 1 }, 'High price: few people. Low price: many people'),
    beat('Raise both prices by $2', '<b>In each cart exactly 1 person leaves:</b> the one whose maximum was the old price.' + side(eq('Expensive: $18 now', 'the $16 person', 'leaves'), eq('Cheap: $6 now', 'the $4 person', 'leaves')) + eq('The step', '+$2, −1 person', 'the same in both carts'), s1, 'Both: +$2 and −1 person', 2.2),
    beat('Customers in percent', '<b>1 person left. Out of how many?</b>' + side(eq('Expensive: 1 of 2', '1 ÷ 2 = 50%', '<b>half</b> of them'), eq('Cheap: 1 of 8', '1 ÷ 8 = 12.5%', 'a small part')) + eq('Remember', 'Few people: 1 is a lot'), s2, 'Customers: −50% or −12.5%'),
    beat('Price in percent', '<b>The price rose by $2. On top of how much?</b> The red piece is the same, the bar is not.' + side(eq('Expensive: $2 on $16', '2 ÷ 16 = 12.5%', 'a small rise'), eq('Cheap: $2 on $4', '2 ÷ 4 = 50%', 'a big rise')) + eq('Careful', 'Same $2, different percent'), s3, 'Price: +12.5% or +50%'),
    beat('Divide', '<b>Elasticity = customers % ÷ price %</b>' + two([['Step', '+$2, −1', '+$2, −1'], ['Customers', '−50%', '−12.5%'], ['Price', '+12.5%', '+50%'], ['Elasticity', '4', '0.25']], 1) + `<p style="margin:10px 0 0">Expensive: ${EL}. Cheap: ${IN}.</p>`, s4, 'Same step. Elasticity: 4 or 0.25'),
    beat('Was it a good idea?', '<b>Before, both carts earned $32:</b> $16 × 2 and $4 × 8.<div class="qq" data-a="1"><div class="qt">Who earns more money after the price rise?</div><div class="opts"><button data-o="0"><b>A</b><span>The expensive cart</span></button><button data-o="1"><b>B</b><span>The cheap cart</span></button><button data-o="2"><b>C</b><span>Both, the step is the same</span></button></div></div>', { cs: 1, up: 1, lv: 1 }, 'Before: $32 and $32'),
    beat('Follow the dollars', '<b>One leaves, the others pay $2 more.</b>' + two([['1 leaves', '−$16', '−$4'], ['Stay: +$2 each', '+$2', '+$14'], ['Together', '−$14', '+$10'], ['Money now', '$18', '$42']], 1) + `<p style="margin:10px 0 0"><span class="el">Elastic</span>: a higher price earns <b>less</b>. <span class="in">Inelastic</span>: a higher price earns <b>more</b>.</p>`, { cs: 1, up: 1, lv: 1, mo: 1, bill: 1 }, '$32 → $18 and $32 → $42', 1.8),
    beat('Back to the line', '<b>Both carts are on one demand line.</b><ul><li><b>Top:</b> few people, so losing 1 is a lot: ' + EL + '.</li><li><b>Bottom:</b> many people, so losing 1 is little: ' + IN + '.</li></ul>' + eq('Remember', 'Slope: 1 person left', '<b>Elasticity: 1 person out of how many?</b>'), { ch: 1, st: 1, hue: 1 }, 'Same slope, different elasticity', 1.8),
  ] };
} };

// ---------- slide 7: the seesaw ----------
// State: p ticket price (people 120 − 10p), w weights on the seesaw, a its tilt (−1…1), hue the line by elasticity
const cin = (p) => { const q = 120 - 10 * p, a = 1000 / q, b = 100 / p; return { q, a, b, e: a / b }; };
const tilt = (p) => clamp(Math.log(cin(p).e) / Math.log(5), -1, 1);
const seesaw = { sec: 0, kicker: 'Elasticity on a straight line', title: 'The seesaw: people or price?', create(ctx) {
  const g = new THREE.Group(), c = new Chart({ w: 8.2, h: 9.6, xMax: 130, yMax: 13, title: 'Tickets: P = 12 − Q ÷ 10', color: C.cs, xLabel: 'People', xt: [20, 60, 100].map((x) => [x]), yt: [2, 6, 10, 12].map((y) => [y]) }); c.group.position.x = -4.1;
  const man = pawn(C.profit, 0.95); c.group.add(man); const X = 5.1, H = 3.1, R = 2.35, arm = new THREE.Group(); arm.position.set(X, H, 0);
  const foot = new THREE.Mesh(new THREE.ConeGeometry(1.15, H, 4), solid('#64748b')); foot.position.set(X, H / 2 - 0.05, 0); foot.rotation.y = Math.PI / 4;
  const wa = box(1.7, 1, 1.5, C.gain, -R, 0, 0), wb = box(1.7, 1, 1.5, C.loss, R, 0, 0); arm.add(box(6.8, 0.2, 1.7, '#cbd5e1', 0, 0, 0), wa, wb);
  const L = (cls, col, x, y) => { const l = label('', cls, col); l.position.set(x, y, 0.9); return l; }, la = L('val', C.gain, -R, 1), lb = L('val', C.loss, R, 1), top = L('big', C.profit, 0, 12.9); arm.add(la, lb);
  g.add(c.group, box(8, 0.1, 2.4, '#13203f', X, -0.06, 0), foot, arm, top);
  const base = { p: 11, w: 0, a: 0, man: 0, hue: 0, t: 0 }, S = { ...base }; let text = '';
  const render = () => {
    const { q, a, b } = cin(S.p), k = 0.062, ha = Math.max(a * k * S.w, 0.001), hb = Math.max(b * k * S.w, 0.001);
    c.line('d', [0, 12], [120, 0], { color: C.cs, r: 0.07, text: 'D', tx: 0.1, ty: 1 }); c.line('el', [0, 12], [60, 6], { color: C.gain, r: 0.11, z: 0.08, o: S.hue }); c.line('in', [60, 6], [120, 0], { color: C.loss, r: 0.11, z: 0.08, o: S.hue });
    c.text('t1', 62, 10.6, '|E| = 5', { color: C.gain, o: S.hue }); c.text('t2', 97, 6.9, '|E| = 1', { color: C.profit, o: S.hue }); c.text('t3', 118, 3.6, '0.2', { color: C.loss, o: S.hue });
    man.visible = S.man > 0.02; man.scale.setScalar(0.95 * Math.max(S.man, 0.01)); man.position.copy(c.P(q, S.p, 0.5)); c.point('g', q, S.p, { color: C.profit, o: S.man, xt: fmt(q, 0), yt: usd(S.p, 1), z: 0.2 });
    arm.rotation.z = S.a * 0.36; wa.scale.y = ha; wa.position.y = 0.1 + ha / 2; wb.scale.y = hb; wb.position.y = 0.1 + hb / 2; wa.visible = wb.visible = S.w > 0.02;
    la.position.y = ha + 1.35; lb.position.y = hb + 1.35; la.set(`People<br>−${pct(a)}`).op(S.w); lb.set(`Price<br>+${pct(b)}`).op(S.w); top.set(text).op(S.t);
  };
  render();
  const at = (p) => ({ p, w: 1, a: tilt(p), man: 1 }), f = (p, note) => { const r = cin(p); return side(eq('People: 10 of ' + r.q, `10 ÷ ${r.q} = ${pct(r.a)}`), eq(`Price: $1 on $${p}`, `1 ÷ ${p} = ${pct(r.b)}`)) + eq('Elasticity', `${pct(r.a)} ÷ ${pct(r.b)} = ${fmt(r.e)}`, note); };
  const beat = (lab, t, o, head = '', dur = 1.6) => ({ label: lab, say: t, to: { ...base, ...o, t: head ? 1 : 0 }, dur, run() { text = head; } });
  return { group: g, S, render, view: { dir: [-0.08, 0.13, 1], target: [0, 5.7, 0], w: 19.5, h: 17.5 }, beats: [
    beat('', '<b>Another example: a cinema.</b> Every time the ticket costs <b>$1 more</b>, <b>10 people</b> stay at home. Always 10. That is the slope.' + eq('The seesaw', 'people % or price %?', 'the heavier side wins'), {}, 'Always: +$1, −10 people'),
    beat('Expensive ticket: $10', '<b>Only 20 people come.</b> If 10 stay at home, that is half of the cinema.' + f(10, `<b>people</b> are heavier: ${EL}`), at(10), 'People win: elastic'),
    beat('Cheap ticket: $2', '<b>Now 100 people come.</b> 10 people stay at home, and the cinema is still almost full.' + f(2, `<b>price</b> is heavier: ${IN}`), at(2), 'Price wins: inelastic', 2.6),
    beat('Where is it balanced?', '<b>In the middle: $6 and 60 people.</b>' + f(6, 'the seesaw is <b>flat</b>: unit elastic'), at(6), 'Balanced: elasticity 1', 2),
    beat('The short formula', '<b>The step stays, P and Q change.</b>' + eq('Elasticity', '|E| = 10 × P ÷ Q', '10 people for each $1 (this is 1 ÷ slope)') + '<table class="ar led wd"><tr><th>Ticket</th><th>10 × P ÷ Q</th><th>|E|</th></tr><tr><td>$10</td><td>10 × 10 ÷ 20</td><td><b class="el">5</b></td></tr><tr><td>$6</td><td>10 × 6 ÷ 60</td><td><b>1</b></td></tr><tr><td>$2</td><td>10 × 2 ÷ 100</td><td><b class="in">0.2</b></td></tr></table>', { ...at(6), hue: 1 }, 'High price: elastic. Low price: inelastic'),
  ],
    html: say + '<details class="more"><summary>Try it: choose the ticket price</summary><label class="sl"><span><em>Ticket price</em><b id="stq"></b></span><input id="sts" type="range" min="1" max="11" step="1" value="8"></label><div id="sto"></div></details>',
    mount(el) { const s = el.querySelector('#sts'), show = () => { const p = +s.value, e = cin(p).e; el.querySelector('#stq').textContent = '$' + p; el.querySelector('#sto').innerHTML = f(p, e > 1.001 ? EL : e < 0.999 ? IN : 'exactly 1'); return p; }; show(); s.oninput = () => { const p = show(); text = `Elasticity: ${fmt(cin(p).e)}`; ctx.manual({ S, render }, { ...base, ...at(p), t: 1 }); }; } };
} };
export const SLOPE = [people, carts, seesaw];
