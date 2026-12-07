import * as THREE from 'three';
import { makeMountain } from '../../shared/mountain.js';
import { Diagram, COL, label } from '../../shared/map.js';

// Lecture 7 example: U = xy, m = 100, px = py = 1. Height = sqrt(xy) (same contours as xy).
export default function create({ gsap }) {
  const group = new THREE.Group();
  const D = new Diagram({ xMax: 100, yMax: 100, xLabel: 'x', yLabel: 'y' });
  group.add(D.group);
  const H = 9;
  const mtn = makeMountain(THREE, { size: 20, H, a: 0.5, contourStep: 0.1, snow: false });
  mtn.mesh.position.y = 0.01; group.add(mtn.mesh);
  D.budget('b0', 1, 1, 100, { color: COL.new, text: 'budget line x + y = 100', at: 0.15 });

  // the budget "fence": a curtain above the budget line, and the trail it cuts on the mountain
  const fenceGeo = new THREE.PlaneGeometry(D.toW(0, 100).distanceTo(D.toW(100, 0)), 1);
  const fence = new THREE.Mesh(fenceGeo, new THREE.MeshBasicMaterial({ color: COL.new, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
  fence.position.copy(D.toW(50, 50)); fence.rotation.y = -Math.PI / 4;
  group.add(fence);
  const trailMat = new THREE.MeshBasicMaterial({ color: COL.new, toneMapped: false });
  let trail = null;
  const peak = new THREE.Group(); group.add(peak);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2, 8), new THREE.MeshBasicMaterial({ color: 0xe5e7eb }));
  pole.position.y = 1; peak.add(pole);
  const tri = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 2, 0), new THREE.Vector3(0, 1.35, 0), new THREE.Vector3(0.9, 1.68, 0)]);
  peak.add(new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ color: 0x34d399, side: THREE.DoubleSide })));
  const pl = label('Best affordable bundle (50, 50)', 'flag', COL.comp); pl.position.set(0.3, 2.5, 0); peak.add(pl);
  const ul = label('u = 2,500', 'line', COL.ic); ul.position.copy(D.toW(78, 32, 0.6)); group.add(ul);
  const hl = label('higher utility ↗', 'line', '#94a3b8'); group.add(hl);

  const state = { lift: 1 };
  function place() {
    const L = state.lift;
    mtn.material.uniforms.uLift.value = L;
    const hAt = (x, y) => Math.sqrt(x * y) / 100 * H * L;
    const pts = [];
    for (let i = 0; i <= 80; i++) { const x = i * 1.25; pts.push(D.toW(x, 100 - x, hAt(x, 100 - x) + 0.08)); }
    if (trail) { group.remove(trail); trail.geometry.dispose(); }
    trail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.09, 8, false), trailMat);
    group.add(trail);
    fence.scale.y = 0.3 + 5.5 * L; fence.position.y = fence.scale.y / 2;
    peak.position.copy(D.toW(50, 50, hAt(50, 50) + 0.05));
    hl.position.copy(D.toW(88, 92, H * 0.9 * L + 0.6));
  }
  place();

  let root = null;
  function sync() { if (root) root.querySelector('#s1-go-l').textContent = state.lift > 0.5 ? 'Flatten into a map' : 'Raise the mountain'; }
  function toggle() {
    gsap.to(state, { lift: state.lift > 0.5 ? 0 : 1, duration: 1.6, ease: 'power2.inOut', onUpdate: place, onComplete: sync });
  }

  return {
    group, title: 'Climbing the utility mountain', kicker: 'Start here',
    view: { pos: [16, 25, 34], target: [0, 2.5, 0] },
    html: `
      <p>Picture utility <b>u(x, y) = xy</b> as a mountain: the more of both goods you have, the higher you stand.
      Every <span class="c-ic">contour line</span> is an <b>indifference curve</b>: all the bundles at the same height.</p>
      <p>The <span class="c-new">budget line</span> x + y = 100 is a fence you can only walk along. The highest point on that trail is
      the <span class="c-comp">optimal bundle (50, 50)</span>, where the trail just touches a contour line: <b>MRS = p<sub>x</sub>/p<sub>y</sub></b>.</p>
      <button class="btn" id="s1-go"><span id="s1-go-l">Flatten into a map</span> <kbd>Space</kbd></button>
      <div class="grid3">
        <div class="stat"><span>Utility</span><b>U = xy</b></div>
        <div class="stat"><span>Income</span><b>m = 100</b></div>
        <div class="stat"><span>Prices</span><b>p<sub>x</sub> = p<sub>y</sub> = 1</b></div>
      </div>
      <div class="note">Flattening turns the mountain into the <b>indifference map</b> we draw in class. From the next step on we work on
      the map, but every curve is still a contour of this mountain. The height here is √(xy): same contours as xy, because utility is <b>ordinal</b>.</div>`,
    mount(el) { root = el; el.querySelector('#s1-go').onclick = toggle; sync(); },
    leave() { root = null; },
    space: toggle, spaceLabel: 'Flatten / raise',
  };
}
