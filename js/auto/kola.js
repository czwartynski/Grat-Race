// Koła: opona z bieżnikiem i felga (6 wzorów). Oś koła = X lokalnie, zewnętrzna strona = +X.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Zlep, M, mat } from './zlep.js';
const pam = new Map();
export function koloGeo(R, cale, wzor = 0, szer = .2, lod = 0, kolor = '#c8ccd0') {
  const q = [R, cale, wzor, szer, lod, kolor].join(); if (pam.has(q)) return pam.get(q);
  const Z = new Zlep(), r = Math.min(cale * .0127 + .008, R - .045), seg = [96, 48, 22][lod], h = szer / 2, F = mat(kolor, .28, .8, { cc: .6 }), osX = g => g.rotateZ(-Math.PI / 2), hr = R - r;
  const pr = [[r - .012, -h * .86], [r + .01, -h * .96], [r + hr * .55, -h * 1.04], [R - .02, -h * .97], [R - .004, -h * .82], [R, -h * .45], [R, h * .45], [R - .004, h * .82], [R - .02, h * .97], [r + hr * .55, h * 1.04], [r + .01, h * .96], [r - .012, h * .86]].map(p => new THREE.Vector2(...p));
  Z.add(osX(new THREE.LatheGeometry(pr, seg)), M.guma);
  if (lod < 2) { const kl = new THREE.BoxGeometry(.006, szer * .3, .012); for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; for (const s of [-1, 1]) Z.add(kl, M.czern, [s * h * .55, Math.cos(a) * (R - .001), Math.sin(a) * (R - .001)], [a, s * .35, Math.PI / 2]); } }
  Z.add(osX(new THREE.LatheGeometry([[r - .02, -h * .85], [r - .035, 0], [r - .025, h * .7], [r - .004, h * .86], [r + .006, h * .9]].map(p => new THREE.Vector2(...p)), seg)), F);
  Z.cyl(M.stal, r * .72, r * .72, .018, [-.005, 0, 0], [0, 0, Math.PI / 2], lod > 1 ? 14 : 48); // tarcza
  if (lod < 2) Z.box(mat('#8e2a20', .5, .3), .05, r * .5, .09, [-.005, r * .5, -r * .2], [-.4, 0, 0]);
  const x = h * .62, szpr = (n, w, d, o = {}) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + (o.f || 0), g = lod > 1 ? new THREE.BoxGeometry(d, r * .84, w) : new RoundedBoxGeometry(d, r * .84, w, 3, Math.min(d, w) * .4); const P = g.attributes.position; for (let j = 0; j < P.count; j++) if (P.getY(j) > 0) { P.setZ(j, P.getZ(j) * (o.k || .7)); P.setX(j, P.getX(j) + (o.b || .018)); } g.computeVertexNormals(); Z.add(g, o.m || F, [x - .012, Math.cos(a + (o.sk || 0)) * r * .54, Math.sin(a + (o.sk || 0)) * r * .54], [a + (o.nach || 0), 0, 0]); } };
  if (wzor === 0) { Z.cyl(M.czern, r * .93, r * .93, .02, [x - .03, 0, 0], [0, 0, Math.PI / 2], seg); const g = new THREE.LatheGeometry([[.0, .03], [r * .3, .028], [r * .62, .012], [r * .9, .018], [r * .97, .0]].reverse().map(p => new THREE.Vector2(...p)), seg); Z.add(osX(g), F, [x - .005, 0, 0]); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; if (lod > 1) Z.box(M.czern, .012, .075, .03, [x + .013, Math.cos(a) * r * .74, Math.sin(a) * r * .74], [a, 0, 0]); else Z.obl(M.czern, .014, .07, .026, [x + .012, Math.cos(a) * r * .74, Math.sin(a) * r * .74], [a, 0, 0], .012, 3); } }
  if (wzor === 1) szpr(5, .078, .034, { k: .62 });
  if (wzor === 2) szpr(14, .02, .026, { k: .9 });
  if (wzor === 3) { szpr(12, .015, .022, { nach: .5, k: .9 }); szpr(12, .015, .022, { nach: -.5, k: .9 }); }
  if (wzor === 4) { Z.cyl(F, r * .95, r * .95, .012, [x - .01, 0, 0], [0, 0, Math.PI / 2], seg); szpr(20, .03, .02, { nach: .35, k: 1.3, m: mat(kolor, .4, .7) }); }
  if (wzor === 5) szpr(8, .055, .03, { k: 1.15, b: .008 });
  Z.cyl(F, r * .2, r * .26, .05, [x - .008, 0, 0], [0, 0, -Math.PI / 2], 20); Z.cyl(M.plast, r * .12, r * .12, .006, [x + .022, 0, 0], [0, 0, Math.PI / 2], 16);
  const g = Z.geo(); pam.set(q, g); return g;
}
export const SRUBY = n => Array.from({ length: n }, (_, i) => i / n * Math.PI * 2);
