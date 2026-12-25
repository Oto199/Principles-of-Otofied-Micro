// Questions, bug reports, chapter requests and ideas without a name. Each message is one Umami event: `feedback · bug` with the text in its data.
// ?about=ch10 (or ch11, …) opens the page with a chapter request already chosen; ?about=ch11&kind=bug picks another kind.
import { evaluation } from './evaluation.js';
const KINDS = { question: ['Ask a question', 'What is your question?', 'For example: why is MR below demand?'], bug: ['Something is broken', 'What went wrong, and on which slide?', 'For example: Chapter 12, slide 5, the graph is black on my phone'], request: ['Request a chapter', 'What should it cover? <small>(optional)</small>', 'For example: more problems like Problem 27'], idea: ['Other feedback', 'What would you like to say?', 'What helped you, and what should change?'] };
const CH = { ch10: 'Principles Ch. 10', ch11: 'The rest of Ch. 11', micro1: 'A Micro 1 chapter', other: 'Something else' };
const app = document.getElementById('app'), $ = (s) => app.querySelector(s), q = new URLSearchParams(location.search);
let about = CH[q.get('about')] ? q.get('about') : '', kind = KINDS[q.get('kind')] ? q.get('kind') : about ? 'request' : '', text = '';
const mail = ['otar.kantidze', 'iset.ge'].join('@'), wait = (ms) => new Promise((f) => setTimeout(f, ms));
// the statistics script can be blocked: wait a little, and say so if it is missing
const ready = async () => { for (let i = 0; i < 12 && !window.umami; i++) await wait(250); return !!window.umami; };
// Umami keeps at most 500 characters per field
const chunks = (t) => Object.fromEntries((t.match(/[\s\S]{1,450}/g) || []).map((x, i) => [i ? `message ${i + 1}` : 'message', x]));
const ok = () => kind && (kind === 'request' ? about && (about !== 'other' || text.trim()) : text.trim());

function form(failed) {
  const K = KINDS[kind];
  app.innerHTML = `<h1>Ask or give feedback</h1><p>No name and no login. Only Oto reads it.</p>
    <fieldset><legend>What is it about?</legend><div class="kinds">${Object.entries(KINDS).map(([k, v]) => `<button type="button" data-k="${k}" aria-pressed="${k === kind}">${v[0]}</button>`).join('')}</div></fieldset>
    ${kind === 'request' ? `<fieldset><legend>Which one?</legend><div class="chs">${Object.entries(CH).map(([k, v]) => `<button type="button" data-c="${k}" aria-pressed="${k === about}">${v}</button>`).join('')}</div></fieldset>` : ''}
    ${K ? `<label for="t">${K[1]}</label><textarea id="t" maxlength="1800" placeholder="${K[2]}"></textarea><button type="button" class="go" id="send">Send</button>
    ${failed ? `<p class="note" role="alert"><b>That did not go through.</b> An ad blocker or a weak connection stopped it. Try again, or <a id="mail" style="color:#7dd3fc">send an email</a> (an email shows your name).</p>` : '<p class="note">Oto cannot reply to an anonymous message. If you want a reply, add your email or phone to the text.</p>'}` : ''}`;
  app.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => { kind = b.dataset.k; form(); $('#t').focus({ preventScroll: true }); }));
  app.querySelectorAll('[data-c]').forEach((b) => (b.onclick = () => { about = b.dataset.c; form(); }));
  if (!K) return;
  const t = $('#t'), s = $('#send'); t.value = text; s.disabled = !ok(); t.oninput = () => { text = t.value; s.disabled = !ok(); };
  if (failed) $('#mail').href = `mailto:${mail}?subject=${encodeURIComponent('Otofied Micro: ' + K[0])}&body=${encodeURIComponent(text)}`;
  s.onclick = async () => {
    s.disabled = true; s.textContent = 'Sending…'; if (!(await ready())) return form(true);
    try { await window.umami.track(`feedback · ${kind}`, { ...(kind === 'request' ? { chapter: CH[about] } : {}), ...chunks(text.trim()) }); } catch { return form(true); }
    text = ''; done();
  };
}
function done() {
  const r = kind === 'request';
  app.innerHTML = `<h1>${r ? 'Request sent' : 'Sent. Thank you!'}</h1><p>${r ? 'The chapters with the most requests come first.' : 'Oto will read it.'}</p><button type="button" class="go" id="again">Send something else</button><a class="btn" href="../">Back to the chapters</a>${evaluation ? `<p class="eval">📝 ${evaluation}</p>` : ''}`;
  $('#again').onclick = () => { kind = about = ''; form(); }; scrollTo(0, 0);
}
form();
