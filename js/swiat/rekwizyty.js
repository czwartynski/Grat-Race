// Powtarzalne rekwizyty: drzewa, latarnie, auta, ludzie, billboardy, opony, ławki.
import * as THREE from 'three';
import { kolor, czesc, scal, instancje, plamaSwiatla, stozekSwiatla } from './wspolne.js';
import { uvSzyldu, uvBillboardu } from './tekstury.js';
import { kibice, ludzie } from './efekty.js';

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
      Z.quad(kl, P(w(a), a[1], a[0]), P(-w(a), a[1], a[0]), P(-w(b), b[1], b[0]), P(w(b), b[1], b[0]), [0, 0, 1, 1], col);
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
    // opona (bieżnik + bok) i płaski dekiel
    const n = Z.lekki ? 5 : 7, o = sx > 0 ? .12 : -.12, kt = u => [.33 + Math.sin(u) * .33, sz + Math.cos(u) * .33], ft = u => [.33 + Math.sin(u) * .19, sz + Math.cos(u) * .19];
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, A = kt(a), B = kt(b);
      Z.quad('kolor', P(sx - .12, A[0], A[1]), P(sx + .12, A[0], A[1]), P(sx + .12, B[0], B[1]), P(sx - .12, B[0], B[1]), [0, 0, 1, 1], ciem);
      for (const [f, col, dx] of (Z.lekki ? [[kt, ciem, o]] : [[kt, ciem, o], [ft, felga, o * 1.08]])) {
        const p = f(a), q = f(b), c0 = P(sx + dx, .33, sz), pa = P(sx + dx, p[0], p[1]), pb = P(sx + dx, q[0], q[1]);
        if (sx > 0) Z.tri('kolor', c0, pb, pa, [0, 0], [1, 0], [1, 1], col); else Z.tri('kolor', c0, pa, pb, [0, 0], [1, 0], [1, 1], col);
      }
    }
  }
  const lampa = (lx, ly, lz, col, ry) => { const c = P(lx, ly, lz); Z.box('kolor', c[0], c[1], c[2], .36, .13, .06, ry, col); };
  if (Z.lekki) return;
  lampa(-.6, .6, 2.17, kolor(0xfff6d0), yaw); lampa(.6, .6, 2.17, kolor(0xfff6d0), yaw);
  lampa(-.62, .74, koniec, kolor(0x9c1512), yaw); lampa(.62, .74, koniec, kolor(0x9c1512), yaw);
}

// latarnie: lista [{x,y,z,ry}] – ramię w lokalnym +Z
export function latarnie(S, lista) {
  const slup = new THREE.CylinderGeometry(.07, .13, 6.4, 6), pudlo = new THREE.BoxGeometry(1, 1, 1);
  const g = scal([czesc(slup, 0x50555e, 0, 3.2, 0), czesc(pudlo, 0x50555e, 0, 6.35, .55, 0, 0, 0, .09, .09, 1.2), czesc(pudlo, 0x3a3e46, 0, 6.33, 1.25, 0, 0, 0, .34, .16, .62)]);
  const h = scal([czesc(pudlo, 0xffdfa0, 0, 6.23, 1.27, 0, 0, 0, .26, .05, .5)]);
  slup.dispose(); pudlo.dispose();
  const dane = lista.map(l => ({ ...l, obst: S.kol.kolo(l.x, l.z, .16, false, { nazwa: 'latarnia' }) }));
  instancje(S.grupa, g, S.M.kolor, dane, { sektor: S.sektor, rzuca: true, nazwa: 'latarnie' });
  instancje(S.grupa, h, S.M.swiatlo, dane, { sektor: S.sektor, nazwa: 'klosze' });
  if (S.noc) for (const l of lista) {
    const x = l.x + Math.sin(l.ry) * 1.6, z = l.z + Math.cos(l.ry) * 1.6, m = S.deszcz ? 1.25 : 1;
    plamaSwiatla(S.Z, x, .14, z, 9.5, [.32 * m, .23 * m, .13 * m]);
    stozekSwiatla(S.Z, x - Math.sin(l.ry) * .35, .15, z - Math.cos(l.ry) * .35, 3.3, 6.05, [.55, .38, .2], 8);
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
      for (const o of [-1, 1]) Z.quad('stozek', [tx + o * Math.cos(yaw) * 9, .1, tz - o * Math.sin(yaw) * 9], [tx - o * Math.cos(yaw) * 9, .1, tz + o * Math.sin(yaw) * 9], a, a, [0, 0, 1, 1], [.32, .38, .5]);
    }
  }
}

// trybuna: środek przedniej krawędzi (x,y,z), przód = lokalne +Z (w stronę toru)
export function trybuna(S, x, y, z, yaw, dl, rzedy = 6, dachowa = true) {
  const P = lokalny(x, y, z, yaw), Z = S.Z, beton = kolor(0x9c9a94), dalsi = [], blisko = [];
  const krzeslo = [0x8a3a34, 0x35557c, 0x9a8040];
  for (let r = 0; r < rzedy; r++) {
    const c = P(0, 0, -r * 1.1 - .55);
    Z.box('kolor', c[0], c[1], c[2], dl, .8 + r * .55, 1.1, yaw, beton);
    const s = P(0, .8 + r * .55, -r * 1.1 - .85);
    Z.box('kolor', s[0], s[1], s[2], dl - .6, .18, .35, yaw, kolor(krzeslo[r % 3]));
    for (let u = -dl / 2 + .6; u < dl / 2 - .5; u += .68) if (S.r() < .78) {
      const bryla = S.jakosc > 0 && r < (S.rodzaj === 'derby' && S.jakosc === 2 ? 2 : 1), p = P(u + S.r() * .14 - .07, 0, -r * 1.1 - (bryla ? .9 : .7)), ry = yaw + (S.r() - .5) * .35;
      if (bryla) blisko.push({ odc: (u + dl / 2) / 14 | 0, x: p[0], y: y + .8 + r * .55 - .72, z: p[2], ry, siedzi: true });
      else dalsi.push({ x: p[0], y: y + .8 + r * .55 - .7, z: p[2], ry });
    }
  }
  const gl = -rzedy * 1.1, h = .8 + rzedy * .55;
  const t = P(0, 0, gl - .15); Z.box('kolor', t[0], t[1], t[2], dl, h + 1.2, .3, yaw, kolor(0x6f7580));
  if (dachowa) {
    for (let u = -dl / 2 + .2; u <= dl / 2; u += (dl - .4) / Math.max(2, Math.round(dl / 9))) { const p = P(u, 0, gl - .35); Z.box('kolor', p[0], p[1], p[2], .22, h + 3.6, .22, yaw, kolor(0x50555e)); }
    const d = P(0, h + 3.4, gl / 2 - .2); const gl2 = rzedy * 1.1 + 1.6;
    Z.box('blacha', d[0], d[1], d[2], dl + 1, .18, gl2, yaw, kolor(0x8a8e93), { spod: true, tex: [4, 4], bezTop: true });
    { // wierzch: dwie połacie z lekkim spadem, świetliki, kalenica
      const W = dl / 2 + .5, z0 = gl / 2 - .2 - gl2 / 2, zs = gl / 2 - .2, z1 = z0 + gl2, H = h + 3.58;
      for (const [za, ya, zb, yb, jas] of [[zs, H + .28, z0, H, 0x777b80], [z1, H, zs, H + .28, 0x8a8e93]])
        Z.quad('blacha', P(-W, ya, za), P(W, ya, za), P(W, yb, zb), P(-W, yb, zb), [0, 0, W / 2, gl2 / 8], kolor(jas));
      for (let u = -W + 3; u < W - 3; u += 6.5) {
        Z.quad('szklo', P(u, H + .06, z1 - .6), P(u + 1.3, H + .06, z1 - .6), P(u + 1.3, H + .29, zs + .5), P(u, H + .29, zs + .5), [0, 0, 1, 1], kolor(0xaebfc8));
        const w_ = P(u + 3.4, H + .2, zs); Z.box('kolor', w_[0], w_[1], w_[2], .55, .45, .55, yaw, kolor(0x6a6e73));
        const k_ = P(u + 3.4, H + .66, zs); Z.box('kolor', k_[0], k_[1], k_[2], .72, .08, .72, yaw, kolor(0x505358));
      }
      const f_ = P(0, H - .22, z1 + .04); Z.box('kolor', f_[0], f_[1], f_[2], dl + 1.1, .26, .1, yaw, kolor(0x7a3430), { spod: true });
      const kr = P(0, H + .28, zs); Z.box('kolor', kr[0], kr[1], kr[2], dl + 1, .07, .3, yaw, kolor(0x5a5e63));
    }
    for (let u = -dl / 2 + 3; u < dl / 2 - 2; u += 7) { const p = P(u, h + 3.3, -1); Z.box('swiatlo', p[0], p[1], p[2], 1.4, .08, .3, yaw, [1, .93, .75], { spod: true }); }
  }
  const b = P(0, 0, .12); Z.box('kolor', b[0], b[1], b[2], dl, 1, .2, yaw, kolor(0xe8e6e0));
  const m = P(0, 0, gl / 2); S.kol.box(m[0], m[2], dl / 2, -gl / 2 + .4, yaw);
  kibice(S, dalsi);
  for (const o of new Set(blisko.map(e => e.odc))) ludzie(S, blisko.filter(e => e.odc === o), 'widzowie', 34);
}

export function geoOponTanie() { // daleki wariant stosu
  const t = new THREE.LatheGeometry([[.34, 0], [.56, .15], [.52, 1], [.2, 1.02]].map(p => new THREE.Vector2(...p)), 6), g = czesc(t, 0xffffff);
  t.dispose();
  const c = g.attributes.color; for (let i = 0; i < c.count; i++) c.setXYZ(i, .03, .03, .033);
  return g;
}
export function geoOpon() { // stos trzech opon jako jedna bryła obrotowa (144 trójkąty)
  const pkt = [[.34, 0], [.56, .08], [.56, .28], [.44, .34], [.56, .42], [.56, .62], [.44, .68], [.56, .76], [.54, .98], [.25, 1.02]].map(p => new THREE.Vector2(...p));
  const t = new THREE.LatheGeometry(pkt, 7), g = czesc(t, 0xffffff);
  t.dispose();
  const p = g.attributes.position, c = g.attributes.color;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), ciemne = Math.abs(y - .34) < .02 || Math.abs(y - .68) < .02 || y > 1 ? .008 : y > .36 && y < .66 ? .06 : .022;
    c.setXYZ(i, ciemne, ciemne, ciemne * 1.1);
    if (y > .36 && y < .66) c.setXYZ(i, .09, .09, .09);
  }
  return g;
}
