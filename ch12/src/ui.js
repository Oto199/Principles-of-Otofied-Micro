// Card building blocks shared by the slides: quick questions, the multiple-choice slide and the long-problem slide.
import { gsap } from './kit.js';
import { MCQ } from './mcq.js';
import { clearBack, helpButton, helpMenu } from './links.js?v=6';

// ---------- worked solutions as separate steps ----------
// The wording stays as given: a new line starts at every sentence, unless that would cut through a tag.
const even = (x) => ['b', 'p', 'sub'].every((t) => (x.match(new RegExp(`<${t}[ >]`, 'g')) ?? []).length === (x.match(new RegExp(`</${t}>`, 'g')) ?? []).length);
const lines = (h) => { const a = h.trim().split(/(?<=\.(?:<\/b>)?) (?=[A-Z$<|])/); return a.every(even) ? a : [h]; };
const mark = (h) => h.replace(/[−-]?\$\d+(?:,\d{3})*(?:\.\d+)?/g, '<em class="n">$&</em>');
const row = (h, i, no) => `<li class="stp" style="--i:${i}"><i>${no}</i><div>${h}</div></li>`;
// plain text (multiple choice, quick questions): one step per sentence
export const steps = (h) => { const a = lines(h); return a.length < 2 ? `<div class="one">${mark(h)}</div>` : `<ol class="stps">${a.map((x, i) => row(mark(x), i, i + 1)).join('')}</ol>`; };
// long problems: each paragraph or table is a step, .res is the result, and what follows the result is a remark
export function workings(h) {
  const box = document.createElement('div'); box.innerHTML = h; let no = 0, out = '', after = false;
  [...box.children].forEach((e, i) => {
    if (e.classList.contains('res')) { out += `<li class="stp fin" style="--i:${i}"><i>✓</i><div>${e.innerHTML}</div></li>`; after = true; }
    else out += row(e.tagName === 'P' ? lines(e.innerHTML).map((x) => `<span class="ln">${mark(x)}</span>`).join('') : e.outerHTML, i, after ? '→' : ++no);
  });
  return `<ol class="stps">${out}</ol>`;
}

// a "Quick question" from the lecture; click an option to see the answer
export const qq = (q, opts, a, ans) => `<div class="qq" data-a="${a}"><div class="qt">Quick question</div><p>${q}</p>
  <div class="opts">${opts.map((o, i) => `<button data-o="${i}"><b>${'abcd'[i]}</b><span>${o}</span></button>`).join('')}</div><div class="ans"><b>Answer: ${'abcd'[a]}.</b> ${steps(ans)}</div></div>`;
export const say = '<div class="say" aria-live="polite"></div>';
export const def = (t, d) => `<div class="def"><b>${t}</b>${d}</div>`;
// keep a slider in step with the animation
export const sync = (id, v, t) => { const e = document.getElementById(id); if (!e) return; e.value = v; const o = document.getElementById(id + '-v'); if (o) o.textContent = t ?? v; };
export const slider = (id, lab, min, max, step, val) => `<label class="sl"><span><em>${lab}</em><b id="${id}-v"></b></span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;

// Multiple-choice slide for questions n0…n1. build(ctx) returns { group, view, show(n, solved), update? }.
export function quizSlide({ from, to, title, kicker, extra = () => '', build }) {
  const qs = MCQ.filter((q) => q.n >= from && q.n <= to), nums = qs.map((q) => q.n);
  return {
    sec: 1, mark: `Q${from}`, title, kicker: kicker ?? `Questions ${from}–${to}`, nums,
    create(ctx) {
      const V = build(ctx); let k = 0, root = null; const pick = {};
      const solved = () => pick[qs[k].n] !== undefined;
      function draw(anim, fresh) {
        if (!root) return; const q = qs[k], done = solved(), p = pick[q.n];
        root.querySelector('#qz').innerHTML = `
          <div class="qnav">${qs.map((x, i) => `<button data-k="${i}" class="${i === k ? 'on' : ''} ${pick[x.n] !== undefined ? (pick[x.n] === x.a || pick[x.n] === -1 ? 'ok' : 'no') : ''}">${x.n}</button>`).join('')}</div>
          <div class="stw"><p class="stem"><b>${q.n}.</b> ${q.q}</p>${helpButton(q.n)}</div>${helpMenu(q.n)}${extra(q.n)}
          <div class="opts ${done ? 'done' : ''}">${q.o.map((o, i) => `<button data-o="${i}" class="${done ? (i === q.a ? 'ok' : i === p ? 'no' : 'off') : ''}"><b>${'ABCD'[i]}</b><span>${o}</span></button>`).join('')}</div>
          ${done ? `<div class="sol ${fresh ? 'fresh' : ''}"><div class="solt">Solution</div>${steps(q.s)}</div>` : ''}`;
        root.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => move(+b.dataset.k)));
        root.querySelectorAll('#qz [data-o]').forEach((b) => (b.onclick = () => { if (!solved()) reveal(+b.dataset.o); }));
        if (anim) gsap.fromTo(root.querySelector('#qz'), { opacity: 0.3 }, { opacity: 1, duration: 0.3 });
        if (done) root.querySelector('.sol')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      function move(i) { k = i; draw(true); V.show(qs[k].n, solved()); ctx.paint(); }
      function reveal(i = -1) { const q = qs[k]; pick[q.n] = i; draw(false, true); V.show(q.n, true); if (i === q.a) ctx.cheer(); ctx.paint(); }
      return {
        ...V, html: '<div id="qz"></div>',
        mount(el) { root = el; clearBack(); draw(); V.show(qs[k].n, solved()); }, leave() { root = null; V.leave?.(); },
        open(n) { move(nums.indexOf(n)); },
        next() { if (!solved()) { reveal(); return true; } if (k < qs.length - 1) { move(k + 1); return true; } return false; },
        foot: () => ({ n: 0, k: 0, label: !solved() ? 'Show the answer' : k < qs.length - 1 ? `Question ${qs[k + 1].n}` : null }),
      };
    },
  };
}

// Long problem: every part's question first, its worked solution on Space. build(ctx) returns { group, view, show(i, solved) }.
export function problemSlide(P, build) {
  return {
    sec: 2, mark: P.n, title: `Problem ${P.n}: ${P.title}`, kicker: `Problem ${P.n}`, nums: [P.n],
    create(ctx) {
      const V = build(ctx), n = P.parts.length, seen = new Set(); let k = 0, all = false, root = null;
      function draw(fresh) {
        if (!root) return;
        root.querySelector('#pp').innerHTML = `${P.parts.map((p, i) => {
          const on = i === k, open = all || (on && seen.has(i));
          return `<section class="pt ${on ? 'on' : ''} ${seen.has(i) ? 'was' : ''}" data-i="${i}"><button class="pq"><b>(${p.l})</b><span>${p.q}</span></button>${helpButton(P.n, p.l)}${helpMenu(P.n, p.l)}${open ? `<div class="pw ${on && fresh ? 'fresh' : ''}">${workings(p.s)}</div>` : ''}</section>`;
        }).join('')}<button class="all">${all ? 'Hide the other solutions' : 'Show all solutions'}</button>`;
        root.querySelectorAll('.pq').forEach((b, i) => (b.onclick = () => { if (i === k) { const f = !seen.has(i); f ? seen.add(i) : seen.delete(i); return sync(f); } k = i; sync(); }));
        root.querySelector('.all').onclick = () => { all = !all; draw(); };
        if (!all) root.querySelector('.pt.on')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
      function sync(fresh) { draw(fresh); V.show(k, seen.has(k)); ctx.paint(); }
      return {
        ...V, html: `<div class="intro">${P.intro}</div><div id="pp"></div>`,
        mount(el) { root = el; clearBack(); draw(); V.mount?.(el); V.show(k, seen.has(k)); }, leave() { root = null; V.leave?.(); }, open() {},
        next() { if (!seen.has(k)) { seen.add(k); sync(true); return true; } if (k < n - 1) { k++; sync(); return true; } return false; },
        foot: () => ({ n, k, jump: (i) => { k = i; sync(); }, label: !seen.has(k) ? `Solve (${P.parts[k].l})` : k < n - 1 ? `Part (${P.parts[k + 1].l})` : null }),
      };
    },
  };
}
