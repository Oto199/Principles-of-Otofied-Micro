// Reusable 3D scenes. Each draws itself from a flat numeric state S, so any stage can be tweened into any other.
import * as THREE from 'three';
import { C, Chart, Tokens, V, bar, box, clamp, fmt, glass, glow, label, lerp, pawn, platform, rod, smooth, usd } from './kit.js';

// ---------- one or two markets with P = a − bQ side by side ----------
// S per market i: p{i} price; opacities q{i} point, pr{i} profit, cs{i} consumer surplus, mr{i} MR line, sh{i} price sheet,
// hl{i} highlighted units from ha{i} to hb{i}; mc (level) and mco (its opacity).
export class Markets {
  constructor({ markets, mc = 20, w = 9.2, h = 9.5, gap = 3.6, digits = 0, mcText }) {
    this.g = new THREE.Group(); this.m = markets; this.digits = digits; this.mcText = mcText ?? `MC = ${usd(mc)}`;
    const ws = markets.map((k) => k.w ?? w), total = ws.reduce((a, x) => a + x, 0) + gap * (ws.length - 1); let left = -total / 2; this.W = total; this.h = h;
    this.ch = markets.map((k, i) => {
      const c = new Chart({ w: ws[i], h, xMax: k.xMax, yMax: k.yMax, title: k.title, sub: k.sub, color: k.color, xt: k.xt, yt: k.yt, xLabel: k.xLabel ?? 'Tickets', yLabel: 'Price' });
      c.group.position.x = left + ws[i] / 2; left += ws[i] + gap; this.g.add(c.group); return c;
    });
    this.S = this.base({ mc }); this.txt = {};
    this.tot = label('', 'big tot', C.profit); this.tot.position.set(0, h + 3.3, 0); this.g.add(this.tot);
  }
  base(o = {}) {
    const s = { mc: this.S?.mc ?? 20, mco: 1, dem: 1, tot: 0, rev: 0 };
    this.m.forEach((k, i) => Object.assign(s, { ['p' + i]: k.p ?? 40, ['q' + i]: 0, ['pr' + i]: 0, ['cs' + i]: 0, ['mr' + i]: 0, ['sh' + i]: 0, ['hl' + i]: 0, ['ha' + i]: 0, ['hb' + i]: 0, ['sw' + i]: 0, ['k' + i]: 0 }));
    return { ...s, ...o };
  }
  qty(i, p = this.S['p' + i]) { const k = this.m[i]; return Math.max(0, (k.a - p) / k.b); }
  // coins stream from every market that earns a profit to the total on top
  pay(ctx) { this.ch.forEach((c, i) => { const p = c.group.position; ctx.fx.coins(this.g, V(p.x - c.w * 0.2, 4, 1), V(0, this.h + 3, 0), 14); }); }
  render() {
    const S = this.S, T = this.txt; this.tot.set(T.tot ?? '').op(S.tot);
    this.m.forEach((k, i) => {
      const c = this.ch[i], p = S['p' + i], q = this.qty(i), d = this.digits;
      c.line('dem', [0, k.a], [k.a / k.b, 0], { color: k.color, r: 0.075, text: k.dem ?? '', tx: k.tx ?? -0.4, ty: k.ty ?? 1.1, grow: S.dem });
      c.line('mr', [0, k.a], [k.a / k.b / 2, 0], { color: C.mr, r: 0.055, text: 'MR', tx: -0.35, ty: 0.8, grow: S['mr' + i], o: S['mr' + i] > 0.01 ? 1 : 0 });
      c.line('mc', [0, S.mc], [k.xMax, S.mc], { color: C.mc, r: 0.045, text: this.mcText, tx: -0.9, ty: 0.38, o: S.mco });
      const above = q > 0.01 ? 1 : 0;
      const b0 = S.mc * (1 - S.rev);
      c.area('pr', [[0, b0], [q, b0], [q, p], [0, p]], { color: C.profit, o: S['pr' + i], text: T['pr' + i] ?? usd((p - b0) * q, d), alpha: 0.5 });
      c.area('k', [[0, 0], [q, 0], [q, S.mc], [0, S.mc]], { color: '#94a3b8', o: S['k' + i], text: T['k' + i] ?? '', alpha: 0.4 });
      const sw = S['sw' + i]; c.area('sw', [[0, S.mc], [sw, S.mc], [sw, k.a - k.b * sw], [0, k.a]], { color: C.profit, o: sw > 0.02 ? 1 : 0, text: T['sw' + i] ?? '', alpha: 0.55, depth: 1.3, min: 3 });
      c.point('sp', sw, k.a - k.b * sw, { color: C.profit, o: sw > 0.05 ? 1 : 0, yt: usd(k.a - k.b * sw), xt: fmt(sw, 0), z: 1.4 });
      c.area('cs', [[0, p], [q, p], [0, k.a]], { color: C.cs, o: S['cs' + i], text: T['cs' + i] ?? usd((k.a - p) * q / 2, d), alpha: 0.42 });
      const A = S['ha' + i], B = S['hb' + i], col = this.txt['hc' + i] ?? C.gain;
      c.area('hl', [[A, S.mc], [B, S.mc], [B, k.a - k.b * B], [A, k.a - k.b * A]], { color: col, o: S['hl' + i], text: this.txt['ht' + i] ?? '', alpha: 0.62, depth: 1.1, at: this.txt['at' + i], min: 0.02 });
      c.point('pt', q, p, { color: k.color, o: S['q' + i] * above, xt: fmt(q, d), yt: usd(p, d), z: 1.0 });
      c.sheet('sh', p, { o: S['sh' + i], text: this.txt['sh' + i] ?? '' });
    });
  }
}

// ---------- customers as a staircase of willingness to pay ----------
// S: p price, sweep (0…n: customers already charged their own maximum), sh sheet opacity, cs, pr, dw (opacities), p2/split for two groups.
export class Stairs {
  constructor({ v, mc, w = 14, h = 9, yMax, gap = 0.12, people = true, yt = [], names, xLabel = 'Customers', values = true, title }) {
    const n = v.length; Object.assign(this, { v, mc, n, people }); this.g = new THREE.Group();
    const c = this.c = new Chart({ w, h, xMax: n, yMax, xLabel, yLabel: 'Price', yt, xt: [], color: C.cs, title }); this.g.add(c.group);
    const bw = (w / n) * (1 - gap), D = people ? 1.25 : 1.1, geo = new THREE.BoxGeometry(bw, 1, D); this.D = D;
    const mk = (col, o) => { const m = new THREE.InstancedMesh(geo, o < 1 ? glass(col, o) : new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.28, roughness: 0.32, metalness: 0.2 }), n); m.frustumCulled = false; c.group.add(m); return m; };
    this.cost = mk('#475569', 1); this.gold = mk(C.profit, 1); this.blue = mk(C.cs, 0.78); this.red = mk(C.loss, 0.42); this.ghost = mk('#64748b', 0.13);
    this.o = new THREE.Object3D();
    if (people) this.pw = v.map((x, i) => { const p = pawn(C.cs, 0.8); p.position.set(c.X(i + 0.5), c.Y(x), D / 2); c.group.add(p); return p; });
    if (values) this.vl = v.map((x, i) => { const l = label(usd(x), 'val', C.ink); l.position.set(c.X(i + 0.5), c.Y(x) + (people ? 1.55 : 0.4), D / 2); c.group.add(l); return l; });
    if (names) names.forEach((t, i) => { const l = label(t, 'name'); l.position.set(c.X(i + 0.5), -0.55, D / 2); c.group.add(l); });
    this.S = this.base(); this.price = '';
  }
  base(o = {}) { return { p: 50, p2: 50, split: 99, sweep: 0, sh: 1, sh2: 0, sell: 1, dw: 1, rise: 1, ...o }; }
  seg(m, i, a, b) { const c = this.c, h = Math.max(0, c.Y(b) - c.Y(a)), o = this.o; o.position.set(c.X(i + 0.5), c.Y(a) + h / 2, this.D / 2); o.scale.set(1, Math.max(h, 1e-4), h > 1e-3 ? 1 : 1e-4); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  render() {
    const S = this.S, mc = this.mc, c = this.c;
    c.line('mc', [0, mc], [this.n, mc], { color: C.mc, r: 0.05, z: this.D + 0.1, text: `MC = ${usd(mc)}`, tx: 0.2, ty: 0.4, grow: S.rise, o: S.rise > 0.02 ? 1 : 0 });
    this.v.forEach((v, i) => {
      const up = smooth(S.rise * 2.2 - (i / this.n) * 1.2), y = c.Y(v * up);
      if (this.pw) this.pw[i].position.y = y; if (this.vl) this.vl[i].position.y = y + (this.people ? 1.55 : 0.4);
      const own = smooth(S.sweep - i), base = i < S.split - 0.5 ? S.p : S.p2;
      const buys = S.sell > 0.02 && (v >= base - 0.01 || (own > 0.02 && v >= mc)), pay = buys ? lerp(Math.min(base, own > 0.02 ? v : base), v, own) : 0;
      const g = clamp(S.sell);
      this.seg(this.cost, i, 0, buys ? Math.min(mc, v) * g : 0); this.seg(this.gold, i, mc, buys ? mc + (pay - mc) * g : mc);
      this.seg(this.blue, i, pay, buys ? pay + (v - pay) * g : pay);
      const lost = !buys && v > mc && S.dw > 0.02 && S.sell > 0.02;
      this.seg(this.red, i, mc, lost ? lerp(mc, v, S.dw) : mc); this.seg(this.ghost, i, 0, buys && g > 0.98 ? 0 : lost ? mc : v * up);
      if (this.pw) this.pw[i].tint(own > 0.5 ? C.profit : C.cs).lit(S.sell < 0.02 ? 0.8 : buys ? 1 : 0.05);
    });
    for (const m of [this.cost, this.gold, this.blue, this.red, this.ghost]) m.instanceMatrix.needsUpdate = true;
    c.sheet('sh', S.p, { o: S.sh, text: S.sh > 0.5 ? this.price || `price ${usd(S.p)}` : '' });
    if (S.sh2 > 0.001 || this.used2) { this.used2 = true; this.pair(S); }
  }
  // two group prices: each sheet covers only its own customers
  pair(S) {
    const c = this.c, n = this.n; if (!this.sA) { this.sA = [0, 1].map((k) => { const col = k ? C.lo : C.hi, m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 2.4), glass(col, 0.3)), l = label('', 'tag', col); c.group.add(m, l); return { m, l }; }); }
    [[0, S.split, S.p], [S.split, n, S.p2]].forEach(([a, b, p], k) => { const s = this.sA[k], L = c.X(Math.min(b, n)) - c.X(a); s.m.visible = S.sh2 > 0.02; s.m.scale.x = Math.max(0.01, L - 0.1); s.m.position.set((c.X(a) + c.X(Math.min(b, n))) / 2, c.Y(p), 1.2); s.m.material.opacity = 0.3 * S.sh2; s.l.position.set(c.X(a) + L - 0.9, c.Y(p) + 0.42, 2.5); s.l.set(`group price ${usd(p)}`).op(S.sh2); });
  }
}

// ---------- two goods, a few buyers: sold separately or as a bundle ----------
// S: merge 0 separate … 1 stacked; pa, pb, pab prices; so sheet opacity; max 1 = each pays own maximum; v{i}{j} value of good j to buyer i.
export class Blocks {
  constructor({ buyers, goods, values, scale = 0.075, colors = ['#60a5fa', '#34d399'], cost = [0, 0], depth = 1.7, bw = 1.9 }) {
    Object.assign(this, { buyers, goods, values, scale, colors, cost }); this.g = new THREE.Group(); const n = buyers.length; this.n = n;
    this.step = bw + (n > 2 ? 0.75 : 1.2); this.cl = (n * this.step) / 2 + 1.15; this.depth = depth;
    this.pads = [0, 1].map((j) => { const p = box(n * this.step + 1, 0.18, 4.6, '#16244a', { metalness: 0.6, roughness: 0.25, emissiveIntensity: 0.05 }); this.g.add(p); return p; });
    this.nm = goods.map((t, j) => { const l = label(t, 'big', colors[j]); this.g.add(l); return l; });
    this.bn = label('Bundle', 'big', C.profit); this.g.add(this.bn);
    this.bl = buyers.map((_, i) => goods.map((_, j) => { const b = new THREE.Mesh(new THREE.BoxGeometry(bw, 1, depth), new THREE.MeshStandardMaterial({ color: colors[j], emissive: colors[j], emissiveIntensity: 0.25, roughness: 0.28, metalness: 0.15, transparent: true })); const l = label('', 'val', '#fff'); const e = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: '#fff', transparent: true, opacity: 0.35 })); b.add(e); this.g.add(b, l); return { b, l }; }));
    this.pw = buyers.map((t) => goods.map((_, j) => { const p = pawn('#c4b5fd', 0.95), l = label(t, 'name'); this.g.add(p, l); return { p, l }; }));
    this.tot = buyers.map(() => { const l = label('', 'val', C.profit); this.g.add(l); return l; });
    this.sh = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.05, 2.6), glass(C.sheet, 0.22)), e = rod(C.sheet, 0.035, 0.95), l = label('', 'tag', C.sheet); this.g.add(m, e, l); return { m, e, l }; });
    this.S = this.base();
  }
  base(o = {}) { const s = { merge: 0, pa: 0, pb: 0, pab: 0, so: 0, max: 0, dimB: 0 }; this.values.forEach((r, i) => r.forEach((x, j) => (s[`v${i}${j}`] = x))); return { ...s, ...o }; }
  render() {
    const S = this.S, m = smooth(S.merge), k = this.scale, st = this.step, n = this.n, z = 0, eps = 0.01;
    const cx = [lerp(-this.cl, 0, m), lerp(this.cl, 0, m)];
    const fa = clamp(1 - m * 3), fb = clamp(m * 3 - 2);
    this.pads.forEach((p, j) => { p.position.set(cx[j], -0.1, 0.6); p.visible = j === 0 || m < 0.98; });
    let top = [0, 0, 0];
    this.buyers.forEach((_, i) => {
      const dx = (i - (n - 1) / 2) * st, va = S[`v${i}0`], vb = S[`v${i}1`], tot = va + vb;
      top = [Math.max(top[0], va), Math.max(top[1], vb), Math.max(top[2], tot)];
      [va, vb].forEach((v, j) => {
        const { b, l } = this.bl[i][j], y0 = j ? lerp(0, va, m) : 0, H = Math.max(v * k, 0.001), y = y0 * k + (m > 0.02 && m < 0.98 && j ? Math.sin(m * Math.PI) * 2.6 : 0);
        b.scale.y = H; b.position.set(cx[j] + dx, y + H / 2, z);
        const sep = S.max > 0.5 ? v >= this.cost[j] - eps : v >= (j ? S.pb : S.pa) - eps, bun = tot >= S.pab - eps, on = S.so < 0.05 && S.max < 0.5 ? 1 : (m > 0.5 ? bun : sep) ? 1 : 0;
        b.material.opacity = lerp(b.material.opacity, on ? 0.96 : 0.2, 0.35); b.material.emissiveIntensity = on ? 0.32 : 0.05;
        l.position.set(cx[j] + dx, y + H / 2, z + this.depth / 2 + 0.05); l.set(usd(v)).op(on ? 1 : 0.6);
        const P = this.pw[i][j]; P.p.position.set(cx[j] + dx, 0, z + this.depth / 2 + 0.75); P.p.visible = j === 0 || m < 0.5; P.p.tint(on && (S.so > 0.05 || S.max > 0.5) ? C.profit : '#c4b5fd').lit(on ? 1 : 0.05);
        P.l.position.set(cx[j] + dx, -0.75, z + 2.4); P.l.op(j === 0 ? 1 : 1 - m * 2);
      });
      this.tot[i].position.set(cx[0] + dx, tot * k + 0.45, z); this.tot[i].set(usd(tot)).op(fb);
    });
    this.nm.forEach((l, j) => { l.position.set(cx[j], Math.max(top[0], top[1]) * k + 1.7, 0); l.op(fa); });
    this.bn.position.set(0, top[2] * k + 1.6, 0); this.bn.op(fb);
    const W = n * st + 0.7;
    [[cx[0], S.pa, fa], [cx[1], S.pb, fa], [0, S.pab, fb]].forEach(([x, p, o], j) => {
      const s = this.sh[j], a = o * S.so * (p > 0.01 ? 1 : 0), y = p * k; s.m.visible = a > 0.02; s.m.scale.x = W; s.m.position.set(x, y, 0.1); s.m.material.opacity = 0.24 * a;
      s.e.between(V(x - W / 2, y, 1.4), V(x + W / 2, y, 1.4)); s.e.visible = a > 0.02; s.e.material.opacity = a; s.l.position.set(x + W / 2 - 0.2, y + 0.42, 1.4); s.l.center.set(1, 0.5); s.l.set(`price ${usd(p)}`).op(a);
    });
  }
}
export { Tokens, bar, glow, platform };
