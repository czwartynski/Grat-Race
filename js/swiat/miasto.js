// Miasto Blachowice.
import * as THREE from 'three';
import { Zbior, kolor, czesc, scal, instancje, plamaSwiatla, CIENIE } from './wspolne.js';
import { szyld, billboard, auto, drzewa, latarnie } from './rekwizyty.js';
import { SZYLDY } from './tekstury.js';
import { PW, KRAW, LINIE, SKOSY, DROGI, WYSPY, KONIEC, wGlab, wysMiasto, wyspaW, trasaMiasto, polaStartowe, obok } from './trasy.js';

const PASTEL = [0xf2c6a0, 0xa9d4c4, 0xf0dc9a, 0xb9c9ea, 0xeab0b4, 0xcbdc9c, 0xd9bfe0];
const TYNKI = [0xe8a48a, 0xe9c46a, 0xb8cfa8, 0xf1e3c4, 0xa9c1d6, 0xd9957a, 0xe7d3a1, 0xc9b6cf];
const AUTA = [0x2b5aa0, 0xb8bcc2, 0x1c1e22, 0xe8e8e4, 0x8a1f1f, 0x2f6b4a, 0xd9a520, 0x5a6b7a, 0x6e2f5c];

// prostokąt obrócony: nakładanie (SAT)
const rogi = o => { const c = Math.cos(o.rot), s = Math.sin(o.rot); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [o.x + a * o.hx * c + b * o.hz * s, o.z - a * o.hx * s + b * o.hz * c]); };
function nachodza(a, b) {
  if (Math.hypot(a.x - b.x, a.z - b.z) > a.hx + a.hz + b.hx + b.hz) return false;
  const A = rogi(a), B = rogi(b);
  for (const r of [a.rot, b.rot]) for (const [ax, az] of [[Math.cos(r), -Math.sin(r)], [Math.sin(r), Math.cos(r)]]) {
    const pa = A.map(p => p[0] * ax + p[1] * az), pb = B.map(p => p[0] * ax + p[1] * az);
    if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
  }
  return true;
}
// wciągnięcie wielokąta wypukłego o d
function wciagnij(w, d) {
  const n = w.length;
  const N = w.map((a, i) => { const b = w[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; return [-dz / L, dx / L]; });
  return w.map((p, i) => {
    const a = N[(i + n - 1) % n], b = N[i], k = d / Math.max(.3, 1 + a[0] * b[0] + a[1] * b[1]);
    return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
  });
}

export function miasto(S) {
  const { Z, r, kol } = S;
  const Y = KRAW;
  const zajete = [], czyste = [], drz = [], lamp = [], lawki = [], kosze = [], budynki = {};
  // strefy bez drzew i latarni (widok na szyldy)
  const czysto = (x, z) => czyste.some(p => nachodza(p, { x, z, hx: .5, hz: .5, rot: 0 }));
  const trasy = [0, 1, 2].map(trasaMiasto);
  const odTras = (x, z) => Math.min(...trasy.map(t => t.odleglosc(x, z)));
  const wolne = (o, margines = 3.4) => {
    const c = Math.cos(o.rot), s = Math.sin(o.rot);
    const q = wyspaW(o.x, o.z);
    if (!q) return false;
    for (let a = -1; a <= 1; a += .5) for (let b = -1; b <= 1; b += 1) {
      const x = o.x + a * o.hx * c + b * o.hz * s, z = o.z - a * o.hx * s + b * o.hz * c;
      if (wGlab(q.w, x, z) < margines) return false;
    }
    return !zajete.some(p => nachodza(o, p));
  };
  const zajmij = (x, z, w, d, rot, kolizja = true) => { const o = { x, z, hx: w / 2, hz: d / 2, rot }; zajete.push(o); if (kolizja) kol.box(x, z, w / 2, d / 2, rot); return o; };
  const L = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; };
  const box = (kl, P, lx, y, lz, sx, sy, sz, yaw, k, o) => { const [x, z] = P(lx, lz); Z.box(kl, x, y, z, sx, sy, sz, yaw, k, o); };

  /* ---------- budynki ---------- */
  function blok(x, z, w, yaw, pietra) {
    const P = L(x, z, yaw), d = 11.4, fh = 2.9, h = pietra * fh, pastel = PASTEL[r() * PASTEL.length | 0];
    const jasny = kolor(new THREE.Color(0xffffff).lerp(new THREE.Color(pastel), .22).getHex()), k = kolor(pastel);
    const przesu = (r() * 8 | 0) / 8, pv = (r() * 8 | 0) / 8;
    const sciana = (lx0, lz0, lx1, lz1, y0, szer, col) => {
      const a = P(lx0, lz0), b = P(lx1, lz1);
      Z.quad('blok', [a[0], Y + y0, a[1]], [b[0], Y + y0, b[1]], [b[0], Y + h, b[1]], [a[0], Y + h, a[1]], [przesu, pv, przesu + szer / 25.6, pv + (h - y0) / (fh * 8)], col);
    };
    sciana(-w / 2, d / 2, w / 2, d / 2, 0, w, jasny); sciana(w / 2, -d / 2, -w / 2, -d / 2, 0, w, jasny);
    sciana(w / 2, d / 2, w / 2, -d / 2, 0, d, jasny); sciana(-w / 2, -d / 2, -w / 2, d / 2, 0, d, jasny);
    // dach z attyką
    const rog = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]].map(p => P(...p));
    Z.wielokat('kolor', rog, Y + h, 4, kolor(0x55565a));
    for (const s of [-1, 1]) {
      box('kolor', P, 0, Y + h - .1, s * d / 2, w + .3, .55, .3, yaw, k);
      box('kolor', P, s * w / 2, Y + h - .1, 0, .3, .55, d, yaw, k);
      // pasy na ścianach szczytowych
      box('kolor', P, s * (w / 2 + .04), Y, -2.2, .08, h, 2.2, yaw, k);
      box('kolor', P, s * (w / 2 + .05), Y, .6, .08, h * .8, 1.2, yaw, kolor(PASTEL[(pietra + (w | 0)) % PASTEL.length]));
      box('kolor', P, 0, Y, s * (d / 2 + .03), w, .9, .08, yaw, kolor(0x8a857c));
    }
    for (let u = -w / 2 + 5; u < w / 2 - 3; u += 12) {
      box('kolor', P, u, Y + h, 0, 3, 1.5, 3, yaw, kolor(0x9a958c));
      box('kolor', P, u, Y + 2.55, d / 2 + .7, 3, .18, 1.5, yaw, k, { spod: true });
      box('kolor', P, u, Y, d / 2 + .08, 1.5, 2.4, .12, yaw, kolor(0x4c3a30));
      if (S.noc) box('swiatlo', P, u, Y + 2.46, d / 2 + .9, .5, .08, .3, yaw, [1, .8, .5], { spod: true });
    }
    // balkony w pionach
    if (S.jakosc > 0) for (const s of [-1, 1]) for (let u = -w / 2 + 4.8; u < w / 2 - 3; u += 6.4) {
      const barwa = ((u + w) / 6.4 | 0) % 2 ? k : kolor(0xe6e2da);
      for (let p = 1; p < pietra; p++) {
        box('kolor', P, u, Y + p * fh + .02, s * (d / 2 + .5), 2.9, .16, 1, yaw, kolor(0x9d988e), { spod: true });
        box('kolor', P, u, Y + p * fh + .18, s * (d / 2 + .96), 2.9, .85, .08, yaw, barwa);
      }
    }
    zajmij(x, z, w, d, yaw);
  }
  function kamienica(x, z, w, yaw, nazwa) {
    const P = L(x, z, yaw), d = 10, ph = 3.8, pietra = 2 + (r() * 2.4 | 0), fh = 3.3, h = ph + pietra * fh;
    const t = TYNKI[r() * TYNKI.length | 0], k = kolor(t), przesu = (r() * 8 | 0) / 8;
    const front = (y0, y1, kl, uv, col) => {
      for (const s of [1, -1]) {
        const a = P(-s * w / 2, s * d / 2), b = P(s * w / 2, s * d / 2);
        Z.quad(kl, [a[0], Y + y0, a[1]], [b[0], Y + y0, b[1]], [b[0], Y + y1, b[1]], [a[0], Y + y1, a[1]], uv, col);
      }
    };
    front(0, ph, 'parter', [przesu, 0, przesu + w / 16, 1], kolor(0xffffff));
    front(ph, h, 'kamienica', [przesu, 0, przesu + Math.max(3, Math.round(w / 2.6)) / 8, pietra / 4], k);
    for (const s of [-1, 1]) box('kolor', P, s * (w / 2 - .05), Y, 0, .1, h, d - .02, yaw, kolor(new THREE.Color(t).multiplyScalar(.8).getHex()), { bezTop: true });
    const gz = kolor(0xf2ede2);
    box('kolor', P, 0, Y + ph - .15, 0, w + .1, .3, d + .5, yaw, gz, { spod: true });
    box('kolor', P, 0, Y + h - .1, 0, w + .1, .35, d + .7, yaw, gz, { spod: true });
    const dk = kolor([0xb4553b, 0x8f3f30, 0x6b4a42, 0xc26a42][r() * 4 | 0]), dh = 2 + r() * 1.4;
    { const [cx, cz] = P(0, 0); Z.dach('dach', cx, Y + h + .24, cz, w, dh, d + .5, yaw, dk, k); }
    for (const u of [-w * .3, w * .28]) if (r() < .8) box('kolor', P, u, Y + h + .5, -d * .2, .6, dh + .3, .6, yaw, kolor(0x9a5442));
    if (nazwa) { const [sx, sz] = P(0, d / 2 + .27); szyld(Z, nazwa, sx, Y + ph - .55, sz, yaw, Math.min(w - 1, 5.6), Math.min(w - 1, 5.6) / 4.6); }
    zajmij(x, z, w, d, yaw);
  }
  function pawilon(x, z, w, yaw, nazwa) {
    const P = L(x, z, yaw), d = 8, k = kolor(PASTEL[r() * PASTEL.length | 0]);
    box('kolor', P, 0, Y, 0, w, 3.7, d, yaw, k);
    const a = P(-w / 2 + .3, d / 2 + .03), b = P(w / 2 - .3, d / 2 + .03);
    Z.quad('parter', [a[0], Y, a[1]], [b[0], Y, b[1]], [b[0], Y + 3, b[1]], [a[0], Y + 3, a[1]], [0, 0, (w - .6) / 14, .75]);
    box('kolor', P, 0, Y + 3.7, 0, w + .4, .25, d + .4, yaw, kolor(0x4a4d55));
    box('kolor', P, 0, Y + 2.9, d / 2 + .5, w, .14, 1.1, yaw, kolor([0xc0392b, 0x2e7d5b, 0x2c5f9e, 0xd98a1f][r() * 4 | 0]), { spod: true });
    const [sx, sz] = P(0, d / 2 + .2), sw = Math.min(w - .6, 7);
    szyld(Z, nazwa, sx, Y + 3.95 + sw / 9, sz, yaw, sw, sw / 4.5);
    if (S.noc) { const [px, pz] = P(0, d / 2 + 2.5); plamaSwiatla(Z, px, Y + .03, pz, 6, [.35, .24, .12], yaw, 3.5); }
    zajmij(x, z, w, d, yaw);
  }
  function garaze(x, z, n, yaw) {
    const P = L(x, z, yaw), w = n * 3.1;
    for (let i = 0; i < n; i++) {
      const u = -w / 2 + 1.55 + i * 3.1, h = 2.3 + r() * .25, k = kolor([0x8fa3b0, 0x9c6b4f, 0x6f8f6a, 0xc2bfb6, 0x5f78a0, 0xb0524a][r() * 6 | 0]);
      box('blacha', P, u, Y, 0, 3.02, h, 5.4, yaw, k, { tex: [3, 3] });
      box('blacha', P, u, Y, 2.72, 2.6, 2, .06, yaw, kolor(r() < .5 ? 0x8c9096 : 0x6b4a3a), { tex: [2.6, 2], du: .3 });
      box('kolor', P, u + .9, Y + .9, 2.77, .25, .09, .04, yaw, kolor(0x222222));
      box('kolor', P, u, Y + h, 0, 3.14, .1, 5.7, yaw, kolor(0x3c3e44));
    }
    zajmij(x, z, w, 5.6, yaw);
  }

  // wybór krawędzi wyspy (komórka i,j) zwróconej najbardziej w kierunku (dx,dz)
  function krawedz(i, j, dx, dz) {
    const q = WYSPY.filter(q => q.i === i && q.j === j).sort((a, b) => b.w.length - a.w.length || (b.maxX - b.minX) - (a.maxX - a.minX))[0];
    let naj = null, o = -1e9;
    q.w.forEach((a, k) => {
      const b = q.w[(k + 1) % q.w.length], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez);
      if (len < 20) return;
      const ocena = (ez / len) * dx + (-ex / len) * dz + len * .001;
      if (ocena > o) { o = ocena; naj = { a, b, len, q, d: [ex / len, ez / len], n: [-ez / len, ex / len], mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; }
    });
    naj.yaw = Math.atan2(-naj.n[0], -naj.n[1]);
    naj.przy = (przod, bok = 0) => [naj.mid[0] + naj.n[0] * przod + naj.d[0] * bok, naj.mid[1] + naj.n[1] * przod + naj.d[1] * bok];
    return naj;
  }

  /* ---------- warsztaty ---------- */
  function warsztat(id, i, j, dx, dz, nazwa, barwa, wozy) {
    const e = krawedz(i, j, dx, dz), yaw = e.yaw, [x, z] = e.przy(19), P = L(x, z, yaw), k = kolor(barwa), sciana = kolor(id === 'gracz' ? 0xe9e2cc : 0xdedad0);
    box('kolor', P, 0, Y, 0, 18, 5.2, 11, yaw, sciana);
    box('kolor', P, 0, Y, 0, 18.15, 1, 11.15, yaw, k);
    box('kolor', P, 0, Y + 5.2, 0, 18.5, .5, 11.5, yaw, k, { spod: true, kolTop: kolor(0x55575e), top: 'kolor' });
    for (let u = -6; u <= 6; u += 4) { // okna od zaplecza
      box('szklo', P, u, Y + 2.4, -5.53, 2, 1.3, .08, yaw, kolor(0x5a7a94));
      if (S.noc && u !== 2) box('swiatlo', P, u, Y + 2.5, -5.59, 1.8, 1.1, .02, yaw, [.5, .38, .2]);
    }
    for (let b = -1; b <= 1; b++) {
      box('kolor', P, b * 5.4, Y, 5.52, 4.4, 3.7, .1, yaw, kolor(0x33363c));
      if (b === 0) { // otwarta brama
        box('kolor', P, 0, Y, 5.56, 3.9, 3.45, .05, yaw, kolor(0x17181c));
        box('swiatlo', P, 0, Y + 2.9, 5.6, 3, .12, .04, yaw, [1, .86, .6]);
        box('kolor', P, -1.3, Y, 5.6, .8, 1.1, .08, yaw, kolor(0xc0392b));
        box('kolor', P, .9, Y + 1.5, 5.6, 1.6, .9, .05, yaw, kolor(0x3b4a5a));
      } else { // brama segmentowa
        for (let n = 0; n < 6; n++) box('kolor', P, b * 5.4, Y + n * .575, 5.6, 3.9, .54, .05, yaw, kolor(0xc3c9d1));
        box('szklo', P, b * 5.4, Y + 2.38, 5.63, 3.2, .34, .02, yaw, kolor(0x50687c));
      }
    }
    { const [sx, sz] = P(0, 5.85); szyld(Z, nazwa, sx, Y + 5.5, sz, yaw, 11, 2.75); }
    // przybudówka biurowa
    box('kolor', P, 11.3, Y, 1, 4.4, 3.2, 8, yaw, sciana); box('kolor', P, 11.3, Y + 3.2, 1, 4.7, .3, 8.3, yaw, k);
    box('szklo', P, 11.3, Y + 1, 5.03, 3, 1.5, .08, yaw, kolor(0x5a7a94));
    if (S.noc) box('swiatlo', P, 11.3, Y + 1.15, 5.09, 2.7, 1.2, .02, yaw, [.55, .42, .22]);
    for (let n = 0; n < 4; n++) box('kolor', P, -10.3, Y + n * .26, 4 - (n % 2) * .1, .75, .22, .75, yaw + n, kolor(0x1d1e22));
    box('kolor', P, -10.4, Y, 1.5, .6, .9, .6, yaw, kolor(0x2f6b4a));
    zajmij(x, z, 18.4, 11.4, yaw);
    { const [bx, bz] = P(11.3, 1); zajmij(bx, bz, 4.6, 8.2, yaw); }
    // plac przed bramami
    { const [cx, cz] = P(0, 10.5); zajete.push({ x: cx, z: cz, hx: 14, hz: 5, rot: yaw }); }
    { const [cx, cz] = P(0, 13); czyste.push({ x: cx, z: cz, hx: 11, hz: 8, rot: yaw }); }
    Z.wielokat('chodnik', [[-12, 5.5], [13.8, 5.5], [13.8, 15.8], [-12, 15.8]].map(p => P(...p)), Y + .012, 4, kolor(0xa9a6a0));
    for (const u of [-2.7, 2.7]) box('farba', P, u, Y + .016, 9.5, .14, .004, 6.5, yaw, kolor(0xe0b030));
    wozy.forEach(([hex, typ, lx, lz, obr]) => { const [ax, az] = P(lx, lz); auto(Z, ax, Y, az, yaw + obr, hex, typ); kol.box(ax, az, .95, 2.25, yaw + obr); });
    for (const s of [-1, 1]) { const [fx, fz] = P(s * 12.5, 13); Z.walec('kolor', fx, Y, fz, .08, .06, 5, 5, kolor(0x777c85)); Z.box('kolor', fx, Y + 3.9, fz, 1.3, .9, .06, yaw, k); kol.kolo(fx, fz, .15); }
    if (S.noc) { const [px, pz] = P(0, 9); plamaSwiatla(Z, px, Y + .03, pz, 12, [.42, .3, .15], yaw, 7); }
    const [wx, wz] = e.przy(6);
    budynki[id] = { x: wx, y: Y, z: wz };
  }
  warsztat('gracz', 1, 1, 0, 1, 'TWÓJ WARSZTAT', 0x1f8a78, [[0x2f5f8f, 'kombi', 5.6, 10, .5]]);
  warsztat('r0', 2, 1, 0, 1, 'Krzysztof Mechanik', 0xc62f24, [[0xc4161c, 'sedan', -5.2, 9.5, .6]]);
  warsztat('r1', 3, 2, -1, 0, 'Turbo Grażyna', 0x8e2f9e, [[0x6a1fb0, 'coupe', 5, 9.5, -.5]]);
  warsztat('r2', 0, 2, 1, 0, 'Auto-Komis Igła', 0x2c5f9e, [[0xb9bec4, 'sedan', -5, 10, .5], [0x3a3d42, 'sedan', 0, 10.4, 0]]);
  warsztat('r3', 2, 3, 0, -1, 'Bokiem Garage', 0xe08a14, [[0xf0c020, 'hatch', 5.2, 10, -.7]]);

  /* ---------- giełda ---------- */
  {
    const e = krawedz(3, 3, 0, -1), yaw = e.yaw, [x, z] = e.przy(22), P = L(x, z, yaw);
    const plac = [[-30, 15], [30, 15], [30, -28], [-30, -28]].map(p => P(...p));
    Z.wielokat('asfalt', plac, Y + .012, 16, kolor(0xcfcfcf));
    for (let w = 0; w < 3; w++) for (let i = -4; i <= 4; i++) {
      const [ax, az] = P(i * 5.6, 6 - w * 11);
      if (r() < .18) continue;
      auto(Z, ax, Y, az, yaw + (w % 2 ? Math.PI : 0), AUTA[r() * AUTA.length | 0], ['sedan', 'kombi', 'hatch', 'coupe'][r() * 4 | 0]);
      kol.box(ax, az, .95, 2.25, yaw);
      box('farba', P, i * 5.6 + 2.8, Y + .014, 6 - w * 11, .12, .005, 5, yaw, kolor(0xe8e8e0));
    }
    for (const s of [-1, 1]) { const [sx, sz] = P(s * 6, 16.5); Z.box('kolor', sx, Y, sz, .3, 5, .3, yaw, kolor(0x444a52)); kol.kolo(sx, sz, .25); }
    { const [sx, sz] = P(0, 16.5); szyld(Z, 'Giełda Samochodowa', sx, Y + 5.4, sz, yaw, 12.6, 2.6); }
    for (let i = -28; i <= 28; i += 4) { const [fx, fz] = P(i, 14.4); Z.box('kolor', fx, Y + 3 - (i % 8 ? .25 : 0), fz, .9, .5, .03, yaw, kolor([0xd8352a, 0xf2c12e, 0x2f6fd0][(i / 4 % 3 + 3) % 3])); }
    zajete.push({ x: P(0, -6)[0], z: P(0, -6)[1], hx: 31, hz: 23, rot: yaw });
    czyste.push({ x: P(0, 19)[0], z: P(0, 19)[1], hx: 9, hz: 6, rot: yaw });
    box('kolor', P, 0, Y + 3.48, 14.4, 57, .03, .03, yaw, kolor(0x333333));
    for (const s of [-28.5, 28.5]) box('kolor', P, s, Y, 14.4, .12, 3.5, .12, yaw, kolor(0x777c85));
    budynki.gielda = { x: e.przy(6)[0], y: Y, z: e.przy(6)[1] };
  }
  /* ---------- szrot ---------- */
  {
    const e = krawedz(0, 3, 0, -1), yaw = e.yaw, [x, z] = e.przy(30), P = L(x, z, yaw);
    const plac = [[-28, 22], [28, 22], [28, -24], [-28, -24]].map(p => P(...p));
    Z.wielokat('ziemia', plac, Y + .012, 9, kolor(0xb0a090));
    const plot = (lx, lz, w, rot) => {
      const [px, pz] = P(lx, lz), a = yaw + rot;
      for (let u = -w / 2; u < w / 2 - .1; u += 4) {
        const c = L(px, pz, a)(u + 2, 0);
        Z.box('blacha', c[0], Y, c[1], 3.95, 2.2 + r() * .5, .1, a, kolor([0x8a6a55, 0x70808a, 0x9a9a90, 0x8a4a38][r() * 4 | 0]), { tex: [4, 4], du: r() });
      }
      kol.box(px, pz, w / 2, .15, a);
    };
    plot(-18, 22, 20, 0); plot(18, 22, 20, 0); plot(0, -24, 56, 0); plot(-28, -1, 46, Math.PI / 2); plot(28, -1, 46, Math.PI / 2);
    for (let n = 0; n < 11; n++) {
      const [ax, az] = P(-22 + (n % 4) * 13 + r() * 3, -18 + (n / 4 | 0) * 11 + r() * 3), a = r() * 6.3, pietra = 1 + (r() * 3 | 0);
      for (let p = 0; p < pietra; p++) auto(Z, ax + r() * .4, Y - .15 + p * 1.05, az + r() * .4, a + r() * .4, [0x8a5030, 0x6f6a60, 0x9a3b2a, 0x3f5a6a, 0x7a7a3a, 0xb07030][r() * 6 | 0], p === pietra - 1 ? 'sedan' : 'wrak');
      kol.box(ax, az, 1.2, 2.3, a);
    }
    // dźwig z magnesem
    const [dx, dz] = P(17, -12), zolty = kolor(0xe0a818);
    Z.box('kolor', dx, Y, dz, 3.2, 1, 3.2, yaw, kolor(0x33363c)); Z.box('kolor', dx, Y + 1, dz, .9, 10, .9, yaw, zolty);
    { const c = L(dx, dz, yaw); const [ox, oz] = c(-5, 0); Z.box('kolor', ox, Y + 10.6, oz, 12, .6, .6, yaw, zolty, { spod: true }); const [mx, mz] = c(-10, 0); Z.box('kolor', mx, Y + 6, mz, .06, 4.6, .06, yaw, kolor(0x222222)); Z.walec('kolor', mx, Y + 5.3, mz, 1.1, .8, .7, 10, kolor(0x44474e)); }
    kol.box(dx, dz, 1.6, 1.6, yaw);
    for (const s of [-1, 1]) { const [sx, sz] = P(s * 7.6, 22.4); Z.box('kolor', sx, Y, sz, .4, 6, .4, yaw, kolor(0x444a52)); kol.kolo(sx, sz, .3); }
    { const [sx, sz] = P(0, 22.4); szyld(Z, 'Szrot „Druga Młodość”', sx, Y + 5.4, sz, yaw, 14.6, 3); }
    zajete.push({ x, z, hx: 29, hz: 25, rot: yaw });
    czyste.push({ x: P(0, 27)[0], z: P(0, 27)[1], hx: 10, hz: 6, rot: yaw });
    budynki.szrot = { x: e.przy(6)[0], y: Y, z: e.przy(6)[1] };
  }
  /* ---------- ciepłownia z kominami (blok 2,0) ---------- */
  {
    const e = krawedz(2, 0, 0, 1), yaw = e.yaw, [x, z] = e.przy(38), P = L(x, z, yaw);
    box('kolor', P, 0, Y, 0, 30, 9, 16, yaw, kolor(0xb8765a));
    for (let u = -12; u <= 12; u += 4.8) { box('szklo', P, u, Y + 2, 8.04, 2.4, 5, .08, yaw, kolor(0x6a8294)); if (S.noc) box('swiatlo', P, u, Y + 2.2, 8.1, 2.1, 4.6, .02, yaw, [.4, .3, .15]); }
    box('blacha', P, 0, Y + 9, 0, 31, .8, 17, yaw, kolor(0x70767e), { tex: [4, 4] });
    for (const u of [-9, 6]) {
      const [kx, kz] = P(u, -14);
      for (let s = 0; s < 8; s++) Z.walec('kolor', kx, Y + s * 5.5, kz, 2.3 - s * .11, 2.3 - (s + 1) * .11, 5.5, 12, kolor(s % 2 ? 0xe8e4dc : 0xc0392b), s === 7);
      Z.box('swiatlo', kx, Y + 44, kz, .5, .5, .5, 0, [1, .1, .05]);
      kol.kolo(kx, kz, 2.3); zajete.push({ x: kx, z: kz, hx: 2.5, hz: 2.5, rot: 0 });
    }
    { const [sx, sz] = P(0, 8.2); szyld(Z, 'Ciepłownia Blachowice', sx, Y + 8, sz, yaw, 9, 1.9); }
    zajmij(x, z, 31, 17, yaw);
  }
  /* ---------- kościół (blok 0,1) ---------- */
  {
    const e = krawedz(0, 1, 1, 0), yaw = e.yaw, [x, z] = e.przy(30), P = L(x, z, yaw), cegla = kolor(0xb4674c), dk = kolor(0x8c3b30);
    box('kolor', P, 0, Y, -4, 15, 11, 28, yaw, cegla);
    { const [cx, cz] = P(0, -4); Z.dach('dach', cx, Y + 11, cz, 28.6, 8, 16.2, yaw + Math.PI / 2, dk, cegla); }
    box('kolor', P, 0, Y, 13.5, 7, 24, 7, yaw, cegla);
    for (const y of [11.5, 17.5, 23.6]) box('kolor', P, 0, Y + y, 13.5, 7.5, .5, 7.5, yaw, kolor(0xe8ddc4), { spod: true });
    { const [tx, tz] = P(0, 13.5); Z.walec('dach', tx, Y + 24, tz, 4.9, .05, 12, 4, kolor(0x3f6a5c), false); Z.box('kolor', tx, Y + 35.6, tz, .2, 2.4, .2, yaw, kolor(0xe8c04a)); Z.box('kolor', tx, Y + 36.9, tz, 1.1, .2, .2, yaw, kolor(0xe8c04a)); }
    box('kolor', P, 0, Y, 17.05, 2.6, 4, .15, yaw, kolor(0x4a3020));
    { const [ox, oz] = P(0, 17.1); Z.walec('kolor', ox, Y + 4, oz, 1.3, 1.3, .2, 10, kolor(0xe8ddc4)); }
    box('swiatlo', P, 0, Y + 19, 17.04, 2.2, 2.2, .06, yaw, [.85, .82, .68]);
    box('kolor', P, 0, Y + 20, 17.11, .12, .9, .03, yaw, kolor(0x222222)); box('kolor', P, .3, Y + 20.05, 17.11, .7, .12, .03, yaw, kolor(0x222222));
    for (let u = -14; u <= 6; u += 5) for (const s of [-1, 1]) { box('szklo', P, s * 7.52, Y + 3, u, .1, 5, 1.5, yaw, kolor(0x8a5a9a)); if (S.noc) box('swiatlo', P, s * 7.58, Y + 3.2, u, .02, 4.6, 1.2, yaw, [.5, .28, .1]); }
    { const [ax, az] = P(0, -4); zajmij(ax, az, 15.2, 28, yaw); const [bx, bz] = P(0, 13.5); zajmij(bx, bz, 7.2, 7.2, yaw); }
    if (S.noc) { const [px, pz] = P(0, 21); plamaSwiatla(Z, px, Y + .03, pz, 8, [.4, .28, .14]); }
  }
  /* ---------- rynek i ratusz (blok 2,2) ---------- */
  {
    const x = 42, z = 52, yaw = Math.PI, P = L(x, z, yaw), mur = kolor(0xf0d9a0), gz = kolor(0xf6f0e0), dk = kolor(0xa04a36);
    box('kolor', P, 0, Y, 0, 22, 10.5, 12, yaw, mur);
    for (const y of [0, 4.6, 10.2]) box('kolor', P, 0, Y + y, 0, 22.5, y ? .4 : .8, 12.5, yaw, gz, { spod: true });
    { const [cx, cz] = P(0, 0); Z.dach('dach', cx, Y + 10.6, cz, 22.4, 4.4, 12.8, yaw, dk, mur); }
    for (const s of [-1, 1]) for (let u = -9; u <= 9; u += 3) {
      if (Math.abs(u) < 3.5) continue;
      for (const y of [1.4, 6]) { box('kolor', P, u, Y + y - .15, s * 6.03, 1.7, 2.9, .1, yaw, gz); box('szklo', P, u, Y + y, s * 6.1, 1.35, 2.5, .08, yaw, kolor(0x50687c)); if (S.noc && r() < .6) box('swiatlo', P, u, Y + y + .1, s * 6.16, 1.2, 2.3, .02, yaw, [.62, .46, .22]); }
    }
    box('kolor', P, 0, Y, 5, 6.4, 19, 6.4, yaw, mur);
    for (const y of [10.6, 14, 19]) box('kolor', P, 0, Y + y, 5, 6.9, .45, 6.9, yaw, gz, { spod: true });
    { const [tx, tz] = P(0, 5); Z.walec('kolor', tx, Y + 19.4, tz, 2.7, 2.7, 3, 8, mur, false); Z.walec('dach', tx, Y + 22.4, tz, 3.4, .05, 6.5, 8, kolor(0x3f6a5c), false); Z.box('kolor', tx, Y + 28.6, tz, .12, 2, .12, 0, kolor(0xe8c04a)); Z.box('kolor', tx + .5, Y + 30, tz, .9, .55, .05, 0, kolor(0xc62f24)); kol.box(x, z, 11.2, 6.2, yaw); }
    box('swiatlo', P, 0, Y + 15.4, 8.23, 2.6, 2.6, .06, yaw, [.85, .82, .68]);
    box('kolor', P, 0, Y + 16.6, 8.3, .14, 1.1, .03, yaw, kolor(0x222222)); box('kolor', P, -.35, Y + 16.65, 8.3, .8, .14, .03, yaw, kolor(0x222222));
    box('kolor', P, 0, Y, 8.25, 2.8, 3.8, .15, yaw, kolor(0x5a3822));
    { const [sx, sz] = P(0, 8.35); szyld(Z, 'RATUSZ', sx, Y + 5.8, sz, yaw, 5.4, 1.35); kol.box(...P(0, 7.2), 3.3, 1.2, yaw); }
    zajete.push({ x, z: z - 2, hx: 14, hz: 11, rot: 0 });
    budynki.ratusz = { x, y: Y, z: z - 15 };
    // fontanna
    const fx = 40, fz = 27;
    Z.walec('kolor', fx, Y, fz, 4.2, 4, .7, 16, kolor(0xbab4a8), false); Z.walec('szklo', fx, Y, fz, 3.7, 3.7, .55, 16, kolor(0x4a9ac0));
    Z.walec('kolor', fx, Y, fz, .7, .5, 2.2, 8, kolor(0xbab4a8)); Z.walec('kolor', fx, Y + 2.2, fz, 1.5, 1.7, .3, 12, kolor(0xc8c2b4));
    Z.walec('szklo', fx, Y + 2.5, fz, .12, .02, 1.6, 6, kolor(0xbfe8ff));
    kol.kolo(fx, fz, 4.2); zajete.push({ x: fx, z: fz, hx: 7, hz: 7, rot: 0 });
    for (let a = 0; a < 6; a++) { const u = a / 6 * 6.283; lawki.push({ x: fx + Math.sin(u) * 6.5, y: Y, z: fz + Math.cos(u) * 6.5, ry: u + Math.PI }); }
    for (const [ax, az] of [[20, 20], [62, 20], [20, 62], [65, 45], [18, 42]]) lamp.push({ x: ax, y: Y, z: az, ry: Math.atan2(40 - ax, 30 - az) });
    for (const [ax, az] of [[16, 30], [16, 52], [66, 30], [30, 16], [52, 16]]) {
      Z.box('kolor', ax, Y, az, 3, .5, 1.2, 0, kolor(0x8a857c));
      for (let i = 0; i < 9; i++) Z.box('kolor', ax - 1.2 + i * .3, Y + .5, az + (i % 2 - .5) * .4, .25, .25 + r() * .2, .25, r(), kolor([0xd8456a, 0xf2c12e, 0x4f8a3a, 0xe86a2a][i % 4]));
      kol.box(ax, az, 1.5, .6, 0);
    }
    // parasole kawiarniane
    for (const [ax, az, c] of [[62, 56, 0xc0392b], [66, 63, 0xf2c12e], [58, 66, 0x2e7d5b], [22, 33, 0x2c5f9e]]) {
      Z.walec('kolor', ax, Y, az, .05, .05, 2.3, 5, kolor(0x999999)); Z.walec('kolor', ax, Y + 2.1, az, 1.5, .05, .7, 8, kolor(c), false);
      Z.walec('kolor', ax, Y + .7, az, .55, .55, .07, 8, kolor(0xeeeae0)); kol.kolo(ax, az, .6, false);
    }
  }
  /* ---------- brama Autodromu (północny skraj) ---------- */
  {
    const x = -135, z = 198, c = kolor(0xc62f24);
    for (const s of [-1, 1]) { Z.box('kolor', x + s * 8, Y, z, 1, 7, 1, 0, c); kol.box(x + s * 8, z, .5, .5); }
    Z.box('kolor', x, Y + 6, z, 17, 2.6, .5, 0, kolor(0x20242a), { spod: true });
    szyld(Z, 'Autodrom Blachowice', x, Y + 7.3, z - .3, Math.PI, 15, 2.3, false);
    for (let i = 0; i < 24; i++) Z.box('kolor', x - 8.6 + i * .75, Y + 8.6, z - (i % 2) * .02, .72, .5, .3, 0, kolor(i % 2 ? 0x111111 : 0xf0f0f0));
    budynki.tor = { x, y: Y, z: 190 };
  }

  /* ---------- pierzeje ---------- */
  let nSz = 0;
  const nazwy = SZYLDY.slice(0, 14).concat(['Wulkanizacja Flak', 'Kino Kurtyna', 'Zoo-sklep Azor', 'Myjnia Bąbel']);
  const nazwa = () => nazwy[nSz++ % nazwy.length];
  for (const q of WYSPY) {
    if (q.i < 0) continue;
    q.w.forEach((a, k) => {
      const b = q.w[(k + 1) % q.w.length], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez);
      if (len < 16) return;
      const dx = ex / len, dz = ez / len, nx = -dz, nz = dx, yaw = Math.atan2(-nx, -nz);
      const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
      if (q.i === 2 && q.j === 2 && (dz < -.7 || dx > .7)) return; // rynek otwarty od zachodu i południa
      const stare = Math.hypot(mx - 45, mz - 45) < 80;
      let t = -4;
      while (t < len) {
        const rodzaj = stare ? 'kam' : r() < .62 ? 'blok' : r() < .5 ? 'paw' : r() < .6 ? 'kam' : 'gar';
        const w = rodzaj === 'blok' ? 25.6 + (r() * 3 | 0) * 6.4 : rodzaj === 'kam' ? 8 + r() * 6 : rodzaj === 'paw' ? 9 + r() * 5 : 3.1 * (3 + (r() * 4 | 0));
        const d = rodzaj === 'blok' ? 11.4 : rodzaj === 'kam' ? 10 : rodzaj === 'paw' ? 8 : 5.6;
        const set = rodzaj === 'blok' ? 7.5 : rodzaj === 'kam' ? 3.9 : rodzaj === 'paw' ? 5 : 5.5;
        const x = a[0] + dx * (t + w / 2) + nx * (set + d / 2), z = a[1] + dz * (t + w / 2) + nz * (set + d / 2);
        if (wolne({ x, z, hx: w / 2 + .1, hz: d / 2, rot: yaw })) {
          if (rodzaj === 'blok') { blok(x, z, w, yaw, r() < .3 ? 10 : 4 + (r() * 2 | 0)); t += w + 3; }
          else if (rodzaj === 'kam') { kamienica(x, z, w, yaw, r() < .5 ? nazwa() : null); t += w + .15; }
          else if (rodzaj === 'paw') { pawilon(x, z, w, yaw, nazwa()); t += w + 2.5; }
          else { garaze(x, z, Math.round(w / 3.1), yaw); t += w + 2; }
        } else t += 2;
      }
    });
  }
  /* ---------- wnętrza kwartałów ---------- */
  for (const q of WYSPY) {
    if (q.i < 0 || (q.i === 2 && q.j === 2)) continue;
    for (let n = 0; n < 60; n++) {
      const x = q.minX + r() * (q.maxX - q.minX), z = q.minZ + r() * (q.maxZ - q.minZ), rot = (r() * 4 | 0) * Math.PI / 2, co = r();
      if (n < 12 && co < .4) { if (wolne({ x, z, hx: 7, hz: 3.5, rot }, 7)) garaze(x, z, 4, rot); }
      else if (n < 24 && co < .7) { // parking
        const o = { x, z, hx: 8, hz: 3, rot };
        if (!wolne(o, 7)) continue;
        const P = L(x, z, rot);
        Z.wielokat('asfalt', [[-8.4, 3], [8.4, 3], [8.4, -3], [-8.4, -3]].map(p => P(...p)), Y + .014, 16, kolor(0xb8b8b8));
        for (let i = -2; i <= 2; i++) {
          box('farba', P, i * 3.2 - 1.6, Y + .016, 0, .1, .004, 4.8, rot, kolor(0xddddd5));
          if (r() < .7) { const [ax, az] = P(i * 3.2, 0); auto(Z, ax, Y, az, rot, AUTA[r() * AUTA.length | 0], ['sedan', 'kombi', 'hatch'][r() * 3 | 0]); kol.box(ax, az, .95, 2.25, rot); }
        }
        zajete.push(o);
      } else if (wolne({ x, z, hx: 1.6, hz: 1.6, rot: 0 }, 4)) {
        drz.push({ x, y: Y, z }); zajete.push({ x, z, hx: 1.2, hz: 1.2, rot: 0 }); kol.kolo(x, z, .3);
      }
    }
  }
  /* ---------- wyposażenie chodników ---------- */
  const przystanek = (x, z, yaw) => {
    const P = L(x, z, yaw), c = kolor(0x2f7d5b);
    for (const u of [-1.8, 1.8]) box('kolor', P, u, Y, -.6, .1, 2.5, .1, yaw, c);
    box('szklo', P, 0, Y + .4, -.65, 3.5, 1.8, .05, yaw, kolor(0x9ac0d0));
    box('kolor', P, 0, Y + 2.5, 0, 4, .14, 1.7, yaw, c, { spod: true });
    box('kolor', P, 0, Y + .45, -.35, 2.6, .08, .4, yaw, kolor(0x9a6a40));
    const [sx, sz] = P(0, .86); szyld(Z, 'Przystanek', sx, Y + 2.78, sz, yaw, 2.2, .55);
    if (S.noc) { box('swiatlo', P, 0, Y + 2.42, -.2, 2.8, .05, .3, yaw, [.8, .9, 1], { spod: true }); const [px, pz] = P(0, .5); plamaSwiatla(Z, px, Y + .03, pz, 3.5, [.3, .36, .45]); }
    kol.box(...P(0, -.62), 1.9, .12, yaw);
  };
  let nb = 0;
  for (const q of WYSPY) {
    if (q.i < 0) continue;
    let reszta = 6, licznik = 0, rz = 3;
    q.w.forEach((a, k) => {
      const b = q.w[(k + 1) % q.w.length], ex = b[0] - a[0], ez = b[1] - a[1], len = Math.hypot(ex, ez);
      if (len < .01) return;
      const dx = ex / len, dz = ez / len, nx = -dz, nz = dx, yaw = Math.atan2(-nx, -nz);
      const w = (t, g) => [a[0] + dx * t + nx * g, a[1] + dz * t + nz * g];
      while (reszta < len) {
        const [x, z] = w(reszta, .75);
        if (odTras(x, z) > 6.2 && !czysto(x, z)) lamp.push({ x, y: Y, z, ry: yaw });
        reszta += 27;
      }
      reszta -= len;
      while (rz < len) {
        const [x, z] = w(rz, 2.4); licznik++;
        if (!czysto(x, z) && !zajete.some(p => nachodza(p, { x, z, hx: .6, hz: .6, rot: 0 })) && odTras(x, z) > 7) {
          if (licznik % 9 === 4) { const [bx, bz] = w(rz, 2.9); lawki.push({ x: bx, y: Y, z: bz, ry: yaw }); }
          else if (licznik % 9 === 5) { const [bx, bz] = w(rz, 1); kosze.push({ x: bx, y: Y, z: bz }); }
          else if (licznik % 23 === 11 && len > 30) przystanek(...w(rz, 2.2), yaw);
          else if (r() < .55) { drz.push({ x, y: Y, z, s: .75 + r() * .25 }); kol.kolo(x, z, .28); }
        }
        rz += 9.5;
      }
      rz -= len;
    });
  }
  /* ---------- skraj miasta ---------- */
  for (let a = -218; a <= 218; a += 6.5) {
    for (const [x, z] of [[a, -221 - r() * 7], [a, 221 + r() * 7], [-221 - r() * 7, a], [221 + r() * 7, a]]) {
      if (Math.abs(x + 135) < 14 && z > 0) continue;
      if (r() < .8 && !zajete.some(p => nachodza(p, { x, z, hx: 1, hz: 1, rot: 0 }))) drz.push({ x, y: Y, z, s: 1 + r() * .5 });
    }
  }
  for (let a = -168, n = 0; a <= 170; a += 24, n++) {
    const wzdluz = [[a, -205, 0], [a, 207, Math.PI], [-205, a, Math.PI / 2], [205, a, -Math.PI / 2]];
    wzdluz.forEach(([x, z, yaw], k) => {
      if (Math.abs(x + 135) < 22 && z > 0) return;
      const co = (n + k * 2) % 5;
      if (co === 0) billboard(S, x - Math.sin(yaw) * 9, z - Math.cos(yaw) * 9, yaw, nb++, Y);
      else if (co === 1 || co === 3) { if (wolne({ x, z, hx: 10, hz: 3, rot: yaw }, 3)) garaze(x, z, 6, yaw); }
      else if (co === 2 && wolne({ x, z, hx: 13, hz: 5.7, rot: yaw }, 3)) blok(x, z, 25.6, yaw, 4);
      else if (wolne({ x, z, hx: 5, hz: 4, rot: yaw }, 3)) pawilon(x, z, 10, yaw, nazwa());
    });
  }
  // ogrodzenie i granica
  const G = KONIEC - 1;
  for (let a = -G + 2; a < G; a += 4) for (const [x, z, rot] of [[a, -G, 0], [a, G, 0], [-G, a, Math.PI / 2], [G, a, Math.PI / 2]]) {
    Z.box('kolor', x, 0, z, 3.9, 1.5, .2, rot, kolor(0x9a968c));
  }
  for (const s of [-1, 1]) { kol.box(0, s * G, G, .6); kol.box(s * G, 0, .6, G); }
  // panorama za płotem
  for (let i = 0; i < 70; i++) {
    const a = i / 70 * 6.283 + r() * .05, R = 300 + r() * 130, x = Math.sin(a) * R, z = Math.cos(a) * R, w = 18 + r() * 26, h = 10 + r() * 22;
    const k = kolor(new THREE.Color(PASTEL[r() * PASTEL.length | 0]).lerp(new THREE.Color(0xaeb6c2), .5).getHex());
    Z.box('blok', x, 0, z, w, h, 12, a, k, { tex: [25.6, 23.2], du: (r() * 8 | 0) / 8, top: 'kolor', kolTop: kolor(0x666970) });
  }
  for (let i = 0; i < 260; i++) {
    const a = r() * 6.283, R = 245 + r() * 75, x = Math.sin(a) * R * 1.15, z = Math.cos(a) * R * 1.15;
    if (Math.max(Math.abs(x), Math.abs(z)) > 240) drz.push({ x, z, s: 1.3 + r() });
  }

  /* ---------- nawierzchnie ---------- */
  const A = 180 + PW;
  for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) {
    const s = 2 * A / 24, x = -A + i * s, z = -A + j * s;
    const v = .9 + .2 * r();
    Z.prostokat('asfalt', x, z, x + s, z + s, 0, 16, [v, v, v]);
  }
  for (const [x0, z0, x1, z1] of [[-800, -800, 800, -KONIEC], [-800, KONIEC, 800, 800], [-800, -KONIEC, -KONIEC, KONIEC], [KONIEC, -KONIEC, 800, KONIEC]])
    Z.prostokat('trawa', x0, z0, x1, z1, .02, 8, kolor(0xd8d8c8));
  const kraw = kolor(0xc6c2b8);
  for (const q of WYSPY) {
    const rynek = q.i === 2 && q.j === 2, obrzeze = q.i < 0;
    const w1 = obrzeze ? q.w : wciagnij(q.w, .3), w2 = obrzeze ? wciagnij(q.w, 3.5) : wciagnij(q.w, 3.3);
    q.w.forEach((a, k) => {
      const l = (k + 1) % q.w.length, b = q.w[l];
      Z.quad('kolor', [b[0], 0, b[1]], [a[0], 0, a[1]], [a[0], Y, a[1]], [b[0], Y, b[1]], [0, 0, 1, 1], kraw);
      const pas = (A, B, kl, kafel, c) => {
        const p = [[A[k][0], Y, A[k][1]], [A[l][0], Y, A[l][1]], [B[l][0], Y, B[l][1]], [B[k][0], Y, B[k][1]]], u = p.map(v => [v[0] / kafel, -v[2] / kafel]);
        Z.tri(kl, p[0], p[2], p[1], u[0], u[2], u[1], c, [0, 1, 0]); Z.tri(kl, p[0], p[3], p[2], u[0], u[3], u[2], c, [0, 1, 0]);
      };
      if (!obrzeze) pas(q.w, w1, 'kolor', 4, kraw);
      pas(w1, w2, rynek ? 'bruk' : 'chodnik', 4);
    });
    if (rynek) Z.wielokat('bruk', w2, Y, 4, kolor(0xf0e4d8));
    else Z.wielokat('trawa', w2, Y, 8);
  }
  // oznakowanie
  const bialy = kolor(0xd8d8d0), zolty = kolor(0xe0b030);
  const przeciecia = (ax, az, bx, bz) => {
    const out = [0, 1];
    for (const [cx, cz, dx, dz] of DROGI) {
      const rx = bx - ax, rz = bz - az, sx = dx - cx, sz = dz - cz, m = rx * sz - rz * sx;
      if (Math.abs(m) < 1e-6) continue;
      const t = ((cx - ax) * sz - (cz - az) * sx) / m, u = ((cx - ax) * rz - (cz - az) * rx) / m;
      if (t > .001 && t < .999 && u > -.001 && u < 1.001) out.push(t);
    }
    return [...new Set(out.map(v => +v.toFixed(4)))].sort((a, b) => a - b);
  };
  for (const [ax, az, bx, bz] of DROGI) {
    const len = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / len, dz = (bz - az) / len, yaw = Math.atan2(dx, dz), T = przeciecia(ax, az, bx, bz);
    const skos = dx !== 0 && dz !== 0;
    const pas = (t, bok, dlug, szer, c) => Z.box('farba', ax + dx * t + dz * bok, .004, az + dz * t - dx * bok, szer, .003, dlug, yaw, c);
    for (let n = 0; n < T.length - 1; n++) {
      const t0 = T[n] * len, t1 = T[n + 1] * len, m = skos ? 17 : 12.5;
      if (t1 - t0 < 2 * m + 6) continue;
      for (let t = t0 + m + 2; t < t1 - m - 2; t += 7) pas(t, 0, 3.2, .16, bialy);
      for (const [t, s] of [[t0 + m - 2, 1], [t1 - m + 2, -1]]) {
        for (let b = -5.2; b <= 5.3; b += 1.3) pas(t, b, 2.6, .62, bialy);
        pas(t + s * 2.4, -s * 3, .35, 5.6, bialy);
      }
      for (const b of [-6.05, 6.05]) pas((t0 + t1) / 2, b, t1 - t0 - 2 * m, .12, Math.abs(ax) === 180 && ax === bx || Math.abs(az) === 180 && az === bz ? zolty : bialy);
    }
  }
  for (let i = 0; i < 70; i++) { const d = DROGI[r() * 10 | 0], t = r(); Z.walec('farba', d[0] + (d[2] - d[0]) * t + (r() - .5) * 8, 0, d[1] + (d[3] - d[1]) * t + (r() - .5) * 8, .42, .42, .004, 10, kolor(0x38332e)); }

  /* ---------- zakręty trasy: strzałki i słupki ---------- */
  {
    const tr = trasaMiasto(S.trasaNr);
    // tablica z grotami; d = +1 grot w prawo patrzącego, -1 w lewo
    const tablica = d => {
      const b = new THREE.BoxGeometry(1, 1, 1);
      const l = [czesc(b, 0xc62f24, 0, 1.15, 0, 0, 0, 0, 1.5, .8, .08), czesc(b, 0x555a62, -.55, .4, 0, 0, 0, 0, .08, .8, .08), czesc(b, 0x555a62, .55, .4, 0, 0, 0, 0, .08, .8, .08)];
      for (const u of [-.3, .3]) l.push(czesc(b, 0xf5f2e8, u, 1.3, .05, 0, 0, .75 * d, .15, .48, .04), czesc(b, 0xf5f2e8, u, 1.0, .05, 0, 0, -.75 * d, .15, .48, .04));
      b.dispose(); return scal(l);
    };
    const listy = { p: [], l: [] };
    let s0 = null;
    for (let s = 0; s <= tr.dl; s += 1) {
      const k = tr.pkt(s).krzyw;
      if (Math.abs(k) > .03 && s0 === null) s0 = s;
      if (Math.abs(k) <= .03 && s0 !== null) {
        const sg = Math.sign(tr.pkt((s0 + s) / 2).krzyw), ds = s - s0;
        for (const f of [.2, .5, .8]) {
          const q = obok(tr, s0 + ds * f, -sg * (tr.szer / 2 + 1.7));
          if (tr.odleglosc(q.x, q.z) < tr.szer / 2 + 1) continue;
          const o = kol.kolo(q.x, q.z, .6, true);
          listy[sg > 0 ? 'l' : 'p'].push({ x: q.x, y: wysMiasto(q.x, q.z), z: q.z, ry: q.yaw + Math.PI - sg * .7, obst: o });
        }
        // strzałka malowana przed zakrętem
        const q = tr.pkt(s0 - 22), P = L(q.x, q.z, q.yaw);
        box('farba', P, 0, .004, -.6, .35, .003, 2.8, q.yaw, zolty);
        box('farba', P, sg * .3, .004, .8, .95, .003, .35, q.yaw, zolty);
        Z.wielokat('farba', [P(sg * .6, 1.6), P(sg * 1.7, .8), P(sg * .6, 0)], .008, 4, zolty);
        s0 = null;
      }
    }
    instancje(S.grupa, tablica(1), S.M.kolor, listy.p, { nazwa: 'strzalki' });
    instancje(S.grupa, tablica(-1), S.M.kolor, listy.l, { nazwa: 'strzalkiL' });
    // meta
    const q = tr.pkt(0), P = L(q.x, q.z, q.yaw);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) box('farba', P, -tr.szer / 2 + .34 + i * .69, .007, j * .69, .69, .003, .69, q.yaw, (i + j) % 2 ? kolor(0x151515) : bialy);
    S.trasa = tr;
  }

  /* ---------- instancje ---------- */
  drzewa(S, S.jakosc === 0 ? drz.filter((_, i) => i % 2 === 0) : drz);
  latarnie(S, lamp);
  {
    const b = new THREE.BoxGeometry(1, 1, 1), c = new THREE.CylinderGeometry(.3, .24, .8, 8);
    const lawka = scal([czesc(b, 0x9a6a3c, 0, .48, 0, 0, 0, 0, 1.9, .08, .5), czesc(b, 0x9a6a3c, 0, .85, -.25, -.15, 0, 0, 1.9, .35, .07), czesc(b, 0x33363c, -.75, .24, 0, 0, 0, 0, .1, .48, .45), czesc(b, 0x33363c, .75, .24, 0, 0, 0, 0, .1, .48, .45)]);
    const kosz = scal([czesc(c, 0x2f6b4a, 0, .4, 0), czesc(b, 0x222428, 0, .83, 0, 0, 0, 0, .5, .07, .5)]);
    b.dispose(); c.dispose();
    const bez = l => l.filter(e => odTras(e.x, e.z) > 6.8);
    instancje(S.grupa, lawka, S.M.kolor, bez(lawki).map(e => ({ ...e, obst: kol.kolo(e.x, e.z, .8, true) })), { nazwa: 'lawki' });
    instancje(S.grupa, kosz, S.M.kolor, bez(kosze).map(e => ({ ...e, obst: kol.kolo(e.x, e.z, .3, true) })), { nazwa: 'kosze' });
  }

  Z.zbuduj(S.grupa, S.M, CIENIE);
  const policja = [[-93, -40, 0], [93, 40, Math.PI], [-40, -93, Math.PI / 2], [-40, 183, Math.PI / 2], [183, -130, 0], [-183, 140, 0]]
    .filter(([x, z]) => S.trasa.odleglosc(x, z) > 14).slice(0, 4).map(([x, z, yaw]) => ({ x, z, yaw }));
  return {
    wys: wysMiasto,
    tarcie: (x, z) => { const q = wyspaW(x, z); if (!q) return Math.max(Math.abs(x), Math.abs(z)) > A ? .55 : 1; return (q.i === 2 && q.j === 2) || wGlab(q.w, x, z) < 3.4 ? .95 : .6; },
    trasa: S.trasa, start: polaStartowe(S.trasa), policja, budynki,
    wymiary: { minX: -KONIEC, maxX: KONIEC, minZ: -KONIEC, maxZ: KONIEC },
  };
}
