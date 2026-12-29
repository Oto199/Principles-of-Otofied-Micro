// The notepad: left page = words, right page = drawing (on phones the drawing is above the words). Slides are theory slides, slides with several problems, or free pages.
// One click = one row of text and one move of the drawing. Words are written as 'text :: calculation :: small note'. The drawings are in game.js.
import { width } from './game.js?v=13';

const $ = (s, r = document) => r.querySelector(s), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, ctx = { reduced };
const arrow = '<svg class="arr" viewBox="0 0 34 18" aria-label="so"><path d="M2 10 Q15 6 31 9 M23 2 Q27 7 32 9 Q27 12 24 17"/></svg>';
const nb = (h) => h.replace(/½/g, '1/2').replace(/ ([=≈<>≤≥]) (?=[−$\d])/g, '&nbsp;$1&nbsp;').replace(/→/g, arrow);
const words = (h) => { const [t, sum, note] = h.split(' :: '); return nb(`${t}${sum ? `<div class="ca">${sum}</div>` : ''}${note ? `<small>${note}</small>` : ''}`); };

// what each theory slide is about: [title, short text]; where each problem is: id → page index
export const S = {}, AT = {}, NAME = (id) => ({ R: 'Recitation ', E: 'Easy ', M: 'Medium ', H: 'Hard ', Q: 'Quiz ' })[id[0]] + id.slice(1);
export const jump = (ids) => `<div class="use"><span>Use it in:</span>${ids.map((id) => `<button data-go="${AT[id]}" data-item="${id}">${NAME(id)}</button>`).join('')}</div>`;
export const how = (title, steps, ids) => () => `<div class="how"><b>${title}</b><ol>${steps.map((x) => `<li>${x}</li>`).join('')}</ol>${ids ? jump(ids) : ''}</div>`;
export const more = (title, h) => `<details class="more"><summary>${title}</summary>${h}</details>`;

// beats: [[button, text, commands, headline], …]
export const theory = (kicker, title, short, scene, beats, ...html) => ({ sec: 0, kicker, title, short, create() {
  const z = scene(ctx), list = beats.map((b) => [b[2], b[3]]); let k = 0;
  return { art: z.el, html: () => `<div class="say" aria-live="polite">${words(beats[k][1])}</div>${html.map((h) => (typeof h === 'function' ? h() : h)).join('')}`, enter() { k = 0; z.show(list.slice(0, 1), true); },
    foot: () => ({ n: beats.length, k, label: beats[k + 1]?.[0], jump: (i) => { const q = i !== k + 1; k = i; $('.say').innerHTML = words(beats[k][1]); z.show(list.slice(0, k + 1), q); deck.paint(); } }) };
} });

// items: { id, l (tab), q, o (options), a (right one), idea, s: [[text, commands, headline], …], fin: [text, commands, headline], why, th: theory slides, scene }
// Step 0 = the question, 1 = the idea, then one step per click, the last one is the answer. instant: picking an answer opens the whole solution.
export const problems = ({ sec, mark, kicker, title, intro = '', items, instant }) => ({ sec, mark, kicker, title, ids: items.map((x) => x.id), create() {
  const Z = [], st = items.map(() => ({ k: 0, pick: -1 })), art = document.createElement('div'); let i = 0, el = null; art.className = 'seq';
  const rows = items.map((x) => [['', x.idea, 'idea'], ...x.s.map(([t], j) => [j + 1, words(t), '']), ['', `${nb(x.fin[0])}${x.why ? `<p class="why"><u>What does it mean?</u> ${nb(x.why)}</p>` : ''}`, 'fin']]), end = () => rows[i].length;
  const cmds = items.map((x) => [[x.c0 ?? '', x.h0 ?? ''], [x.c0 ?? '', x.h0 ?? ''], ...x.s.map(([, c, h]) => [c, h]), [x.fin[1], x.fin[2]]]);
  const play = (quick) => { const z = (Z[i] ??= items[i].scene(ctx)); if (art.firstChild !== z.el) art.replaceChildren(z.el); z.show(cmds[i].slice(0, st[i].k + 1), quick); };
  const tab = (x, j) => (st[j].pick >= 0 ? (st[j].pick === x.a ? 'ok' : 'no') : st[j].k === rows[j].length ? 'ok' : '');
  function draw(fresh) {
    if (!el) return; const { q, o, a, id, th } = items[i], { k, pick } = st[i], sol = k > 0, story = (intro ? `<p class="ctx">${intro}</p>` : '') + `<p class="q">${q}</p>`, mark = pick < 0 ? '' : pick === a ? ` · you: ${'ABCD'[pick]}, correct` : ` · you: ${'ABCD'[pick]}`;
    const opts = o ? `<div class="opts">${o.map((t, j) => `<button data-o="${j}" class="${pick < 0 ? '' : j === a ? 'ok' : j === pick ? 'no' : 'off'}"${pick >= 0 ? ' disabled' : ''}><b>${'abcd'[j]})</b><span>${t}</span></button>`).join('')}</div>` : '';
    el.innerHTML = `${items.length > 1 ? `<div class="tabs">${items.map((x, j) => `<button data-k="${j}" class="${j === i ? 'on' : ''} ${tab(x, j)}">${x.l}</button>`).join('')}</div>` : ''}<button class="th" data-menu aria-expanded="false" title="Theory for this question">theory?</button>
      <div class="thm" hidden>${th.map((n) => (AT['T' + n] == null ? `<a href="../../ch13/#${n + 1}">${S[n][0]} <i>${S[n][1]}</i></a>` : `<button data-go="${AT['T' + n]}" data-back="${id}">${S[n][0]} <i>${S[n][1]}</i></button>`)).join('')}</div>
      ${sol ? `<details class="qd"><summary>The question${mark}</summary>${story}${opts}</details><ol class="stps">${rows[i].slice(0, k).map(([no, h, c], j) => `<li class="${c} ${fresh && j === k - 1 && !reduced ? 'new' : ''}"><i>${no}</i><div>${c === 'idea' ? '<u>The idea:</u> ' : ''}${h}</div></li>`).join('')}</ol>` : story + opts}`;
    el.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => move(+b.dataset.k)));
    el.querySelectorAll('[data-o]').forEach((b) => (b.onclick = () => { st[i].pick = +b.dataset.o; if (instant) st[i].k = end(); draw(); play(); deck.paint(); if (instant) el.scrollTop = 0; }));
    if (sol && fresh) { const l = $('.stps', el).lastElementChild; l.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' }); }
  }
  const set = (k) => { const q = k !== st[i].k + 1; st[i].k = k; draw(true); play(q); deck.paint(); }, move = (j) => { i = j; draw(); if (el) el.scrollTop = 0; play(true); deck.paint(); };
  return { art, html: () => '<div class="pz"></div>', mount(b) { el = $('.pz', b); const j = items.findIndex((x) => x.id === want); want = null; if (j >= 0) i = j; draw(); }, enter: () => play(true), score: () => [st.filter((x, j) => x.pick === items[j].a).length, items.length],
    foot() { const k = st[i].k, e = end(), nx = items[i + 1], go = nx ? nx.next ?? `Problem ${nx.l}` : null; return { n: e + 1, k, jump: set, label: k === 0 ? (instant ? 'Show solution' : 'The idea') : k === 1 ? 'Solve it' : k < e - 1 ? 'Next step' : k < e ? 'The answer' : go, act: k < e ? () => set(instant && !k ? e : k + 1) : nx ? () => move(i + 1) : null }; } };
} });

// ---------- the engine ----------
let bar, want = null; export const deck = {};
export function startDeck(defs, sections, { hash = true, theory = [] } = {}) {
  const N = defs.length, P = defs.map(() => null), left = $('#left'), body = $('#body'), foot = $('#foot'), right = $('#right'), ix = $('#index'); let cur = -1;
  theory.forEach((d, i) => (S[i + 1] = [d.title, d.short])); let t = 0; defs.forEach((d, i) => { d.ids?.forEach((id) => (AT[id] = i)); if (d.short) { AT['T' + ++t] = i; S[t] = [d.title, d.short]; } });
  ix.innerHTML = `<div class="ix"><header><b>Go to</b><button data-close aria-label="Close">close</button></header>${sections.map((s, k) => `<h4>${s}</h4><div class="ixl">${defs.map((d, i) => (d.sec === k ? `<button data-go="${i}">${d.title}</button>${d.ids?.length > 1 && !/^R/.test(d.ids[0]) ? `<p>${d.ids.map((id) => `<button data-go="${i}" data-item="${id}">${id.slice(1)}</button>`).join('')}</p>` : ''}` : '')).join('')}</div>`).join('')}</div>`;
  const close = () => ix.classList.remove('on');
  function turn(dir) { // the old page flips over the rings
    if (reduced || cur < 0) return; const w = innerWidth >= 900, src = w ? (dir > 0 ? right : left) : $('#pad'), c = src.cloneNode(true); c.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id')); c.removeAttribute('id'); c.inert = true; c.className = `${src.className} flip ${w ? (src === right ? 'pr' : 'pl') : 'pp'}`; $('#book').append(c);
    c.animate(w ? [{ transform: 'rotateY(0)' }, { transform: `rotateY(${dir > 0 ? -92 : 92}deg)` }] : [{ transform: 'rotateX(0)' }, { transform: 'rotateX(92deg)' }], { duration: 420, easing: 'ease-in' }).onfinish = () => c.remove(); }
  function go(i) {
    i = Math.max(0, Math.min(N - 1, i)); if (i === cur) return; const d = defs[i], pg = (P[i] ??= d.create()); turn(i > cur ? 1 : -1); P[cur]?.leave?.(); cur = i; window.trackStep?.(i + 1, d.title);
    if (!back || want == null && !came) { bar?.remove(); } came = false; back = null;
    body.innerHTML = `<div class="kick">${d.kicker ?? ''}</div><h1>${d.title}</h1>${pg.html()}`; body.scrollTop = 0; right.classList.toggle('cover', !!pg.cover); right.replaceChildren(pg.art); $('#pad').classList.toggle('plain', !!pg.plain); pg.mount?.(body); pg.enter?.(); if (hash) history.replaceState(null, '', '#' + (i + 1));
    $('#count').textContent = `${i + 1} / ${N}`; $('#prev').disabled = !i; $('#next').disabled = i === N - 1; paint();
  }
  function paint() { const f = P[cur].foot?.() ?? {}, last = cur === N - 1, lab = f.label ?? (last ? null : 'Turn the page'); foot.innerHTML = `<div class="pips">${f.n > 1 ? Array.from({ length: f.n }, (_, i) => `<button data-b="${i}" class="${i <= f.k ? 'was' : ''}" aria-label="Step ${i + 1}"></button>`).join('') : ''}</div>${lab ? `<button id="play" class="${f.label ? '' : 'turn'}">${lab}</button>` : ''}`; foot.querySelectorAll('[data-b]').forEach((b) => (b.onclick = () => f.jump(+b.dataset.b))); const p = $('#play'); if (p) p.onclick = space; }
  function space() { const f = P[cur].foot?.() ?? {}; if (f.act) f.act(); else if (f.label) f.jump(f.k + 1); else go(cur + 1); }
  let back = null, came = false;
  document.addEventListener('click', (e) => { const x = e.target.closest('[data-go]'), m = e.target.closest('[data-menu]'), b = e.target.closest('[data-back]');
    if (m) { const y = m.nextElementSibling; y.hidden = !y.hidden; m.setAttribute('aria-expanded', !y.hidden); }
    if (x) { want = x.dataset.item ?? null; const to = +x.dataset.go, id = b?.dataset.back; close(); if (id) { came = true; back = id; } if (to === cur && want) { P[cur].mount(body); P[cur].enter(); paint(); } else go(to); if (id) { bar ??= document.createElement('button'); bar.id = 'backq'; bar.dataset.go = AT[id]; bar.dataset.item = id; bar.innerHTML = `Back to ${NAME(id)}`; left.prepend(bar); } }
    else if (e.target.closest('[data-close]') || e.target === ix) close(); });
  $('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1); $('#open').onclick = () => ix.classList.toggle('on'); const fs = $('#full'); if (fs) fs.onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; if (k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); go(cur + 1); } else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); go(cur - 1); } else if (k === ' ') { e.preventDefault(); if (!ix.classList.contains('on')) space(); } else if (k === 'Escape') close(); else if (/^g$/i.test(k)) $('#open').click(); else if (/^f$/i.test(k)) fs?.click(); else if (/^[a-d]$/i.test(k)) body.querySelectorAll('.pz > .opts [data-o]')[k.toLowerCase().charCodeAt(0) - 97]?.click(); }, true);
  addEventListener('keyup', (e) => { if (e.key === ' ' && e.target.tagName === 'BUTTON') e.preventDefault(); }, true); if (hash) addEventListener('hashchange', () => go((parseInt(location.hash.slice(1), 10) || 1) - 1));
  let x0 = null; right.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true }); right.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) go(cur + (d < 0 ? 1 : -1)); }, { passive: true });
  Object.assign(deck, { paint, go, space, P, defs }); Object.defineProperty(deck, 'cur', { get: () => cur }); window.__app = deck;
  Promise.all([document.fonts.load('40px Patrick'), document.fonts.load('40px Gochi')]).finally(() => { width('0', 40); go(hash ? (parseInt(location.hash.slice(1), 10) || 1) - 1 : 0); });
}
