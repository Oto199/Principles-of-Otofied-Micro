// The phone page: answer all questions first, then see the solutions. Nothing is sent anywhere; answers stay on the phone so a refresh keeps them.
import { QUIZ, graph, row, rows } from './questions.js';
const KEY = 'quiz:summary-12', app = document.getElementById('app'), n = QUIZ.length, L = 'ABCD';
let S = { at: 'start', k: 0, a: [] }; try { S = JSON.parse(localStorage.getItem(KEY)) ?? S; } catch {}
const right = (i) => S.a[i] === QUIZ[i].a;
const pips = (done) => `<div class="pips" role="img" aria-label="Question ${S.k + 1} of ${n}">${QUIZ.map((_, i) => `<i class="${done ? (right(i) ? 'ok' : 'no') : i <= S.k ? 'on' : ''}"></i>`).join('')}</div>`;
const bar = (h) => `<div class="bar"><div>${h}</div></div>`;
const V = {
  start: () => `<div class="start in"><h1>Summary quiz</h1><p>${n} questions. Everyone has the same ones, in the same order. Take paper and a pen.</p><p>The solutions open when you finish. Your answers are not collected.</p></div>${bar('<button class="go" data-to="ask">Start</button>')}`,
  ask() { const Q = QUIZ[S.k], p = S.a[S.k]; return `${pips()}<div class="in">${Q.ctx ? `<p class="ctx">${Q.ctx}</p>` : ''}${graph(Q.fig)}<p class="q"><b>${S.k + 1}.</b> ${Q.q}</p><div class="opts">${Q.o.map((o, i) => `<button data-pick="${i}" aria-pressed="${p === i}" class="${p === i ? 'on' : ''}"><b>${L[i]}</b><span>${o}</span></button>`).join('')}</div></div>${bar(`${S.k ? '<button class="alt" data-go="-1">Back</button>' : ''}<button class="go" data-go="1">${p == null ? 'Skip' : S.k === n - 1 ? 'Finish' : 'Next'}</button>`)}`; },
  check() { const m = QUIZ.map((_, i) => i).filter((i) => S.a[i] == null); return `<div class="start in"><h1>Ready to see the solutions?</h1><p>${m.length ? `Not answered yet: ${m.map((i) => i + 1).join(', ')}.` : 'You answered every question.'} You cannot change your answers after this.</p></div>${bar('<button class="alt" data-to="ask">Go back</button><button class="go" data-to="end">Show solutions</button>')}`; },
  end: () => `<div class="in"><p class="score">${QUIZ.filter((_, i) => right(i)).length} / ${n}</p><h1>Tap a question to see its solution</h1><div class="list">${QUIZ.map((Q, i) => `<button data-sol="${i}" class="${right(i) ? 'ok' : 'no'}"><i>${right(i) ? '✓' : '✗'}</i><span>${i + 1}. ${Q.q}</span><span>›</span></button>`).join('')}</div></div>${bar('<button class="alt" data-again>Try again</button><button class="go" data-sol="0">Solution 1</button>')}`,
  sol() { const Q = QUIZ[S.k], p = S.a[S.k], r = rows(Q); return `${pips(true)}<div class="in">${Q.ctx ? `<p class="ctx">${Q.ctx}</p>` : ''}<p class="q"><b>${S.k + 1}.</b> ${Q.q}</p><div class="opts">${Q.o.map((o, i) => `<div class="${i === Q.a ? 'ok' : i === p ? 'no' : 'off'}"><b>${L[i]}</b><span>${o}${i === p ? ' (your answer)' : ''}</span></div>`).join('')}</div>${graph(Q.fig, r.flatMap((x) => x[3]))}<ol class="steps">${r.map(row).join('')}</ol><p><a href="../ch12/#${Q.th}">Open the theory slide</a></p></div>${bar(`<button class="alt" data-to="end">All</button><button class="go" ${S.k < n - 1 ? `data-sol="${S.k + 1}">Solution ${S.k + 2}` : 'data-to="end">Done'}</button>`)}`; },
};
function draw(top = true) { app.innerHTML = V[S.at](); if (!top) app.querySelector('.in')?.classList.remove('in'); if (top) scrollTo(0, 0); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
app.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.pick) { S.a[S.k] = +d.pick; return draw(false); }
  if (d.go) { S.k += +d.go; if (S.k >= n) { S.k = n - 1; S.at = 'check'; } }
  if (d.sol) { S.k = +d.sol; S.at = 'sol'; } if (d.to) S.at = d.to; if ('again' in d) S = { at: 'start', k: 0, a: [] };
  draw();
});
draw();
