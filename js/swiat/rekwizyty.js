// Powtarzalne rekwizyty: drzewa, latarnie, auta, ludzie, billboardy, opony, ławki.
import * as THREE from 'three';
import { kolor, czesc, scal, instancje, plamaSwiatla, stozekSwiatla } from './wspolne.js';
import { uvSzyldu, uvBillboardu } from './tekstury.js';

const lokalny = (x, y, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c]; };

export function szyld(Z, nazwa, x, y, z, yaw, w, h, ramka = true) {
  const P = lokalny(x, y, z, yaw);
  Z.quad('szyld', P(-w / 2, -h / 2, .08), P(w / 2, -h / 2, .08), P(w / 2, h / 2, .08), P(-w / 2, h / 2, .08), uvSzyldu(nazwa));
  if (ramka) { const c = P(0, -h / 2 - .08, 0); Z.box('kolor', c[0], c[1], c[2], w + .16, h + .16, .12, yaw, kolor(0x2a2c30)); }
}
export function billboard(S, x, z, yaw, nr, y = 0) {
  const P = lokalny(x, y, z, yaw), szary = kolor(0x4a4e55), Z = S.Z;
  for (const d of [-2.4, 2.4]) { const p = P(d, 0, -.2); Z.box('kolor', p[0], p[1], p[2], .22, 3, .22, yaw, szary); }
  const t = P(0, 2.55, 0); Z.box('kolor', t[0], t[1], t[2], 6.3, 3.3, .14, yaw, szary);
  Z.quad('szyld', P(-3, 2.7, .09), P(3, 2.7, .09), P(3, 5.7, .09), P(-3, 5.7, .09), uvBillboardu(nr));
  S.kol.box(x, z, 2.7, .35, yaw);
}

// samochód zaparkowany / dekoracyjny (przód = lokalne +Z)
export function auto(Z, x, y, z, yaw, hex, typ = 'sedan', przechyl = 0) {
  const P = lokalny(x, y, z, yaw), k = kolor(hex), ciem = kolor(0x17181b), felga = kolor(0xb8bcc4);
  // bryła o przekroju bocznym: punkty [z, y], szerokość dół/góra
  const bryla = (kl, pkt, wd, wg, col, maxy) => {
    const miny = Math.min(...pkt.map(p => p[1]));
    const w = p => (wd + (wg - wd) * (p[1] - miny) / (maxy - miny || 1)) / 2;
    const n = pkt.length;
    for (let i = 0; i < n; i++) {
      const a = pkt[i], b = pkt[(i + 1) % n];
      Z.quad(kl, P(-w(a), a[1], a[0]), P(w(a), a[1], a[0]), P(w(b), b[1], b[0]), P(-w(b), b[1], b[0]), [0, 0, 1, 1], col);
    }
    for (let i = 1; i < n - 1; i++) {
      for (const [sg, q] of [[1, [pkt[0], pkt[i], pkt[i + 1]]], [-1, [pkt[0], pkt[i + 1], pkt[i]]]]) {
        const v = q.map(p => P(sg * w(p), p[1], p[0]));
        Z.tri(kl, v[0], v[1], v[2], [0, 0], [1, 0], [1, 1], col);
      }
    }
  };
  const tyl = typ === 'kombi' ? -2.05 : typ === 'hatch' ? -1.75 : -1.25, dach = typ === 'coupe' ? 1.34 : 1.5;
  const koniec = typ === 'hatch' ? -1.85 : -2.2;
  // obrys boczny (z, y) przeciwnie do ruchu wskazówek patrząc od strony +X
  bryla('lakier', [[2.15, .34], [koniec, .34], [koniec, .95], [-1.2, 1], [1, .93], [2.05, .74], [2.2, .52]], 1.78, 1.72, k, 1);
  bryla('szklo', [[1.02, .9], [tyl - .12, .95], [tyl + .28, dach - .06], [.25, dach - .06]], 1.66, 1.4, kolor(0x2a3848), dach);
  bryla('lakier', [[.32, dach - .08], [tyl + .22, dach - .08], [tyl + .38, dach + .02], [.12, dach + .02]], 1.45, 1.36, k, dach);
  for (const sx of [-.82, .82]) for (const sz of [1.4, -1.38]) {
    if (typ === 'wrak' && sz > 0) continue;
    const kolo = (r, sze, col) => {
      for (let i = 0; i < 10; i++) {
        const a = i / 10 * 6.2832, b = (i + 1) / 10 * 6.2832, o = sx > 0 ? sze : -sze;
        const p = (u, dx) => P(sx + dx, .33 + Math.sin(u) * r, sz + Math.cos(u) * r);
        if (sx > 0) { Z.quad('kolor', p(a, -sze), p(a, o), p(b, o), p(b, -sze), [0, 0, 1, 1], col); Z.tri('kolor', P(sx + o, .33, sz), p(b, o), p(a, o), [0, 0], [1, 0], [1, 1], col); }
        else { Z.quad('kolor', p(b, -sze), p(b, o), p(a, o), p(a, -sze), [0, 0, 1, 1], col); Z.tri('kolor', P(sx + o, .33, sz), p(a, o), p(b, o), [0, 0], [1, 0], [1, 1], col); }
      }
    };
    kolo(.33, .12, ciem); kolo(.19, .13, felga);
  }
  const lampa = (lx, ly, lz, col, ry) => { const c = P(lx, ly, lz); Z.box('kolor', c[0], c[1], c[2], .36, .13, .06, ry, col); };
  lampa(-.6, .6, 2.17, kolor(0xfff6d0), yaw); lampa(.6, .6, 2.17, kolor(0xfff6d0), yaw);
  lampa(-.62, .74, koniec, kolor(0x9c1512), yaw); lampa(.62, .74, koniec, kolor(0x9c1512), yaw);
}

export function drzewa(S, lista) {
  // niskopoligonowe kule z gładkimi (promienistymi) normalnymi
  const kula = new THREE.IcosahedronGeometry(1, 0), mala = new THREE.IcosahedronGeometry(1, 0), pien = new THREE.CylinderGeometry(.13, .22, 2.4, 5, 1, true);
  for (const k of [kula, mala]) { const p = k.attributes.position, n = k.attributes.normal; for (let i = 0; i < p.count; i++) n.setXYZ(i, p.getX(i), p.getY(i), p.getZ(i)); }
  const g = scal([
    czesc(pien, 0x5a4232, 0, 1.2, 0),
    czesc(kula, 0x4f7d2e, 0, 3.5, 0, 0, 0, 0, 1.75, 1.55, 1.75),
    czesc(mala, 0x5f9137, .85, 3.0, .35, .4, .3, 0, 1.15, 1, 1.15),
    czesc(mala, 0x456d2a, -.75, 3.1, -.5, 0, 1, .5, 1.2, 1.05, 1.2),
    czesc(mala, 0x689a3a, .1, 4.55, -.2, .2, .5, 0, 1.05, .9, 1.05),
  ]);
  kula.dispose(); mala.dispose(); pien.dispose();
  const tinty = [0xffffff, 0xe4f0c8, 0xc9dcc0, 0xfff0b8, 0xf0ffdc];
  for (const d of lista) { d.ry ??= S.r() * 6.3; d.s ??= .8 + S.r() * .5; d.kol ??= tinty[S.r() * tinty.length | 0]; d.sy ??= .9 + S.r() * .3; }
  const daleko = d => Math.abs(d.x) > 232 || Math.abs(d.z) > 232;
  const blisko = S.rodzaj === 'miasto' ? lista.filter(d => !daleko(d)) : lista;
  instancje(S.grupa, g, S.M.kolor, blisko, { sektor: S.sektor, rzuca: true, nazwa: 'drzewa' });
  if (blisko !== lista) instancje(S.grupa, g, S.M.kolor, lista.filter(daleko), { sektor: S.sektor, nazwa: 'drzewa_tlo' });
}

// latarnie: lista [{x,y,z,ry}] – ramię w lokalnym +Z
export function latarnie(S, lista) {
  const slup = new THREE.CylinderGeometry(.07, .13, 6.4, 6), pudlo = new THREE.BoxGeometry(1, 1, 1);
  const g = scal([czesc(slup, 0x50555e, 0, 3.2, 0), czesc(pudlo, 0x50555e, 0, 6.35, .55, 0, 0, 0, .09, .09, 1.2), czesc(pudlo, 0x3a3e46, 0, 6.33, 1.25, 0, 0, 0, .34, .16, .62)]);
  const h = scal([czesc(pudlo, 0xffdfa0, 0, 6.23, 1.27, 0, 0, 0, .26, .05, .5)]);
  slup.dispose(); pudlo.dispose();
  const dane = lista.map(l => ({ ...l, obst: S.kol.kolo(l.x, l.z, .18, true) }));
  instancje(S.grupa, g, S.M.kolor, dane, { sektor: S.sektor, rzuca: true, nazwa: 'latarnie' });
  instancje(S.grupa, h, S.M.swiatlo, dane, { sektor: S.sektor, nazwa: 'klosze' });
  if (S.noc) for (const l of lista) {
    const x = l.x + Math.sin(l.ry) * 1.6, z = l.z + Math.cos(l.ry) * 1.6, m = S.deszcz ? 1.25 : 1;
    plamaSwiatla(S.Z, x, .14, z, 9.5, [.5 * m, .3 * m, .12 * m]);
    stozekSwiatla(S.Z, x - Math.sin(l.ry) * .35, .15, z - Math.cos(l.ry) * .35, 3.3, 6.05, [1, .7, .35], 8);
  }
}

export function maszty(S, lista, cel) { // maszty z reflektorami (tor, drag, derby)
  const Z = S.Z, sz = kolor(0x6a7078);
  for (const [x, z] of lista) {
    const [cx, cz] = cel(x, z), yaw = Math.atan2(cx - x, cz - z), P = lokalny(x, 0, z, yaw);
    Z.walec('kolor', x, 0, z, .3, .18, 18, 6, sz);
    const g = P(0, 17.6, 0); Z.box('kolor', g[0], g[1], g[2], 3.4, 1.7, .35, yaw, sz);
    for (let i = -1; i <= 1; i++) for (let j = 0; j < 2; j++) { const p = P(i * 1.05, 17.75 + j * .75, .2); Z.box('swiatlo', p[0], p[1], p[2], .85, .55, .08, yaw, [1, .97, .88]); }
    S.kol.kolo(x, z, .4);
    if (S.noc) {
      const d = Math.hypot(cx - x, cz - z) || 1, k = Math.min(1, 20 / d), tx = x + (cx - x) * k, tz = z + (cz - z) * k;
      plamaSwiatla(Z, tx, S.wys(tx, tz) + .07, tz, 22, [.035, .042, .055]);
      const a = P(0, 18, .5);
      for (const o of [-1, 1]) Z.quad('stozek', [tx + o * Math.cos(yaw) * 9, .1, tz - o * Math.sin(yaw) * 9], [tx - o * Math.cos(yaw) * 9, .1, tz + o * Math.sin(yaw) * 9], a, a, [0, 0, 1, 1], [.6, .7, .9]);
    }
  }
}

// kibice: instancje tułowi i głów
export function ludzie(S, lista) {
  if (S.jakosc === 0) lista = lista.filter((_, i) => i % 3 === 0);
  const t = new THREE.CylinderGeometry(.18, .27, .75, 5, 1, true), gl = new THREE.IcosahedronGeometry(.17, 0);
  const cialo = scal([czesc(t, 0xffffff, 0, .9, 0)]);
  const reszta = czesc(gl, 0xc99a7a, 0, 1.42, 0);
  t.dispose(); gl.dispose();
  const barwy = [0xa8443c, 0x41689c, 0xc9a54a, 0x4f7d5a, 0xc9c6bd, 0x6c5080, 0xb87040, 0x2b303a, 0x3c4658, 0x55504a];
  for (const e of lista) { e.kol = barwy[S.r() * barwy.length | 0]; e.s = .88 + S.r() * .28; e.ry ??= S.r() * 6.3; }
  instancje(S.grupa, cialo, S.M.kolor, lista, { nazwa: 'ludzie' });
  instancje(S.grupa, reszta, S.M.kolor, lista.map(e => ({ ...e, kol: null })), { nazwa: 'glowy' });
}

// trybuna: środek przedniej krawędzi (x,y,z), przód = lokalne +Z (w stronę toru)
export function trybuna(S, x, y, z, yaw, dl, rzedy = 6, dachowa = true) {
  const P = lokalny(x, y, z, yaw), Z = S.Z, beton = kolor(0xa8a6a0), kibice = [];
  const krzeslo = [0xc23b30, 0x2f62b0, 0xe0b030];
  for (let r = 0; r < rzedy; r++) {
    const c = P(0, 0, -r * 1.1 - .55);
    Z.box('kolor', c[0], c[1], c[2], dl, .8 + r * .55, 1.1, yaw, beton);
    const s = P(0, .8 + r * .55, -r * 1.1 - .85);
    Z.box('kolor', s[0], s[1], s[2], dl - .6, .18, .35, yaw, kolor(krzeslo[r % 3]));
    for (let u = -dl / 2 + .6; u < dl / 2 - .5; u += .85) if (S.r() < .55) {
      const p = P(u + S.r() * .2, .8 + r * .55, -r * 1.1 - .5);
      kibice.push({ x: p[0], y: p[1] - .1, z: p[2], ry: yaw + (S.r() - .5) });
    }
  }
  const gl = -rzedy * 1.1, h = .8 + rzedy * .55;
  const t = P(0, 0, gl - .15); Z.box('kolor', t[0], t[1], t[2], dl, h + 1.2, .3, yaw, kolor(0x6f7580));
  if (dachowa) {
    for (let u = -dl / 2 + .2; u <= dl / 2; u += (dl - .4) / Math.max(2, Math.round(dl / 9))) { const p = P(u, 0, gl - .35); Z.box('kolor', p[0], p[1], p[2], .22, h + 3.6, .22, yaw, kolor(0x50555e)); }
    const d = P(0, h + 3.4, gl / 2 - .2); Z.box('blacha', d[0], d[1], d[2], dl + 1, .18, rzedy * 1.1 + 1.6, yaw, kolor(0xc8473a), { spod: true, tex: [4, 4] });
    for (let u = -dl / 2 + 3; u < dl / 2 - 2; u += 7) { const p = P(u, h + 3.3, -1); Z.box('swiatlo', p[0], p[1], p[2], 1.4, .08, .3, yaw, [1, .93, .75], { spod: true }); }
  }
  const b = P(0, 0, .12); Z.box('kolor', b[0], b[1], b[2], dl, 1, .2, yaw, kolor(0xe8e6e0));
  const m = P(0, 0, gl / 2); S.kol.box(m[0], m[2], dl / 2, -gl / 2 + .4, yaw);
  ludzie(S, kibice);
}

export function geoOpon() { // stos trzech opon jako jedna bryła obrotowa (144 trójkąty)
  const pkt = [[.34, 0], [.56, .08], [.56, .28], [.44, .34], [.56, .42], [.56, .62], [.44, .68], [.56, .76], [.54, .98], [.25, 1.02]].map(p => new THREE.Vector2(...p));
  const t = new THREE.LatheGeometry(pkt, 8), g = czesc(t, 0xffffff);
  t.dispose();
  const p = g.attributes.position, c = g.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), ciemne = Math.abs(y - .34) < .02 || Math.abs(y - .68) < .02 || y > 1 ? .008 : y > .36 && y < .66 ? .06 : .022;
    c.setXYZ(i, ciemne, ciemne, ciemne * 1.1);
    if (y > .36 && y < .66) c.setXYZ(i, .09, .09, .09);
  }
  return g;
}
