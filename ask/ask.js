// The last office hour: a note passed around in class, on a hand-drawn notepad. For another office hour edit EVENT and STEPS, and give EVENT.id and EVENT.tag new values.
import rough from './vendor/rough.esm.js';
import { deskArt, doodle, SCENES } from './doodles.js?v=5';

// tag: the start of every event name in the statistics. end: when the page closes (never shown). calEnd: the length of the calendar entry.
const EVENT = { id: 'last-dec29', tag: 'last office hour', topic: 'Oligopoly and game theory', start: '2026-12-29T17:30:00+04:00', end: '2026-12-29T20:00:00+04:00', calEnd: '2026-12-29T18:30:00+04:00', where: '5.1' };
const ticket = `<div class="sticky"><b>Tuesday, 29 December</b><span>starts at 17:30, Room 5.1</span></div>`;
// options: [value stored in the statistics, text, red-pen comment after the click, payoffs]
const STEPS = [
  { key: 'coming', h: 'Will you come?', p: `${ticket}<div class="mhead"><span>What you get if your friend…</span><i>comes</i><i>stays home</i></div>`, o: [
    ['yes', 'I come', '10 beats 2 and 8 beats 1. A <b>dominant strategy</b>!', ['10', '8']],
    ['no', 'I stay home', 'A <b>dominated strategy</b>, but I understand.', ['2', '1']],
    ['idk', 'I don’t know yet', 'Aha, a <b>mixed strategy</b>.', ['?', '?']]] },
  { key: 'focus', h: 'Two chapters, one hour', p: 'What should we spend it on?', o: [
    ['oligopoly', 'Oligopoly', 'A few big firms, all watching each other.'], ['game theory', 'Game theory', 'I think that you think that I think…'], ['both', 'Both', 'Good, because it is one story: firms are players.']] },
  { key: 'mode', h: 'What should we do?', p: 'Circle what would help you most.', o: [
    ['theory', 'Explain the theory', 'Slowly, from the beginning.'], ['problems', 'Solve problems', 'Step by step, on the board.'], ['game', 'Play a real game', 'You against each other. Then we explain what happened.']] },
  { key: 'length', h: 'How long should it be?', p: 'We start at 17:30.', o: [
    ['less than 1 hour', 'Less than 1 hour', 'Diminishing returns, I understand.'], ['1 hour', '1 hour', 'The classic.'], ['more than 1 hour', 'More than 1 hour', 'Careful, I might accept.'], ['until MB = MC', 'Until MB = MC', 'The only correct answer.']] },
  // bluffing pays when p·1 − (1 − p)·2 > −1, so when the friend folds with probability p > 1/3
  { key: 'bura', h: 'One hand of Bura', p: 'You have terrible cards, but your friend <b>does not know</b>. Do you say “Davi!”?', extra: '<ul class="rules"><li>You say it, your friend folds: <b>+1</b></li><li>You say it, your friend accepts: <b>−2</b></li><li>You stay quiet and lose the hand: <b>−1</b></li></ul>', o: [
    ['bluff', '“Davi!”', ''], ['quiet', 'Stay quiet', '']] },
];
const A = {}, N = STEPS.length + 1, $ = (s) => document.querySelector(s), card = $('#card'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, gsap = window.gsap;
const mail = ['otar.kantidze', 'iset.ge'].join('@'), KEY = 'ask:' + EVENT.id;
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let saved = null; try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
let k = 0, voted = !!saved, stored = true;

const letter = () => { const t = (A.text || '').trim(), n = (A.name || '').trim(); return { su: 'Last office hour, December 29: my question', body: `Hi Oto,\n\n${t}${n ? `\n\n${n}` : ''}` }; };
const gmail = () => { const m = letter(); return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(mail)}&su=${encodeURIComponent(m.su)}&body=${encodeURIComponent(m.body)}`; };
const stamp = (d) => new Date(d).toISOString().replace(/[-:]|\.\d+/g, '');
const calendar = () => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Last office hour in Principles of Micro - Otar Kantidze')}&dates=${stamp(EVENT.start)}/${stamp(EVENT.calEnd)}&location=${encodeURIComponent('Room ' + EVENT.where)}&details=${encodeURIComponent(EVENT.topic)}`;


// a new sheet; the old one flips over the rings of the notepad
function put(html, how = 'flip') {
  const old = card.firstElementChild, page = document.createElement('div'); page.className = 'page'; page.innerHTML = html;
  if (old && !still && how === 'flip') {
    const c = old.cloneNode(true); c.classList.add('leaving'); c.setAttribute('aria-hidden', 'true'); c.inert = true; c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); card.append(c);
    gsap.to(c, { rotationX: 96, transformPerspective: 1100, transformOrigin: '50% 0%', duration: 0.55, ease: 'power2.in', onComplete: () => c.remove() });
  }
  if (old) old.replaceWith(page); else card.append(page);
  if (!still && how === 'drop') gsap.from(page, { y: -innerHeight, rotation: -7, duration: 0.8, ease: 'power3.out' });
  scrollTo(0, 0);
}
const num = () => `<div class="num">page ${k + 1} of ${N}</div>`;
const art = (name) => { const b = $('#art'); if (b) b.replaceChildren(doodle(SCENES[name], still)); };
// the pen: a circle that draws itself around the chosen answer
function circle(b) {
  b.querySelector('.pen')?.remove(); const w = b.offsetWidth, h = b.offsetHeight, s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('class', 'pen'); s.setAttribute('viewBox', `0 0 ${w} ${h}`); s.setAttribute('aria-hidden', 'true');
  const r = 26, e = 5, d = `M${r} ${e} Q${w / 2} ${e - 4} ${w - r} ${e} Q${w - 2} ${e} ${w - 4} ${h / 2} Q${w - 2} ${h - 4} ${w - r} ${h - 4} Q${w / 2} ${h + 1} ${r} ${h - 5} Q3 ${h - 4} 4 ${h / 2} Q3 ${e} ${r + 22} ${e - 2}`;
  s.append(rough.svg(s).path(d, { stroke: '#e0352b', strokeWidth: 2.6, roughness: 1.3, bowing: 1, seed: 7 })); b.append(s);
  if (!still) s.querySelectorAll('path').forEach((p) => { const l = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 0.5, ease: 'power1.inOut' }); });
}

function show(how) {
  const s = STEPS[k]; if (!s) return last();
  put(`${num()}<h1>${s.h}</h1>${s.p[0] === '<' ? s.p : `<p>${s.p}</p>`}${s.extra || ''}<div class="opts ${s.key}">${s.o.map((o, i) => `<button data-i="${i}"><span class="tx"><i>${'abcd'[i]})</i> ${o[1]}</span>${(o[3] || []).map((x) => `<em>${x}</em>`).join('')}${o[2] ? `<small class="say" hidden>${o[2]}</small>` : ''}</button>`).join('')}</div>
    <div id="art" aria-hidden="true"></div><div class="row">${k ? '<button id="back">Back</button>' : ''}<button class="go" id="next">Turn the page</button></div>`, how);
  const mark = (i) => {
    card.querySelectorAll('.page:not(.leaving) [data-i]').forEach((x, j) => { x.classList.toggle('on', i === j); x.setAttribute('aria-pressed', i === j); const c = x.querySelector('.say'); if (c) c.hidden = i !== j; if (i !== j) x.querySelector('.pen')?.remove(); else circle(x); });
    $('#next').disabled = i < 0; art(i < 0 ? s.key : `${s.key} ${s.o[i][0]}`);
  };
  mark(s.o.findIndex((o) => o[0] === A[s.key]));
  card.querySelectorAll('.page:not(.leaving) [data-i]').forEach((b) => (b.onclick = () => { A[s.key] = s.o[+b.dataset.i][0]; mark(+b.dataset.i); }));
  $('#next').onclick = () => { k++; show(); }; if (k) $('#back').onclick = () => { k--; show(); };
}
// one event per question; Umami keeps at most 500 characters per field, so long questions are split into parts
const chunks = (t) => Object.fromEntries((t.match(/[\s\S]{1,450}/g) || []).map((x, i) => [i ? `question ${i + 1}` : 'question', x]));
// the statistics script can be blocked by an ad blocker: wait for it a little, and tell the student if it is missing
const ready = async () => { for (let i = 0; i < 12 && !window.umami; i++) await new Promise((f) => setTimeout(f, 250)); return !!window.umami; };
function last() {
  put(`${voted ? '' : num()}<h1>${voted ? 'One more question?' : 'Write me something'}</h1><p>A question or a problem you want me to solve on Tuesday.${voted ? '' : ' You can also leave it empty.'}</p>
    <label>Your question<textarea id="text" maxlength="1800" placeholder="For example: why do cartels fall apart?">${esc(A.text || '')}</textarea></label><label>Your name (optional)<input id="name" maxlength="80" autocomplete="name" value="${esc(A.name || '')}"></label>
    <div id="art" aria-hidden="true"></div><div class="row"><button id="back">Back</button><button class="go" id="send">${voted ? 'Send it to Oto' : 'Throw it to Oto'}</button></div><p class="quiet">Only Oto reads this note. You can also <a class="lnk" id="now" target="_blank" rel="noopener">ask me in Gmail</a>.</p>`);
  art('write');
  const f = () => { A.text = $('#text').value; A.name = $('#name').value; $('#now').href = gmail(); if (voted) $('#send').disabled = !A.text.trim(); }; f(); $('#text').oninput = $('#name').oninput = f;
  $('#back').onclick = () => { if (voted) { A.text = ''; stored = true; return done(); } k--; show(); };
  $('#send').onclick = async () => {
    const b = $('#send'), t = A.text.trim(); b.disabled = true; $('#back').disabled = true; b.textContent = 'Sending…'; stored = await ready();
    if (stored) {
      if (!voted) for (const s of STEPS) window.track(`${EVENT.tag} · ${s.key}: ${A[s.key]}`);
      if (t) window.track(`${EVENT.tag} · question`, { ...chunks(t), name: A.name.trim() || 'anonymous' });
      voted = true; try { localStorage.setItem(KEY, JSON.stringify({ coming: A.coming, bura: A.bura })); } catch {}
      await fly();
    }
    done(t, stored ? 'drop' : 'flip');
  };
}
// the page becomes a paper plane and flies away
async function fly() {
  if (still) return; const p = card.firstElementChild, x = $('#plane'); x.replaceChildren(doodle(SCENES.plane, true)); scrollTo({ top: 0 });
  await gsap.timeline().to(p, { scaleY: 0.5, rotation: 4, duration: 0.3, ease: 'power2.in' }).to(p, { scale: 0.12, rotation: -20, opacity: 0, duration: 0.35, ease: 'power2.in' })
    .fromTo(x, { opacity: 0, scale: 0.4, x: 0, y: 0, rotation: 10 }, { opacity: 1, scale: 1, duration: 0.25 }, '-=.15')
    .to(x, { x: -innerWidth * 0.16, y: 50, rotation: 22, duration: 0.45, ease: 'power1.inOut' }).to(x, { x: innerWidth * 0.75, y: -innerHeight * 0.8, rotation: -24, duration: 0.95, ease: 'power2.in' }).set(x, { opacity: 0 });
}
function done(sent, how) {
  const c = A.coming, fail = !stored, bluff = A.bura === 'bluff';
  const about = sent ? 'Your question landed on my desk.' : bluff ? 'You said “Davi!” with terrible cards. Respect. It pays off if your friend folds more than 1 time in 3.' : 'You stayed quiet and lost 1 point. A bluff is better if your friend folds more than 1 time in 3.';
  put(`<h1>${fail ? 'The plane did not arrive' : c === 'no' ? 'Got it. I will miss you' : c === 'idk' ? 'Got it. I hope you can come' : 'Got it. See you on Tuesday'}</h1><p>${fail ? 'An ad blocker or a weak connection stopped it. Turn the blocker off and try again, or send your question by email.' : about}</p>
    ${fail || sent ? '' : '<p>On Tuesday we will see how many of you bluff.</p>'}${ticket}<div id="art" aria-hidden="true"></div>
    ${fail ? `<button class="btn go" id="again">Try again</button><a class="btn" target="_blank" rel="noopener" href="${esc(gmail())}">Send it in Gmail</a>` : `${c === 'no' ? '' : `<a class="btn go" target="_blank" rel="noopener" href="${calendar()}">Add it to Google Calendar</a>`}<button class="btn" id="more">Ask another question</button>`}`, how);
  art(fail ? 'crash' : 'bye');
  if (fail) $('#again').onclick = () => (sent || !voted ? last() : done()); else { A.text = ''; $('#more').onclick = last; }
}

// ---------- countdown ----------
function tick() {
  const ms = new Date(EVENT.start) - Date.now(), m = Math.floor(ms / 6e4);
  $('#count').textContent = ms > 0 ? `in ${m >= 1440 ? Math.floor(m / 1440) + 'd ' : ''}${Math.floor(m / 60) % 24}h ${m % 60}m` : Date.now() < new Date(EVENT.end) ? 'happening now' : 'finished';
}
tick(); setInterval(tick, 15000);

deskArt($('#desk'));
// draw the pen circle again when the width changes
let lw = innerWidth; addEventListener('resize', () => { if (innerWidth !== lw) { lw = innerWidth; const b = $('.opts .on'); if (b) circle(b); } });
const start = () => {
  if (Date.now() > new Date(EVENT.end)) { put(`<h1>This was the last page</h1><p>The last office hour is over. Thank you for the whole semester. You can still ask me by email.</p><div id="art" aria-hidden="true"></div><a class="btn go" target="_blank" rel="noopener" href="${esc(gmail())}">Ask in Gmail</a><a class="btn" href="../">Open the chapters</a>`, 'drop'); art('bye'); }
  else if (saved) { A.coming = saved.coming; A.bura = saved.bura; done(); $('h1').textContent = 'I already have your note'; $('.page p').textContent = 'You can still add a question.'; } else show('drop');
};
// wait a moment for the handwriting fonts, so the pen circle fits the text
Promise.race([Promise.all(['20px Gochi', '20px Patrick'].map((f) => document.fonts.load(f))), new Promise((f) => setTimeout(f, 1500))]).catch(() => {}).then(start);
