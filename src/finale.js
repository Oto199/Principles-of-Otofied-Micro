// "Keep exploring": the shared closing slide of both 3D presentations
// (International Trade and Externalities). The SAME file lives in both repos;
// change it in one, copy it to the other.
//
// Two planets, one per lecture. Press Space and each planet's cloud of cubes
// flies in and locks into a real, scannable QR code:
//   - Trade:          shipping containers orbiting the globe stack up row by row
//   - Externalities:  factory smoke condenses into the code
// Scan mode (Q) flips the codes to dark-on-white for phone cameras that
// struggle with glowing light-on-dark codes.

export const SITES = {
  externalities: {
    title: 'Externalities',
    url: 'https://oto199.github.io/MircoeconomicsExternalities3Dpresentation/',
    short: 'oto199.github.io/MircoeconomicsExternalities3Dpresentation',
    c1: 0x22d3ee, c2: 0xf472b6, theme: 'smoke',
  },
  trade: {
    title: 'International Trade',
    url: 'https://oto199.github.io/MircoeconomicsInternationalTrade3Dpresentation/',
    short: 'oto199.github.io/MircoeconomicsInternationalTrade3Dpresentation',
    c1: 0x818cf8, c2: 0xd946ef, theme: 'containers',
  },
};

// Assembled at runtime so the address is not sitting in the page source as plain text.
export const CONTACT = {
  name: 'Otar Kantidze',
  facebook: 'Oto Kant',
  get email() { return ['otar.kantidze', 'iset.ge'].join('@'); },
};

const ORDER = ['externalities', 'trade'];      // left, right
const QX = 7.4;                                // QR centres at x = ±QX
const QY = 8.6;                                // QR centre height
const PLANET_DY = 10.6;                        // planet centre above the QR centre
const MOD = 0.24;                              // module (cube) size

export function createFinale({ THREE, gsap, qrcode, current }) {
  const group = new THREE.Group();
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { scan: 0, assembled: false };
  const codes = [];

  // ---------- small helpers ----------
  const hexStr = (c) => '#' + c.toString(16).padStart(6, '0');
  function sprite(draw, w, h, { scale = 1 } = {}) {
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    draw(cv.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    s.scale.set((w / h) * scale, scale, 1);
    s.renderOrder = 10;
    return s;
  }
  function text(str, { size = 64, weight = 700, color = '#e2e8f0', glow = null, scale = 1, pad = 24 } = {}) {
    const font = `${weight} ${size}px Sora, Inter, ui-sans-serif, system-ui, sans-serif`;
    const m = document.createElement('canvas').getContext('2d'); m.font = font;
    const w = Math.ceil(m.measureText(str).width + pad * 2), h = Math.ceil(size * 1.5);
    return sprite((c) => {
      c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle';
      if (glow) { c.shadowColor = glow; c.shadowBlur = size * 0.45; }
      c.fillStyle = color; c.fillText(str, w / 2, h / 2 + 2);
      if (glow) { c.shadowBlur = 0; c.fillText(str, w / 2, h / 2 + 2); }
    }, w, h, { scale });
  }
  function pill(str, bg, fg, scale) {
    const size = 40, font = `800 ${size}px Inter, ui-sans-serif, system-ui, sans-serif`;
    const m = document.createElement('canvas').getContext('2d'); m.font = font;
    const w = Math.ceil(m.measureText(str).width + 56), h = 72;
    return sprite((c) => {
      c.fillStyle = bg; rr(c, 2, 2, w - 4, h - 4, 34); c.fill();
      c.font = font; c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(str, w / 2, h / 2 + 2);
    }, w, h, { scale });
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function roundedShape(w, h, r) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  // ---------- header ----------
  const head = text('Thank you!', { size: 96, weight: 800, color: '#f8fafc', glow: 'rgba(129,140,248,.9)', scale: 2.1 });
  head.position.set(0, QY + PLANET_DY + 0.9, 0);
  const sub = text('Scan to keep exploring', { size: 44, weight: 600, color: '#94a3b8', scale: 0.95 });
  sub.position.set(0, QY + PLANET_DY - 0.9, 0);
  group.add(head, sub);

  // ---------- one planet + QR code per site ----------
  ORDER.forEach((key, idx) => {
    const site = SITES[key];
    const g = new THREE.Group();
    g.position.set((idx ? 1 : -1) * QX, QY, 0);
    group.add(g);
    const planet = key === 'trade' ? tradePlanet() : externalitiesPlanet();
    planet.group.position.set(0, PLANET_DY, 0);
    g.add(planet.group);

    // Real QR code for the site's URL
    const qr = qrcode(0, 'M');
    qr.addData(site.url); qr.make();
    const n = qr.getModuleCount();
    const size = n * MOD, tileW = size + MOD * 7;

    // glass tile + neon frame + soft glow
    const tileMat = new THREE.MeshStandardMaterial({ color: 0x0b1222, roughness: 0.35, metalness: 0.2, transparent: true, opacity: 0.88, toneMapped: false });
    const tile = new THREE.Mesh(new THREE.ShapeGeometry(roundedShape(tileW, tileW, 0.7)), tileMat);
    tile.position.z = -0.3;
    const frameGeo = new THREE.BufferGeometry().setFromPoints(roundedShape(tileW, tileW, 0.7).getPoints(24));
    const frameMat = new THREE.LineBasicMaterial({ color: site.c1, transparent: true });
    const frame = new THREE.LineLoop(frameGeo, frameMat);
    frame.position.z = -0.25;
    const glowMat = new THREE.MeshBasicMaterial({ color: site.c2, transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false });
    const glow = new THREE.Mesh(new THREE.ShapeGeometry(roundedShape(tileW + 1.2, tileW + 1.2, 1.2)), glowMat);
    glow.position.z = -0.4;
    g.add(glow, tile, frame);

    const title = text(site.title, { size: 64, weight: 700, color: hexStr(site.c1), glow: hexStr(site.c1), scale: 1.25 });
    title.position.set(0, tileW / 2 + 0.95, 0.2);
    const here = key === current;
    const badge = here ? pill('★ YOU ARE HERE', '#facc15', '#1a1405', 0.62) : pill('NEXT · SCAN ME', hexStr(site.c2), '#0b0f18', 0.62);
    badge.position.set(tileW / 2 - 1.1, -tileW / 2 - 0.15, 0.3);
    const url = text(site.short, { size: 34, weight: 500, color: '#94a3b8', scale: 0.48, pad: 8 });
    url.position.set(0, -tileW / 2 - 0.85, 0.2);
    g.add(title, badge, url);

    // ---- modules: one cube per dark QR module ----
    const mods = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (qr.isDark(r, c)) mods.push({ r, c });
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.15 });
    const glowU = { value: 0.75 };
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uGlow = glowU;
      sh.fragmentShader = 'uniform float uGlow;\n' + sh.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n#if defined( USE_COLOR )\n totalEmissiveRadiance += vColor.rgb * uGlow;\n#endif');
    };
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, mods.length);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    g.add(mesh);

    const theme = site.theme;
    const palette = [0xf97316, 0x0ea5e9, 0xe11d48, 0xeab308, 0x14b8a6, 0x22c55e, 0x8b5cf6].map((h) => new THREE.Color(h));
    const c1 = new THREE.Color(site.c1), c2 = new THREE.Color(site.c2);
    const rand = mulberry(idx * 977 + 13);
    mods.forEach((m, i) => {
      m.tx = (m.c - (n - 1) / 2) * MOD;
      m.ty = ((n - 1) / 2 - m.r) * MOD;
      m.final = c1.clone().lerp(c2, (m.c + m.r) / (2 * (n - 1)));
      if (theme === 'containers') {
        // stack from the bottom row up, like a crane loading a yard
        m.delay = ((n - 1 - m.r) / n) * 1.4 + rand() * 0.25;
        m.a0 = rand() * Math.PI * 2; m.w = 0.18 + rand() * 0.12;
        m.rad = 3.1 + rand() * 1.6; m.yo = (rand() - 0.5) * 0.9;
        m.start = palette[i % palette.length].clone();
      } else {
        // smoke: condense in random order
        m.delay = rand() * 1.5;
        m.h0 = rand(); m.ph = rand() * Math.PI * 2; m.sp = 0.6 + rand() * 0.8;
        const grey = 0.32 + rand() * 0.22;
        m.start = new THREE.Color(grey, grey * 0.98, grey * 0.94);
      }
    });
    const code = { key, g, mesh, mods, n, planet, prog: { p: 0 }, maxDelay: theme === 'containers' ? 1.65 : 1.5, theme, glowU, tileMat, frameMat, glowMat, c1, title, dirty: true, lastScan: -1 };
    codes.push(code);
  });

  // ---------- contact card ----------
  const card = (() => {
    const W = 1500, H = 150;
    const s = sprite((c) => {
      const grd = c.createLinearGradient(0, 0, W, H);
      grd.addColorStop(0, 'rgba(30,41,59,.82)'); grd.addColorStop(1, 'rgba(15,23,42,.82)');
      c.fillStyle = grd; rr(c, 3, 3, W - 6, H - 6, 40); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 3; rr(c, 3, 3, W - 6, H - 6, 40); c.stroke();
      c.textBaseline = 'middle';
      let x = 52; const y = H / 2;
      c.font = '700 50px Sora, Inter, system-ui, sans-serif'; c.fillStyle = '#f8fafc';
      c.fillText(CONTACT.name, x, y + 2); x += c.measureText(CONTACT.name).width + 44;
      c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(x, 38, 3, H - 76); x += 44;
      // Facebook mark
      c.fillStyle = '#1877f2'; c.beginPath(); c.arc(x + 30, y, 30, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.font = '800 46px Arial, sans-serif'; c.textAlign = 'center'; c.fillText('f', x + 33, y + 6); c.textAlign = 'left';
      x += 76; c.font = '500 46px Inter, system-ui, sans-serif'; c.fillStyle = '#e2e8f0';
      c.fillText(CONTACT.facebook, x, y + 2); x += c.measureText(CONTACT.facebook).width + 50;
      // envelope
      c.strokeStyle = '#e2e8f0'; c.lineWidth = 5; c.lineJoin = 'round';
      rr(c, x, y - 21, 58, 42, 7); c.stroke();
      c.beginPath(); c.moveTo(x + 4, y - 16); c.lineTo(x + 29, y + 4); c.lineTo(x + 54, y - 16); c.stroke();
      x += 80; c.fillStyle = '#e2e8f0'; c.fillText(CONTACT.email, x, y + 2);
    }, W, H, { scale: 1.55 });
    s.position.set(0, 1.05, 0.3);
    group.add(s);
    return s;
  })();

  // ---------- planets ----------
  function sphereBase(R, color, line) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.2, emissive: color, emissiveIntensity: 0.25 })));
    const atmo = new THREE.Mesh(new THREE.SphereGeometry(R * 1.16, 40, 24), new THREE.MeshBasicMaterial({ color: line, transparent: true, opacity: 0.1, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    g.add(atmo);
    return g;
  }
  function dots(R, color, seed, density = 0.42) {
    const pts = [], N = 2600, gold = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, rr2 = Math.sqrt(1 - y * y), th = gold * i, x = Math.cos(th) * rr2, z = Math.sin(th) * rr2;
      const f = Math.sin(x * 3.1 + seed) * Math.cos(z * 2.7 - seed * 0.4) + Math.sin(y * 4.2 + x * 1.7) * 0.6;
      if (f > density) pts.push(x * R, y * R, z * R);
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.07 }));
  }

  function tradePlanet() {
    const R = 2.3, group = new THREE.Group(), spin = new THREE.Group();
    group.add(spin);
    spin.add(sphereBase(R, 0x0b2547, 0x818cf8));
    spin.add(dots(R * 1.01, 0x67e8f9, 1.3));
    const latMat = new THREE.LineBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.25 });
    for (const lat of [-0.6, 0, 0.6]) {
      const pts = []; for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * R * Math.cos(lat) * 1.003, R * Math.sin(lat), Math.sin(a) * R * Math.cos(lat) * 1.003)); }
      spin.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), latMat));
    }
    const lane = new THREE.Group(); lane.rotation.set(0.32, 0, 0.18); group.add(lane);
    lane.add(new THREE.Mesh(new THREE.TorusGeometry(3.05, 0.025, 8, 160), new THREE.MeshBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.55 })));
    const ships = [0, 2.1, 4.2].map(() => {
      const s = new THREE.Group();
      s.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.24), new THREE.MeshStandardMaterial({ color: 0xb91c1c })));
      [0xf97316, 0x0ea5e9, 0x22c55e].forEach((col, k) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.18), new THREE.MeshStandardMaterial({ color: col })); b.position.set(-0.17 + k * 0.17, 0.13, 0); s.add(b); });
      lane.add(s); return s;
    });
    return {
      group, lane,
      update(dt, t) {
        spin.rotation.y += dt * 0.25;
        ships.forEach((s, i) => { const a = t * 0.35 + i * 2.1; s.position.set(Math.cos(a) * 3.05, 0, Math.sin(a) * 3.05); s.rotation.y = -a; });
      },
    };
  }

  function externalitiesPlanet() {
    const R = 2.3, group = new THREE.Group(), spin = new THREE.Group();
    group.add(spin);
    spin.add(sphereBase(R, 0x0f2a24, 0x22d3ee));
    spin.add(dots(R * 1.01, 0x5eead4, 2.7, 0.35));
    // trees dotted over the surface
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x14532d });
    for (let i = 0; i < 16; i++) {
      const th = (i / 16) * Math.PI * 2 + 0.3, ph = 0.9 + ((i * 7) % 5) * 0.28;
      const n = new THREE.Vector3(Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th));
      const tr = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.42, 8), treeMat);
      tr.position.copy(n).multiplyScalar(R + 0.18); tr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
      spin.add(tr);
    }
    // factory sitting on the planet, tilted toward the viewer so the chimney is visible
    const up = new THREE.Vector3(0.25, 0.85, 0.45).normalize();
    const fac = new THREE.Group();
    fac.position.copy(up).multiplyScalar(R - 0.05); fac.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up);
    fac.add(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.7), new THREE.MeshStandardMaterial({ color: 0x475569 })));
    fac.children[0].position.y = 0.25;
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 1.0, 12), new THREE.MeshStandardMaterial({ color: 0x94a3b8 }));
    chimney.position.set(0.28, 0.9, -0.1); fac.add(chimney);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.1, 12), new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xf97316, emissiveIntensity: 0.6 }));
    band.position.set(0.28, 1.2, -0.1); fac.add(band);
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.02), new THREE.MeshStandardMaterial({ color: 0xffd38a, emissive: 0xffb347, emissiveIntensity: 1 }));
    win.position.set(0, 0.28, 0.36); fac.add(win);
    group.add(fac);
    const chimneyTop = up.clone().multiplyScalar(R - 0.05).add(new THREE.Vector3(0.28, 1.45, -0.1).applyQuaternion(fac.quaternion));
    // decorative puffs that keep the chimney alive once the code is assembled
    const puffMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, transparent: true, opacity: 0.5, depthWrite: false, roughness: 1 });
    const puffs = Array.from({ length: 12 }, (_, i) => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), puffMat.clone()); p.userData.ph = i / 12; group.add(p); return p; });
    return {
      group, chimneyTop,
      update(dt, t) {
        spin.rotation.y += dt * 0.18;
        puffs.forEach((p) => {
          const h = (t * 0.22 + p.userData.ph) % 1;
          p.position.copy(chimneyTop).add(new THREE.Vector3(h * 1.4 + Math.sin(h * 9 + p.userData.ph * 6) * 0.12, h * 2.2, -h * 0.3));
          p.scale.setScalar(0.6 + h * 2.4);
          p.material.opacity = 0.45 * (1 - h) * Math.min(1, h * 8);
        });
      },
    };
  }

  // ---------- module animation ----------
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), col = new THREE.Color();
  const white = new THREE.Color(0x0b1020);
  const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

  function startPos(code, m, t, out) {
    if (code.theme === 'containers') {
      const a = m.a0 + t * m.w;
      out.set(Math.cos(a) * m.rad, m.yo + Math.sin(a * 2) * 0.08, Math.sin(a) * m.rad);
      out.applyEuler(code.planet.lane.rotation);
      out.y += PLANET_DY;
      return a;
    }
    const h = (m.h0 + t * 0.05 * m.sp) % 1;
    const top = code.planet.chimneyTop;
    out.set(top.x - h * 3.4 + Math.sin(h * 7 + m.ph) * (0.25 + h * 1.2), PLANET_DY + top.y + h * 1.5 + Math.cos(h * 4 + m.ph) * h * 0.5, top.z + 0.6 + Math.cos(h * 5 + m.ph) * (0.25 + h * 1.0));
    return h;
  }

  function updateCode(code, t) {
    const scanChanged = code.lastScan !== state.scan;
    const settled = code.prog.p >= code.maxDelay + 1 - 1e-6;
    if (settled && !scanChanged && !code.dirty) return;
    code.dirty = false; code.lastScan = state.scan;
    const s = state.scan;
    code.glowU.value = 0.75 * (1 - s);
    code.tileMat.color.setHex(0x0b1222).lerp(col.setHex(0xf8fafc), s);
    code.tileMat.emissive.setRGB(0.95 * s, 0.95 * s, 0.97 * s);
    code.tileMat.opacity = 0.88 + 0.12 * s;
    code.glowMat.opacity = 0.12 * (1 - s);
    const { mesh, mods } = code;
    for (let i = 0; i < mods.length; i++) {
      const m = mods[i];
      const u = ease(Math.min(1, Math.max(0, code.prog.p - m.delay)));
      const k = startPos(code, m, t, A);
      B.set(m.tx, m.ty, 0);
      // arc toward the viewer on the way in
      C.copy(A).lerp(B, 0.5); C.z += 3.5; C.y += code.theme === 'containers' ? 1.5 : 0.5;
      const v = 1 - u;
      P.set(v * v * A.x + 2 * v * u * C.x + u * u * B.x, v * v * A.y + 2 * v * u * C.y + u * u * B.y, v * v * A.z + 2 * v * u * C.z + u * u * B.z);
      if (code.theme === 'containers') {
        S.set(MOD * (2.3 - 1.38 * u), MOD * (0.95 - 0.03 * u), MOD * (0.95 - 0.03 * u));
        E.set(0, -k * v, 0);
      } else {
        const puff = 1.5 + Math.sin(t * 2 + m.ph) * 0.2;
        S.setScalar(MOD * (puff * v + 0.92 * u));
        E.set((t * 0.7 + m.ph) * v, (t * 0.5 + m.ph * 2) * v, 0);
      }
      Q.setFromEuler(E);
      M.compose(P, Q, S);
      mesh.setMatrixAt(i, M);
      col.copy(m.start).lerp(m.final, u);
      if (s > 0) col.lerp(white, s * u);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  }

  // ---------- public API ----------
  function assemble() {
    state.assembled = true;
    codes.forEach((c) => {
      gsap.killTweensOf(c.prog);
      const first = c.key === current;
      gsap.to(c.prog, { p: c.maxDelay + 1, duration: reduced ? 0.6 : 3.4, delay: reduced ? 0 : first ? 0 : 0.7, ease: 'none', onUpdate: () => { c.dirty = true; } });
    });
  }
  function scatter() {
    state.assembled = false;
    codes.forEach((c) => { gsap.killTweensOf(c.prog); gsap.to(c.prog, { p: 0, duration: reduced ? 0.4 : 1.8, ease: 'power1.inOut', onUpdate: () => { c.dirty = true; } }); });
  }
  function setScan(on) {
    if (on && !state.assembled) assemble();
    gsap.to(state, { scan: on ? 1 : 0, duration: 0.5 });
    state.scanOn = on;
  }
  function update(dt, t) {
    codes.forEach((c) => {
      c.planet.update(dt, t);
      if (c.prog.p < c.maxDelay + 1 - 1e-6) c.dirty = true; // cloud is moving
      updateCode(c, t);
    });
    head.material.opacity = 0.85 + 0.15 * Math.sin(t * 1.5);
  }
  update(0, 0);

  return {
    group, update, assemble, scatter, setScan,
    toggle() { state.assembled ? scatter() : assemble(); },
    toggleScan() { setScan(!state.scanOn); },
    get assembled() { return state.assembled; },
    get scanOn() { return !!state.scanOn; },
    reset() { codes.forEach((c) => { gsap.killTweensOf(c.prog); c.prog.p = 0; c.dirty = true; }); state.assembled = false; },
  };
}

function mulberry(a) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
