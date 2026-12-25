// Koła: opona z profilem, rowkami i blokami bieżnika, felga (6 wzorów) z ramion o zaokrąglonym przekroju, osobna nieruchoma piasta z tarczą i zaciskiem.
// Oś koła = X lokalnie, zewnętrzna strona = +X.
import * as THREE from 'three';
import { Zlep, M, mat } from './zlep.js';
const pam = new Map(), V2 = P => P.map(p => new THREE.Vector2(...p)), osX = g => g.rotateZ(-Math.PI / 2), gl = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
/* siatka z tablicy punktów [i][j] -> geometria z gładkimi normalnymi */
function krata(P) { const a = P.length, b = P[0].length, p = [], I = []; for (const w of P) for (const q of w) p.push(...q); for (let i = 1; i < a; i++) for (let j = 1; j < b; j++) { const A = (i - 1) * b + j - 1, B = A + 1, C = i * b + j, D = C - 1; I.push(A, D, B, B, D, C); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
const promien = (R, cale) => Math.min(cale * .0127 + .008, R - .045);
export function koloGeo(R, cale, wzor = 0, szer = .2, lod = 0, kolor = '#c8ccd0') {
  const q = [R, cale, wzor, szer, lod, kolor].join(); if (pam.has(q)) return pam.get(q);
  const Z = new Zlep(), r = promien(R, cale), seg = [32, 16, 10][lod], h = szer / 2, F = mat(kolor, .26, .85, { cc: .7 }), F2 = mat(kolor, .4, .8), hr = R - r, gum = mat('#0f1011', .82), row = mat('#050505', .95);
  // opona: stopka, bok z rantem ochronnym, bark, czoło z rowkami
  const bok = [[r - .006, h * .80], [r + .006, h * .90], [r + .012, h * .93], [r + hr * .3, h * 1.02], [r + hr * .5, h * 1.05], [r + hr * .52, h * 1.035], [r + hr * .86, h * .965], [R - .005, h * .87]], bk = [[0, 2, 4, 6, 7], [0, 2, 4, 7], [0, 4, 7]][lod].map(i => bok[i]);
  const rowki = lod ? [] : [0], cz = [[R - .0015, h * .8]]; for (const c of rowki) cz.push([R - .0008, h * c + .0045], [R - .0085, h * c + .0032], [R - .0085, h * c - .0032], [R - .0008, h * c - .0045]); cz.push([R - .0015, -h * .8]);
  Z.add(osX(new THREE.LatheGeometry(V2([...bk, ...cz, ...bk.map(([a, b]) => [a, -b]).reverse()].reverse()), seg)), gum);
  if (lod < 1) { const n = 32, bl = [-1, 0, 1].map(s => new THREE.PlaneGeometry(.006, h * .15).rotateZ(s * .35).rotateY(Math.PI / 2).rotateZ(Math.PI / 2)); for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = (i + (s > 0 ? .5 : 0)) / n * Math.PI * 2; Z.add(bl[s + 1], row, [s * h * .69, Math.cos(a) * (R + .0004), Math.sin(a) * (R + .0004)], [a, 0, 0]); } }
  // obręcz: rant, gniazdo, wnętrze
  const zr = h * .86, G = [[r + .008, zr + .004], [r + .0095, zr], [r + .006, zr - .006], [r - .002, zr - .008], [r - .009, zr - .014], [r - .012, zr - .03], [r - .03, zr - .055], [r - .036, 0], [r - .026, -h * .6], [r - .008, -h * .9]]; Z.add(osX(new THREE.LatheGeometry(V2([[0, 1, 3, 5, 6, 9], [0, 3, 6, 9], [0, 3, 9]][lod].map(i => G[i]).reverse()), seg)), F);
  // ramiona: n sztuk, skręt kat(r), półszerokość pol(r) [m], położenie czoła x(r), grubość gr
  const nr = [4, 2, 1][lod], poprz = [[[-1, 1], [-1, .16], [-.86, 0], [-.45, 0], [0, 0], [.45, 0], [.86, 0], [1, .16], [1, 1]], [[-1, 1], [-.85, 0], [.85, 0], [1, 1]], [[-1, .1], [1, .1]]][lod];
  const ram = (n, r0, r1, pol, x, o = {}) => { for (let i = 0; i < n; i++) { const P = []; for (let a = 0; a <= nr; a++) { const ro = r0 + (r1 - r0) * a / nr, w = pol(ro), t0 = (i + (o.f || 0)) / n * Math.PI * 2 + (o.kat ? o.kat(ro) : 0), xx = x(ro); P.push(poprz.map(([v, d]) => { const t = t0 + v * w / ro; return [xx - d * (o.gr || .03) - (o.wkl || 0) * (1 - v * v) * (d ? 0 : 1), Math.cos(t) * ro, Math.sin(t) * ro]; })); } Z.add(krata(P), o.m || F); } };
  const xs = zr - .012, talerz = ro => xs - .004 - .02 * (1 - gl(ro, r * .15, r * .95)), tlo = x => Z.add(new THREE.CircleGeometry(r * .97, seg).rotateY(Math.PI / 2), M.czern, [x, 0, 0]);
  if (wzor === 0 || wzor === 6) { // kołpak: 9 (albo 6) szerokich pól na czarnym tle
    const K = mat(kolor, .38, .55, { cc: .5 }); tlo(xs - .03); ram(wzor ? 6 : 9, r * .2, r * .955, ro => ro * (wzor ? 1.5 : 1) * (.29 - .1 * gl(ro, r * .3, r * .8)) + .004, ro => xs + .012 - .022 * gl(ro, r * .45, r) - .006 * (1 - gl(ro, 0, r * .3)), { m: K, gr: .02 }); Z.add(osX(new THREE.LatheGeometry(V2([[r * .985, .0], [r * .975, .006], [r * .93, .007], [r * .915, .002], [r * .912, -.012]].reverse()), seg)), K, [xs - .008, 0, 0]); Z.add(osX(new THREE.LatheGeometry(V2([[0, .012], [r * .1, .0115], [r * .2, .007], [r * .27, .002], [r * .275, -.008]].reverse()), [28, 14, 8][lod])), K, [xs + .004, 0, 0]);
  } else {
    if (lod > 1) tlo(xs - .035);
    if (wzor === 1) ram(5, r * .16, r * .965, ro => .021 + .026 * gl(ro, r * .75, r * .18) + .014 * gl(ro, r * .7, r), talerz, { gr: .034, wkl: .003 });
    if (wzor === 2) ram(15, r * .2, r * .965, ro => .0062 + .004 * gl(ro, r * .75, r), talerz, { gr: .026 });
    if (wzor === 3) for (const s of [-1, 1]) ram(11, r * .22, r * .965, () => .006, talerz, { gr: .02, f: .25 * s, kat: ro => s * .62 * (ro / r - .2) });
    if (wzor === 4) { ram(20, r * .3, r * .955, ro => ro * .11, () => xs - .004, { kat: ro => .7 * (ro / r), gr: .02, m: F2 }); Z.add(osX(new THREE.LatheGeometry(V2([[0, .0], [r * .33, 0], [r * .36, -.012]].reverse()), seg)), F, [xs + .002, 0, 0]); }
    if (wzor === 7) for (const s of [-1, 1]) ram(6, r * .2, r * .965, ro => .010 + .004 * gl(ro, r * .7, r), talerz, { gr: .028, f: .12 * s, kat: ro => s * .17 * gl(ro, r * .2, r) });
    if (wzor === 5) ram(8, r * .18, r * .965, ro => ro * .24 + .002, ro => xs - .012 * gl(ro, r * .5, r) - .004, { gr: .03 });
    Z.add(osX(new THREE.LatheGeometry(V2([[.026, .004], [.03, .001], [r * .3, -.004], [r * .34, -.014], [r * .34, -.045]].reverse()), lod > 1 ? 10 : 32)), F, [talerz(r * .25) + .004, 0, 0]);
    Z.cyl(M.plast, .026, .028, .012, [talerz(r * .2) + .004, 0, 0], [0, 0, -Math.PI / 2], lod > 1 ? 8 : 20); if (lod < 1) for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .6; Z.cyl(M.stal, .008, .0085, .016, [talerz(r * .25) - .002, Math.cos(a) * .052, Math.sin(a) * .052], [0, 0, -Math.PI / 2], 6); }
  }
  if (lod < 1) Z.cyl(M.guma, .003, .004, .03, [zr - .02, r * .86, 0], [0, 0, -1.2], 6);
  if (lod > 0 && wzor) Z.cyl(M.stal, r * .74, r * .74, .02, [-.005, 0, 0], [0, 0, Math.PI / 2], lod > 1 ? 12 : 32);
  const g = Z.geo(); pam.set(q, g); return g;
}
/* piasta: nie kręci się z kołem i zostaje na aucie po jego zdjęciu */
export function piastaGeo(R, cale) {
  const q = 'p' + R + cale; if (pam.has(q)) return pam.get(q); const Z = new Zlep(), r = promien(R, cale), rt = r * .76, T = mat('#8d9296', .28, .9), rdz = mat('#4a3a32', .8, .5);
  Z.add(osX(new THREE.LatheGeometry(V2([[rt * .56, .011], [rt, .010], [rt, .004], [rt * .97, 0], [rt, -.004], [rt, -.011], [rt * .56, -.011]].reverse()), 22)), T, [.004, 0, 0]);
  Z.add(osX(new THREE.LatheGeometry(V2([[0, .046], [.03, .045], [.033, .03], [rt * .5, .029], [rt * .55, .024], [rt * .57, .01]].reverse()), 14)), rdz, [.004, 0, 0]); for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + .6; Z.cyl(M.stal, .006, .006, .03, [.044, Math.cos(a) * .052, Math.sin(a) * .052], [0, 0, 1.571], 5); }
  Z.add(osX(new THREE.LatheGeometry(V2([[rt * .62, .034], [rt * .7, .041], [rt * .95, .04], [rt * 1.06, .032], [rt * 1.09, .0], [rt * 1.06, -.032], [rt * .95, -.046], [rt * .7, -.046], [rt * .62, -.036]].reverse()), 10, -1.15, .85)), mat('#6a6e70', .45, .7), [.004, 0, 0]);
  Z.cyl(M.stal, .04, .05, .12, [-.06, 0, 0], [0, 0, 1.571], 12); Z.box(rdz, .05, r * 1.1, .07, [-.06, .02, 0]); Z.rura(M.guma, [[-.03, rt * .5, -rt * .4], [-.12, rt * .6, -rt * .5], [-.2, rt * 1.2, -.05]], .006, 6, 4);
  const w = Z.geo(); pam.set(q, w); return w;
}
