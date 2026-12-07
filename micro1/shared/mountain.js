// The utility mountain, shared by the Micro 1 home page and the Ch. 8 slides.
// Height is a Cobb-Douglas utility u = x^a * y^(1-a) over the unit square, so the
// contour lines drawn on it are real indifference curves. Options:
//   extend  > 0  adds terrain beyond the square that falls away, so the high corner reads as a peak
//   rugged  > 0  adds rocky detail to the height (the contour lines stay on the clean utility)
//   lift         0 = flat contour map, 1 = full mountain (uniform, animatable)

export function makeMountain(THREE, {
  size = 20, seg = 180, H = 8, a = 0.5, extend = 0, rugged = 0, snow = true, contourStep = 0.1, lineColor = 0xc4b5fd,
} = {}) {
  const geo = new THREE.PlaneGeometry(size, size, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const n = pos.count;
  const aH = new Float32Array(n), aU = new Float32Array(n), aIn = new Float32Array(n);
  const span = 1 + 2 * extend;
  const fall = (t) => (t < 0 ? smooth(-extend, 0, t) : t > 1 ? smooth(1 + extend, 1, t) : 1);
  const clean = (x, y) => Math.pow(Math.min(1, Math.max(0, x)), a) * Math.pow(Math.min(1, Math.max(0, y)), 1 - a);
  function rawH(x, y) {
    let h = clean(x, y) * fall(x) * fall(y);
    if (rugged) {
      const r = Math.sin(x * 17.3 + y * 5.1) * Math.sin(y * 13.7 - x * 4.3) * 0.5
        + Math.sin(x * 41.1 - y * 29.7) * Math.sin(y * 37.3 + x * 11.9) * 0.25;
      h += rugged * r * (0.08 + h);
    }
    return Math.max(0, h) * H;
  }
  for (let i = 0; i < n; i++) {
    const X = pos.getX(i), Z = pos.getZ(i);
    const x = (X / size + 0.5) * span - extend;      // left = 0, right = 1
    const y = (0.5 - Z / size) * span - extend;      // near = 0, far = 1
    aH[i] = rawH(x, y);
    aU[i] = clean(x, y);
    aIn[i] = x >= 0 && x <= 1 && y >= 0 && y <= 1 ? 1 : 0;
    pos.setY(i, aH[i]);
  }
  geo.computeVertexNormals();
  geo.setAttribute('aH', new THREE.BufferAttribute(aH, 1));
  geo.setAttribute('aU', new THREE.BufferAttribute(aU, 1));
  geo.setAttribute('aIn', new THREE.BufferAttribute(aIn, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uLift: { value: 1 }, uStep: { value: contourStep }, uHmax: { value: H }, uSnow: { value: snow ? 1 : 0 },
      uLine: { value: new THREE.Color(lineColor) }, uOpacity: { value: 1 }, uGlow: { value: 0 },
      uWave: { value: -100 }, uWaveC: { value: new THREE.Vector2() }, uWaveCol: { value: new THREE.Color(0x67e8f9) },
    },
    vertexShader: `
      attribute float aH; attribute float aU; attribute float aIn;
      uniform float uLift;
      varying float vH; varying float vU; varying float vIn; varying vec3 vN; varying vec2 vXZ;
      void main(){
        vXZ = position.xz; vH = aH; vU = aU; vIn = aIn; vN = normal;
        vec3 p = position; p.y = aH * uLift;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      }`,
    fragmentShader: `
      uniform float uLift, uStep, uHmax, uSnow, uOpacity, uGlow, uWave; uniform vec3 uLine, uWaveCol; uniform vec2 uWaveC;
      varying float vH; varying float vU; varying float vIn; varying vec3 vN; varying vec2 vXZ;
      void main(){
        float t = vH / uHmax;
        vec3 low = vec3(.08,.22,.16), mid = vec3(.22,.40,.22), rock = vec3(.42,.40,.37), snowc = vec3(.92,.95,.98);
        vec3 col = mix(low, mid, smoothstep(.0,.42,t));
        col = mix(col, rock, smoothstep(.45,.7,t));
        col = mix(col, snowc, smoothstep(.74,.84,t) * uSnow);
        col = mix(vec3(.06,.13,.12), col, .2 + .8 * uLift);              // flat = map colours
        vec3 n = normalize(mix(vec3(0.,1.,0.), normalize(vN), uLift));
        float dif = max(dot(n, normalize(vec3(-.45,.85,.4))), 0.);
        col *= .42 + .78 * dif;
        // contour lines = indifference curves (on the clean utility, inside the square only)
        float c = vU / uStep;
        float f = abs(fract(c - .5) - .5) / max(fwidth(c), 1e-4);
        float line = (1. - min(f / (1.2 + 1.6 * uGlow), 1.)) * vIn * step(.02, vU);
        col = mix(col, uLine * (1. + 1.3 * uGlow), line * (.75 + .25 * uGlow));
        // an expanding ring of light (easter egg on the home page)
        float d = length(vXZ - uWaveC), ring = exp(-pow((d - uWave) / 1.4, 2.));
        col += uWaveCol * ring * (.35 + 1.2 * line);
        gl_FragColor = vec4(col, uOpacity);
      }`,
  });
  const mesh = new THREE.Mesh(geo, material);

  // height of the surface at unit-square coordinates (x, y), for placing things on it
  function heightAt(x, y) { return rawH(x, y) * material.uniforms.uLift.value; }
  // world position of unit-square coordinates
  function toWorld(x, y, h = 0) {
    const X = ((x + extend) / span - 0.5) * size, Z = (0.5 - (y + extend) / span) * size;
    return new THREE.Vector3(X, h, Z);
  }
  return { mesh, material, heightAt, toWorld };
}

function smooth(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}
