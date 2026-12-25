// Auto3D: składa model z karoserii, kół, wnętrza i silnika. Panele można otwierać, giąć i odrywać.
import * as THREE from 'three';
import { AUTA } from '../dane.js';
import { karoseria } from './karoseria.js';
import { Zlep, M, mat, matAuta, noweU } from './zlep.js';
import { koloGeo, piastaGeo } from './kola.js';
import { silnikGeo } from './silniki3d.js';
import { model, czesci } from './modele.js';
export { wczytajModele, MODELE } from './modele.js';

export const SZKLO = new THREE.MeshPhysicalMaterial({ color: '#10181a', roughness: .04, metalness: 0, transparent: true, opacity: .42, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.5, side: THREE.DoubleSide, depthWrite: false });
const KLOSZ = new THREE.MeshPhysicalMaterial({ color: '#0b0e10', roughness: .03, transparent: true, opacity: .2, clearcoat: 1, clearcoatRoughness: .01, envMapIntensity: 2.4, depthWrite: false });
const SZKLO_AI = new THREE.MeshPhysicalMaterial({ color: '#0b1012', roughness: .06, metalness: .2, clearcoat: 1, envMapIntensity: 1.4, side: THREE.DoubleSide });
const FELGA0 = { thalia: 6, golf: 7, passat: 5, mazda6: 2, rx8: 1, infiniti: 3, maybach: 4 };   // wzór seryjny (stan.felga = 0)
const tabl = new Map();
function tablica(txt) {
  if (tabl.has(txt)) return tabl.get(txt); const c = document.createElement('canvas'); c.width = 256; c.height = 56; const g = c.getContext('2d'); g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, 256, 56); g.fillStyle = '#1743a5'; g.fillRect(0, 0, 26, 56); g.fillStyle = '#fff'; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText('PL', 13, 48);
  g.strokeStyle = '#111'; g.lineWidth = 4; g.strokeRect(2, 2, 252, 52); g.fillStyle = '#111'; g.font = 'bold 42px "Barlow Condensed",sans-serif'; g.fillText(txt, 140, 43); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = new THREE.MeshStandardMaterial({ map: t, roughness: .5 }); tabl.set(txt, m); return m;
}
const los = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 1 | 0, (s >>> 0) / 4294967296);

export class Auto3D {
  constructor(stan, o = {}) {
    this.stan = stan; this.o = o; this.A = AUTA[stan.typ]; this.lod = o.lod || 0; this.mod = model(stan.typ); this.K = this.mod ? { opis: this.mod.opis } : karoseria(stan.typ, this.lod); this.u = noweU(); this.mat = matAuta(this.u); this.szklo = this.lod > 1 ? SZKLO_AI : SZKLO;
    this.group = new THREE.Group(); this.nad = new THREE.Group(); this.group.add(this.nad); this.panele = {}; this.kola = []; this.kat = {}; if (this.mod) this.budujModel(); else this.buduj(); this.odswiez();
  }
  siatka(geo, m = this.mat, cien = true) { const s = new THREE.Mesh(geo, m); s.castShadow = cien; s.receiveShadow = !this.lod; return s; }
  buduj() {
    const { K, A } = this, k = K.opis.k, z0 = K.opis.z0, w2 = A.W / 2, zX = x => z0 - x, ZZ = this.Zd = new Zlep(), ZW = new Zlep();
    // wnętrze
    const yp = k.gc + .1, dA = k.d[0], dB = k.d[1], dC = k.d[2], xs = Math.min(dB - .22, dA + .72), xt = A.dwoje ? dB + .28 : dB + .62, yb = K.opis.pas(xs), sz = (A.W - .36) / 2 - .06, xk = k.szT[0];
    ZW.box(M.wn, A.W - .22, .04, xk - dA + .5, [0, yp, zX((xk + dA) / 2)]);
    const fotel = (x, X, s = 1) => { ZW.box(M.wn, sz * .94, .14, .48 * s, [x, yp + .2, zX(X)], [-.12, 0, 0]); ZW.box(M.wn, sz * .92, .56, .13, [x, yp + .5, zX(X + .28 * s)], [-.26, 0, 0]); ZW.box(M.wn, sz * .5, .15, .09, [x, yp + .86, zX(X + .4 * s)], [-.2, 0, 0]); };
    this.fotele = {}; const el = (n, f) => { const Z0 = ZW.p; const Z = new Zlep(); const st = { ...ZW }; f(Z); this.fotele[n] = Z; };
    const naZ = (Z, x, X, s, w) => { Z.obl(M.wn, w, .16, .5 * s, [x, yp + .2, zX(X)], [-.12, 0, 0], .07); Z.obl(M.wn, w, .58, .15, [x, yp + .5, zX(X + .28 * s)], [-.26, 0, 0], .07); for (const b of [-1, 1]) Z.obl(M.wn, .09, .46, .2, [x + b * w * .46, yp + .47, zX(X + .24 * s)], [-.26, 0, 0], .044); for (const b of (w > .8 ? [-1, 1] : [0])) Z.obl(M.wn, w > .8 ? .24 : w * .52, .16, .09, [x + b * w * .28, yp + (w > .8 ? .8 : .86), zX(X + (w > .8 ? .42 : .4) * s)], [-.2, 0, 0], .044); };
    naZ(ZW, sz * .56, xs, 1, sz * .94); el('pasazer', Z => naZ(Z, -sz * .56, xs, 1, sz * .94)); if (stanTyl(A)) el('tylna', Z => naZ(Z, 0, xt, .8, A.W - .5));
    const xd = K.opis.xh1 + .3, yd = K.opis.pas(xd); ZW.obl(M.plast, A.W - .34, .2, .36, [0, yd - .08, zX(xd)], [.15, 0, 0], .08); ZW.box(M.wn, .2, .28, .4, [0, yd - .3, zX(xd + .1)]);
    ZW.add(new THREE.TorusGeometry(.17, .016, 8, 26), M.guma, [sz * .56, yd + .02, zX(xd + .27)], [-.42, 0, 0]); ZW.box(M.plast, .3, .035, .02, [sz * .56, yd + .02, zX(xd + .27)], [-.42, 0, 0]); ZW.box(M.plast, .05, .02, .02, [.0, yp + .28, zX(xd + .35)]);
    this.dajKierowce(yp, sz, xs, xd, yd);
    // podwozie, komora silnika, wnęki kół
    const { ra } = K.opis; ZZ.box(M.czern, A.W * .72, .06, A.L * .8, [0, k.gc + .03, zX(A.L / 2)]); for (const ax of [A.fo, A.fo + A.wb]) { for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(ra + .004, ra + .004,   .26, this.lod > 1 ? 12 : 40, 1, true, -.55, Math.PI + 1.1).rotateZ(Math.PI / 2); ZZ.add(g, M.nadk, [s * (w2 - .2), A.R, zX(ax)]); ZZ.add(new THREE.CircleGeometry(ra + .004, 32, -.55, Math.PI + 1.1), M.nadk, [s * (w2 - .33), A.R, zX(ax)], [0, 1.571, 0]); } ZZ.cyl(M.stal, .03, .03, A.track, [0, A.R, zX(ax)], [0, 0, 1.571], 8); }
    if (this.lod < 2) {
      const xm = A.tylny ? A.L - .42 : A.fo - .02, ym = A.tylny ? .5 : k.p.find(q => q[3] === 'h0')[1] - (A.premium || A.luks || ['v6', 'v8'].includes(this.dzS()) ? .32 : .2); const cof = A.duzy && A.tylny ? .5 : 0; if (!cof) ZZ.box(M.czern, A.W * .7, .02, K.opis.xh1 - .3, [0, .32, zX(K.opis.xh1 / 2 + .1)]); const yh = k.p.find(q => q[3] === 'h1')[1] - .07, yg = k.p.find(q => q[3] === 'h0')[1] - .07; ZZ.box(M.czern, A.W * .66, yh - .3, .03, [0, (yh + .3) / 2, zX(K.opis.xh1 + cof)]); ZZ.box(M.siatka, A.W * .5, yg - .3, .04, [0, (yg + .3) / 2, zX(.34 + cof)]); ZZ.box(M.alu, A.W * .66, .09, .06, [0, .4, zX(.2 + cof)]); ZZ.box(M.alu, A.W * .7, .09, .06, [0, .46, zX(A.L - .14)]);
      this.dajSilnik(ym, xm);
      if (!A.tylny) { ZZ.box(M.plast, .2, .18, .16, [w2 * .56, ym + .02, zX(A.fo + .16)]); ZZ.box(M.czerw, .03, .02, .03, [w2 * .56 + .05, ym + .12, zX(A.fo + .16)]); ZZ.kula(mat('#d9e4d6', .3), .09, [-w2 * .58, ym + .04, zX(A.fo + .2)]); ZZ.cyl(mat('#1d63c9', .4), .035, .035, .03, [-w2 * .58, ym + .13, zX(A.fo + .2)]); for (const s of [-1, 1]) if (A.hydro) ZZ.kula(mat('#5c8f3a', .35, .3), .07, [s * w2 * .62, ym - .06, zX(A.fo + .02)]); }
    }
    // wydech, tablice, wycieraczki, antena
    if (!/^e_/.test(this.stan.silnik)) ZZ.cyl(M.chrom, .03, .03, .14, [-w2 * .5, k.gc + .06, zX(A.L - .03)], [1.571, 0, 0], 12); if (A.premium) ZZ.cyl(M.chrom, .03, .03, .14, [w2 * .5, k.gc + .06, zX(A.L - .03)], [1.571, 0, 0], 12);
    if (k.relingi) for (const s of [-1, 1]) { const y = x => { const q = K.opis.S.find(p => p[0] >= x) || [0, 1.4]; return q[1] - .012; }; const X0 = 2.15, X1 = 4.25, P = []; for (let i = 0; i <= 8; i++) { const x = X0 + (X1 - X0) * i / 8; P.push([s * (w2 - .245), y(x) + (i % 8 ? .035 : -.02), zX(x)]); } ZZ.rura(M.plast, P, .012, 24, 6); }
    if (k.dach) { this.u.uDach.value.set(...new THREE.Color(k.dach).toArray(), k.dachY || k.b[3][1] + .035); }
    this.kadM = this.siatka(K.kad.geo()); this.nad.add(this.kadM); this.resM = this.siatka(ZZ.geo(), this.mat, false); this.wnM = this.siatka(ZW.geo(), this.mat, false); this.nad.add(this.resM, this.wnM);
    for (const n in this.fotele) { const m = this.fotele[n] = this.siatka(this.fotele[n].geo(), this.mat, false); this.nad.add(m); }
    if (K.szybyG) { this.szM = this.siatka(K.szybyG, this.szklo, false); this.szM.renderOrder = 2; this.nad.add(this.szM); }
    if (K.kloszG) { const m = this.siatka(K.kloszG, KLOSZ, false); m.renderOrder = 3; this.nad.add(m); }
    this.dajCien();
    for (const n in K.panele) {
      const p = K.panele[n]; if (p.geo) this.panel(n, p.geo, p.szyba, p.os);
    }
    if (this.lod < 2 || this.o.tablice) { const T = tablica(this.o.rej || (this.stan.typ === 'karawan' ? 'BL 666' : '') || 'BL ' + (parseInt(this.stan.id, 36) % 90000 + 10000 || 13370)), g = new THREE.PlaneGeometry(.5, .11), przod = K.opis.S[0][1] - .06, yt = k.klapa === 'deck' ? k.zd[1] - .08 : k.zd[1] + .12, xx = K.opis.S.findLast(q => q[1] >= yt - .05)[0]; const a = new THREE.Mesh(g, T), b = new THREE.Mesh(g, T); a.position.set(0, przod, z0 + .012); b.position.set(0, yt, zX(xx) - .022); b.rotation.y = Math.PI; b.rotation.x = 0; (this.panele.zderzakP || this.nad).add(a); if (this.panele.zderzakP) a.position.sub(this.panele.zderzakP.position); this.nad.add(b); }
    // wycieraczki
    if (this.lod < 2) { const S = K.opis.S, u1 = K.zn; const h1 = k.p.find(q => q[3] === 'h1'), w1 = k.p.find(q => q[3] === 'w1'), kat = Math.atan2(w1[1] - h1[1], w1[0] - h1[0]); this.wyc = new THREE.Group(); this.wyc.position.set(0, h1[1] + .02, zX(h1[0] + .03) + .015); this.wyc.rotation.x = -(Math.PI / 2 - kat); this.wycR = []; for (const x of [w2 * .5, -w2 * .12]) { const Z = new Zlep(), d = w2 * .62; Z.box(M.plast, .012, d * .7, .01, [0, d * .35, .022]); Z.box(M.guma, .01, d, .018, [0, d * .62, .012]); const m = this.siatka(Z.geo(), this.mat, false); m.position.set(x, 0, 0); m.rotation.z = 1.42; m.userData.panel = 'wycieraczki'; this.wyc.add(m); this.wycR.push(m); } this.nad.add(this.wyc); }
    if (k.popup) { this.pop = []; const [px, sz2] = k.popup; for (const s of [-1, 1]) { const g = new THREE.Group(), Z = new Zlep(), X = .34, y = K.opis.S.find(q => q[0] >= X)[1]; Z.obl(M.lak, sz2, .13, .1, [0, -.06, 0], null, .02); Z.box(M.swP, sz2 - .06, .085, .01, [0, -.065, .052]); Z.box(M.chrom, sz2 - .03, .105, .006, [0, -.065, .049]); g.add(this.siatka(Z.geo())); g.position.set(s * px, y - .03, zX(X)); g.userData.y = y; this.nad.add(g); this.pop.push(g); } }
    this.dajKoguta(); this.dajPiasty();
  }
  dajKierowce(yp, sz, xs, xd, yd) {
    this.sr = { yp, sz, xs, xd, yd };
    if (this.o.kierowca === false) return; const zX = x => this.K.opis.z0 - x, Z = new Zlep(), sk = mat('#d9a27c', .7), ko = mat(this.o.kombinezon || '#d8691c', .8), rek = mat('#1b1c1e', .8), hx = sz * .56, kask = this.o.kask || this.lod;
    Z.obl(ko, .36, .3, .22, [hx, yp + .56, zX(xs + .17)], [-.2, 0, 0], .1, 5); Z.obl(ko, .31, .32, .2, [hx, yp + .36, zX(xs + .12)], [-.2, 0, 0], .09, 5); Z.cyl(kask ? ko : sk, .05, .06, .1, [hx, yp + .74, zX(xs + .19)]);
    if (kask) { const kk = mat(this.o.kask || '#e9e4d2', .22, 0, { cc: 1 }); Z.kula(kk, .13, [hx, yp + .87, zX(xs + .18)], [.94, 1, 1.08], 26); Z.obl(kk, .15, .08, .1, [hx, yp + .8, zX(xs + .1)], null, .04, 5); Z.kula(M.polysk, .124, [hx, yp + .885, zX(xs + .165)], [.93, .56, 1.08], 22); }
    else { Z.kula(sk, .1, [hx, yp + .87, zX(xs + .18)], [.86, 1.16, 1.02], 22); Z.kula(mat('#3a2a1e', .8), .104, [hx, yp + .9, zX(xs + .195)], [.9, 1.05, 1], 18); Z.obl(sk, .022, .035, .03, [hx, yp + .86, zX(xs + .075)], null, .01); }
    for (const s of [-1, 1]) { Z.rura(ko, [[hx + s * .17, yp + .64, zX(xs + .16)], [hx + s * .23, yp + .5, zX(xs)], [hx + s * .2, yd - .02, zX(xd + .52)], [hx + s * .15, yd + .03, zX(xd + .33)]], .042, 14, 9); Z.kula(rek, .045, [hx + s * .15, yd + .04, zX(xd + .3)], [.9, 1.1, .9], 12); Z.rura(ko, [[hx + s * .09, yp + .26, zX(xs + .05)], [hx + s * .12, yp + .34, zX(xs - .3)], [hx + s * .11, yp + .1, zX(xs - .6)]], .065, 12, 9); }
    this.kier = this.siatka(Z.geo(), this.mat, false); this.nad.add(this.kier);
  }
  dajSilnik(ym, xm) { const { A } = this; Zlep.q = this.lod ? .4 : .7; this.silMesh = this.siatka(silnikGeo(this.stan.silnik, this.stan.czesci?.turbo || 0)); Zlep.q = 1; this.silMesh.position.set(0, ym - .04, this.K.opis.z0 - xm); const naped = A.naped === 'RWD' && !A.tylny; if (naped && !['v8', 'v6', 'hybryda'].includes(this.dzS())) this.silMesh.rotation.y = Math.PI / 2; this.silMesh.scale.setScalar(A.typ === 'maluch' ? .8 : .92); this.nad.add(this.silMesh); }
  dajCien() { const { A } = this; this.group.add(this.cienK = new THREE.Mesh(new THREE.PlaneGeometry(A.W * 1.28, A.L * 1.12), cienM())); this.cienK.rotation.x = -Math.PI / 2; this.cienK.position.set(0, .012, A.wb / 2 + A.fo - A.L / 2); this.cienK.renderOrder = -1; }
  dajKoguta() { if (!this.o.policja) return; const { A, K } = this; this.u.uPol.value = 1; const Z = new Zlep(), y = A.H + .045; Z.box(M.plast, 1.0, .03, .2, [0, y - .03, .0]); Z.obl(M.kogN, .44, .09, .18, [.27, y + .02, 0], null, .03); Z.obl(mat('#d8112a', .15, 0, { cc: 1, sw: 7 }), .44, .09, .18, [-.27, y + .02, 0], null, .03); const m = this.siatka(Z.geo()); m.position.z = K.opis.z0 - (K.opis.k.p.find(q => q[3] === 'w1')[0] + .5); this.nad.add(m); }
  dajPiasty() { const { A } = this; for (let i = 0; i < 4; i++) { const g = new THREE.Group(), os = new THREE.Group(); g.add(os); if (this.lod < 1) { const h = this.siatka(piastaGeo(A.R, A.sr), this.mat, false); h.rotation.y = i % 2 ? Math.PI : 0; if (i % 2) h.scale.z = -1; g.add(h); } g.position.set((i % 2 ? -1 : 1) * A.track / 2, A.R, i < 2 ? A.wb / 2 : -A.wb / 2); this.group.add(g); this.kola.push({ g, os }); } }
  panel(n, geo, szyba, os) {
    const g = new THREE.Group(), m = this.siatka(geo, this.mat, !this.lod); g.position.set(...os); m.position.set(-os[0], -os[1], -os[2]); g.add(m); let s = null; if (szyba) { s = this.siatka(szyba, this.szklo, false); s.position.copy(m.position); s.renderOrder = 2; g.add(s); } g.userData = { panel: n, m, s, baza: geo }; m.userData.panel = n; this.nad.add(g); this.panele[n] = g; this.kat[n] = 0;
  }
  /* wersja z pliku modele/<typ>.bin (Blender) */
  budujModel() {
    const { A, K } = this, o = K.opis, k = o.k, z0 = o.z0, zX = x => z0 - x, w2 = A.W / 2, C = czesci(this.stan.typ, this.lod), dod = (g, m = this.mat, cien = false, ro = 0) => { if (!g) return null; const s = this.siatka(g, m, cien); s.renderOrder = ro; this.nad.add(s); return s; };
    this.kadM = dod(C.kad, this.mat, true); this.resM = dod(C.res); this.wnM = dod(C.wn); this.szM = dod(C.szyby, this.szklo, false, 2); this.kloszM = dod(C.klosz, KLOSZ, false, 3); this.fotele = {}; for (const n of ['pasazer', 'tylna']) if (C[n]) this.fotele[n] = dod(C[n]);
    if (k.dach) this.u.uDach.value.set(...new THREE.Color(k.dach).toArray(), k.dachY || k.p.find(q => q[3] === 's1')[1] + .06);
    const h1 = k.p.find(q => q[3] === 'h1'), kl = k.p.find(q => q[3] === (k.paka ? 'k0' : k.klapa === 'deck' ? 's1' : 'r1')), os = { maska: [0, h1[1], zX(h1[0])], klapa: [0, kl[1], zX(kl[0])], zderzakP: [0, k.zd[0] - .1, z0 - .1], zderzakT: [0, k.zd[1] - .1, z0 - A.L + .1] };
    for (const [s, L] of [[1, 'L'], [-1, 'P']]) { os['drzwi' + L + 'P'] = [s * w2 * .95, .6, zX(k.d[0])]; os['drzwi' + L + 'T'] = [s * w2 * .95, .6, zX(k.d[1])]; os['blotnik' + L] = [s * w2, .7, zX(A.fo)]; }
    for (const n in os) if (C[n]) this.panel(n, C[n], C[n + '_s'], os[n]);
    const s = o.srodek; this.dajKierowce(s.yp, s.sz, s.xs, s.xd, s.yd); if (this.lod < 2) this.dajSilnik(...o.sil); this.dajCien();
    if (this.lod < 2 || this.o.tablice) { const T = tablica(this.o.rej || (this.stan.typ === 'karawan' ? 'BL 666' : '') || 'BL ' + (parseInt(this.stan.id, 36) % 90000 + 10000 || 13370)), g = new THREE.PlaneGeometry(.52, .114); for (const [q, n, t] of [[o.tabP, 'zderzakP', 0], [o.tabT, o.tabT[3] || '', 1]]) { const a = new THREE.Mesh(g, T); a.rotation.order = 'YXZ'; a.position.set(0, q[0], zX(q[1])); a.rotation.set(t ? q[2] : -q[2], t ? Math.PI : 0, 0); const p = this.panele[n]; if (p) a.position.sub(p.position); (p || this.nad).add(a); } }
    if (this.lod < 2) { const w = o.wyc; this.wyc = new THREE.Group(); this.wyc.position.set(0, w.y, zX(w.X)); this.wyc.rotation.x = -(Math.PI / 2 - w.kat); this.wycR = []; w.os.forEach((x, i) => { const Z = new Zlep(), d = w.dl[i]; Z.cyl(M.plast, .016, .02, .03, [0, 0, .004], [1.571, 0, 0], 14); Z.rura(M.plast, [[0, 0, .018], [0, d * .22, .03], [0, d * .5, .024]], .0065, 8, 6); Z.obl(M.plast, .012, d * .1, .012, [0, d * .5, .02], null, .004, 2); Z.rura(M.plast, [[0, d * .5 - d * .5, .012], [0, d * .5, .016], [0, d, .01]], .0045, 14, 5); Z.box(M.guma, .003, d, .012, [0, d * .5, .006]); const m = this.siatka(Z.geo(), this.mat, false); m.position.set(x, 0, w.z?.[i] || 0); m.rotation.z = 1.42; m.userData.panel = 'wycieraczki'; this.wyc.add(m); this.wycR.push(m); }); this.nad.add(this.wyc); }
    this.dajKoguta(); this.dajPiasty();
  }
  dzS() { return { m652: 'maluch', wankel: 'wankel', v6: 'v6', v8: 'v8', v8big: 'v8', v12: 'v8', m62: 'v8', uz43: 'v8', w12p: 'v8', w12b: 'v8', v10l: 'v8', v8f: 'v8', p47: 'v8', hemi: 'v8', m46: 'v8', r40: 'v6', dwa600: 'dwusuw', s31: 'dwusuw', hyb15: 'hybryda', zen: 'hybryda' }[this.stan.silnik] || (/^e_/.test(this.stan.silnik) ? 'elektryk' : /^h_/.test(this.stan.silnik) ? 'hybryda' : 'r4'); }
  odswiez(stan = this.stan) {
    this.stan = stan; const A = this.A, u = this.u, c = stan.czesci || {}; u.uLak.value.set(stan.kolor); u.uBrud.value = stan.brud || 0; u.uPaski.value = stan.paski || 0; if (stan.pasKolor) u.uPas.value.set(stan.pasKolor); u.uMat.value = stan.mat || 0;
    const sport = Math.max(0, (c.opony || 0) - 1), szer = Math.min(.29, .15 + A.masa / 1e4 * .32 + sport * .025), dc = (c.zawieszenie > 1 ? 1 : 0), g = koloGeo(A.R, A.sr + dc, stan.felga || FELGA0[stan.typ] || 0, szer, this.lod, stan.kolorFelgi);
    this.kola.forEach((k, i) => { if (!k.m || k.m.geometry !== g) { k.os.clear(); k.m = this.siatka(g); k.m.rotation.y = i % 2 ? Math.PI : 0; k.m.userData.kolo = i; k.os.add(k.m); } k.m.visible = stan.kola[i].jest; const f = stan.kola[i].cis < .8; k.os.scale.set(1, f ? .9 : 1, 1); k.g.position.y = A.R * (f ? .9 : 1); });
    for (const n in this.panele) { const p = stan.panele[n]; if (p) { this.panele[n].visible = p.jest; } } this.wgniecenia();
    for (const n in this.fotele) this.fotele[n].visible = !stan.wywalone[n];
    this.obniz = [0, .035, .055, .075][c.zawieszenie || 0]; this.nad.position.y = -this.obniz;
    if (this.sp) { this.nad.remove(this.sp); this.sp = null; } if (stan.spoiler) this.nad.add(this.sp = this.spoiler(stan.spoiler));
    if (this.ne) { this.nad.remove(this.ne); this.ne = null; } if (stan.neon) { this.ne = new THREE.Mesh(new THREE.PlaneGeometry(A.W * 1.7, A.L * 1.15), neonM(stan.neon)); this.ne.rotation.x = -Math.PI / 2; this.ne.position.y = .03 + this.obniz; this.nad.add(this.ne); }
  }
  spoiler(t) {
    const Z = new Zlep(), { K, A } = this, k = K.opis.k, hatch = k.klapa !== 'deck', q = k.p.find(p => p[3] === (hatch ? 'r1' : 'k1')), x = hatch ? q[0] : q[0] - .16, y = hatch ? q[1] - .02 : K.opis.S.findLast(p => p[0] <= x)[1], w = A.W * .86, h = [0, .05, .16, .3][t], zz = K.opis.z0 - x;
    Z.obl(t > 1 ? M.polysk : M.lak, w * (hatch ? .82 : 1), .03, .2 + t * .03, [0, y + h, zz - .06], [.12, 0, 0], .014, 3); if (t > 1) for (const s of [-1, 1]) { Z.box(M.alu, .02, h, .1, [s * w * .3, y + h / 2, zz - .04]); Z.box(M.polysk, .012, .15, .28, [s * w * .5 * (hatch ? .82 : 1), y + h, zz - .06]); } else for (const s of [-1, 0, 1]) Z.box(M.lak, .06, h, .08, [s * w * .33, y + h / 2, zz - .03]); return this.siatka(Z.geo());
  }
  /* wgniecenia: lista {x,y,z,nx,nz,r,g} w układzie auta */
  wgniecenia() {
    const W = this.stan.wgn, kl = JSON.stringify(W); if (kl === this.wKl) return; this.wKl = kl;
    const rob = (m, baza) => { const bl = W.filter(w => { if (!baza.boundingSphere) baza.computeBoundingSphere(); const s = baza.boundingSphere; return Math.hypot(s.center.x - w.x, s.center.y - w.y, s.center.z - w.z) < s.radius + w.r; }); if (!bl.length) { if (m.geometry !== baza) { m.geometry.dispose(); m.geometry = baza; } return; }
      const g = baza.clone(), P = g.attributes.position, B = baza.attributes.position, Nb = baza.attributes.normal, mod = !!this.mod; for (let i = 0; i < P.count; i++) { let x = B.getX(i), y = B.getY(i), z = B.getZ(i), dx = 0, dy = 0, dz = 0; for (const w of bl) { const d = Math.hypot(x - w.x, (y - w.y) * 1.1, z - w.z); if (d < w.r) { const f = (1 - (d / w.r) ** 2) ** 2, wgl = mod && Nb.getX(i) * w.nx + Nb.getZ(i) * w.nz > .15 ? 1.12 : 1, sz = (mod ? .85 + .24 * Math.sin(x * 17 + w.x * 9 + y * 5) * Math.sin(y * 19 + z * 15 + w.z * 7) + .05 * Math.sin(z * 31 + y * 23 + x * 27) : .72 + .5 * Math.sin(x * 41 + w.x * 9) * Math.sin(y * 47 + z * 38 + w.z * 7)) * wgl; if (wgl > 1) { dx += w.nx * .03 * f; dz += w.nz * .03 * f; } dx += w.nx * w.g * f * sz; dz += w.nz * w.g * f * sz; dy -= w.g * f * .12; } } P.setXYZ(i, x + dx, y + dy, z + dz); }
      popNorm(g, baza); if (m.geometry !== baza) m.geometry.dispose(); m.geometry = g; };
    this.kadB ||= this.kadM.geometry; rob(this.kadM, this.kadB); if (this.mod) for (const m of [this.resM, this.szM, this.kloszM]) if (m) rob(m, m.userData.baza ||= m.geometry); for (const n in this.panele) { const d = this.panele[n].userData; rob(d.m, d.baza); if (d.s) rob(d.s, d.bazaS ||= d.s.geometry); }
  }
  wgniec(lx, ly, lz, nx, nz, sila) { const W = this.stan.wgn, w = { x: +lx.toFixed(2), y: +ly.toFixed(2), z: +lz.toFixed(2), nx: +nx.toFixed(2), nz: +nz.toFixed(2), r: +Math.min(.85, .28 + sila * .045).toFixed(2), g: +Math.min(.24, sila * .013).toFixed(3) }; const b = W.find(q => Math.hypot(q.x - w.x, q.y - w.y, q.z - w.z) < .3); if (b) { b.g = Math.min(.3, b.g + w.g * .6); b.r = Math.max(b.r, w.r); } else { W.push(w); if (W.length > 14) W.shift(); } this.wgniecenia(); }
  ktoryPanel(x, y, z) { const { A } = this, zp = this.K.opis.z0, p = zp - z, s = x > 0 ? 'L' : 'P', k = this.K.opis.k; if (p < .35) return 'zderzakP'; if (p > A.L - .35) return y > .75 ? 'klapa' : 'zderzakT'; if (Math.abs(x) < A.W * .33) return p < this.K.opis.xh1 ? 'maska' : 'klapa'; if (p < k.d[0]) return 'blotnik' + s; if (p < k.d[1]) return 'drzwi' + s + 'P'; if (p < k.d[2]) return 'drzwi' + s + 'T'; return 'zderzakT'; }
  otworz(n, t) { const g = this.panele[n]; if (!g) return; this.kat[n] = t; g.rotation.set(0, 0, 0); if (n === 'maska') g.rotation.x = -t * 1.05; else if (n === 'klapa') g.rotation.x = (this.K.opis.k.paka ? -1.5 : this.K.opis.k.klapa === 'deck' ? 1.2 : 1.35) * t; else if (n.startsWith('drzwi')) g.rotation.y = (n[5] === 'L' ? -1 : 1) * t * 1.15; else if (n === 'zderzakP') g.rotation.z = t * .16; else if (n === 'zderzakT') g.rotation.z = -t * .16; else g.rotation.y = t * .1; }
  /* odpina panel i zwraca samodzielny obiekt w układzie świata */
  oderwij(n) { const g = this.panele[n]; if (!g || !g.visible) return null; this.group.updateMatrixWorld(true); const o = new THREE.Group(), m = new THREE.Mesh(g.userData.m.geometry, this.mat); m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()), r = m.geometry.boundingBox.getSize(new THREE.Vector3()); m.position.copy(c).negate(); m.castShadow = true; o.add(m); if (g.userData.s) { const s = new THREE.Mesh(g.userData.s.geometry, this.szklo); s.position.copy(m.position); o.add(s); } this.nad.localToWorld(o.position.copy(c)); this.group.getWorldQuaternion(o.quaternion); g.visible = false; if (this.stan.panele[n]) this.stan.panele[n].jest = false; o.userData.r = Math.min(r.x, r.y, r.z) / 2 + .02; return o; }
  zdejmijKolo(i) { const k = this.kola[i]; if (!k.m.visible) return null; const o = new THREE.Group(), m = new THREE.Mesh(k.m.geometry, this.mat); m.castShadow = true; m.rotation.copy(k.m.rotation); o.add(m); k.g.getWorldPosition(o.position); k.g.getWorldQuaternion(o.quaternion); k.m.visible = false; o.userData.r = this.A.R; return o; }
  swiatla(s) { const w = this.u.uSw.value; w[1] = s.przod ? 3.2 : 0; w[2] = s.stop ? 1.5 : s.przod ? .35 : 0; w[3] = s.wst ? 1.6 : 0; w[4] = s.kL ? 6 : 0; w[5] = s.kP ? 6 : 0; w[6] = 2.2; w[7] = s.kogut || 0; if (this.pop) for (const p of this.pop) p.position.y = p.userData.y - .03 + (s.przod ? .105 : 0); }
  korektor(p, t) { const k = this.u.uKor.value; for (let i = 0; i < 8; i++) k[i] = Math.max(.12, p * (1.2 - i * .09) * (.55 + .45 * Math.sin(t * (7 + i * 2.3) + i * 1.7))); }
  /* synchronizacja z fizyką */
  zPojazdu(p) {
    this.group.position.set(p.x, p.y, p.z); this.group.rotation.set(0, p.yaw, 0); this.nad.rotation.set(-p.pitch, 0, p.roll);
    for (let i = 0; i < 4; i++) { const k = this.kola[i], q = p.kola[i], s = Math.sin(p.pitch) * k.g.position.z + Math.sin(p.roll) * k.g.position.x; k.g.position.y = q.y + s; k.g.rotation.y = q.skret || 0; k.os.rotation.x = q.obrot; if (!q.jest) k.m.visible = false; }
  }
  usun() { this.group.removeFromParent(); this.mat.dispose(); if (this.kadM.geometry !== this.kadB) this.kadM.geometry.dispose(); for (const n in this.panele) { const d = this.panele[n].userData; if (d.m.geometry !== d.baza) d.m.geometry.dispose(); } for (const m of [this.resM, this.szM, this.kloszM]) if (m?.userData.baza && m.geometry !== m.userData.baza) m.geometry.dispose(); }
}
/* normalne po wgnieceniu: gładkie normalne bazy + zmiana wynikająca z odkształcenia (zachowuje ostre ranty i gładki lakier poza wgnieceniem) */
function popNorm(g, baza) {
  const N0 = baza.attributes.normal.array.slice(), B = baza.userData.n0 ||= (() => { const b = new THREE.BufferGeometry(); b.setAttribute('position', baza.attributes.position); b.setIndex(baza.index); b.computeVertexNormals(); return b.attributes.normal.array; })(); g.computeVertexNormals(); const N = g.attributes.normal.array;
  for (let i = 0; i < N.length; i += 3) { const x = N0[i] + (N[i] - B[i]) * .9, y = N0[i + 1] + (N[i + 1] - B[i + 1]) * .9, z = N0[i + 2] + (N[i + 2] - B[i + 2]) * .9, l = Math.hypot(x, y, z) || 1; N[i] = x / l; N[i + 1] = y / l; N[i + 2] = z / l; }
}
const stanTyl = () => true, nM = new Map();
function neonM(k) { if (nM.has(k)) return nM.get(k); const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.55, '#999'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const m = new THREE.MeshBasicMaterial({ color: k, map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: .8 }); nM.set(k, m); return m; }
let cM; function cienM() { if (cM) return cM; const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); g.filter = 'blur(12px)'; g.fillStyle = 'rgba(0,0,0,.95)'; g.beginPath(); g.roundRect(20, 22, 88, 212, 24); g.fill(); cM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, opacity: .8, polygonOffset: true, polygonOffsetFactor: -2 }); return cM; }
