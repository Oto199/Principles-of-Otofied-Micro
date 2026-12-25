// Slides 5–7: why one straight line has one slope but many elasticities.
// 5: demand P = 20 − 2Q as nine people with maximum prices, so +$2 always loses exactly one of them. 6: one seller, the same people, two possible prices: how close are the buyers to their limit? First the logic, then the percents.
// 7: a cinema (Q = 120 − 10P) on a seesaw.
import * as THREE from 'three';
import { C, Chart, clamp, fmt, label, pawn, solid, usd } from '../../ch12/src/kit.js';

export const eq = (what, sum, note = '') => `<div class="eq"><span>${what}</span><b>${sum}</b>${note ? `<span>${note}</span>` : ''}</div>`, EL = '<span class="el">elastic</span>', IN = '<span class="in">inelastic</span>';
export const side = (a, b) => `<div class="sd">${a}${b}</div>`; // two boxes next to each other: high price, low price
const say = '<div class="say" aria-live="polite"></div>', pct = (v) => fmt(v, 1) + '%';
const two = (rows, last) => `<table class="ar led wd"><tr><th></th><th>At $16</th><th>At $4</th></tr>${rows.map(([a, b, c], i) => `<tr class="${i === rows.length - 1 && last ? 'hl' : ''}"><td>${a}</td><td><b>${b}</b></td><td><b>${c}</b></td></tr>`).join('')}</table>`;
const box = (w, h, d, col, x, y, z, o) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), solid(col, o)); m.position.set(x, y, z); return m; };

// ---------- the row of people, used by slides 5 and 6 ----------
// Person q pays at most 20 − 2q. set(v): pr the price, sh the price sheet, ln the demand line, out { person: 0…1 leaving }, gap the $2 steps between neighbours,
// hue the line by elasticity, col the price as a column (old price + the red $2), box the money (price × buyers) with its text, few = only the labels that matter (two small rows),
// room the green part of each buyer: maximum − price
export function row(old = 0) {
  const c = new Chart({ w: 13.5, h: 9.6, xMax: 10.8, yMax: 21.5, title: 'Demand: P = 20 − 2Q', sub: 'one person at each point of the line', color: C.cs, xLabel: 'Person', yLabel: 'Maximum price', xt: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((x) => [x]), yt: [4, 8, 12, 16, 20].map((y) => [y]) });
  const Z = 0.75, W = 0.82, on = new THREE.Color(C.cs), off = new THREE.Color('#334155'), red = new THREE.Color(C.loss), k = new THREE.Color();
  const P = Array.from({ length: 9 }, (_, i) => { const q = i + 1, max = 20 - 2 * q, h = c.Y(max), x = c.X(q), bar = box(W, h, 0.8, '#ffffff', x, h / 2, Z), m = pawn(C.cs, 0.78), l = label(usd(max), 'val', C.ink); l.position.set(x, Math.min(h / 2, h - 0.35), Z + 0.5); const gr = box(W + 0.04, 1, 0.84, C.gain, x, h, Z), rl = label('', 'val', C.gain); rl.position.set(x, h + 1.75, Z); c.group.add(bar, m, l, gr, rl); return { q, max, h, x, bar, m, l, gr, rl }; }), marks = c.group.children.filter((o) => o.isCSS2DObject && /tick|axis/.test(o.element.className));
  const cx = c.X(10.35), ho = Math.max(c.Y(old), 0.01), h2 = c.Y(2), pa = box(0.62, ho, 0.8, C.sheet, cx, ho / 2, Z + 0.3), pb = box(0.62, h2, 0.8, C.loss, cx, ho + h2 / 2 + 0.04, Z + 0.3); c.group.add(pa, pb);
  return { c, set(v) {
    marks.forEach((o) => o.op(v.few ? 0 : 1));
    for (const { q, max, h, x, bar, m, l, gr, rl } of P) {
      const rm = Math.max(max - v.pr, 0), gh = c.Y(rm) * (v.room ?? 0); gr.visible = gh > 0.02; gr.scale.y = Math.max(gh, 0.001); gr.position.y = h - gh / 2 + 0.01;
      rl.set(usd(Math.round(rm))).op(q === 1 || q in (v.out ?? {}) ? (v.room ?? 0) * (1 - clamp((v.out?.[q] ?? 0) * 4)) : 0);
      const a = v.out?.[q] ?? 0, buys = 1 - v.sh * (1 - clamp(1 + (max - v.pr) / 0.8));
      k.copy(off).lerp(on, buys); if (a > 0.02) k.lerp(red, clamp(a * 4)); bar.material.color.copy(k); bar.material.emissive.copy(k); m.tint('#' + k.getHexString()); m.lit(1);
      l.op((v.box ?? 0) > 0.3 || (v.few && !(q in v.out)) ? 0 : 1); m.position.set(x, h + Math.sin(clamp(a) * Math.PI) * 0.8 - a * a * h, Z + a * 2.1); m.scale.setScalar(0.78 * Math.max(1 - clamp(a * 2.2 - 1.2), 0.001)); }
    c.line('d', [0, 20], [10, 0], { color: C.profit, r: 0.07, z: Z + 0.5, o: v.ln, grow: v.ln });
    c.line('el', [0, 20], [5, 10], { color: C.gain, r: 0.12, z: Z + 0.55, o: v.hue ?? 0 }); c.line('in', [5, 10], [10, 0], { color: C.loss, r: 0.12, z: Z + 0.55, o: v.hue ?? 0 });
    c.sheet('s', v.pr, { o: v.sh, text: `Price ${usd(v.pr)}`, alpha: 0.22 });
    for (let q = 1; q <= 8; q++) c.line('g' + q, [q + 0.5, 20 - 2 * q], [q + 0.5, 18 - 2 * q], { color: C.loss, r: 0.07, z: Z + 0.6, o: v.gap ?? 0, text: '$2', tx: 0.72, ty: 1.75 });
    pa.visible = pb.visible = (v.col ?? 0) > 0.02; pa.scale.y = pb.scale.y = Math.max(v.col ?? 0, 0.001); pa.position.y = ho / 2 * pa.scale.y; pb.position.y = (ho + h2 / 2 + 0.04) * pb.scale.y;
    const n = v.n ?? 0; c.area('box', [[0.5, 0], [n + 0.5, 0], [n + 0.5, v.pr], [0.5, v.pr]], { color: C.profit, o: v.box ?? 0, text: v.boxText ?? '', alpha: 0.62, z: Z + 0.55, depth: 0.12, min: 0.1 });
  } };
}

// ---------- slide 5: the demand line is a row of people ----------
const people = { sec: 0, kicker: 'Elasticity on a straight line', title: 'Who leaves when the price rises?', create() {
  const g = new THREE.Group(), A = row(), top = label('', 'big', C.profit); top.position.set(0, 12.9, 0); g.add(A.c.group, top);
  const base = { pr: 16, sh: 0, ln: 0, a2: 0, a8: 0, gap: 0, t: 0 }, S = { ...base }; let text = '';
  const render = () => { A.set({ ...S, out: { 2: S.a2, 8: S.a8 } }); top.set(text).op(S.t); };
  render();
  const beat = (lab, t, o, head, dur = 1.5) => ({ label: lab, say: t, to: { ...base, ...o, t: 1 }, dur, run() { text = head; } });
  return { group: g, S, render, view: { dir: [-0.1, 0.17, 1], target: [0, 5.8, 0], w: 18.5, h: 17.5 }, html: say, beats: [
    beat('', '<b>One seller, nine people who want a coffee.</b> Each person has a <b>maximum price</b>. The first pays up to $18, the second up to $16, and so on.', {}, 'Everyone has a maximum price'),
    beat('Connect the tops', '<b>This is the demand line!</b> Every point on it is a <b>person</b>.' + eq('Demand', 'P = 20 − 2Q') + eq('Person 2', '20 − 2 × 2 = $16', 'the maximum price of person 2'), { ln: 1 }, 'The demand line is a row of people'),
    beat('Set the price: $16', '<b>Who buys?</b> Everyone whose maximum is <b>$16 or more</b>.' + eq('Buyers', '$18, $16', '<b>2 people</b>'), { ln: 1, sh: 1 }, 'Price $16: 2 people buy'),
    beat('Raise it by $2', '<b>The price is $18 now.</b> The person with maximum $16 leaves. The other one stays.' + eq('Buyers', '2 → 1', '<b class="in">1 person left</b>'), { ln: 1, sh: 1, pr: 18, a2: 1 }, '+$2: one person leaves', 2),
    beat('What if it was $4?', '<b>The same seller, another choice.</b> What if the price was $4 from the start? Many people can pay this.' + eq('Buyers', '$18, $16, $14, … $4', '<b>8 people</b>'), { ln: 1, sh: 1, pr: 4 }, 'What if $4? 8 people buy', 2.4),
    beat('Raise it by $2', '<b>The price is $6 now.</b> Only the person with maximum $4 leaves. All the others can pay more than that.' + eq('Buyers', '8 → 7', '<b class="in">1 person left again</b>'), { ln: 1, sh: 1, pr: 6, a8: 1 }, '+$2: one person leaves', 2),
    beat('Why always 1?', '<b>Neighbors are always $2 apart.</b> So a $2 step passes exactly <b>one</b> person, at the top and at the bottom.' + eq('This is the slope', '$2 for each person', 'the same everywhere, because the line is straight'), { ln: 1, gap: 1 }, 'Same slope: +$2 always loses 1 person'),
  ] };
} };

// two rows next to each other, each { q buyers at price p }; +$2 always loses buyer q. Used by slide 6 and by the extra example.
export function duo(list) {
  const g = new THREE.Group(), D = list.map((d, i) => { const R = row(d.p), G = new THREE.Group(); G.add(R.c.group); g.add(G);
    const L = (cls, col, y) => { const l = label('', cls, col); l.position.set(0, y, 1); G.add(l); return l; };
    return { ...d, side: i ? 1 : -1, R, G, ps: L('pct', C.loss, -1.7), pp: L('pct', C.sheet, -3.1), e: L('big', C.profit, 12.6) }; });
  return { g, D, set(S) {
    const f = clamp(S.sp); for (const d of D) { const n = d.q - (S.lv > 0.5 ? 1 : 0), pr = d.p + 2 * S.up;
      d.G.visible = d.side < 0 || f > 0.02; d.G.position.set(d.side * 4.6 * f + 0.1 * f, 2.3 * f, 0); d.G.scale.set(1 - 0.41 * f, 1 - 0.29 * f, 1 - 0.41 * f);
      d.R.c.titleL.set(f > 0.5 ? `<b>What if ${usd(d.p)}?</b>` : '<b>Demand: P = 20 − 2Q</b><span>one person at each point of the line</span>');
      d.R.set({ few: f > 0.5, room: S.rm, pr, sh: S.sh, ln: 1, out: { [d.q]: S.lv }, col: S.cl, hue: S.hue, box: S.bx, n: d.q - S.lv, boxText: usd(Math.round(pr * n)) });
      d.ps.set(`Customers: 1 of ${d.q} = −${pct(100 / d.q)}`).op(S.ps); d.pp.set(`Price: $2 on $${d.p} = +${pct(200 / d.p)}`).op(S.pp); d.e.set(`${pct(100 / d.q)} ÷ ${pct(200 / d.p)} = ${fmt(d.p / d.q / 2)}`).op(S.e); }
  } };
}

// ---------- slide 6: the same row twice: what if the price is $16, what if it is $4 ----------
// State: sp one row (0) or two (1), rm the room left under each maximum, up the price step, lv the person leaves, ps / pp percent labels, cl the price column, e elasticity, bx the money box, hue the line by elasticity
const twice = { sec: 0, kicker: 'Elasticity on a straight line', title: 'Is losing 1 person a lot?', create() {
  const g = new THREE.Group(), top = label('', 'big', C.profit); top.position.set(0, 12.9, 0); g.add(top);
  const two2 = duo([{ q: 2, p: 16 }, { q: 8, p: 4 }]), D = two2.D; g.add(two2.g);
  const n1 = label('', 'tag', C.gain), n2 = label('', 'tag', C.loss); n1.position.copy(D[0].R.c.P(5.2, 17.5, 1.5)); n2.position.copy(D[0].R.c.P(9.2, 9.5, 1.5)); D[0].R.c.group.add(n1, n2);
  n1.set('Losing 1 of 2<br>|E| = 4: elastic'); n2.set('Losing 1 of 8<br>|E| = 0.25: inelastic');
  const base = { rm: 0, sp: 0, sh: 0, up: 0, lv: 0, ps: 0, pp: 0, cl: 0, e: 0, bx: 0, hue: 0, t: 0 }, S = { ...base }; let text = '';
  const render = () => {
    two2.set(S);
    n1.op(S.hue); n2.op(S.hue); top.set(text).op(S.t);
  };
  render();
  const beat = (lab, t, o, head = '', dur = 1.4) => ({ label: lab, say: t, to: { ...base, ...o, t: 1 }, dur, run() { text = head; } });
  const s0 = { sp: 1, sh: 1 }, s1 = { ...s0, up: 1, lv: 1 }, s2 = { ...s1, ps: 1 }, s3 = { ...s2, pp: 1, cl: 1 }, s4 = { ...s3, e: 1 };
  return { group: g, S, render, view: { dir: [-0.1, 0.17, 1], target: [0, 5.8, 0], w: 18.5, h: 17.5 }, html: say, beats: [
    beat('', '<b>One seller. One coffee. The same nine people.</b>' + eq('We know', '+$2 always loses 1 person') + eq('New question', 'Is 1 person a lot?', 'It depends on the price the seller has now.'), {}, 'One seller, one demand line'),
    beat('Try two prices', '<b>These are not two companies.</b> It is one seller with two choices, and we compare them.' + side(eq('What if $16?', '2 people buy'), eq('What if $4?', '8 people buy')), s0, 'One seller, two possible prices', 2),
    beat('Who is close to the limit?', '<b>Green = room left</b> (maximum − price). No green: this person is at the limit.' + side(eq('At $16', '$2 and $0', '<b>everyone</b> is close to the limit'), eq('At $4', '$14, $12, … $0', '<b>most</b> are far from the limit')), { ...s0, rm: 1 }, 'Green: how much more they could pay'),
    beat('Raise it by $2', '<b>In both cases, the 1 person with no room leaves.</b>' + side(eq('$16 → $18', '2 → 1', '<b>half</b> of the buyers left'), eq('$4 → $6', '8 → 7', '<b>most</b> of them stay')) + eq('The step', '+$2, −1 person', 'the same in both cases'), { ...s1, rm: 1 }, 'Both: +$2 and −1 person', 2.2),
    beat('Customers in percent', '<b>1 person left. Out of how many?</b> This is the <b>reaction</b>.' + side(eq('At $16: 1 of 2', '1 ÷ 2 = 50%', 'a <b>big</b> reaction'), eq('At $4: 1 of 8', '1 ÷ 8 = 12.5%', 'a <b>small</b> reaction')), s2, 'Reaction: −50% or −12.5%'),
    beat('Price in percent', '<b>$2 more. On top of how much?</b> This is the <b>push</b>. The red $2 is the same, the yellow price is not.' + side(eq('$2 on $16', '2 ÷ 16 = 12.5%', 'a <b>small</b> push'), eq('$2 on $4', '2 ÷ 4 = 50%', 'a <b>big</b> push')), s3, 'Push: +12.5% or +50%'),
    beat('Divide', '<b>Elasticity = reaction ÷ push</b><br>= customers % ÷ price %' + two([['Customers', '−50%', '−12.5%'], ['Price', '+12.5%', '+50%'], ['Elasticity', '4', '0.25']], 1) + `<ul><li>${EL}: small push, <b>big</b> reaction</li><li>${IN}: big push, <b>small</b> reaction</li></ul>`, s4, 'Elasticity: 4 or 0.25'),
    beat('What about the money?', '<b>One leaves, the others pay $2 more.</b>' + two([['Before', '$32', '$32'], ['1 leaves', '−$16', '−$4'], ['Stay: +$2 each', '+$2', '+$14'], ['Money now', '$18', '$42']], 1) + '<p style="margin:10px 0 0"><span class="el">Elastic</span>: raising the price earns <b>less</b>. <span class="in">Inelastic</span>: it earns <b>more</b>.</p>', { ...s1, bx: 1 }, '$32 → $18 or $32 → $42', 1.8),
    beat('Back to one line', '<b>Elastic is a place on the line, not a kind of company.</b><div class="qq" data-a="1"><div class="qt">Why is demand elastic at $16?</div><div class="opts"><button data-o="0"><b>A</b><span>An expensive company sells it</span></button><button data-o="1"><b>B</b><span>Few buyers, all close to their limit</span></button><button data-o="2"><b>C</b><span>The line is steeper at the top</span></button></div></div>', { hue: 1 }, 'Same slope, different elasticity', 2),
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
export const SLOPE = [people, twice, seesaw];
