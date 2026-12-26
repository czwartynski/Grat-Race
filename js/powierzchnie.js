// Zużyte powierzchnie do zbliżeń: ziarno odlewu, rysy, tłusty brud i rdza nakładane w shaderze ze wszystkich stron (bez UV).
import * as THREE from 'three';
const N = 256; let T = null;
/* R: duże plamy, G: wysokość drobnego ziarna i rys, B/A: jej pochodne (wypukłości) */
function tekstura() {
  if (T) return T; let z = 7; const los = () => (z = (z * 16807) % 2147483647) / 2147483647, szum = (kr, okt) => { const W = new Float32Array(N * N); let am = 1, su = 0; for (let o = 0; o < okt; o++) { const k = kr << o, S = Float32Array.from({ length: k * k }, los); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * k, v = y / N * k, i = u | 0, j = v | 0, a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), q = (p, r) => S[(r % k) * k + p % k]; W[y * N + x] += am * ((q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t); } su += am; am *= .55; } return W.map(v => v / su); };
  const P = szum(4, 5), H = szum(32, 3); for (let i = 0; i < 46; i++) { let x = los() * N, y = los() * N; const k = los() * 6.28, d = 14 + los() * 80, s = .1 + los() * .3; for (let t = 0; t < d; t++) { const q = ((y | 0) & 255) * N + ((x | 0) & 255); H[q] = Math.max(0, H[q] - s); x += Math.cos(k + t * .004); y += Math.sin(k + t * .004); } }
  for (let i = 0; i < 90; i++) { const x = los() * N | 0, y = los() * N | 0, r = 1 + los() * 2; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) if (a * a + b * b < r * r) { const q = ((y + b) & 255) * N + ((x + a) & 255); H[q] = Math.max(0, H[q] - .25); } }
  const D = new Uint8Array(N * N * 4), b8 = v => Math.max(0, Math.min(255, v * 255)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, h = (a, b) => H[((y + b) & 255) * N + ((x + a) & 255)]; D[i * 4] = b8((P[i] - .5) * 1.9 + .5); D[i * 4 + 1] = b8(H[i]); D[i * 4 + 2] = b8(.5 + (h(1, 0) - h(-1, 0)) * .9); D[i * 4 + 3] = b8(.5 + (h(0, 1) - h(0, -1)) * .9); }
  T = new THREE.DataTexture(D, N, N); T.wrapS = T.wrapT = THREE.RepeatWrapping; T.magFilter = THREE.LinearFilter; T.minFilter = THREE.LinearMipmapLinearFilter; T.generateMipmaps = true; T.anisotropy = 4; T.needsUpdate = true; return T;
}
/* q: brud 0..1, ziarno (wypukłość), kol (kolor brudu), sk (gęstość) */
export function powloka(m, q = {}) {
  if (!m.isMeshStandardMaterial) return m; const u = m.userData.pw = { brud: .16, ziarno: .5, kol: '#2a231b', sk: 1, ...m.userData.pw, ...q };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { tPw: { value: tekstura() }, uPw: { value: new THREE.Vector3(u.brud, u.ziarno, u.sk) }, uPk: { value: new THREE.Color(u.kol) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP, vON;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOP, vON; uniform sampler2D tPw; uniform vec3 uPw, uPk; uniform mat3 normalMatrix; vec3 pwW; vec4 pwB; float pwD;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
pwW = pow(abs(normalize(vON)), vec3(4.)); pwW /= pwW.x + pwW.y + pwW.z; vec3 pq = vOP * uPw.z;
vec4 pwA = texture2D(tPw, pq.zy * 1.1) * pwW.x + texture2D(tPw, pq.xz * 1.1) * pwW.y + texture2D(tPw, pq.xy * 1.1 + .37) * pwW.z;
pwB = texture2D(tPw, pq.zy * 3.7) * pwW.x + texture2D(tPw, pq.xz * 3.7) * pwW.y + texture2D(tPw, pq.xy * 3.7) * pwW.z;
pwD = smoothstep(.78 - uPw.x * .62, 1.02 - uPw.x * .5, pwA.r * .72 + pwB.r * .28 + (.5 - pwB.g) * .3);
diffuseColor.rgb *= .84 + .32 * pwB.g; diffuseColor.rgb = mix(diffuseColor.rgb, uPk * (.7 + .6 * pwB.r), pwD * min(.9, .45 + uPw.x));`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + pwD * .38 + (pwA.r - .5) * .22 + (.5 - pwB.g) * .3, .05, 1.);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1. - pwD * .75;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ vec2 ga = texture2D(tPw, pq.zy * 3.7).ba - .5, gb = texture2D(tPw, pq.xz * 3.7).ba - .5, gc = texture2D(tPw, pq.xy * 3.7).ba - .5;
vec3 d = vec3(0., ga.y, ga.x) * pwW.x + vec3(gb.x, 0., gb.y) * pwW.y + vec3(gc.x, gc.y, 0.) * pwW.z; normal = normalize(normal - normalize(normalMatrix * vON) * 0. - normalMatrix * d * uPw.y * 1.6); }`);
  };
  m.customProgramCacheKey = () => 'pw1'; m.needsUpdate = true; return m;
}
export const powiel = (m, q) => { const k = m.clone(); if (m.userData.pw) powloka(k, { ...m.userData.pw, ...q }); else if (q) powloka(k, q); return k; };
export const auto = m => m.userData.pw || m.transparent || m.emissiveIntensity > 1 ? m : powloka(m, m.isMeshPhysicalMaterial ? { brud: .06, ziarno: .05, kol: '#4b4236', sk: .7 } : m.metalness > .6 ? { brud: .2, ziarno: .22 } : m.roughness > .85 ? { brud: .2, ziarno: .5, kol: '#4a4238' } : { brud: .14, ziarno: .16 });
