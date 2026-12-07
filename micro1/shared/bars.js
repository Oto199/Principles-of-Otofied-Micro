// 3D effect bars (default: substitution, income, total) growing up (positive) or down
// (negative) from a zero plane. Pass names + colors for any number of bars.
import * as THREE from 'three';
import { COL, label, sgn } from './map.js';

export class EffectBars {
  constructor({ names = ['Substitution Δx<sup>s</sup>', 'Income Δx<sup>n</sup>', 'Total Δx'], colors = [COL.se, COL.ie, COL.te], gap = 4.6, unit = 'x' } = {}) {
    const n = names.length, mid = (n - 1) / 2;
    this.group = new THREE.Group();
    this.unit = unit;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(gap * n + 1, 0.12, 4.2),
      new THREE.MeshStandardMaterial({ color: 0x14302a, roughness: 0.8, transparent: true, opacity: 0.85 }));
    plate.position.y = -0.06; this.group.add(plate);
    const zero = new THREE.Mesh(new THREE.PlaneGeometry(gap * n + 1.6, 4.6),
      new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }));
    zero.rotation.x = -Math.PI / 2; zero.position.y = 0.01; this.group.add(zero);
    const z0 = label('0', 'tick'); z0.position.set(-(gap * n / 2 + 1.1), 0, 0); this.group.add(z0);
    this.bars = colors.map((c, i) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1, 2.3),
        new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, roughness: 0.4, transparent: true, opacity: 0.92 }));
      m.position.x = (i - mid) * gap; this.group.add(m);
      const name = label(names[i], 'barname', c); name.position.set((i - mid) * gap, 0, 2.6); this.group.add(name);
      const val = label('', 'barval', c); this.group.add(val);
      return { m, val, h: 0 };
    });
  }
  // values in units of x; maxH = world height of the largest bar
  set(values, { maxH = 6, animate = true, digits = 2 } = {}) {
    const big = Math.max(1e-9, ...values.map(Math.abs));
    values.forEach((v, i) => {
      const b = this.bars[i];
      const h = (v / big) * maxH;
      const apply = () => {
        const hh = Math.abs(b.h) < 0.02 ? 0.02 : b.h;
        b.m.scale.y = Math.abs(hh); b.m.position.y = hh / 2;
        b.val.position.set(b.m.position.x, hh + Math.sign(hh || 1) * 0.6, 0);
      };
      b.val.element.innerHTML = sgn(v, digits);
      if (animate && window.gsap) window.gsap.to(b, { h, duration: 0.7, ease: 'power3.out', onUpdate: apply });
      else { b.h = h; apply(); }
    });
  }
}
