// The projector page: QR code and timer, then every solution one step at a time (Space or →, ← goes back).
import { QUIZ, graph, row, rows } from './questions.js';
const URL_ = 'https://microbyoto.me/quiz/', app = document.getElementById('app'), bar = document.querySelector('.bar'), L = 'ABCD';
const qr = qrcode(0, 'M'); qr.addData(URL_); qr.make(); const QR = qr.createSvgTag({ cellSize: 8, margin: 16, scalable: true });
let k = -1, s = 0, mins = 10, end = 0, left = 0;
const mmss = (t) => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`, secs = () => (end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : left || mins * 60);
const btn = (h, act, c = 'alt') => `<button class="${c}" data-act="${act}">${h}</button>`;
function tick() { const c = document.querySelector('.clock'), t = secs(); if (!c) return; c.textContent = end && !t ? 'Time!' : mmss(t); c.classList.toggle('low', !!end && t <= 60); }
function draw() {
  if (k < 0) {
    app.innerHTML = `<div class="lobby"><div class="qr">${QR}</div><div><h1>Summary quiz</h1><p class="url">microbyoto.me/quiz</p><p>${QUIZ.length} questions. Solve them on paper, answer on your phone.</p><div class="clock" role="timer"></div><div class="mins">${end ? btn('Pause', 'pause') + btn('+1 minute', 'plus') : btn(left ? 'Continue' : 'Start the timer', 'run', 'go') + (left ? btn('Reset', 'reset') : btn('−', 'less') + btn('+', 'more'))}</div></div></div>`;
    bar.innerHTML = `<span>by Otar Kantidze</span>${btn('Go through the solutions →', 'next', 'go')}`; return tick();
  }
  const Q = QUIZ[k], r = rows(Q), f = r.findIndex((x) => x[0] === 'fin'), shown = r.slice(0, s), solved = s > f;
  app.innerHTML = `<div class="work"><div>${Q.ctx ? `<p class="ctx">${Q.ctx}</p>` : ''}${graph(Q.fig, shown.flatMap((x) => x[3]))}</div><div><p class="q"><b>${k + 1}.</b> ${Q.q}</p><div class="opts">${Q.o.map((o, i) => `<div class="${solved ? (i === Q.a ? 'ok' : 'off') : ''}"><b>${L[i]}</b><span>${o}</span></div>`).join('')}</div><ol class="steps">${shown.map(row).join('')}</ol></div></div>`;
  const l = app.querySelector('.steps li:last-child'); if (l) { l.classList.add('new'); l.scrollIntoView({ block: 'nearest' }); }
  bar.innerHTML = `<span>Question ${k + 1} of ${QUIZ.length}</span>${btn('QR code', 'home')}${btn('←', 'back')}${btn(s < r.length ? (s ? 'Next step' : 'Solve it') : k < QUIZ.length - 1 ? `Question ${k + 2} →` : 'Finish', 'next', 'go')}`;
}
const act = {
  next() { if (k < 0) { k = 0; s = 0; } else if (s < rows(QUIZ[k]).length) s++; else if (k < QUIZ.length - 1) { k++; s = 0; } else k = -1; },
  back() { if (k < 0) return; if (s) s--; else { k--; s = k < 0 ? 0 : rows(QUIZ[k]).length; } },
  home() { k = -1; }, run() { end = Date.now() + secs() * 1000; left = 0; }, pause() { left = secs(); end = 0; }, plus() { end = Math.max(end, Date.now()) + 60000; }, reset() { left = 0; }, less() { mins = Math.max(1, mins - 1); }, more() { mins++; },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-act]'); if (b) { act[b.dataset.act](); draw(); } });
document.addEventListener('keydown', (e) => { const a = { ' ': 'next', ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'back', PageUp: 'back' }[e.key]; if (!a || (k < 0 && e.key === ' ')) return; e.preventDefault(); act[a](); draw(); });
setInterval(tick, 250); draw();
