// The student page: pick an answer (or tap "Show solution") and the worked solution opens at once. Nothing is sent anywhere; answers stay on the phone so a refresh keeps them.
import { QUIZ, graph, row, rows } from './questions.js';
const KEY = 'quiz:summary-12', app = document.getElementById('app'), n = QUIZ.length, L = 'ABCD', fresh = () => ({ at: 'ask', k: 0, a: [], seen: [] });
let S = fresh(); try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.a)) S = { at: o.at === 'end' ? 'end' : 'ask', k: Math.min(n - 1, Math.max(0, o.k | 0)), a: o.a, seen: o.seen ?? [] }; } catch {}
const state = (i) => (S.a[i] == null ? '' : S.a[i] === QUIZ[i].a ? 'ok' : 'no'), open = (i) => S.a[i] != null || S.seen[i];
const bar = (h) => `<div class="bar"><div>${h}</div></div>`;
const nav = () => `<nav class="nums" aria-label="Questions">${QUIZ.map((_, i) => `<button data-q="${i}" class="${state(i)}"${i === S.k ? ' aria-current="true"' : ''} aria-label="Question ${i + 1}">${i + 1}</button>`).join('')}</nav>`;
const V = {
  ask() {
    const Q = QUIZ[S.k], p = S.a[S.k], o = open(S.k), r = o ? rows(Q) : [];
    return `${nav()}<div class="in">${Q.ctx ? `<p class="ctx">${Q.ctx}</p>` : ''}${graph(Q.fig, r.flatMap((x) => x[3]))}<p class="q"><b>${S.k + 1}.</b> ${Q.q}</p><div class="opts">${Q.o.map((t, i) => (o ? `<div class="${i === Q.a ? 'ok' : i === p ? 'no' : 'off'}"><b>${L[i]}</b><span>${t}${i === p ? ' (your answer)' : ''}</span></div>` : `<button data-pick="${i}"><b>${L[i]}</b><span>${t}</span></button>`)).join('')}</div>${o ? `<ol class="steps">${r.map(row).join('')}</ol><p><a href="../ch12/#${Q.th}">Open the theory slide</a></p>` : ''}</div>${bar(`${S.k ? '<button class="alt" data-q="' + (S.k - 1) + '">Back</button>' : ''}${o ? '' : '<button class="alt" data-see>Show solution</button>'}<button class="go" ${S.k < n - 1 ? `data-q="${S.k + 1}">Next` : 'data-end>Results'}</button>`)}`;
  },
  end: () => `<div class="in"><p class="score">${QUIZ.filter((_, i) => state(i) === 'ok').length} / ${n}</p><h1>Tap a question to see its solution</h1><div class="list">${QUIZ.map((Q, i) => `<button data-see="${i}" class="${state(i)}"><i>${{ ok: '✓', no: '✗' }[state(i)] ?? '–'}</i><span>${i + 1}. ${Q.q}</span><span>›</span></button>`).join('')}</div></div>${bar('<button class="go" data-again>Try again</button>')}`,
};
function draw(top = true) { app.innerHTML = V[S.at](); if (top) scrollTo(0, 0); else app.querySelector('.in')?.classList.remove('in'); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} }
app.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, stay = 'pick' in d || d.see === '';
  if ('pick' in d) S.a[S.k] = +d.pick;
  if ('see' in d) { if (d.see) S.k = +d.see; S.at = 'ask'; S.seen[S.k] = true; }
  if (d.q) { S.k = +d.q; S.at = 'ask'; } if ('end' in d) S.at = 'end'; if ('again' in d) S = fresh();
  draw(!stay);
  if (stay) app.querySelector('.opts').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
draw();
