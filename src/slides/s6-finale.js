import * as THREE from 'three';
import { createFinale, SITES, CONTACT } from '../finale.js';
import { icon } from '../ui.js';

export default function create({ gsap, index }) {
  const f = createFinale({ THREE, gsap, qrcode: window.qrcode, current: 'trade' });
  let root = null, active = false, timer = null;

  const card = (key) => {
    const s = SITES[key], here = key === 'trade';
    const c1 = '#' + s.c1.toString(16).padStart(6, '0'), c2 = '#' + s.c2.toString(16).padStart(6, '0');
    return `
      <a href="${s.url}" target="_blank" rel="noopener" class="link-card" style="--c1:${c1};--c2:${c2}">
        <div class="flex items-center justify-between gap-2">
          <span class="font-semibold text-white">${s.title}</span>
          <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${here ? 'bg-yellow-400 text-yellow-950' : 'bg-white/10 text-slate-200'}">${here ? 'You are here' : 'Open'}</span>
        </div>
        <div class="text-[11px] text-slate-400 font-mono truncate mt-0.5">${s.short}</div>
      </a>`;
  };

  const html = `
    <p class="text-sm text-slate-300 mb-3">Two lectures, two interactive sites. Press <span class="kbd">Space</span> and each planet's cloud of cubes
    locks into a QR code. <b>Trade</b> containers stack row by row; <b>externality</b> smoke condenses into the code.</p>
    <div class="flex gap-2 mb-3">
      <button id="s6-go" class="btn-primary flex-1">${icon('play', 14)} <span id="s6-go-l">Assemble</span> <span class="kbd">Space</span></button>
      <button id="s6-scan" class="chip !rounded-xl !px-3" aria-pressed="false">Scan mode <span class="kbd">Q</span></button>
    </div>
    <div class="space-y-2 mb-3">${card('externalities')}${card('trade')}</div>
    <div class="contact mb-3">
      <div class="text-[11px] uppercase tracking-[0.2em] text-slate-400 mb-2">Questions? Get in touch</div>
      <div class="font-semibold text-white mb-2">${CONTACT.name}</div>
      <div class="flex items-center gap-2 text-sm text-slate-200 mb-1.5">
        <span class="grid place-items-center w-6 h-6 rounded-full bg-[#1877f2] text-white font-extrabold text-sm">f</span>${CONTACT.facebook}
      </div>
      <div class="flex items-center gap-2 text-sm text-slate-200">
        <span class="grid place-items-center w-6 h-6 rounded-full bg-white/10">✉</span><a id="s6-mail" class="hover:text-cyan-300 underline-offset-2 hover:underline"></a>
      </div>
    </div>
    <div class="callout callout-cyan">${icon('info', 16, 'mt-0.5')}<div>If a phone won't read the glowing code, press <b>Q</b> for dark-on-white scan mode, and keep the view facing the code (<b>R</b> resets the camera).</div></div>
  `;

  function sync() {
    if (!root) return;
    root.querySelector('#s6-go-l').textContent = f.assembled ? 'Scatter' : 'Assemble';
    const b = root.querySelector('#s6-scan');
    b.setAttribute('aria-pressed', f.scanOn); b.classList.toggle('on', f.scanOn);
  }
  function mount(el) {
    root = el;
    const mail = el.querySelector('#s6-mail');
    mail.textContent = CONTACT.email; mail.href = 'mailto:' + CONTACT.email;
    el.querySelector('#s6-go').onclick = () => { f.toggle(); sync(); };
    el.querySelector('#s6-scan').onclick = () => { f.toggleScan(); sync(); };
    sync();
  }
  window.addEventListener('keydown', (e) => {
    if (!active || e.target.tagName === 'INPUT') return;
    if (e.key === 'q' || e.key === 'Q') { f.toggleScan(); sync(); }
  });

  return {
    group: f.group, title: 'Thank You: Keep Exploring', kicker: 'Wrap-up', icon: 'globe',
    view: { pos: [0, 13.5, 37], target: [0, 12.4, 0] },
    html, mount,
    update: (dt, t) => f.update(dt, t),
    enter() {
      active = true;
      clearTimeout(timer);
      if (!f.assembled) timer = setTimeout(() => { f.assemble(); sync(); }, 1700);
    },
    spaceLabel: 'Assemble / scatter',
    space() { clearTimeout(timer); f.toggle(); sync(); },
    leave() { active = false; clearTimeout(timer); root = null; },
  };
}
