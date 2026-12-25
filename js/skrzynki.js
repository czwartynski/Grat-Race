// Skrzynki na trasie: kanister z turbo i paczka z niespodzianką na rywali. Zbierają wszyscy, po chwili wracają. Prezent niezużyty do mety przepada.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { D } from './dzwiek.js';
const los = a => a[Math.random() * a.length | 0];
export const czySkrzynki = () => localStorage.getItem('gr_skrz') !== '0', ustawSkrzynki = v => localStorage.setItem('gr_skrz', v ? 1 : 0);
export const PREZENTY = ['olej', 'olej', 'gwozdzie', 'piana', 'piana', 'dym', 'dym', 'sol', 'golebie'], NAZWY = { olej: 'olej', gwozdzie: 'gwoździe', piana: 'armatka z pianą', dym: 'zasłona dymna', sol: 'sól', golebie: 'gołębie' };
const WRACA = 14, R = 1.9;
let bry; function bryly() {
  if (bry) return bry; const std = (c, r, m = 0, x = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...x }), cv = (t, tlo, k) => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.fillStyle = tlo; g.fillRect(0, 0, 128, 128); g.fillStyle = k; g.font = '700 84px "Barlow Condensed", sans-serif'; g.textAlign = 'center'; g.fillText(t, 64, 95); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; };
  const kan = new THREE.Group(), pac = new THREE.Group(), nieb = std('#1f7fd6', .35, .3), stal = std('#c4cace', .3, .9), dod = (G, g, m, x, y, z, rz = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.rotation.z = rz; q.castShadow = true; G.add(q); };
  dod(kan, new RoundedBoxGeometry(.72, .8, .34, 3, .07), nieb, 0, 0, 0); for (const x of [-.2, 0, .2]) dod(kan, new THREE.CapsuleGeometry(.025, .2, 3, 8), nieb, x, .47, 0, 0); dod(kan, new THREE.CapsuleGeometry(.03, .42, 3, 8), stal, 0, .58, 0, Math.PI / 2); dod(kan, new THREE.CylinderGeometry(.07, .07, .14, 14), stal, .28, .5, 0, -.5); for (const s of [1, -1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(.5, .5), std('#fff', .5, 0, { map: cv('N₂O', '#1f7fd6', '#fff') })); q.position.z = s * .176; q.rotation.y = s < 0 ? Math.PI : 0; kan.add(q); }
  const kart = std('#a9804f', .85), tas = std('#ff7a1a', .45); dod(pac, new RoundedBoxGeometry(.8, .7, .8, 2, .03), kart, 0, 0, 0); dod(pac, new THREE.BoxGeometry(.13, .712, .812), tas, 0, 0, 0); dod(pac, new THREE.BoxGeometry(.812, .712, .13), tas, 0, 0, 0);
  const po = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -5 }); return bry = { kan, pac, ring: new THREE.RingGeometry(.62, .76, 28).rotateX(-Math.PI / 2), po };
}
export class Skrzynki {
  constructor(w) {
    this.w = w; this.L = []; this.dar = {}; const B = bryly(), T = w.trasa, P = []; if (w.o.tryb === 'derby') for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283 + .4, r = (w.W.promien || 40) * (i % 2 ? .3 : .62); P.push([Math.sin(a) * r, Math.cos(a) * r, i % 3 === 0]); }
    else if (T) { const n = Math.max(2, Math.floor((w.o.cel || T.dl) / 190)), b = Math.min(3.1, T.szer / 2 - 1.8); for (let i = 0; i < n; i++) { const q = T.pkt(((T.start || 0) + 130 + i * 190) % T.dl); [-b, 0, b].forEach((s, j) => P.push([q.x + Math.cos(q.yaw) * s, q.z - Math.sin(q.yaw) * s, (i + j) % 3 === 1])); } }
    P.forEach(([x, z, t], i) => { const m = new THREE.Group(), c = (t ? B.kan : B.pac).clone(), r = new THREE.Mesh(B.ring, B.po); m.add(c, r); r.position.y = -.72; m.position.set(x, w.W.wys(x, z) + .78, z); w.scena.add(m); this.L.push({ x, z, t, m, c, y: m.position.y, f: i, czeka: 0 }); });
  }
  krok(dt) {
    const w = this.w; for (const s of this.L) { if (s.czeka > 0) { s.czeka -= dt; s.m.visible = s.czeka <= 0; continue; } s.f += dt; s.c.rotation.y = s.f * 1.3; s.c.position.y = Math.sin(s.f * 2.2) * .07; for (const a of w.auta) if (!a.wypadl && !a.cywil && !a.pol && !a.meta && Math.hypot(a.p.x - s.x, a.p.z - s.z) < R) { this.zbierz(a, s); break; } }
    for (const a of w.auta) if (a.prez && (a.prezT -= dt) < 0) { const n = a.prez; a.prez = null; if (!a.wypadl && !a.meta) w.rzuc(a, n); }
  }
  zbierz(a, s) {
    const w = this.w; s.czeka = WRACA; s.m.visible = false; for (let i = 0; i < 12; i++) w.cz.dodaj(s.x, s.y, s.z, (Math.random() - .5) * 5 + a.p.vx * .5, 1 + Math.random() * 3, (Math.random() - .5) * 5 + a.p.vz * .5, { zycie: .6, r: .1, wzrost: 0, kolor: s.t ? [.3, .7, 1] : [1, .6, .25], alfa: .9, graw: 6 });
    if (s.t) { if (a.gracz) { w.doping = Math.max(w.doping || 0, 2.6); D.fx('nitro', { sila: .6 }); w.hud.wpis('Turbo z kanistra!'); } else a.turbo = 2.2; return; }
    const n = los(PREZENTY); if (!a.gracz) { if (!a.prez) { a.prez = n; a.prezT = 2 + Math.random() * 6; } return; } const G = w.o.gadzety; G[n] = (G[n] || 0) + 1; this.dar[n] = (this.dar[n] || 0) + 1; w.hud.gadzety(); w.hud.wpis('W paczce: ' + NAZWY[n] + '.'); D.fx('sukces', { sila: .35 });
  }
  /* przy użyciu najpierw schodzi prezent; reszta przepada na mecie */
  uzyto(n) { if (this.dar[n] > 0) this.dar[n]--; }
  oddaj() { const G = this.w.o.gadzety; for (const n in this.dar) G[n] = Math.max(0, (G[n] || 0) - this.dar[n]); this.dar = {}; }
}
