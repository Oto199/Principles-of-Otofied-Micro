// Office-hour questions. Edit EVENT and STEPS for the next one, and give EVENT.id a new value so people can vote again.
import * as THREE from 'three';
import { beam, gsap, pawn, V } from '../ch12/src/kit.js';
import { prismMesh } from '../ch12/src/props.js';

// end: when the page closes (never shown). calEnd: the length of the calendar entry.
const EVENT = { id: 'ps12-dec25', topic: 'Problem set 12 (Ch. 12, Price Discrimination)', start: '2026-12-25T11:00:00+04:00', end: '2026-12-25T14:00:00+04:00', calEnd: '2026-12-25T12:00:00+04:00', where: '5.2' };
const P = '#f472b6', L = '#a78bfa', S = '#38bdf8', T = '#2dd4bf', G = '#fbbf24';
const ticket = `<div class="ticket"><div class="d">Friday<b>25</b>December</div><div class="t"><b>Starts at 11:00am</b>Office hour in 5.2<br>with Otar Kantidze</div></div>`;
// options: [value stored in the statistics, text, small print, colour]
const STEPS = [
  { key: 'plan', h: 'What should we do at the office hour?', p: 'A completely free choice.', o: [
    ['PS12', 'Problem set 12', 'The classic.', P], ['PS12 hardest first', 'Problem set 12, hardest first', 'Straight to the long problems, 35–38.', L],
    ['PS12 from the start', 'Problem set 12, from question 1', 'Warm up with the multiple choice.', T], ['PS12 (tried to escape)', 'Anything but Problem set 12', 'Go on, press it.', G]] },
  { key: 'coming', h: 'Will you be able to come?', p: ticket, o: [['yes', 'Yes, see you there', '', T], ['no', 'No, I can’t', '', P], ['idk', 'I don’t know yet', '', G]] },
  { key: 'length', h: 'How long should we go?', p: 'We start at 11:00am. How much time do you want?', o: [['45 min', '45 minutes', '', S], ['1 hour', '1 hour', '', T], ['1.5 hours', '1.5 hours', '', L], ['until done', 'Until Problem set 12 gives up', '', P]] },
];
const A = {}, N = STEPS.length + 1, $ = (s) => document.querySelector(s), card = $('#card'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mail = ['otar.kantidze', 'iset.ge'].join('@'), KEY = 'ask:' + EVENT.id;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
let k = 0, dodges = 0, voted = !!saved, stored = true;

const letter = () => { const t = (A.text || '').trim(), n = (A.name || '').trim(); return { su: 'Office hour, December 25: my question', body: `Hi Oto,\n\n${t}${n ? `\n\n${n}` : ''}` }; };
const gmail = () => { const m = letter(); return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(mail)}&su=${encodeURIComponent(m.su)}&body=${encodeURIComponent(m.body)}`; };
const stamp = (d) => new Date(d).toISOString().replace(/[-:]|\.\d+/g, '');
const calendar = () => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Office hour in Principles of Micro - Otar Kantidze')}&dates=${stamp(EVENT.start)}/${stamp(EVENT.calEnd)}&location=${encodeURIComponent(EVENT.where)}&details=${encodeURIComponent(EVENT.topic + '. Starts at 11:00am, may run longer.')}`;

function put(html) { card.innerHTML = `<div class="in">${html}</div>`; scrollTo(0, 0); if (!still) gsap.from(card.firstChild, { y: 26, opacity: 0, duration: 0.45, ease: 'power2.out' }); }
const pips = () => `<div class="pips" role="img" aria-label="Question ${k + 1} of ${N}">${Array.from({ length: N }, (_, i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</div>`;

function show() {
  const s = STEPS[k]; if (!s) return last();
  put(`${pips()}<h1>${s.h}</h1>${s.p[0] === '<' ? s.p : `<p>${s.p}</p>`}<div class="opts">${s.o.map((o, i) => `<button data-i="${i}" style="--c:${o[3]}" aria-pressed="${A[s.key] === o[0]}" class="${A[s.key] === o[0] ? 'on' : ''}"><span>${o[1]}</span>${o[2] ? `<small>${o[2]}</small>` : ''}</button>`).join('')}</div>
    <div class="row">${k ? '<button id="back">Back</button>' : ''}<button class="go" id="next" ${A[s.key] ? '' : 'disabled'}>Next</button></div>`);
  fan(s.o.map((o) => o[3]), s.o.findIndex((o) => o[0] === A[s.key]));
  card.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => {
    const i = +b.dataset.i;
    if (!k && i === 3 && dodges < 3) return dodge(b);
    A[s.key] = s.o[i][0]; card.querySelectorAll('[data-i]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); $('#next').disabled = false; pick(i);
  }));
  $('#next').onclick = () => { k++; show(); }; if (k) $('#back').onclick = () => { k--; show(); };
}
// the fourth option of question 1 slips away three times, then gives in
function dodge(b) {
  const t = [['Problem set 12?', 'The button moved. Try again.'], ['Problem set 12, but sadder', 'Almost had it.'], ['Fine. Problem set 12.', 'There was never another way.']][dodges++];
  b.children[0].textContent = t[0]; b.children[1].textContent = t[1];
  if (!still) gsap.fromTo(b, { x: dodges % 2 ? 70 : -70, rotation: dodges % 2 ? 7 : -7 }, { x: 0, rotation: 0, duration: 0.9, ease: 'elastic.out(1,.45)' });
  if (dodges === 3) b.click();
}
// one event per question; Umami keeps at most 500 characters per field, so long questions are split into parts
const chunks = (t) => Object.fromEntries((t.match(/[\s\S]{1,450}/g) || []).map((x, i) => [i ? `question ${i + 1}` : 'question', x]));
// the statistics script can be blocked by an ad blocker: wait for it a little, and tell the student if it is missing
const ready = async () => { for (let i = 0; i < 12 && !window.umami; i++) await new Promise((f) => setTimeout(f, 250)); return !!window.umami; };
function last() {
  put(`${voted ? '' : pips()}<h1>Anything else you want us to solve?</h1><p>Write the question or the problem number, and we will do it.${voted ? '' : ' You can also leave this empty.'}</p>
    <label>Your questions<textarea id="text" maxlength="1800" placeholder="For example: Problem 36, part (d)">${esc(A.text || '')}</textarea></label><label>Your name (optional)<input id="name" maxlength="80" autocomplete="name" value="${esc(A.name || '')}"></label>
    <div class="row"><button id="back">Back</button><button class="go" id="send">${voted ? 'Send' : 'Finish'}</button></div><p class="quiet">Only Oto sees your question. Can’t wait until Friday? <a class="lnk" id="now" target="_blank" rel="noopener">Ask me right now in Gmail</a></p>`);
  fan([P, L, S, T, G], -1);
  const f = () => { A.text = $('#text').value; A.name = $('#name').value; $('#now').href = gmail(); if (voted) $('#send').disabled = !A.text.trim(); }; f(); $('#text').oninput = $('#name').oninput = f;
  $('#back').onclick = () => { if (voted) { A.text = ''; stored = true; return done(); } k--; show(); };
  $('#send').onclick = async () => {
    const b = $('#send'), t = A.text.trim(); b.disabled = true; $('#back').disabled = true; b.textContent = 'Sending…'; stored = await ready();
    if (stored) {
      if (!voted) for (const s of STEPS) window.track(`office hour · ${s.key}: ${A[s.key]}`);
      if (t) window.track('office hour · question', { ...chunks(t), name: A.name.trim() || 'anonymous' });
      voted = true; try { localStorage.setItem(KEY, JSON.stringify({ coming: A.coming })); } catch {}
      launch();
    }
    done(t);
  };
}
function done(sent) {
  const c = A.coming, fail = !stored;
  put(`<h1>${fail ? 'That did not go through' : sent ? 'Question sent' : c === 'no' ? 'Votes sent. We will miss you' : 'Votes sent. See you Friday'}</h1><p>${fail ? 'An ad blocker or a weak connection stopped it. Turn the blocker off and try again, or send your question by email.' : sent ? 'We will solve it at the office hour, right after Problem set 12.' : 'We are doing Problem set 12. What a surprise.'}</p>
    ${fail ? `<button class="btn go" id="again" style="width:100%">Try again</button><a class="btn" target="_blank" rel="noopener" href="${esc(gmail())}">Send it in Gmail</a>` : ''}${ticket}
    ${fail ? '' : '<button class="btn" id="more" style="width:100%">Ask another question</button>'}${c === 'no' ? '' : `<a class="btn" target="_blank" rel="noopener" href="${calendar()}">Add it to Google Calendar</a>`}${Date.now() < new Date(EVENT.start) ? '' : '<a class="btn" href="../ch12/#22">Practice Problem set 12</a>'}`);
  fan([P, L, S, T, G], -1);
  if (fail) $('#again').onclick = () => (sent || !voted ? last() : done()); else { A.text = ''; $('#more').onclick = last; }
}

// ---------- countdown ----------
function tick() {
  const ms = new Date(EVENT.start) - Date.now(), m = Math.floor(ms / 6e4);
  $('#count').textContent = ms > 0 ? `in ${m >= 1440 ? Math.floor(m / 1440) + 'd ' : ''}${Math.floor(m / 60) % 24}h ${m % 60}m` : Date.now() < new Date(EVENT.end) ? 'happening now' : 'finished';
}
tick(); setInterval(tick, 15000);

// ---------- the prism: one beam in, one coloured beam per answer ----------
let fan = () => {}, pick = () => {}, launch = () => {};
try {
  const r = new THREE.WebGLRenderer({ canvas: $('#sky'), antialias: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 400); sc.background = new THREE.Color('#060913');
  sc.add(new THREE.HemisphereLight('#dbeafe', '#312e81', 1.6)); const sun = new THREE.DirectionalLight('#fff', 2.2); sun.position.set(5, 9, 10); sc.add(sun);
  const n = 700, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(Math.random() - 0.5) * 160, (Math.random() - 0.5) * 110, -20 - Math.random() * 90], i * 3);
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3)), new THREE.PointsMaterial({ color: '#b9c8ee', size: 0.22 })); sc.add(stars);
  const g = new THREE.Group(); sc.add(g); const prism = prismMesh(1.7, 1.5); prism.position.set(-0.8, 0, 0); g.add(prism);
  const white = beam('#ffffff', 1).ends(V(-6, -0.6), V(-1.5, 0)); g.add(white);
  const rays = Array.from({ length: 5 }, () => { const b = beam('#ffffff', 1), p = pawn('#ffffff', 0.85); g.add(b, p); return { b, p, o: 0, to: 0, y: 0, grow: 0 }; });
  let warp = 0;
  fan = (cols, on) => { rays.forEach((x, i) => { x.to = i < cols.length ? 1 : 0; if (!x.to) return; x.b.color(cols[i]); x.p.tint(cols[i]); x.y = cols.length > 1 ? 2.5 - (5 * i) / (cols.length - 1) : 0; x.grow = 0; if (!still) gsap.to(x, { grow: 1, duration: 0.8, delay: i * 0.08 }); else x.grow = 1; }); pick(on); };
  pick = (on) => rays.forEach((x, i) => { x.sel = on < 0 ? 0.75 : i === on ? 1 : 0.22; if (i === on && !still) gsap.fromTo(x, { jump: 1 }, { jump: 0, duration: 0.8, ease: 'bounce.out' }); });
  launch = () => { if (still) return; gsap.fromTo(g.position, { y: g.position.y }, { y: 26, duration: 1.1, ease: 'power3.in', onComplete: () => { g.position.y = -16; gsap.to(g.position, { y: 0, duration: 1.2, ease: 'power3.out' }); } }); warp = 1; gsap.delayedCall(1.6, () => (warp = 0)); };
  const fit = () => {
    const w = innerWidth, h = innerHeight, wide = w >= 1000; r.setSize(w, h); cam.aspect = w / h;
    const top = parseFloat(getComputedStyle(card).paddingTop) || h * 0.41, aw = wide ? w - 520 - w * 0.06 : w, ah = wide ? h : top - 44;
    cam.position.z = Math.max((13.5 * h) / aw, (7.6 * h) / ah) / (2 * Math.tan((20 * Math.PI) / 180));
    if (wide) cam.setViewOffset(w, h, (w - aw) / 2, 0, w, h); else cam.setViewOffset(w, h, 0, h / 2 - (44 + ah / 2), w, h); cam.updateProjectionMatrix();
  };
  // phones fire resize when the address bar or keyboard moves: refit only when the width changes there
  let lw = innerWidth; addEventListener('resize', () => { if (innerWidth === lw && matchMedia('(pointer: coarse)').matches) return; lw = innerWidth; fit(); }); fit(); const ck = new THREE.Clock();
  (function loop() {
    const dt = Math.min(ck.getDelta(), 0.05), t = still ? 0 : ck.elapsedTime; prism.rotation.y = Math.sin(t * 0.5) * 0.35; white.set(1); white.tick(t);
    rays.forEach((x, i) => { x.o += ((x.to ? x.sel ?? 0.75 : 0) - x.o) * Math.min(1, dt * 7); x.b.ends(V(0.1, 0), V(4.4, x.y)).set(x.o, x.grow); x.b.tick(t); x.p.visible = x.o > 0.03 && x.grow > 0.6; x.p.position.set(5, x.y - 0.5 + (x.jump || 0) * 0.9 + Math.sin(t * 1.5 + i) * 0.05, 0); x.p.lit(x.o); });
    for (let i = 0; i < n; i++) { const y = pos[i * 3 + 1] - dt * (0.4 + warp * 130); pos[i * 3 + 1] = still ? pos[i * 3 + 1] : y < -55 ? y + 110 : y; } stars.geometry.attributes.position.needsUpdate = true;
    r.render(sc, cam); requestAnimationFrame(loop);
  })();
} catch (e) { $('#sky').remove(); }

if (Date.now() > new Date(EVENT.end)) { put(`<h1>This office hour is over</h1><p>You can still ask me by email.</p><a class="btn go" target="_blank" rel="noopener" href="${esc(gmail())}">Ask in Gmail</a><a class="btn" href="../ch12/">Open Chapter 12</a>`); fan([P, L, S, T, G], -1); }
else if (saved) { A.coming = saved.coming; done(); $('h1').textContent = 'You already voted'; $('p').textContent = 'You can still add a question.'; } else show();
