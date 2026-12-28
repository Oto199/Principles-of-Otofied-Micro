// The last office hour, as a game in five rounds. For another office hour edit EVENT and STEPS, and give EVENT.id and EVENT.tag new values.
import * as THREE from 'three';
import { box, gsap, pawn, solid } from '../ch12/src/kit.js';

// tag: the start of every event name in the statistics. end: when the page closes (never shown). calEnd: the length of the calendar entry.
const EVENT = { id: 'last-dec29', tag: 'last office hour', topic: 'Oligopoly and game theory', start: '2026-12-29T17:30:00+04:00', end: '2026-12-29T20:00:00+04:00', calEnd: '2026-12-29T18:30:00+04:00', where: '5.1' };
const M = '#4ade9b', R = '#f0716c', B = '#6db3ff', G = '#f5c451';
const ticket = `<div class="ticket"><div class="d">Tuesday<b>29</b>December</div><div class="t"><b>17:30 to 18:30</b>Room 5.1<br>with Otar Kantidze</div></div>`;
// options: [value stored in the statistics, text, small print, colour, comment after the click]
const STEPS = [
  { key: 'coming', scene: 'matrix', h: 'Will you come on Tuesday?', p: `${ticket}<div class="mhead"><span>Your payoff if your friend…</span><i>comes</i><i>stays home</i></div>`, o: [
    ['yes', 'I come', '', M, 'Correct. 10 beats 2 and 8 beats 1, so coming is your <b>dominant strategy</b>.', ['10', '8']],
    ['no', 'I stay home', '', R, 'A <b>dominated strategy</b>, but I understand.', ['2', '1']],
    ['idk', 'I don’t know yet', '', G, 'Some days yes, some days no: a <b>mixed strategy</b>.', ['?', '?']]] },
  { key: 'focus', scene: 'topics', h: 'Two chapters, one hour', p: 'What should we spend it on?', o: [
    ['oligopoly', 'Oligopoly', 'A few big firms, and each one watches the others.', B], ['game theory', 'Game theory', 'What is my best move if you do yours?', R], ['both', 'Both', 'Firms are players too, so it is one story.', G]] },
  { key: 'mode', scene: 'tools', h: 'How should we play it?', p: 'Pick what would help you most.', o: [
    ['theory', 'Explain the theory', 'Slowly, from the beginning.', B], ['problems', 'Solve problems', 'Step by step, on the board.', M], ['game', 'Play a real game', 'You against each other. Then we explain what happened.', G]] },
  { key: 'share', scene: 'split', h: 'Share or steal?', p: 'You and one classmate have 100 points. You choose in secret.', extra: '<ul class="rules"><li>Both share: <b>50 each</b></li><li>One steals: the thief takes <b>all 100</b></li><li>Both steal: <b>nobody gets anything</b></li></ul>', o: [
    ['share', 'Share', '', M], ['steal', 'Steal', '', R]], after: '<p class="quiet">You play only once. Nobody can punish you later.</p>' },
];
const A = {}, N = STEPS.length + 1, $ = (s) => document.querySelector(s), card = $('#card'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mail = ['otar.kantidze', 'iset.ge'].join('@'), KEY = 'ask:' + EVENT.id;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
let k = 0, voted = !!saved, stored = true;

const letter = () => { const t = (A.text || '').trim(), n = (A.name || '').trim(); return { su: 'Last office hour, December 29: my question', body: `Hi Oto,\n\n${t}${n ? `\n\n${n}` : ''}` }; };
const gmail = () => { const m = letter(); return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(mail)}&su=${encodeURIComponent(m.su)}&body=${encodeURIComponent(m.body)}`; };
const stamp = (d) => new Date(d).toISOString().replace(/[-:]|\.\d+/g, '');
const calendar = () => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Last office hour in Principles of Micro - Otar Kantidze')}&dates=${stamp(EVENT.start)}/${stamp(EVENT.calEnd)}&location=${encodeURIComponent('Room ' + EVENT.where)}&details=${encodeURIComponent(EVENT.topic)}`;

function put(html) { card.innerHTML = `<div class="in">${html}</div>`; scrollTo(0, 0); if (!still) gsap.from(card.firstChild, { y: 26, opacity: 0, duration: 0.45, ease: 'power2.out' }); }
const round = () => `<div class="round" role="img" aria-label="Round ${k + 1} of ${N}"><span>${k === N - 1 ? 'Last round' : `Round ${k + 1}`}</span>${Array.from({ length: N }, (_, i) => `<i class="${i < k ? 'was' : i === k ? 'on' : ''}"></i>`).join('')}</div>`;

function show() {
  const s = STEPS[k]; if (!s) return last();
  const pay = (o) => (o[5] ? o[5].map((x) => `<em>${x}</em>`).join('') : '');
  put(`${round()}<h1>${s.h}</h1>${s.p[0] === '<' ? s.p : `<p>${s.p}</p>`}${s.extra || ''}<div class="opts ${s.key}">${s.o.map((o, i) => `<button data-i="${i}" style="--c:${o[3]}"><span>${o[1]}</span>${pay(o)}${o[2] ? `<small>${o[2]}</small>` : ''}${o[4] ? `<small class="say" hidden>${o[4]}</small>` : ''}</button>`).join('')}</div>${s.after || ''}<div class="row">${k ? '<button id="back">Back</button>' : ''}<button class="go" id="next">Next round</button></div>`);
  const mark = (i) => {
    card.querySelectorAll('[data-i]').forEach((x, j) => { x.classList.toggle('on', i === j); x.setAttribute('aria-pressed', i === j); const c = x.querySelector('.say'); if (c) c.hidden = i !== j; });
    $('#next').disabled = i < 0; pick(i);
  };
  scene(s.scene); mark(s.o.findIndex((o) => o[0] === A[s.key]));
  card.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => { A[s.key] = s.o[+b.dataset.i][0]; mark(+b.dataset.i); }));
  $('#next').onclick = () => { k++; show(); }; if (k) $('#back').onclick = () => { k--; show(); };
}
// one event per question; Umami keeps at most 500 characters per field, so long questions are split into parts
const chunks = (t) => Object.fromEntries((t.match(/[\s\S]{1,450}/g) || []).map((x, i) => [i ? `question ${i + 1}` : 'question', x]));
// the statistics script can be blocked by an ad blocker: wait for it a little, and tell the student if it is missing
const ready = async () => { for (let i = 0; i < 12 && !window.umami; i++) await new Promise((f) => setTimeout(f, 250)); return !!window.umami; };
function last() {
  put(`${voted ? '' : round()}<h1>${voted ? 'One more question?' : 'Your last move'}</h1><p>Is there a question or a problem you want me to solve on Tuesday?${voted ? '' : ' You can also leave this empty.'}</p>
    <label>Your question<textarea id="text" maxlength="1800" placeholder="For example: why do cartels fall apart?">${esc(A.text || '')}</textarea></label><label>Your name (optional)<input id="name" maxlength="80" autocomplete="name" value="${esc(A.name || '')}"></label>
    <div class="row"><button id="back">Back</button><button class="go" id="send">${voted ? 'Send' : 'Finish the game'}</button></div><p class="quiet">Only Oto sees what you write. You can also <a class="lnk" id="now" target="_blank" rel="noopener">ask me in Gmail</a>.</p>`);
  scene('class');
  const f = () => { A.text = $('#text').value; A.name = $('#name').value; $('#now').href = gmail(); if (voted) $('#send').disabled = !A.text.trim(); }; f(); $('#text').oninput = $('#name').oninput = f;
  $('#back').onclick = () => { if (voted) { A.text = ''; stored = true; return done(); } k--; show(); };
  $('#send').onclick = async () => {
    const b = $('#send'), t = A.text.trim(); b.disabled = true; $('#back').disabled = true; b.textContent = 'Sending…'; stored = await ready();
    if (stored) {
      if (!voted) for (const s of STEPS) window.track(`${EVENT.tag} · ${s.key}: ${A[s.key]}`);
      if (t) window.track(`${EVENT.tag} · question`, { ...chunks(t), name: A.name.trim() || 'anonymous' });
      voted = true; try { localStorage.setItem(KEY, JSON.stringify({ coming: A.coming, share: A.share })); } catch {}
    }
    done(t);
  };
}
function done(sent) {
  const c = A.coming, fail = !stored, steal = A.share === 'steal';
  const about = sent ? 'I got your question. We will look at it on Tuesday.' : steal ? 'You chose to steal, as the theory predicts. But if your classmate read the same theory, you both have 0.' : 'You chose to share. Your classmate can now take all 100, so let’s hope they are nice.';
  put(`<h1>${fail ? 'That did not go through' : c === 'no' ? 'Game over. I will miss you' : c === 'idk' ? 'Game over. I hope you can come' : 'Game over. See you on Tuesday'}</h1><p>${fail ? 'An ad blocker or a weak connection stopped it. Turn the blocker off and try again, or send your question by email.' : about}</p>
    ${fail ? `<button class="btn go" id="again">Try again</button><a class="btn" target="_blank" rel="noopener" href="${esc(gmail())}">Send it in Gmail</a>` : sent ? '' : '<p>On Tuesday we will see if this class shares or steals.</p>'}${ticket}
    ${c === 'no' || fail ? '' : `<a class="btn go" target="_blank" rel="noopener" href="${calendar()}">Add it to Google Calendar</a>`}${fail ? '' : '<button class="btn" id="more">Ask another question</button><p class="bye">Thank you for playing the whole semester.</p>'}`);
  scene('class'); if (!fail) party();
  if (fail) $('#again').onclick = () => (sent || !voted ? last() : done()); else { A.text = ''; $('#more').onclick = last; }
}

// ---------- countdown ----------
function tick() {
  const ms = new Date(EVENT.start) - Date.now(), m = Math.floor(ms / 6e4);
  $('#count').textContent = ms > 0 ? `in ${m >= 1440 ? Math.floor(m / 1440) + 'd ' : ''}${Math.floor(m / 60) % 24}h ${m % 60}m` : Date.now() < new Date(EVENT.end) ? 'happening now' : 'finished';
}
tick(); setInterval(tick, 15000);

// ---------- the game table: one small 3D scene per round ----------
let scene = () => {}, pick = () => {}, party = () => {};
try {
  const r = new THREE.WebGLRenderer({ canvas: $('#sky'), antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 400); sc.background = new THREE.Color('#06120e');
  sc.add(new THREE.HemisphereLight('#fff4d6', '#0b3b2a', 1.5)); const sun = new THREE.DirectionalLight('#fff', 2.4); sun.position.set(4, 9, 10); sc.add(sun);
  const g = new THREE.Group(), items = new THREE.Group(); g.rotation.x = 0.42; g.position.y = -0.75; items.position.z = 0.7; items.scale.setScalar(1.08); g.add(items); sc.add(g);
  const at = (m, x, y = 0, z = 0) => { m.position.set(x, y, z); return m; }, grp = (...a) => { const o = new THREE.Group(); if (a.length) o.add(...a); return o; };
  const cyl = (a, b, h, c, o) => new THREE.Mesh(new THREE.CylinderGeometry(a, b, h, 48), solid(c, o));
  // the table: green felt with a gold edge
  g.add(at(cyl(5.9, 5.9, 0.3, '#0f5a3e', { roughness: 0.95, metalness: 0, emissiveIntensity: 0.12 }), 0, -0.17), at(cyl(6.1, 6, 0.24, '#b98a2e', { metalness: 0.7, roughness: 0.3 }), 0, -0.24));
  const text = (s, c = '#fff', h = 0.8) => {
    const v = document.createElement('canvas'); v.width = 512; v.height = 128; const x = v.getContext('2d'); x.font = '700 92px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(s, 256, 68);
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(v), transparent: true, depthTest: false })); m.material.map.colorSpace = THREE.SRGBColorSpace; m.scale.set(h * 4, h, 1); return m;
  };
  // each scene is a list of parts; a part lights up when the chosen answer is in its `on` list
  const part = (o, on, x, y = 0, z = 0) => ({ o: at(grp(o), x, y, z), on, y, v: 0.75, to: 0.75 });
  const block = (h, c, s) => grp(at(box(1.9, 0.12, 1.5, '#17382c'), 0, 0.06), at(box(1.1, h, 0.9, c), 0, 0.12 + h / 2), at(text(s, '#fff', 0.85), 0, h + 0.6, 0.2));
  const factory = (c) => { const o = grp(at(box(1.7, 1.1, 1.2, c), 0, 0.55), at(box(0.3, 1.3, 0.3, '#d8dee9'), -0.55, 1.6), at(box(0.3, 0.9, 0.3, '#d8dee9'), 0, 1.4)); for (const x of [-0.5, 0, 0.5]) o.add(at(box(0.28, 0.3, 0.05, '#fff3c4', { emissiveIntensity: 0.9 }), x, 0.55, 0.62)); return o; };
  const board = () => { const o = grp(); for (let i = 0; i < 16; i++) o.add(at(box(0.7, 0.12, 0.7, (i + (i >> 2)) % 2 ? '#f3ead6' : '#8c2f39', { metalness: 0, emissiveIntensity: 0.05 }), ((i % 4) - 1.5) * 0.7, 0.06, ((i >> 2) - 1.5) * 0.7)); o.add(at(pawn('#f8f4ea', 1.2), -0.35, 0.12, 0.35), at(pawn(R, 1.2), 0.35, 0.12, -0.35)); return o; };
  const book = () => { const o = grp(); for (const s of [-1, 1]) { const p = grp(at(box(1.3, 0.16, 1.8, '#fdf6e3', { metalness: 0, emissiveIntensity: 0.08 }), s * 0.65, 0.12), at(box(1.4, 0.06, 1.9, B), s * 0.7, 0)); for (let i = 0; i < 5; i++) p.add(at(box(0.9, 0.02, 0.07, '#7c8aa0'), s * 0.68, 0.21, -0.6 + i * 0.28)); p.rotation.z = s * 0.2; o.add(p); } o.position.y = 0.2; o.rotation.x = 0.35; return grp(o); };
  const easel = () => { const o = grp(at(box(2.3, 1.6, 0.1, '#143d30'), 0, 1.5), at(box(2.5, 0.1, 0.16, '#b98a4e'), 0, 0.68), at(box(2.5, 0.1, 0.16, '#b98a4e'), 0, 2.32), at(text('P = MC', '#eafff4', 0.8), 0, 1.5, 0.1)); for (const x of [-0.8, 0.8]) o.add(at(box(0.1, 0.8, 0.1, '#b98a4e'), x, 0.35)); return o; };
  const die = (a, s = 1) => {
    const o = grp(box(1.15, 1.15, 1.15, '#fbf7ee', { metalness: 0, roughness: 0.25, emissiveIntensity: 0.05 })), dot = new THREE.SphereGeometry(0.1, 14, 10), m = solid('#1b1b1f');
    [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]]].forEach((f, i) => f.forEach(([p, q]) => { const d = new THREE.Mesh(dot, m), v = [p * 0.3, q * 0.3]; v.splice([2, 1, 0][i], 0, 0.56); d.position.set(...v); o.add(d); }));
    o.rotation.y = a; o.scale.setScalar(s); return o;
  };
  const coins = () => { const o = grp(); for (let i = 0; i < 6; i++) o.add(at(cyl(0.55, 0.55, 0.16, G, { metalness: 0.65, roughness: 0.25, emissiveIntensity: 0.3 }), 0, 0.1 + i * 0.19)); return o; };
  const make = {
    matrix: () => [part(block(2.4, M, '10'), [0], -0.9, 0, -1.7), part(block(1.9, M, '8'), [0], 2, 0, -1.7), part(block(0.6, R, '2'), [1], -0.9, 0, 1), part(block(0.3, R, '1'), [1], 2, 0, 1), part(pawn(G, 1.9), [0, 1], -3.6, 0, 0)],
    topics: () => [part(grp(at(factory(B), -0.95, 0, -0.3), at(factory('#9aa7ff'), 0.95, 0, 0.3)), [0, 2], -2.5), part(board(), [1, 2], 2.6, 0, 0.2)],
    tools: () => [part(book(), [0], -3.4, 0, 0.4), part(easel(), [1], 0, 0, -0.6), part(grp(at(die(0.5), -0.5, 0.58, 0.3), at(die(-0.3, 0.8), 0.7, 0.46, -0.2)), [2], 3.4, 0, 0.4)],
    split: () => [part(pawn(M, 2), [0, 1], -3.2), part(pawn(B, 2), [0], 3.2), ...[0, 1].map((i) => { const p = part(coins(), [0, 1], i ? 0.65 : -0.65, 0, 0.6); p.coin = i; return p; })],
    class: () => [M, G, B, R, '#f8f4ea', B, M, G, R].map((c, i) => part(pawn(c, i < 5 ? 1.6 : 1.4), [0], i < 5 ? (i - 2) * 1.6 : (i - 6.5) * 1.6, 0, i < 5 ? 1 : -0.9)),
  };
  const built = {}; let now = [], name = '';
  scene = (s) => {
    if (s === name) return; name = s; now.forEach((p) => (p.o.visible = false));
    now = built[s] ??= make[s]().map((p) => { p.mats = []; p.o.traverse((m) => m.isMesh && p.mats.push([m.material, m.material.color.clone(), m.material.emissive.clone()])); items.add(p.o); return p; });
    now.forEach((p, i) => { p.o.visible = true; p.to = 0.8; if (!still) gsap.fromTo(p.o.scale, { x: 0.01, y: 0.01, z: 0.01 }, { x: 1, y: 1, z: 1, duration: 0.7, delay: i * 0.07, ease: 'back.out(1.6)' }); });
  };
  pick = (i) => now.forEach((p) => {
    p.to = i < 0 || (name === 'matrix' && i === 2) ? 0.8 : p.on.includes(i) ? 1 : 0.28;
    if (p.coin !== undefined) { const x = i < 0 ? [-0.65, 0.65][p.coin] : i === 0 ? [-1.7, 1.7][p.coin] : [-1.9, -0.7][p.coin]; if (still) p.o.position.x = x; else gsap.to(p.o.position, { x, duration: 0.7, ease: 'power2.inOut' }); }
    else if (i >= 0 && p.to === 1 && !still) gsap.fromTo(p.o.position, { y: p.y + 0.7 }, { y: p.y, duration: 0.7, ease: 'bounce.out' });
  });
  // confetti
  const n = 260, conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.26), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n), d = new THREE.Object3D(), bits = Array.from({ length: n }, (_, i) => { conf.setColorAt(i, new THREE.Color([M, G, B, R, '#f8f4ea'][i % 5])); return { x: (Math.random() - 0.5) * 16, y: 6 + Math.random() * 12, z: -3 + Math.random() * 5, s: 1.6 + Math.random() * 1.8, a: Math.random() * 6 }; });
  conf.visible = false; conf.frustumCulled = false; sc.add(conf); let cheer = 0;
  party = () => { cheer = 1; if (still || conf.visible) return; bits.forEach((b) => (b.y = 6 + Math.random() * 12)); conf.visible = true; };
  const fit = () => {
    const w = innerWidth, h = innerHeight, wide = w >= 1000; r.setSize(w, h); cam.aspect = w / h;
    const top = parseFloat(getComputedStyle(card).paddingTop) || h * 0.36, aw = wide ? w - 540 - w * 0.06 : w, ah = wide ? h : top - 44;
    cam.position.z = Math.max((13 * h) / aw, (6.9 * h) / ah) / (2 * Math.tan((20 * Math.PI) / 180));
    if (wide) cam.setViewOffset(w, h, (w - aw) / 2, 0, w, h); else cam.setViewOffset(w, h, 0, h / 2 - (44 + ah / 2), w, h); cam.updateProjectionMatrix();
  };
  // phones fire resize when the address bar or keyboard moves: refit only when the width changes there
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && matchMedia('(pointer: coarse)').matches) return; lw = innerWidth; fit(); }); fit(); const ck = new THREE.Clock(), dark = new THREE.Color('#12251e');
  (function loop() {
    const dt = Math.min(ck.getDelta(), 0.05), t = still ? 0 : ck.elapsedTime; g.rotation.y = Math.sin(t * 0.4) * 0.16;
    now.forEach((p, i) => { p.v += (p.to - p.v) * Math.min(1, dt * 7); for (const [m, c, e] of p.mats) { m.color.copy(dark).lerp(c, p.v); m.emissive.copy(e).multiplyScalar(p.v); } if (name === 'class' && cheer && !still) p.o.position.y = Math.abs(Math.sin(t * 3 + i * 0.7)) * 0.5; });
    if (conf.visible) { let live = 0; bits.forEach((b, i) => { b.y -= b.s * dt; if (b.y > -9) live++; d.position.set(b.x + Math.sin(t + b.a) * 0.4, b.y, b.z); d.rotation.set(t * 2 + b.a, t + b.a, 0); d.updateMatrix(); conf.setMatrixAt(i, d.matrix); }); conf.instanceMatrix.needsUpdate = true; if (!live) conf.visible = false; }
    r.render(sc, cam); requestAnimationFrame(loop);
  })();
} catch (e) { console.warn(e); $('#sky').remove(); }

if (Date.now() > new Date(EVENT.end)) { put(`<h1>The game is over</h1><p>The last office hour has finished. Thank you for playing. You can still ask me by email.</p><a class="btn go" target="_blank" rel="noopener" href="${esc(gmail())}">Ask in Gmail</a><a class="btn" href="../">Open the chapters</a>`); scene('class'); }
else if (saved) { A.coming = saved.coming; A.share = saved.share; done(); $('h1').textContent = 'You already played'; $('.in p').textContent = 'Your answers are saved. You can still add a question.'; } else show();
