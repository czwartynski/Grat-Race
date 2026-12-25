// Pomoc na trasie: strzałki na jezdni (cała trasa / tylko zakręty / wyłączone), znaki przed zakrętami, piasek, w którym można się zakopać.
import * as THREE from 'three';
const kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const TRYBY = ['Wyłączone', 'Tylko zakręty', 'Cała trasa'];
export const tryb = () => { const t = localStorage.getItem('gr_strz'); return t === null ? 1 : +t; };
export const ustawTryb = t => localStorage.setItem('gr_strz', t);
const ILE = 18;
export class Strzalki {
  constructor(w) {
    this.w = w; this.tryb = tryb(); const s = new THREE.Shape(); s.moveTo(-.95, -.45); s.lineTo(0, .55); s.lineTo(.95, -.45); s.lineTo(.95, -.95); s.lineTo(0, .05); s.lineTo(-.95, -.95); s.closePath(); const g = new THREE.ShapeGeometry(s); g.rotateX(Math.PI / 2); g.scale(1, 1, 1);
    this.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ transparent: true, opacity: .78, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), ILE); this.m.frustumCulled = false; this.m.renderOrder = 2; this.m.count = 0; for (let i = 0; i < ILE; i++) this.m.setColorAt(i, new THREE.Color('#fff')); w.scena.add(this.m); this.o = new THREE.Object3D(); this.o.rotation.order = 'YXZ'; this.K = ['#f2f5f4', '#ffb02e', '#ff4a38'].map(c => new THREE.Color(c));
  }
  zmien() { this.tryb = (this.tryb + 2) % 3; ustawTryb(this.tryb); this.w.hud.wpis('Strzałki: ' + TRYBY[this.tryb].toLowerCase() + '.'); }
  /* punkt trasy; próba może mieć własną linię x(z), np. slalom między bramkami */
  pkt(s) { const P = this.w.proba, q = this.w.trasa.pkt(s); if (!P?.linia) return q; const x = P.linia(q.z), d = P.linia(q.z + 2) - x; return { x, z: q.z, yaw: Math.atan2(d, 2), krzyw: (P.linia(q.z + 6) - 2 * P.linia(q.z) + P.linia(q.z - 6)) / 36 }; }
  krok() {
    const { w, m, o } = this, p = w.g.p, T = w.trasa; let n = 0; const wst = w.proba?.et === 1; this.zak = null;
    if (T && w.faza !== 'koniec') {
      const s0 = this.s = T.rzut(p.x, p.z, this.s).s, v = Math.max(0, p.v), mu = p.spec.mu * .8, kr = 7, od = wst ? 2 : 7 + v * .28, a = Math.ceil((s0 + od) / kr);
      for (let i = 0; this.tryb && i < ILE; i++) {
        const s = wst ? s0 - 5 - i * 5 : (a + i) * kr; if (wst && i > 3 || !T.petla && (s > T.dl || s < 0)) break; const q = this.pkt(s); let k = 0, vm = 99; for (let d = 0; d <= 28; d += 7) { const kk = Math.abs(this.pkt(s + d).krzyw); k = Math.max(k, kk); if (kk > .004) vm = Math.min(vm, Math.sqrt(mu * 9.8 / kk)); }
        if (this.tryb === 1 && k < .013 && !wst) continue; const dz = Math.max(0, s - s0), lim = Math.sqrt(vm * vm + 2 * 6 * dz), W = w.fSwiat.wys, sy = Math.sin(q.yaw), cy = Math.cos(q.yaw); o.position.set(q.x, W(q.x, q.z) + .06, q.z); o.rotation.set(-Math.atan2(W(q.x + sy, q.z + cy) - W(q.x - sy, q.z - cy), 2), q.yaw + (wst ? Math.PI : 0), 0); o.scale.setScalar(this.tryb === 1 ? .72 : 1); o.updateMatrix(); m.setMatrixAt(n, o.matrix); m.setColorAt(n, this.K[v > lim ? 2 : v > lim * .86 ? 1 : 0]); n++;
      }
      if (this.tryb && !wst && !w.proba) for (let d = 10; d < 130; d += 8) { const k = T.pkt(s0 + d).krzyw; if (Math.abs(k) > .013) { this.zak = { d, k: T.pkt(s0 + d + 14).krzyw || k }; break; } }
    }
    m.count = n; if (n) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }
  usun() { this.m.removeFromParent(); this.m.geometry.dispose(); this.m.material.dispose(); }
}
/* zakręty: {s0, s1, sg, k} */
export function zakrety(T, prog = .012) { const L = []; let a = null; for (let s = 0; s <= T.dl; s += 2) { const k = Math.abs(T.pkt(s).krzyw); if (k > prog && a === null) a = s; if ((k <= prog || s + 2 > T.dl) && a !== null) { if (s - a > 8) { const q = T.pkt((a + s) / 2).krzyw; L.push({ s0: a, s1: s, sg: Math.sign(q), k: Math.abs(q) }); } a = null; } } return L; }
function tablica(rys, w = 128, h = 128) { const c = document.createElement('canvas'); c.width = w; c.height = h; rys(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
/* tablice przed ciasnymi zakrętami i strzały na zewnątrz łuku */
export function znaki(w) {
  const T = w.trasa, G = w.W.grupa, W = T.szer / 2, wys = w.W.wys, slup = [], Z = { l: [], p: [], 100: [], 50: [], ost: [] };
  const dod = (k, s, bok, h) => { const q = T.pkt((s + T.dl) % T.dl), x = q.x + Math.cos(q.yaw) * bok, z = q.z - Math.sin(q.yaw) * bok; if (T.rzut && Math.abs(T.rzut(x, z).bok) < W + 1) return; const y = wys(x, z); Z[k].push([x, y + h, z, q.yaw + Math.PI]); slup.push([x, y, z, h, q.yaw]); };
  for (const z of zakrety(T, .02)) { const zew = -z.sg; dod('100', z.s0 - 100, zew * (W + 2.6), 1.35); dod('50', z.s0 - 50, zew * (W + 2.6), 1.35); if (z.k > .03) dod('ost', z.s0 - 72, -zew * (W + 2.6), 1.7); for (let s = z.s0 + 4; s < z.s1 + 8; s += 11) dod(z.sg > 0 ? 'l' : 'p', s, zew * (W + (z.k > 1 / 45 ? 12.3 : 2.8)), 1.15); }
  const szer = kier => tablica((g, a, b) => { g.fillStyle = '#c4231f'; g.fillRect(0, 0, a, b); g.fillStyle = '#f4f4f0'; g.translate(kier < 0 ? a : 0, 0); g.scale(kier < 0 ? -1 : 1, 1); g.beginPath(); g.moveTo(26, 14); g.lineTo(62, 14); g.lineTo(104, 64); g.lineTo(62, 114); g.lineTo(26, 114); g.lineTo(66, 64); g.fill(); }), dyst = t => tablica((g, a, b) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, a, b); g.strokeStyle = '#15181b'; g.lineWidth = 7; g.strokeRect(6, 6, a - 12, b - 12); g.fillStyle = '#15181b'; g.font = '700 58px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, a / 2, b / 2 + 3); });
  const ostrz = tablica((g, a, b) => { g.fillStyle = '#f2c21d'; g.strokeStyle = '#c4231f'; g.lineWidth = 13; g.lineJoin = 'round'; g.beginPath(); g.moveTo(a / 2, 12); g.lineTo(a - 11, b - 16); g.lineTo(11, b - 16); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#15181b'; g.fillRect(a / 2 - 5, 46, 10, 36); g.fillRect(a / 2 - 5, 90, 10, 10); });
  const o = new THREE.Object3D(), geo = { l: [1, .8], p: [1, .8], 100: [.8, .62], 50: [.8, .62], ost: [.95, .85] }, tx = { l: () => szer(-1), p: () => szer(1), 100: () => dyst('100'), 50: () => dyst('50'), ost: () => ostrz };
  for (const k in Z) if (Z[k].length) { const g = new THREE.PlaneGeometry(...geo[k]), M = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: tx[k](), roughness: .5, alphaTest: .5, emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 }), Z[k].length), T2 = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#6b7176', roughness: .6, alphaMap: null }), k === 'ost' ? 0 : Z[k].length); Z[k].forEach(([x, y, z, r], i) => { o.position.set(x + Math.sin(r) * .05, y, z + Math.cos(r) * .05); o.rotation.set(0, r, 0); o.updateMatrix(); M.setMatrixAt(i, o.matrix); if (k !== 'ost') { o.rotation.y = r + Math.PI; o.position.set(x + Math.sin(r) * .04, y, z + Math.cos(r) * .04); o.updateMatrix(); T2.setMatrixAt(i, o.matrix); } }); M.castShadow = true; G.add(M); if (k !== 'ost') G.add(T2); }
  if (slup.length) { const S = new THREE.InstancedMesh(new THREE.CylinderGeometry(.03, .03, 1, 10), new THREE.MeshStandardMaterial({ color: '#8d9499', roughness: .4, metalness: .7 }), slup.length); slup.forEach(([x, y, z, h, r], i) => { o.position.set(x, y + h / 2, z); o.rotation.set(0, r, 0); o.scale.set(1, h, 1); o.updateMatrix(); S.setMatrixAt(i, o.matrix); }); o.scale.set(1, 1, 1); G.add(S); }
}
/* piasek: opór i zakopywanie. Mocny gaz przy małej prędkości kopie dół, delikatny wyprowadza. */
export function piasek(w, a, dt) {
  const p = a.p; if (w.o.rodzaj !== 'tor') return; const t = w.tarcie0(p.x, p.z), jest = t > .4 && t < .5; a.gs = (a.gs || 0) + (p.wej.gaz - (a.gs || 0)) * Math.min(1, dt * 2.6); if (!jest) { a.zak = Math.max(0, (a.zak || 0) - dt * 2); return; }
  const v = Math.hypot(p.vx, p.vz), luz = p.spec.guma?.l || 1; if (a.gracz) { if (v < 4 && a.gs > .62) a.zak = kl((a.zak || 0) + dt * .5 * (a.gs - .4) / luz); else if (a.gs > .06 || p.bieg < 0) a.zak = kl((a.zak || 0) - dt * .3 * luz); if (a.zak > .35 && !a.zakI) { a.zakI = 1; w.hud.duzy('Zakopane!', 'Delikatnie, stukaj w gaz. Albo R: powrót na tor'); } if (a.zak < .05) a.zakI = 0; }
  const op = (1 + (a.zak || 0) * 4.2 + Math.min(2.2, v * .12)) / luz * dt, f = v > 1e-3 ? Math.max(0, 1 - op / v) : 1; p.vx *= f; p.vz *= f; if (v > 3 || a.gs > .5) if (Math.random() < .6) { const b = Math.random() < .5 ? 1 : -1, s = Math.sin(p.yaw), c = Math.cos(p.yaw); w.cz.dodaj(p.x + c * b * .7 - s * 1.2, p.y + .15, p.z - s * b * .7 - c * 1.2, p.vx * .3 - s * a.gs * 3, 1.8, p.vz * .3 - c * a.gs * 3, { zycie: .8, r: .22, wzrost: 1, kolor: [.68, .58, .42], alfa: .6, graw: 5 }); }
}
