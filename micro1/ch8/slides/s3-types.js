import * as THREE from 'three';
import { EffectBars } from '../../shared/bars.js';
import { fmt, sgn } from '../../shared/map.js';
import { solButtons } from '../../shared/solutions.js';

// Classify a good from the price change and its effects (course sign convention).
export function classify(dp, IE, TE) {
  const normal = Math.sign(IE) === -Math.sign(dp) || Math.abs(IE) < 1e-9;
  if (Math.abs(IE) < 1e-9) return { kind: 'Zero income effect', cls: 'k-zero', text: 'No income effect: the whole change is substitution.' };
  if (normal) return { kind: 'Normal good', cls: 'k-normal', text: 'The two effects push in the <b>same direction</b>, so demand slopes down.' };
  if (Math.sign(TE) === Math.sign(dp)) return { kind: 'Giffen good', cls: 'k-giffen', text: 'Inferior, and the income effect is <b>bigger</b> than the substitution effect: demand moves <b>with</b> the price.' };
  return { kind: 'Inferior good', cls: 'k-inferior', text: 'The effects pull in <b>opposite directions</b>, but substitution still wins: demand slopes down.' };
}

export default function create({ gsap }) {
  const group = new THREE.Group();
  const bars = new EffectBars();
  group.add(bars.group);
  let root = null, mode = 'explore';
  const E = { dir: -1, r: 0.6 };      // explore: price falls, income effect = r × substitution effect
  const PRESETS = {
    lecture: { dp: 1, SE: -12.5, IE: -12.5, title: 'Lecture 7: U = xy, p<sub>x</sub> 1 → 2', note: 'Both effects are −12.5: a normal good.' },
    tekla: { dp: 1, SE: -4.875, IE: -0.275, title: 'PS 7, Problem 1 (Tekla): p<sub>x</sub> 3 → 4', note: 'x = 0.05m − 5.15p<sub>x</sub>, m = 419: ∂x/∂m = 0.05 > 0, so normal; both effects negative.' },
    agatha: { dp: -0.05, SE: 0, IE: -333.33, title: 'PS 7, Problem 7 (Agatha): 2nd class 10¢ → 5¢', note: 'Second-class miles fall from 1,000 to 666.67 when their price falls: a <b>Giffen good</b>. SE = 0 because she must travel exactly 1,500 miles.' },
  };

  function values() {
    if (mode === 'explore') { const SE = -E.dir * 10; const IE = E.r * SE; return { dp: E.dir, SE, IE }; }
    return PRESETS[mode];
  }
  function render(animate = true) {
    const v = values(), TE = v.SE + v.IE;
    bars.set([v.SE, v.IE, TE], { animate, digits: 2 });
    if (!root) return;
    const c = classify(v.dp, v.IE, TE);
    const badge = root.querySelector('#s3-kind');
    badge.className = 'badge ' + c.cls; badge.textContent = c.kind;
    root.querySelector('#s3-why').innerHTML = c.text;
    root.querySelector('#s3-ex').style.display = mode === 'explore' ? '' : 'none';
    root.querySelector('#s3-note').innerHTML = mode === 'explore'
      ? `Price ${v.dp < 0 ? 'falls' : 'rises'} · Δx<sup>s</sup> = ${sgn(v.SE)} · Δx<sup>n</sup> = ${sgn(v.IE)} · Δx = ${sgn(TE)}`
      : `<b>${PRESETS[mode].title}</b><br>${PRESETS[mode].note}`;
    root.querySelector('#s3-rv').textContent = fmt(E.r, 2);
    root.querySelectorAll('[data-m]').forEach((b) => b.classList.toggle('on', b.dataset.m === mode));
    root.querySelectorAll('[data-d]').forEach((b) => b.classList.toggle('on', +b.dataset.d === E.dir));
    demandSketch(root.querySelector('#s3-svg'), v.dp, TE, c.cls);
  }
  // a tiny demand curve: old and new (x, p) points
  function demandSketch(svg, dp, TE, cls) {
    const big = Math.max(Math.abs(TE), 1e-9);
    const p0 = dp > 0 ? 95 : 45, p1 = dp > 0 ? 45 : 95;            // y in svg (down = low price)
    const x0 = 110, x1 = 110 + (TE / big) * 60;
    const col = cls === 'k-giffen' ? '#fb7185' : '#fbbf24';
    svg.innerHTML = `
      <line x1="30" y1="128" x2="210" y2="128" stroke="#64748b"/><line x1="30" y1="128" x2="30" y2="14" stroke="#64748b"/>
      <text x="206" y="142" fill="#94a3b8" font-size="11" text-anchor="end">x</text><text x="20" y="18" fill="#94a3b8" font-size="11">p</text>
      <line x1="${x0}" y1="${p0}" x2="${x1}" y2="${p1}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="${x0}" cy="${p0}" r="5" fill="#e2e8f0"/><circle cx="${x1}" cy="${p1}" r="5" fill="${col}"/>
      <text x="${x0 - 8}" y="${p0 + 4}" fill="#e2e8f0" font-size="11" text-anchor="end">before</text>
      <text x="${x1 + 8}" y="${p1 + 4}" fill="${col}" font-size="11">after</text>
      <text x="120" y="12" fill="#94a3b8" font-size="11" text-anchor="middle">demand ${cls === 'k-giffen' ? 'slopes UP' : 'slopes down'}</text>`;
  }

  return {
    group, title: 'Normal, inferior or Giffen?', kicker: 'Reading the two effects',
    view: { pos: [0, 12, 25], target: [0, 3, 0] },
    html: `${solButtons(1, 7)}
      <p>The <span class="c-se">substitution effect</span> always moves demand <b>against</b> the price. The <span class="c-ie">income effect</span>
      depends on the good. Their sum is the <span class="c-te">total change</span>.</p>
      <div class="seg"><button data-m="explore">Explore</button><button data-m="lecture">Lecture</button><button data-m="tekla">Tekla</button><button data-m="agatha">Agatha</button></div>
      <div id="s3-ex">
        <div class="seg small"><button data-d="-1">Price falls</button><button data-d="1">Price rises</button></div>
        <label class="slider"><span>Income effect = <b id="s3-rv"></b> × substitution effect</span>
          <input id="s3-r" type="range" min="-2.2" max="1.5" step="0.05" value="0.6"></label>
        <div class="scale"><span>Giffen ← −1</span><span>inferior</span><span>0 → normal</span></div>
      </div>
      <div class="kind"><span id="s3-kind" class="badge"></span><p id="s3-why"></p></div>
      <svg id="s3-svg" viewBox="0 0 220 150" class="sketch"></svg>
      <div class="note" id="s3-note"></div>`,
    mount(el) {
      root = el;
      el.querySelectorAll('[data-m]').forEach((b) => (b.onclick = () => { mode = b.dataset.m; render(); }));
      el.querySelectorAll('[data-d]').forEach((b) => (b.onclick = () => { E.dir = +b.dataset.d; render(); }));
      el.querySelector('#s3-r').oninput = (e) => { E.r = +e.target.value; render(); };
      render(false);
    },
    leave() { root = null; },
    space() { const order = ['explore', 'lecture', 'tekla', 'agatha']; mode = order[(order.indexOf(mode) + 1) % order.length]; render(); },
    spaceLabel: 'Next example',
  };
}
