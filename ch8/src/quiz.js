// Students' phone page: one question at a time, instant feedback, progress kept on this device.
import { QUIZ, fig4SVG } from './quiz-data.js';
{
const KEY = 'ext-quiz-v1', L = 'ABCD';
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let st = {i: 0, ans: {}};
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.ans) st = s; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} };
let pick = null;
const nOk = () => QUIZ.filter(q => st.ans[q.id]?.ok).length;
const done = () => QUIZ.every(q => st.ans[q.id]);

function dots() {
  $('dots').innerHTML = QUIZ.map((q, i) => { const a = st.ans[q.id];
    return `<button class="dot ${a ? (a.ok ? 'ok' : 'no') : ''} ${i === st.i ? 'cur' : ''}" data-i="${i}" aria-label="Question ${i + 1}${a ? (a.ok ? ', correct' : ', wrong') : ''}"></button>`; }).join('');
  $('score').textContent = `${nOk()} / ${QUIZ.length} correct`;
  document.querySelectorAll('.dot').forEach(d => d.onclick = () => { st.i = +d.dataset.i; pick = null; save(); render(); });
}

function render() {
  dots();
  if (st.i >= QUIZ.length) return final();
  const q = QUIZ[st.i], a = st.ans[q.id];
  let h = `<div class="card"><div class="src">Question ${st.i + 1} of ${QUIZ.length} · ${esc(q.src)}</div>`;
  if (q.context) h += `<div class="ctx">${esc(q.context)}</div>`;
  if (q.fig) h += `<div class="fig">${fig4SVG({dwl: a && q.id === 'q7', floor: a && q.id === 'q8'})}</div><div class="src">Figure 4 (redrawn from the practice final)</div>`;
  h += `<div class="q">${esc(q.text)}</div>`;
  if (q.type === 'mc') {
    h += q.options.map((o, k) => { let c = '';
      if (a) c = k === q.answer ? 'right' : k === a.val ? 'wrong' : ''; else if (pick === k) c = 'sel';
      return `<button class="opt ${c}" data-k="${k}" ${a ? 'disabled' : ''}><b>${L[k]}</b><span>${esc(o)}</span></button>`; }).join('');
  } else {
    h += q.fields.map(f => { const v = a ? a.val[f.k] : ''; const c = a ? (Math.abs(parseFloat(String(v).replace(',', '.')) - f.v) < 0.011 ? 'right' : 'wrong') : '';
      return `<label class="f">${esc(f.label)}<input inputmode="decimal" autocomplete="off" data-k="${f.k}" class="${c}" value="${esc(v)}" ${a ? 'disabled' : ''}></label>`; }).join('');
  }
  if (a) {
    const corr = q.type === 'mc' ? `${L[q.answer]}. ${q.options[q.answer]}` : q.fields.map(f => `${f.label} = ${f.v}`).join(', ');
    h += `<div class="fb ${a.ok ? 'ok' : 'no'}"><h2>${a.ok ? 'Correct!' : 'Not quite'}</h2>${a.ok ? '' : `<p><b>Answer:</b> ${esc(corr)}</p>`}<p>${esc(q.explain)}</p></div>`;
    h += `<div class="acts">${st.i ? '<button class="btn" id="back">Back</button>' : ''}<button class="btn pri" id="next">${st.i === QUIZ.length - 1 ? 'See my score' : 'Next question'}</button></div>`;
  } else {
    h += `<div class="acts">${st.i ? '<button class="btn" id="back">Back</button>' : ''}<button class="btn pri" id="check" disabled>Check answer</button></div>`;
  }
  $('view').innerHTML = h + '</div>';
  const chk = $('check');
  const ready = () => { if (!chk) return; chk.disabled = q.type === 'mc' ? pick === null : [...document.querySelectorAll('input[data-k]')].some(i => i.value.trim() === '' || !isFinite(parseFloat(i.value.replace(',', '.')))); };
  document.querySelectorAll('.opt').forEach(b => b.onclick = () => { pick = +b.dataset.k; document.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); ready(); });
  document.querySelectorAll('input[data-k]').forEach(i => { i.oninput = ready; i.onkeydown = e => { if (e.key === 'Enter' && chk && !chk.disabled) chk.click(); }; });
  if (chk) chk.onclick = () => {
    let val, ok;
    if (q.type === 'mc') { val = pick; ok = pick === q.answer; }
    else { val = {}; ok = true; document.querySelectorAll('input[data-k]').forEach(i => { val[i.dataset.k] = i.value.trim(); const f = q.fields.find(f => f.k === i.dataset.k); if (!(Math.abs(parseFloat(i.value.replace(',', '.')) - f.v) < 0.011)) ok = false; }); }
    st.ans[q.id] = {val, ok}; pick = null; save(); render();
  };
  if ($('next')) $('next').onclick = () => { st.i++; save(); render(); scrollTo(0, 0); };
  if ($('back')) $('back').onclick = () => { st.i--; pick = null; save(); render(); scrollTo(0, 0); };
}

function final() {
  const missing = QUIZ.filter(q => !st.ans[q.id]).length;
  let h = `<div class="card"><div class="src">${missing ? `${missing} question${missing > 1 ? 's' : ''} still unanswered` : 'All done!'}</div><div class="big">${nOk()} / ${QUIZ.length}</div>`;
  h += QUIZ.map((q, i) => `<div class="res"><span>${i + 1}. ${esc(q.src.split(' · ')[0])}</span><b style="color:${st.ans[q.id] ? (st.ans[q.id].ok ? 'var(--green)' : 'var(--red)') : 'var(--mut)'}">${st.ans[q.id] ? (st.ans[q.id].ok ? 'Correct' : 'Wrong') : '—'}</b></div>`).join('');
  h += `<div class="acts"><button class="btn" id="review">Review answers</button><button class="btn pri" id="again">Start over</button></div></div>`;
  $('view').innerHTML = h;
  $('review').onclick = () => { st.i = 0; save(); render(); };
  $('again').onclick = () => { st = {i: 0, ans: {}}; save(); render(); };
}
render();
}
