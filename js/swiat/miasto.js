// Miasto Blachowice.
import * as THREE from 'three';
import { Zbior, kolor, czesc, scal, instancje, plamaSwiatla, CIENIE } from './wspolne.js';
import { szyld, billboard, auto, latarnie } from './rekwizyty.js';
import { drzewa, ludzie, odbicia, para, kepki, wzgorza } from './efekty.js';
import * as B from './budynki.js';
import { plac as nawierzchnia, wstazka } from './wspolne.js';
import { SZYLDY, NEON_KOL, uvNeonu, uvPion, uvOkna, los } from './tekstury.js';
import { PW, KRAW, LINIE, SKOSY, DROGI, WYSPY, KONIEC, wGlab, wysMiasto, wyspaW, trasaMiasto, polaStartowe, obok } from './trasy.js';

const PASTEL = B.PASTEL;
const AUTA = [0x2a4a7a, 0x9ca0a6, 0x1c1e22, 0xcfcfca, 0x6e1f1f, 0x2a503c, 0xa8842a, 0x4a5866, 0x523048];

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
  const odb = [], przechodnie = [], trawniki = [];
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

  /* ---------- neony ---------- */
  const lin = i => kolor(NEON_KOL[i % 8]);
  const skala = (k, m) => [k[0] * m, k[1] * m, k[2] * m];
  // pionowa poświata na ścianie za szyldem
  const lunaSciany = (x, y, z, yaw, w, h, k) => {
    const P = L(x, z, yaw), a = P(-w / 2, .06), b = P(w / 2, .06);
    Z.quad('poswiata', [a[0], y - h / 2, a[1]], [b[0], y - h / 2, b[1]], [b[0], y + h / 2, b[1]], [a[0], y + h / 2, a[1]], [0, 0, 1, 1], k);
  };
  // neon poziomy na licu ściany; (x,z) = punkt na ścianie, yaw = kierunek lica
  function neon(x, y, z, yaw, nr, w, naDachu = false) {
    const P = L(x, z, yaw), h = w / 4, k = lin(nr), uv = uvNeonu(nr);
    const a = P(-w / 2, .2), b = P(w / 2, .2);
    Z.quad('neon', [a[0], y - h / 2, a[1]], [b[0], y - h / 2, b[1]], [b[0], y + h / 2, b[1]], [a[0], y + h / 2, a[1]], uv);
    box('kolor', P, 0, y - h * .42, .09, w * .94, h * .84, .1, yaw, kolor(0x141418));
    if (naDachu) for (const u of [-w * .35, w * .35]) box('kolor', P, u, y - h * .42 - 1.2, .05, .1, 1.2, .1, yaw, kolor(0x44464c));
    if (!S.noc) return;
    lunaSciany(...[P(0, 0)[0], y, P(0, 0)[1]], yaw, w * 1.5, h * 3, skala(k, .34));
    if (!naDachu) { const [px, pz] = P(0, 2.2); plamaSwiatla(Z, px, KRAW + .012, pz, w * .65, skala(k, .2), yaw, 3); }
    const [ox, oz] = P(0, .3);
    odb.push({ x: ox, y: Math.min(y, 9), z: oz, kol: skala(k, naDachu ? .35 : .65), sz: w * .2 });
  }
  // neon pionowy wystający prostopadle ze ściany
  function neonPion(x, y, z, yaw, nr) {
    const P = L(x, z, yaw), k = lin(nr + 2), uv = uvPion(nr), h = 3.1, sz = 1.03;
    for (const s of [-1, 1]) {
      const a = P(s * .07, .2 + (s > 0 ? sz : 0)), b = P(s * .07, .2 + (s > 0 ? 0 : sz));
      Z.quad('neon', [a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], uv);
    }
    box('kolor', P, 0, y + .06, .2 + sz / 2, .1, h - .12, sz * .84, yaw, kolor(0x141418));
    box('kolor', P, 0, y + h - .3, .12, .06, .06, .25, yaw, kolor(0x555560));
    if (!S.noc) return;
    const [sx, sz2] = P(0, .02);
    lunaSciany(sx, y + h / 2, sz2, yaw, 3.6, h * 1.35, skala(k, .32));
    const [ox, oz] = P(0, .7);
    odb.push({ x: ox, y: y + 1, z: oz, kol: skala(k, .55), sz: .45 });
  }
  // świecąca rurka wzdłuż krawędzi dachu
  const obrys_ = (P, w, d, y, yaw, nr) => {
    const k = skala(lin(nr), S.noc ? .8 : .5);
    for (const s of [-1, 1]) { box('swiatlo', P, 0, y, s * d / 2, w, .07, .07, yaw, k); box('swiatlo', P, s * w / 2, y, 0, .07, .07, d, yaw, k); }
  };
  let nrNeonu = 0;

  /* ---------- budynki ---------- */
  // każdy budynek losuje z własnego ziarna: jakość grafiki nie może zmieniać układu miasta (gra online ma wspólne kolizje)
  const osobno = (x, z, f) => { const r0 = S.r; S.r = los(Math.abs(Math.round(x * 73.1 + z * 179.3)) + 7); const w = f(); S.r = r0; return w; };
  function blok(x, z, w, yaw, pietra) {
    osobno(x, z, () => B.blok(S, x, z, w, yaw, pietra, Y));
    const P = L(x, z, yaw), h = pietra * 2.9 + .5;
    if (r() < .5) { const [nx, nz] = P((r() < .5 ? -1 : 1) * (w / 2 - .4), 5.7); neonPion(nx, Y + 3.4, nz, yaw, nrNeonu++); }
    if (r() < .65) { const [nx, nz] = P((r() - .5) * (w - 10), 5.6); neon(nx, Y + h + 1.4, nz, yaw, nrNeonu++, 7, true); }
    else if (r() < .6) obrys_(P, w + .1, 11.5, Y + h + .42, yaw, nrNeonu++);
    zajmij(x, z, w, 11.4, yaw);
  }
  function kamienica(x, z, w, yaw, nazwa) {
    const { h, ph } = osobno(x, z, () => B.kamienica(S, x, z, w, yaw, Y)), P = L(x, z, yaw);
    const [fx, fz] = P(0, 5);
    if (nazwa) { if (r() < .5) neon(fx, Y + ph + .28, fz, yaw, nrNeonu++, Math.min(w - 1.5, 5)); else { const [sx, sz] = P(0, 5.36); szyld(Z, nazwa, sx, Y + ph - .45, sz, yaw, Math.min(w - 1, 5), Math.min(w - 1, 5) / 4.8); } }
    if (r() < .75) { const [nx, nz] = P((r() < .5 ? -1 : 1) * (w / 2 - .3), 5); neonPion(nx, Y + ph + .5, nz, yaw, nrNeonu++); }
    if (r() < .18) { const k = skala(lin(nrNeonu++), .8); box('swiatlo', P, 0, Y + h - .12, 5.44, w, .06, .06, yaw, k); }
    if (S.noc) { const [px, pz] = P(0, 6.8); plamaSwiatla(Z, px, KRAW + .011, pz, w * .55, [.15, .11, .07], yaw, 2.4); odb.push({ x: fx, y: 2.2, z: fz, kol: [.3, .19, .08], sz: w * .2 }); }
    zajmij(x, z, w, 10, yaw);
  }
  function pawilon(x, z, w, yaw, nazwa) {
    osobno(x, z, () => B.pawilon(S, x, z, w, yaw, Y));
    const P = L(x, z, yaw), sw = Math.min(w - .6, 6.4), [fx, fz] = P(0, 4);
    if (r() < .65) neon(fx, Y + 4.1 + sw / 8, fz, yaw, nrNeonu++, sw, true);
    else { const [sx, sz] = P(0, 4.2); szyld(Z, nazwa, sx, Y + 4.1 + sw / 9, sz, yaw, sw, sw / 4.5); }
    if (r() < .6) obrys_(P, w + .26, 8.3, Y + 4.18, yaw, nrNeonu++);
    if (S.noc) { const [px, pz] = P(0, 6); plamaSwiatla(Z, px, KRAW + .011, pz, w * .7, [.22, .17, .11], yaw, 3.5); odb.push({ x: fx, y: 1.8, z: fz, kol: [.32, .24, .14], sz: w * .25 }); }
    zajmij(x, z, w, 8, yaw);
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

  // punkt wjazdu przy jezdni i wolny dojazd do niego
  function punkt(id, x, z, nx, nz, w = 4) { // (nx,nz) = kierunek w głąb działki
    budynki[id] = { x, y: Y, z };
    czyste.push({ x: x - nx * 2, z: z - nz * 2, hx: w, hz: 5, rot: Math.atan2(nx, nz) });
    zajete.push({ x, z, hx: w, hz: 2.5, rot: Math.atan2(nx, nz) });
  }

  /* ---------- warsztaty ---------- */
  function warsztat(id, i, j, dx, dz, nazwa, barwa, wozy) {
    const e = krawedz(i, j, dx, dz), yaw = e.yaw, [x, z] = e.przy(19), P = L(x, z, yaw), k = kolor(barwa), sciana = kolor(id === 'gracz' ? 0xd8d0ba : 0xcbc8c0);
    box('tynk', P, 0, Y, 0, 18, 5.2, 11, yaw, sciana, { tex: [6, 6] });
    for (const s of [-1, 1]) { const [rx, rz] = P(s * 9.08, 5.4); Z.walec('kolor', rx, Y, rz, .07, .07, 5.2, 6, kolor(0x55585e), false); }
    box('cegla', P, 0, Y, -5.52, 18.1, 1.2, .06, yaw, kolor(0x9a8a80), { tex: [2, 2] });
    box('kolor', P, 0, Y, 0, 18.15, 1, 11.15, yaw, k);
    box('kolor', P, 0, Y + 5.2, 0, 18.5, .5, 11.5, yaw, k, { spod: true, kolTop: [1, 1, 1], top: 'papa' });
    B.attyka(S, x, z, 18.5, 11.5, yaw, Y + 5.7, k); B.gratyDachu(S, x, z, 17, 10, yaw, Y + 5.7, 8);
    // boki: okna z parapetami, cokół
    for (const [a, b, ile] of [[[-9, -5.5], [-9, 5.5], 3], [[13.5, 5], [13.5, -3], 2]]) {
      const sc = new B.Sciana(S, ...P(...a), ...P(...b), Y);
      sc.pas('cegla', 0, sc.L, 0, 1.05, kolor(0x9a8a80), .1, [2, 2]);
      for (let n = 0; n < ile; n++) {
        const u = (n + .5) * sc.L / ile - .6;
        Z.quad('okna', sc.P(u, 1.5, .03), sc.P(u + 1.2, 1.5, .03), sc.P(u + 1.2, 2.8, .03), sc.P(u, 2.8, .03), uvOkna(n * 5 + 1), B.swiatloOkna(S, .5));
        sc.bryla('kolor', u + .6, 1.4, 0, 1.45, .1, .16, kolor(0x8a877e), { spod: true });
        sc.bryla('kolor', u + .6, 2.8, 0, 1.4, .14, .08, kolor(0x8a877e), { spod: true });
      }
    }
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
    box('tynk', P, 11.3, Y, 1, 4.4, 3.2, 8, yaw, sciana, { tex: [6, 6] }); box('kolor', P, 11.3, Y + 3.2, 1, 4.7, .3, 8.3, yaw, k, { kolTop: [1, 1, 1], top: 'papa' });
    { const [gx, gz] = P(11.3, 1); B.gratyDachu(S, gx, gz, 4.5, 8, yaw, Y + 3.5, 3); }
    box('szklo', P, 11.3, Y + 1, 5.03, 3, 1.5, .08, yaw, kolor(0x5a7a94));
    if (S.noc) box('swiatlo', P, 11.3, Y + 1.15, 5.09, 2.7, 1.2, .02, yaw, [.55, .42, .22]);
    for (let n = 0; n < 4; n++) box('kolor', P, -10.3, Y + n * .26, 4 - (n % 2) * .1, .75, .22, .75, yaw + n, kolor(0x1d1e22));
    box('kolor', P, -10.4, Y, 1.5, .6, .9, .6, yaw, kolor(0x2f6b4a));
    zajmij(x, z, 18.4, 11.4, yaw);
    { const [bx, bz] = P(11.3, 1); zajmij(bx, bz, 4.6, 8.2, yaw); }
    // plac przed bramami
    { const [cx, cz] = P(0, 10.5); zajete.push({ x: cx, z: cz, hx: 14, hz: 5, rot: yaw }); }
    { const [cx, cz] = P(0, 13); czyste.push({ x: cx, z: cz, hx: 11, hz: 8, rot: yaw }); }
    nawierzchnia(Z, 'chodnik', [[-12, 5.5], [13.8, 5.5], [13.8, 15.8], [-12, 15.8]].map(p => P(...p)), Y + .012, 4, kolor(0xa9a6a0), { r: 2.5, fr: true });
    for (const u of [-2.7, 2.7]) box('farba', P, u, Y + .016, 9.5, .14, .004, 6.5, yaw, kolor(0xe0b030));
    wozy.forEach(([hex, typ, lx, lz, obr]) => { const [ax, az] = P(lx, lz); auto(Z, ax, Y, az, yaw + obr, hex, typ); kol.box(ax, az, .95, 2.25, yaw + obr); });
    for (const s of [-1, 1]) { const [fx, fz] = P(s * 12.5, 13); Z.walec('kolor', fx, Y, fz, .08, .06, 5, 5, kolor(0x777c85)); Z.box('kolor', fx, Y + 3.9, fz, 1.3, .9, .06, yaw, k); kol.kolo(fx, fz, .15); }
    if (S.noc) { const [px, pz] = P(0, 9); plamaSwiatla(Z, px, Y + .03, pz, 12, [.42, .3, .15], yaw, 7); }
    if (S.noc) { const [sx, sz] = P(0, 5.9); odb.push({ x: sx, y: 5.5, z: sz, kol: [k[0] * .7 + .1, k[1] * .7 + .08, k[2] * .7 + .06], sz: 2 }); lunaSciany(P(0, 5.6)[0], Y + 5.4, P(0, 5.6)[1], yaw, 15, 5, skala(k, .35)); }
    punkt(id, ...e.przy(2), e.n[0], e.n[1]);
  }
  warsztat('gracz', 1, 0, 0, -1, 'TWÓJ WARSZTAT', 0x1f7a6a, [[0x2f5f8f, 'kombi', 5.6, 10, .5]]);
  warsztat('r0', 2, 0, 0, -1, 'Krzysztof Mechanik', 0xa82c22, [[0xb4141a, 'sedan', -5.2, 9.5, .6]]);
  warsztat('r1', 3, 2, 1, 0, 'Turbo Grażyna', 0x76287e, [[0x581a92, 'coupe', 5, 9.5, -.5]]);
  warsztat('r2', 3, 3, 0, 1, 'Auto-Komis Igła', 0x2a507e, [[0x9ca0a6, 'sedan', -5, 10, .5], [0x35383d, 'sedan', 0, 10.4, 0]]);
  warsztat('r3', 0, 2, -1, 0, 'Bokiem Garage', 0xb86e14, [[0xd0a41c, 'hatch', 5.2, 10, -.7]]);

  /* ---------- giełda ---------- */
  {
    const e = krawedz(3, 0, 0, -1), yaw = e.yaw, [x, z] = e.przy(22), P = L(x, z, yaw);
    const plac = [[-30, 15], [30, 15], [30, -28], [-30, -28]].map(p => P(...p));
    nawierzchnia(Z, 'asfalt', plac, Y + .012, 16, kolor(0xcfcfcf), { r: 6, kraw: true });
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
    punkt('gielda', ...e.przy(2), e.n[0], e.n[1]);
  }
  /* ---------- szrot ---------- */
  {
    const e = krawedz(0, 1, -1, 0), yaw = e.yaw, [x, z] = e.przy(30), P = L(x, z, yaw);
    const plac = [[-28, 22], [28, 22], [28, -24], [-28, -24]].map(p => P(...p));
    nawierzchnia(Z, 'ziemia', plac, Y + .012, 9, kolor(0xb0a090), { r: 7, fr: true });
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
    punkt('szrot', ...e.przy(2), e.n[0], e.n[1]);
  }
  /* ---------- ciepłownia z kominami (blok 2,0) ---------- */
  {
    const e = krawedz(2, 1, 0, 1), yaw = e.yaw, [x, z] = e.przy(38), P = L(x, z, yaw);
    box('cegla', P, 0, Y, 0, 30, 9, 16, yaw, kolor(0xb89080), { tex: [2, 2] });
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
    const e = krawedz(0, 3, 0, -1), yaw = e.yaw, [x, z] = e.przy(30), P = L(x, z, yaw), cegla = kolor(0xc09a8a), dk = kolor(0x74342a);
    box('cegla', P, 0, Y, -4, 15, 11, 28, yaw, cegla, { tex: [2, 2] });
    for (let u = -16; u <= 8; u += 5) for (const s of [-1, 1]) box('cegla', P, s * 7.75, Y, u + 2.5 - 4 + 4, .6, 9, .9, yaw, cegla, { tex: [2, 2] });
    { const [cx, cz] = P(0, -4); Z.dach('dach', cx, Y + 11, cz, 28.6, 8, 16.2, yaw + Math.PI / 2, dk, cegla, 'cegla'); }
    box('cegla', P, 0, Y, 13.5, 7, 24, 7, yaw, cegla, { tex: [2, 2] });
    for (const y of [11.5, 17.5, 23.6]) box('kolor', P, 0, Y + y, 13.5, 7.5, .5, 7.5, yaw, kolor(0xe8ddc4), { spod: true });
    { const [tx, tz] = P(0, 13.5); Z.walec('dach', tx, Y + 24, tz, 4.9, .05, 12, 4, kolor(0x3f6a5c), false); Z.box('kolor', tx, Y + 35.6, tz, .2, 2.4, .2, yaw, kolor(0xe8c04a)); Z.box('kolor', tx, Y + 36.9, tz, 1.1, .2, .2, yaw, kolor(0xe8c04a)); }
    box('kolor', P, 0, Y, 17.05, 2.6, 4, .15, yaw, kolor(0x4a3020));
    { const [ox, oz] = P(0, 17.1); Z.walec('kolor', ox, Y + 4, oz, 1.3, 1.3, .2, 10, kolor(0xe8ddc4)); }
    box('swiatlo', P, 0, Y + 19, 17.04, 2.2, 2.2, .06, yaw, [.4, .37, .3]);
    box('kolor', P, 0, Y + 20, 17.11, .12, .9, .03, yaw, kolor(0x222222)); box('kolor', P, .3, Y + 20.05, 17.11, .7, .12, .03, yaw, kolor(0x222222));
    for (let u = -14; u <= 6; u += 5) for (const s of [-1, 1]) { box('szklo', P, s * 7.52, Y + 3, u, .1, 5, 1.5, yaw, kolor(0x8a5a9a)); if (S.noc) box('swiatlo', P, s * 7.58, Y + 3.2, u, .02, 4.6, 1.2, yaw, [.5, .28, .1]); }
    { const [ax, az] = P(0, -4); zajmij(ax, az, 15.2, 28, yaw); const [bx, bz] = P(0, 13.5); zajmij(bx, bz, 7.2, 7.2, yaw); }
    if (S.noc) { const [px, pz] = P(0, 21); plamaSwiatla(Z, px, Y + .03, pz, 8, [.4, .28, .14]); }
  }
  /* ---------- rynek i ratusz (blok 2,2) ---------- */
  {
    const x = 42, z = 48, yaw = 0, P = L(x, z, yaw), mur = kolor(0xcdb884), gz = kolor(0xd8d0bc), dk = kolor(0x823c2e);
    box('tynk', P, 0, Y, 0, 22, 10.5, 12, yaw, mur, { tex: [6, 6] });
    for (const y of [0, 4.6, 10.2]) box('kolor', P, 0, Y + y, 0, 22.5, y ? .4 : .8, 12.5, yaw, gz, { spod: true });
    { const [cx, cz] = P(0, 0); Z.dach('dach', cx, Y + 10.6, cz, 22.4, 4.4, 12.8, yaw, dk, mur); }
    for (const s of [-1, 1]) for (let u = -9; u <= 9; u += 3) {
      if (Math.abs(u) < 3.5) continue;
      for (const y of [1.4, 6]) {
        const sc = new B.Sciana(S, ...P(u - s * 1, s * 6.02), ...P(u + s * 1, s * 6.02), Y + y);
        const a_ = sc.P(.3, 0), b_ = sc.P(1.7, 0);
        Z.quad('okna', a_, b_, sc.P(1.7, 2.5), sc.P(.3, 2.5), [.004, .754, .246, .996], B.swiatloOkna(S, .6));
        for (const [u0, u1, v0, v1] of [[.14, .3, -.14, 2.64], [1.7, 1.86, -.14, 2.64], [.14, 1.86, 2.5, 2.72], [.1, 1.9, -.2, 0]]) sc.bryla('tynk', (u0 + u1) / 2, v0, 0, u1 - u0, v1 - v0, .14, gz, { spod: true });
      }
    }
    box('tynk', P, 0, Y, 5, 6.4, 19, 6.4, yaw, mur, { tex: [6, 6] });
    for (const y of [10.6, 14, 19]) box('kolor', P, 0, Y + y, 5, 6.9, .45, 6.9, yaw, gz, { spod: true });
    { const [tx, tz] = P(0, 5); Z.walec('kolor', tx, Y + 19.4, tz, 2.7, 2.7, 3, 8, mur, false); Z.walec('dach', tx, Y + 22.4, tz, 3.4, .05, 6.5, 8, kolor(0x3f6a5c), false); Z.box('kolor', tx, Y + 28.6, tz, .12, 2, .12, 0, kolor(0xe8c04a)); Z.box('kolor', tx + .5, Y + 30, tz, .9, .55, .05, 0, kolor(0xc62f24)); kol.box(x, z, 11.2, 6.2, yaw); }
    box('swiatlo', P, 0, Y + 15.4, 8.23, 2.6, 2.6, .06, yaw, [.85, .82, .68]);
    box('kolor', P, 0, Y + 16.6, 8.3, .14, 1.1, .03, yaw, kolor(0x222222)); box('kolor', P, -.35, Y + 16.65, 8.3, .8, .14, .03, yaw, kolor(0x222222));
    box('kolor', P, 0, Y, 8.25, 2.8, 3.8, .15, yaw, kolor(0x5a3822));
    { const [sx, sz] = P(0, 8.35); szyld(Z, 'RATUSZ', sx, Y + 5.8, sz, yaw, 5.4, 1.35); kol.box(...P(0, 7.2), 3.3, 1.2, yaw); }
    zajete.push({ x, z: z + 2, hx: 14, hz: 11, rot: 0 });
    punkt('ratusz', x, 81.5, 0, -1, 3);
    zajete.push({ x, z: 70, hx: 5, hz: 13, rot: 0 }); czyste.push({ x, z: 70, hx: 4, hz: 13, rot: 0 });
    // fontanna
    const fx = 18, fz = 66;
    Z.walec('kolor', fx, Y, fz, 4.2, 4, .7, 16, kolor(0xbab4a8), false); Z.walec('szklo', fx, Y, fz, 3.7, 3.7, .55, 16, kolor(0x4a9ac0));
    Z.walec('kolor', fx, Y, fz, .7, .5, 2.2, 8, kolor(0xbab4a8)); Z.walec('kolor', fx, Y + 2.2, fz, 1.5, 1.7, .3, 12, kolor(0xc8c2b4));
    Z.walec('szklo', fx, Y + 2.5, fz, .12, .02, 1.6, 6, kolor(0xbfe8ff));
    kol.kolo(fx, fz, 4.2); zajete.push({ x: fx, z: fz, hx: 7, hz: 7, rot: 0 });
    for (let a = 0; a < 6; a++) { const u = a / 6 * 6.283; lawki.push({ x: fx + Math.sin(u) * 6.5, y: Y, z: fz + Math.cos(u) * 6.5, ry: u + Math.PI }); }
    for (const [ax, az] of [[20, 20], [64, 24], [20, 50], [65, 50], [62, 72], [30, 72]]) lamp.push({ x: ax, y: Y, z: az, ry: Math.atan2(42 - ax, 45 - az) });
    for (const [ax, az] of [[16, 30], [16, 48], [68, 34], [30, 18], [52, 18], [62, 78]]) {
      Z.box('kolor', ax, Y, az, 3, .5, 1.2, 0, kolor(0x8a857c));
      for (let i = 0; i < 9; i++) Z.box('kolor', ax - 1.2 + i * .3, Y + .5, az + (i % 2 - .5) * .4, .25, .25 + r() * .2, .25, r(), kolor([0xd8456a, 0xf2c12e, 0x4f8a3a, 0xe86a2a][i % 4]));
      kol.box(ax, az, 1.5, .6, 0);
    }
    // parasole kawiarniane
    for (const [ax, az, c] of [[62, 62, 0x8a3428], [67, 68, 0xb49030], [59, 70, 0x2a5c44], [22, 34, 0x2a4a72]]) {
      Z.walec('kolor', ax, Y, az, .05, .05, 2.3, 5, kolor(0x999999)); Z.walec('kolor', ax, Y + 2.1, az, 1.5, .05, .7, 8, kolor(c), false);
      Z.walec('kolor', ax, Y + .7, az, .55, .55, .07, 8, kolor(0xeeeae0)); kol.kolo(ax, az, .6, false);
      for (const sg of [-1, 1]) { const kx = ax + sg * .78; Z.box('kolor', kx, Y + .42, az, .44, .045, .44, 0, kolor(0x8a5f3c)); Z.box('kolor', kx + sg * .2, Y + .47, az, .04, .45, .44, 0, kolor(0x8a5f3c)); for (const u of [-.18, .18]) for (const v of [-.18, .18]) Z.box('kolor', kx + u, Y, az + v, .035, .42, .035, 0, kolor(0x3a3d42)); }
      for (let i = 0; i < 2; i++) przechodnie.push({ x: ax + (i ? .75 : -.75), y: Y - .42, z: az, ry: i ? -1.57 : 1.57, siedzi: true, poza: 0 });
    }
    // girlandy z żarówkami między słupami a wieżą ratusza
    const slupki = [[14, 14], [42, 12], [72, 16], [76, 46], [72, 76], [14, 76], [12, 44]];
    for (const [ax, az] of slupki) { Z.walec('kolor', ax, Y, az, .08, .06, 6, 5, kolor(0x44464c)); kol.kolo(ax, az, .12); }
    const nici = slupki.map((p, i) => [p, slupki[(i + 1) % slupki.length]]).concat([[[14, 14], [40, 51]], [[72, 16], [44, 51]], [[14, 76], [40, 55]], [[72, 76], [44, 55]]]);
    for (const [[ax, az], [bx, bz]] of nici) {
      const len = Math.hypot(bx - ax, bz - az), n = Math.round(len / 1.3), Py = t => [ax + (bx - ax) * t, Y + 5.9 - 4 * t * (1 - t) * len * .035, az + (bz - az) * t];
      for (let i = 0; i < n; i++) {
        const [px, py, pz] = Py((i + .5) / n);
        Z.box('swiatlo', px, py - .14, pz, .11, .14, .11, 0, [1, .72, .36]);
        const a = Py(i / n), b = Py((i + 1) / n);
        for (const o of [-.012, .012]) Z.quad('kolor', [a[0], a[1] + o, a[2]], [b[0], b[1] + o, b[2]], [b[0], b[1] + o + .025, b[2]], [a[0], a[1] + o + .025, a[2]], [0, 0, 1, 1], kolor(0x1a1a1e));
      }
    }

  }
  /* ---------- bramy i punkty na skraju miasta (wszystkie przy trasie 0) ---------- */
  // (x,z) = punkt przy jezdni, (nx,nz) = w głąb
  function brama(id, x, z, nx, nz, napis, barwa, plac = 'asfalt') {
    const yaw = Math.atan2(-nx, -nz), gx = x + nx * 7, gz = z + nz * 7, P = L(gx, gz, yaw), c = kolor(barwa), stal = kolor(0x55595f);
    nawierzchnia(Z, plac, [[-7, 5.6], [7, 5.6], [7, -16], [-7, -16]].map(p => P(...p)), Y + .012, 16, kolor(0xb4b4b4), { r: 3.5, fr: true });
    for (const s of [-1, 1]) {
      box('beton', P, s * 7.6, Y, 0, 1.2, 1.2, 1.2, yaw, kolor(0xc8c4ba), { tex: [4, 1] });
      box('kolor', P, s * 7.6, Y + 1.2, 0, .5, 6, .5, yaw, stal);
      kol.box(...P(s * 7.6, 0), .6, .6, yaw);
      for (let u = 2; u <= 14; u += 3) box('beton', P, s * 7.4, Y, -u, .25, 1.1, 2.9, yaw, kolor(0xb8b4aa), { tex: [4, 1] });
      kol.box(...P(s * 7.4, -8), .2, 7.4, yaw);
      box('swiatlo', P, s * 7.6, Y + 7.3, 0, .3, .3, .3, yaw, c);
    }
    for (const y of [5.2, 7.1]) box('kolor', P, 0, Y + y, 0, 15.4, .18, .3, yaw, stal, { spod: true });
    box('kolor', P, 0, Y + 5.38, 0, 12.2, 1.75, .14, yaw, kolor(0x1c1e24));
    { const [sx, sz] = P(0, .1); szyld(Z, napis, sx, Y + 6.25, sz, yaw, 10, 1.6, false); }
    for (let i = 0; i < 20; i++) box('kolor', P, -7.4 + i * .78, Y + 7.3, 0, .74, .4, .16, yaw, kolor(i % 2 ? 0x141414 : 0xd8d8d8));
    for (let u = -6.6; u <= 6.6; u += .6) box('swiatlo', P, u, Y + 5.12, .1, .18, .1, .08, yaw, skala(c, 1));
    if (S.noc) { const [px, pz] = P(0, 3); plamaSwiatla(Z, px, Y + .025, pz, 9, [.3, .24, .14], yaw, 6); odb.push({ x: P(0, 1)[0], y: 5.5, z: P(0, 1)[1], kol: skala(c, .6), sz: 2.4 }); }
    zajete.push({ x: gx + nx * 5, z: gz + nz * 5, hx: 10, hz: 13, rot: yaw });
    czyste.push({ x: gx, z: gz, hx: 9, hz: 6, rot: yaw });
    punkt(id, x, z, nx, nz, 6);
  }
  brama('tor', 135, 188.5, 0, 1, 'Autodrom Blachowice', 0xb02a20);
  brama('drag', 188.5, -60, 1, 0, 'Ćwierć Mili', 0xd08a10);
  brama('derby', 188.5, 12, 1, 0, 'Arena Derbów', 0x2a6a9a, 'ziemia');
  // Stacja Kontroli Pojazdów
  {
    const [ex, ez] = [180 - PW, 135], yaw = Math.PI / 2, P = L(ex - 13, ez, yaw), biel = kolor(0xd4d2cc), ziel = kolor(0x2a6a4a);
    nawierzchnia(Z, 'asfalt', [[-9, 11], [9, 11], [9, 5], [-9, 5]].map(p => P(...p)), Y + .012, 16, kolor(0xc4c4c4), { r: 2, kraw: true });
    box('tynk', P, 0, Y, 0, 14, 5, 10, yaw, biel, { tex: [6, 6] });
    box('kolor', P, 0, Y + 5, 0, 14.4, .35, 10.4, yaw, ziel, { spod: true, kolTop: [1, 1, 1], top: 'papa' });
    B.attyka(S, ex - 13, ez, 14.4, 10.4, yaw, Y + 5.35, ziel); B.gratyDachu(S, ex - 13, ez, 13, 9, yaw, Y + 5.35, 6);
    for (const u of [-3.4, 1.4]) {
      box('kolor', P, u, Y, 5.02, 3.8, 3.8, .06, yaw, kolor(0x16181c));
      box('swiatlo', P, u, Y + 3.5, 5.07, 3, .12, .03, yaw, [.82, .9, 1]);
      for (const q of [-.9, .9]) box('kolor', P, u + q, Y + .02, 6.6, .5, .08, 3, yaw, kolor(0xc8a020));
    }
    box('szklo', P, 5.3, Y + 1, 5.04, 2.4, 1.8, .06, yaw, kolor(0x5a7080));
    { const [sx, sz] = P(0, 5.2); szyld(Z, 'SKP nr 7', sx, Y + 4.4, sz, yaw, 6, 1.25); }
    const [ax, az] = P(-3.4, 7); auto(Z, ax, Y, az, yaw + Math.PI, 0x9ca0a6, 'kombi'); kol.box(ax, az, .95, 2.25, yaw);
    zajmij(ex - 13, ez, 14.2, 10.2, yaw); zajete.push({ x: ex - 5, z: ez, hx: 10, hz: 6, rot: yaw }); czyste.push({ x: ex - 4, z: ez, hx: 9, hz: 7, rot: yaw });
    punkt('skp', ex - 2, ez, -1, 0);
  }
  // Komis samochodowy (plac na południowym skraju)
  {
    const x = 0, z = 204, P = L(x, -z, 0);
    nawierzchnia(Z, 'asfalt', [[-22, 15.5], [22, 15.5], [22, -14], [-22, -14]].map(p => P(...p)), Y + .012, 16, kolor(0xbcbcbc), { r: 5, kraw: true });
    for (let i = -4; i <= 4; i++) for (const w of [0, 1]) {
      if (i === 0 || r() < .15) continue;
      const [ax, az] = P(i * 4.4, 4 - w * 9);
      auto(Z, ax, Y, az, 0, AUTA[r() * AUTA.length | 0], ['sedan', 'kombi', 'hatch', 'coupe'][r() * 4 | 0]); kol.box(ax, az, .95, 2.25, 0);
    }
    box('tynk', P, 16, Y, -11, 8, 3.2, 5, 0, kolor(0xc8c0ac), { tex: [6, 6] }); box('szklo', P, 16, Y + .6, -8.47, 6, 2, .05, 0, kolor(0x5a7080)); box('kolor', P, 16, Y + 3.2, -11, 8.4, .25, 5.4, 0, kolor(0x8a3428)); kol.box(...P(16, -11), 4, 2.5, 0);
    for (const s of [-1, 1]) { box('kolor', P, s * 12 , Y, 12, .25, 4.6, .25, 0, kolor(0x555a62)); kol.kolo(...P(s * 12, 12), .2); }
    { const [sx, sz] = P(0, 12); box('kolor', P, 0, Y + 4.4, 11.93, 12, .14, .1, 0, kolor(0x555a62)); szyld(Z, 'KOMIS „Jak Nowy”', sx, Y + 3.6, sz, 0, 8, 1.7); }
    box('kolor', P, 0, Y + 3.3, 14.6, 43, .025, .025, 0, kolor(0x333333));
    for (let i = -20; i <= 20; i += 2.5) box('kolor', P, i, Y + 2.95, 14.6, .35, .35, .02, 0, kolor([0x8a3428, 0xb49030, 0x2a4a72][((i + 20) / 2.5 | 0) % 3]));
    zajete.push({ x, z: -z, hx: 24, hz: 16, rot: 0 }); czyste.push({ x, z: -188, hx: 14, hz: 6, rot: 0 });
    if (S.noc) for (const u of [-12, 12]) { const [px, pz] = P(u, 2); plamaSwiatla(Z, px, Y + .02, pz, 14, [.2, .2, .22]); }
    punkt('komis', 0, -188.5, 0, -1, 4);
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
      if (q.i === 2 && q.j === 2 && (dz > .7 || dx < -.7)) return; // rynek otwarty od północy (trasa) i wschodu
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
        nawierzchnia(Z, 'asfalt', [[-8.4, 3], [8.4, 3], [8.4, -3], [-8.4, -3]].map(p => P(...p)), Y + .014, 16, kolor(0xb8b8b8), { r: 1.6 });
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
  const znaki = [[], [], []], swiatla = []; // 0 pierwszeństwo, 1 przejście, 2 zakaz zatrzymywania
  let nb = 0;
  for (const q of WYSPY) {
    if (q.i < 0) continue;
    let reszta = 6, licznik = 0, rz = 3;
    q.w.forEach((a, k) => {
      {
        const c = q.w[(k + 1) % q.w.length], len = Math.hypot(c[0] - a[0], c[1] - a[1]);
        if (len > 30 && r() < .6) for (let i = 0, ile = 1 + (r() * 2 | 0); i < ile; i++) {
          const dx = (c[0] - a[0]) / len, dz = (c[1] - a[1]) / len, g = 1.55 + i * .5;
          przechodnie.push({ x: (a[0] + c[0]) / 2 - dz * g, y: Y, z: (a[1] + c[1]) / 2 + dx * g, ry: Math.atan2(dx, dz), poza: 4, dlugosc: len - 8, tempo: .9 + r() * .4 });
        }
      }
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
      // auta zaparkowane przy krawężniku (dwa koła na chodniku), z dala od rogów, przystanków i wjazdów
      if (len > 26) for (let t = 11 + r() * 5; t < len - 11; t += 5.4 + (r() < .3 ? 6 + r() * 14 : r() * .6)) {
        const co = r(), kto = r() * AUTA.length | 0, typ = ['sedan', 'kombi', 'hatch', 'hatch', 'kombi', 'coupe'][r() * 6 | 0], [x, z] = w(t, 1.35);
        if (co > .72 || odTras(x, z) < 8.2 || czysto(x, z) || zajete.some(p => nachodza(p, { x, z, hx: 1.1, hz: 2.6, rot: yaw + Math.PI / 2 })) || lamp.some(l => Math.hypot(l.x - x, l.z - z) < 3.2)) continue;
        const rot = yaw + (r() < .85 ? -Math.PI / 2 : Math.PI / 2); auto(Z, x, Y, z, rot, AUTA[kto], typ); kol.box(x, z, .95, 2.25, rot);
        zajete.push({ x, z, hx: .95, hz: 2.3, rot });
      }
      // znak przed skrzyżowaniem
      if (len > 40) {
        const [x, z] = w(len - 13, .55), [sx, sz] = w(len - 3.4, .6), stoi = (x, z) => !czysto(x, z) && odTras(x, z) > 6.2 && !zajete.some(p => nachodza(p, { x, z, hx: .3, hz: .3, rot: 0 })) && !lamp.some(l => Math.hypot(l.x - x, l.z - z) < 1.5), nr = r() * 3 | 0;
        if (stoi(x, z)) znaki[nr].push({ x, y: Y, z, ry: yaw + Math.PI / 2, obst: kol.kolo(x, z, .1, true, { nazwa: 'znak', prog: 4.5, strata: .07, sila: .2 }) });
        if (stoi(sx, sz)) swiatla.push({ x: sx, y: Y, z: sz, ry: yaw + Math.PI / 2, obst: kol.kolo(sx, sz, .13, true, { nazwa: 'swiatla', prog: 8, strata: .16, sila: .32 }) });
      }
      while (rz < len) {
        const [x, z] = w(rz, 2.4); licznik++;
        if (!czysto(x, z) && !zajete.some(p => nachodza(p, { x, z, hx: .6, hz: .6, rot: 0 })) && odTras(x, z) > 7) {
          if (licznik % 9 === 4) { const [bx, bz] = w(rz, 2.9); lawki.push({ x: bx, y: Y, z: bz, ry: yaw }); }
          else if (licznik % 9 === 5) { const [bx, bz] = w(rz, 1); kosze.push({ x: bx, y: Y, z: bz }); }
          else if (licznik % 23 === 11 && len > 30) przystanek(...w(rz, 2.2), yaw);
          else if (r() < .8) { drz.push({ x, y: Y, z, s: .75 + r() * .25 }); kol.kolo(x, z, .28); }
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
  // osiedla: rzędy bloków ustawione równolegle, między nimi drzewa; dalej domy, las i wzgórza
  for (let o = 0; o < 12; o++) {
    const a = o / 12 * 6.283 + .14, R = 315 + (o % 3) * 32, cx = Math.sin(a) * R, cz = Math.cos(a) * R, rot = Math.round(a / (Math.PI / 2)) * Math.PI / 2 + (o % 4 - 1.5) * .07, P = L(cx, cz, rot), wys = o % 3 === 1 ? 31.9 : 14.5;
    if (o % 4 === 3) { // domki jednorodzinne
      for (let i = 0; i < 12; i++) { const [x, z] = P((i % 6 - 2.5) * 19, (i / 6 | 0) * 24 - 12), k = kolor([0xe6dcc6, 0xd9c9a8, 0xcfd6cc, 0xe2c3a6][r() * 4 | 0]); Z.box('kolor', x, 0, z, 10, 4.2, 8, rot, k); Z.dach('dach', x, 4.1, z, 10, 3, 8.8, rot, kolor([0x8a4636, 0x6e342a, 0x4c4f55][r() * 3 | 0]), k, 'kolor'); drz.push({ x: x + 8, z: z + 5, s: .9 + r() * .4 }); }
      continue;
    }
    for (let i = 0; i < 6; i++) {
      const [x, z] = P((i % 3 - 1) * 48, (i / 3 | 0) * 40 - 20), k = kolor(new THREE.Color(PASTEL[(o + i) % PASTEL.length]).lerp(new THREE.Color(0xe4e2dc), .62).getHex());
      Z.box('blok', x, 0, z, 38.4, wys + (r() < .2 ? 5.8 : 0), 11.5, rot, k, { tex: [25.6, 23.2], du: (r() * 8 | 0) / 8, top: 'kolor', kolTop: kolor(0x666970) });
      for (let j = 0; j < 4; j++) { const [tx, tz] = P((i % 3 - 1) * 48 + (j - 1.5) * 11, (i / 3 | 0) * 40 - 5 + r() * 5); if (Math.max(Math.abs(tx), Math.abs(tz)) > 240) drz.push({ x: tx, z: tz, s: 1 + r() * .5 }); }
    }
  }
  for (let i = 0; i < 230; i++) {
    const a = r() * 6.283, R = 240 + r() * 30, x = Math.sin(a) * R * 1.15, z = Math.cos(a) * R * 1.15;
    if (Math.max(Math.abs(x), Math.abs(z)) > 236) drz.push({ x, z, s: 1.3 + r() });
  }
  wzgorza(S, Array.from({ length: 22 }, (_, i) => { const a = i / 22 * 6.283, R = 640 + (i % 3) * 70; return { x: Math.sin(a) * R, z: Math.cos(a) * R, r: 130 + (i * 37 % 60), h: 34 + (i * 53 % 38), y: -4 }; }));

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
    else { Z.wielokat('trawa', w2, Y, 8, kolor(0xd8d4c4)); trawniki.push(w2); }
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
        pas(t + s * 2.4, s * 3, .35, 5.6, bialy); // linia zatrzymania na prawym pasie dojazdu
      }
      for (const b of [-6.05, 6.05]) pas((t0 + t1) / 2, b, t1 - t0 - 2 * m, .12, Math.abs(ax) === 180 && ax === bx || Math.abs(az) === 180 && az === bz ? zolty : bialy);
    }
  }
  const studnie = [];
  for (let i = 0; i < 110; i++) {
    if (S.jakosc === 0) break;
    const d = DROGI[r() * 10 | 0], t = r(), x = d[0] + (d[2] - d[0]) * t + (r() - .5) * 8, z = d[1] + (d[3] - d[1]) * t + (r() - .5) * 8;
    Z.walec('farba', x, 0, z, .46, .46, .003, 9, kolor(0x1c1a18)); Z.walec('farba', x, 0, z, .36, .36, .005, 9, kolor(0x4a443c));
    for (let k = -1; k <= 1; k++) Z.box('farba', x + k * .18, .003, z, .05, .003, .6 - Math.abs(k) * .1, 0, kolor(0x221f1c));
    if (studnie.length < 18 && i % 4 === 0) studnie.push([x, z]);
  }
  // ślady palonej gumy na zakrętach i przy skrzyżowaniach
  for (let i = 0; i < 46; i++) {
    const tr_ = trasy[i % 3], s0 = r() * tr_.dl, dl_ = 8 + r() * 18, b0 = (r() - .5) * 6, b1 = (r() - .5) * 6;
    for (const tor_ of [0, 1.55]) {
      let pop = null;
      for (let j = 0; j <= 10; j++) {
        const t = j / 10, q = obok(tr_, s0 + dl_ * t, b0 + (b1 - b0) * t * t + tor_), q2 = obok(tr_, s0 + dl_ * t, b0 + (b1 - b0) * t * t + tor_ + .22);
        if (pop && wysMiasto(q.x, q.z) === 0 && wysMiasto(q2.x, q2.z) === 0) Z.quad('guma', [pop[1].x, .0045 + i * 1e-5, pop[1].z], [pop[0].x, .0045 + i * 1e-5, pop[0].z], [q.x, .0045 + i * 1e-5, q.z], [q2.x, .0045 + i * 1e-5, q2.z], [0, 0, 1, 1], kolor(0x0a0a0c));
        pop = [q, q2];
      }
    }
  }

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
          if (tr.odleglosc(q.x, q.z) < tr.szer / 2 + 1 || Object.values(budynki).some(b => Math.hypot(b.x - q.x, b.z - q.z) < 9)) continue;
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
    // bramownica startu ze światłami
    const bezBramy = Object.values(budynki).some(b => Math.hypot(b.x - q.x, b.z - q.z) < 16);
    if (!bezBramy) {
    for (const u of [-6.9, 6.9]) { box('kolor', P, u, 0, 0, .3, 6.4, .3, q.yaw, kolor(0x44474e)); const [px, pz] = P(u, 0); kol.kolo(px, pz, .2); }
    box('kolor', P, 0, 6, 0, 14.1, .9, .3, q.yaw, kolor(0x1a1c22), { spod: true });
    for (let i = 0; i < 22; i++) box('swiatlo', P, -6.6 + i * .63, 5.9, 0, .3, .1, .2, q.yaw, i % 2 ? [1, .12, .25] : [.1, .8, 1], { spod: true });
    { const [sx, sz] = P(0, -.2); szyld(Z, 'START  /  META', sx, 6.45, sz, q.yaw + Math.PI, 5, 1.1, false); }
    }
  }

  /* ---------- neony na słupach wzdłuż trasy ---------- */
  if (S.noc) for (let s = 30, n = 0; s < S.trasa.dl; s += 47, n++) { // za dnia zgaszone neony tylko zaśmiecają chodnik
    for (const b of [n % 2 ? 1 : -1, n % 2 ? -1 : 1]) {
      const q = obok(S.trasa, s, b * (S.trasa.szer / 2 + 4.2)), yaw = q.yaw + Math.PI;
      if (wysMiasto(q.x, q.z) === 0 || odTras(q.x, q.z) < 8 || kol.szukaj(q.x, q.z, 2.4).length || Object.values(budynki).some(p => Math.hypot(p.x - q.x, p.z - q.z) < 12)) continue;
      const P = L(q.x, q.z, yaw);
      box('kolor', P, 0, Y, -.05, .18, 4.4, .18, yaw, kolor(0x3a3d44)); kol.kolo(q.x, q.z, .2);
      neon(q.x, Y + 4.9, q.z, yaw, nrNeonu++, 3.8, true);
      break;
    }
  }

  /* ---------- instancje ---------- */
  // kępki i wydeptane ścieżki na trawnikach (z dala od zabudowy)
  {
    const kp = [];
    for (const w of trawniki) {
      { // postrzępiony brzeg trawnika od strony chodnika
        const c = w.reduce((a, p) => [a[0] + p[0] / w.length, a[1] + p[1] / w.length], [0, 0]), petla = [...w, w[0]];
        const na = o => petla.map(p => { const dx = p[0] - c[0], dz = p[1] - c[1], l = Math.hypot(dx, dz) || 1; return [p[0] - dx / l * o, Y + .018, p[1] - dz / l * o]; });
        wstazka(Z, 'pobocze', na(0), na(2), [.82, .8, .74], 9);
      }
      const xs = w.map(p => p[0]), zs = w.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const wolny = (x, z) => w.every((a, i) => { const b = w[(i + 1) % w.length], c = w[(i + 2) % w.length]; const s1 = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]), s2 = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); return s1 * s2 >= 0; }) && !zajete.some(o => { const co = Math.cos(o.rot), si = Math.sin(o.rot), dx = x - o.x, dz = z - o.z; return Math.abs(dx * co - dz * si) < o.hx + .6 && Math.abs(dx * si + dz * co) < o.hz + .6; }) && !czyste.some(o => Math.hypot(x - o.x, z - o.z) < o.hz);
      for (let i = 0; i < 55; i++) { const kx = x0 + r() * (x1 - x0), kz = z0 + r() * (z1 - z0); if (wolny(kx, kz)) for (let j = 0; j < 2; j++) kp.push({ x: kx + (r() - .5) * 1.6, y: Y, z: kz + (r() - .5) * 1.6, s: .45 + r() * .6 }); }
      // ścieżka na skos przez wolny fragment
      for (let proba = 0, ile = 0; proba < 12 && ile < 2; proba++) {
        const a = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)], b = [x0 + r() * (x1 - x0), z0 + r() * (z1 - z0)], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (len < 18) continue;
        const nx = -(b[1] - a[1]) / len, nz = (b[0] - a[0]) / len, n = Math.round(len / 2.5);
        const sr = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, f = Math.sin(t * 9 + proba) * .7; return [a[0] + (b[0] - a[0]) * t + nx * f, a[1] + (b[1] - a[1]) * t + nz * f]; });
        if (!sr.every(p => wolny(...p))) continue;
        for (const s_ of [-1, 1]) wstazka(Z, 'pobocze', sr.map(p => [p[0], Y + .02, p[1]]), sr.map(p => [p[0] + nx * s_ * 1.1, Y + .02, p[1] + nz * s_ * 1.1]), [.9, .86, .8], 8);
        ile++;
      }
    }
    kepki(S, S.jakosc === 2 ? kp : kp.filter((_, i) => i % 3 === 0));
  }
  // ślady opon wzdłuż linii jazdy
  for (const b0 of [-1.9, -.35]) {
    const tr_ = S.trasa, a_ = [], b_ = [];
    for (let s = 0; s <= tr_.dl; s += 3) {
      const b = b0 + Math.sin(s / 31) * .7 + Math.sin(s / 13 + 1) * .25, p = obok(tr_, s, b), q = obok(tr_, s, b + .5);
      if (wysMiasto(p.x, p.z) > 0 || wysMiasto(q.x, q.z) > 0) { if (a_.length > 1) wstazka(Z, 'slad', a_, b_, [1, 1, 1], 14); a_.length = b_.length = 0; continue; }
      a_.push([p.x, .0065, p.z]); b_.push([q.x, .0065, q.z]);
    }
    if (a_.length > 1) wstazka(Z, 'slad', a_, b_, [1, 1, 1], 14);
  }
  drzewa(S, S.jakosc === 0 ? drz.filter((_, i) => i % 3 === 0) : drz);
  latarnie(S, lamp);
  if (S.noc) for (const l of lamp) odb.push({ x: l.x + Math.sin(l.ry) * 1.3, y: 6.2, z: l.z + Math.cos(l.ry) * 1.3, kol: [.45, .33, .19], sz: .55 });
  odbicia(S, odb);
  para(S, studnie);
  {
    const l = przechodnie.filter((e, i) => (e.siedzi || S.jakosc > 0) && (S.jakosc === 2 || i % 2 === 0)), kw = e => (e.x > 0 ? 1 : 0) + (e.z > 0 ? 2 : 0) + (e.siedzi ? 4 : 0);
    for (const k of new Set(l.map(kw))) ludzie(S, l.filter(e => kw(e) === k).map(e => (e.dlugosc ? { ...e } : e)), 'przechodnie', 38);
  }
  {
    const b = new THREE.BoxGeometry(1, 1, 1), c = new THREE.CylinderGeometry(.3, .24, .8, 8);
    const lawka = scal([czesc(b, 0x9a6a3c, 0, .48, 0, 0, 0, 0, 1.9, .08, .5), czesc(b, 0x9a6a3c, 0, .85, -.25, -.15, 0, 0, 1.9, .35, .07), czesc(b, 0x33363c, -.75, .24, 0, 0, 0, 0, .1, .48, .45), czesc(b, 0x33363c, .75, .24, 0, 0, 0, 0, .1, .48, .45)]);
    const kosz = scal([czesc(c, 0x2f6b4a, 0, .4, 0), czesc(b, 0x222428, 0, .83, 0, 0, 0, 0, .5, .07, .5)]);
    b.dispose(); c.dispose();
    const bez = l => l.filter(e => odTras(e.x, e.z) > 6.8);
    instancje(S.grupa, lawka, S.M.kolor, bez(lawki).map(e => ({ ...e, obst: kol.kolo(e.x, e.z, .8, true) })), { nazwa: 'lawki' });
    instancje(S.grupa, kosz, S.M.kolor, bez(kosze).map(e => ({ ...e, obst: kol.kolo(e.x, e.z, .3, true) })), { nazwa: 'kosze' });
  }

  { // znaki i sygnalizatory (mrugają na żółto): przewracają się przy mocniejszym uderzeniu
    const b = new THREE.BoxGeometry(1, 1, 1), c = new THREE.CylinderGeometry(1, 1, 1, 16), slup = (h, g = .035) => czesc(c, 0x9a9fa4, 0, h / 2, 0, 0, 0, 0, g, h, g), kw = (o, k, zz, rom) => czesc(b, k, 0, 2.45, zz, 0, 0, rom ? Math.PI / 4 : 0, o, o, .025), kolo = (o, k, zz) => czesc(c, k, 0, 2.45, zz, Math.PI / 2, 0, 0, o, .025, o);
    const wz = [[slup(2.75), kw(.62, 0xf2f0ea, .05, 1), kw(.47, 0xf0b81e, .063, 1)], [slup(2.75), kw(.66, 0x1d56a8, .05), kw(.3, 0xf4f2ec, .063, 1), czesc(b, 0x15181c, 0, 2.43, .08, 0, 0, 0, .06, .2, .01)], [slup(2.75), kolo(.36, 0xc0261d, .05), kolo(.27, 0x1d56a8, .063), czesc(b, 0xc0261d, 0, 2.45, .08, 0, 0, Math.PI / 4, .06, .62, .02)]];
    wz.forEach((w, i) => instancje(S.grupa, scal(w), S.M.kolor, znaki[i], { rzuca: true, nazwa: 'znaki' }));
    const lampa = (y, k) => czesc(c, k, 0, y, .17, Math.PI / 2, 0, 0, .085, .03, .085);
    instancje(S.grupa, scal([slup(3.6, .06), czesc(b, 0x17191c, 0, 3.15, .06, 0, 0, 0, .3, .92, .22), ...[3.42, 3.15, 2.88].map(y => czesc(b, 0x0c0d0f, 0, y + .1, .24, 0, 0, 0, .22, .02, .16)), lampa(3.42, 0x4a1512), lampa(2.88, 0x103a20), czesc(b, 0xd8a21c, 0, 1.1, .08, 0, 0, 0, .13, .2, .06)]), S.M.kolor, swiatla, { rzuca: true, nazwa: 'swiatla' });
    S.miga = S.M.swiatlo.clone(); instancje(S.grupa, scal([lampa(3.15, 0xffa31a)]), S.miga, swiatla, { nazwa: 'miga' });
    b.dispose(); c.dispose();
  }

  Z.zbuduj(S.grupa, S.M, CIENIE);
  // radiowozy stoją na prostych odcinkach trasy, przodem w kierunku jazdy (bez cofania przy starcie)
  const policja = [], t_ = S.trasa;
  for (let s = 90; s < t_.dl - 60 && policja.length < 7; s += 40) {
    if ([-14, 0, 14, 28].some(d => Math.abs(t_.pkt(s + d).krzyw) > .001)) continue;
    const q = obok(t_, s, -2.6);
    if (kol.szukaj(q.x, q.z, 2.3).length || policja.some(p => Math.hypot(p.x - q.x, p.z - q.z) < 90)) continue;
    policja.push({ x: q.x, z: q.z, yaw: q.yaw });
  }
  return {
    wys: wysMiasto,
    tarcie: (x, z) => { const q = wyspaW(x, z); if (!q) return Math.max(Math.abs(x), Math.abs(z)) > A ? .55 : 1; return (q.i === 2 && q.j === 2) || wGlab(q.w, x, z) < 3.4 ? .95 : .6; },
    trasa: S.trasa, start: polaStartowe(S.trasa), policja, budynki,
    wymiary: { minX: -KONIEC, maxX: KONIEC, minZ: -KONIEC, maxZ: KONIEC },
  };
}
