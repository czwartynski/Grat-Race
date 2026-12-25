// Architektura z prawdziwą głębią: wnęki okien z wnętrzami, parapety, balkony, gzymsy, cokoły, rynny.
import * as THREE from 'three';
import { kolor } from './wspolne.js';
import { uvOkna, uvMuralu } from './tekstury.js';

const BIALY = [1, 1, 1];
const razy = (k, m) => [k[0] * m, k[1] * m, k[2] * m];
const hex = h => kolor(h);
export const PASTEL = [0xe39a5c, 0x7fb59a, 0xe8c568, 0x86aad0, 0xd98a80, 0xa9c07a, 0xb49ad0];
export const TYNKI = [0xe3c58a, 0xd9a07c, 0xb9cba6, 0xe6d9b8, 0xa9bfd0, 0xd8a9a0, 0xcfc4b4, 0xe0b46e, 0xc4d0c4, 0xb98672];

// światło w oknie: większość ciemna, reszta ciepła lub zimna (telewizor)
export function swiatloOkna(S, szansa = .42) {
  if (!S.noc || S.r() > szansa) return [0, 0, 0];
  const j = .55 + S.r() * .75, q = S.r();
  const c = q < .4 ? [1, .66, .32] : q < .68 ? [1, .8, .52] : q < .82 ? [.95, .93, .82] : q < .94 ? [.45, .6, 1] : [1, .42, .28];
  return razy(c, j);
}

// ściana od A do B (patrząc z zewnątrz: A po lewej) z siatką otworów
export class Sciana {
  constructor(S, ax, az, bx, bz, y) {
    this.S = S; this.ax = ax; this.az = az; this.y = y;
    this.L = Math.hypot(bx - ax, bz - az); this.tx = (bx - ax) / this.L; this.tz = (bz - az) / this.L;
    this.nx = -this.tz; this.nz = this.tx; // na zewnątrz
  }
  P(u, v, d = 0) { return [this.ax + this.tx * u + this.nx * d, this.y + v, this.az + this.tz * u + this.nz * d]; }
  pas(kl, u0, u1, v0, v1, kol, d = 0, kaf = [6.4, 5.8]) {
    if (u1 - u0 < .005 || v1 - v0 < .005) return;
    this.S.Z.quad(kl, this.P(u0, v0, d), this.P(u1, v0, d), this.P(u1, v1, d), this.P(u0, v1, d), [u0 / kaf[0], v0 / kaf[1], u1 / kaf[0], v1 / kaf[1]], kol);
  }
  // okno we wnęce: ościeża + szyba cofnięta o `g`
  otwor(kl, u0, u1, v0, v1, kol, { g = .18, okno = 0, swiatlo = [0, 0, 0], parapet = null, kaf } = {}) {
    const Z = this.S.Z, P = (u, v, d) => this.P(u, v, d), U = [0, 0, g / 6, (v1 - v0) / 6];
    if (this.S.jakosc === 0) { Z.quad('okna', P(u0, v0, .01), P(u1, v0, .01), P(u1, v1, .01), P(u0, v1, .01), uvOkna(okno), swiatlo); return; }
    Z.quad(kl, P(u0, v0, 0), P(u0, v0, -g), P(u0, v1, -g), P(u0, v1, 0), U, razy(kol, .72));
    Z.quad(kl, P(u1, v0, -g), P(u1, v0, 0), P(u1, v1, 0), P(u1, v1, -g), U, razy(kol, .6));
    Z.quad(kl, P(u0, v1, -g), P(u1, v1, -g), P(u1, v1, 0), P(u0, v1, 0), [0, 0, (u1 - u0) / 6, g / 6], razy(kol, .4));
    Z.quad(kl, P(u0, v0, 0), P(u1, v0, 0), P(u1, v0, -g), P(u0, v0, -g), [0, 0, (u1 - u0) / 6, g / 6], razy(kol, 1.05));
    const uv = uvOkna(okno);
    Z.quad('okna', P(u0, v0, -g), P(u1, v0, -g), P(u1, v1, -g), P(u0, v1, -g), uv, swiatlo);
    if (parapet) { // wystający parapet z kapinosem
      Z.quad('kolor', P(u0 - .08, v0, .11), P(u1 + .08, v0, .11), P(u1 + .08, v0 + .02, -.02), P(u0 - .08, v0 + .02, -.02), [0, 0, 1, 1], parapet);
      Z.quad('kolor', P(u0 - .08, v0 - .07, .11), P(u1 + .08, v0 - .07, .11), P(u1 + .08, v0, .11), P(u0 - .08, v0, .11), [0, 0, 1, 1], razy(parapet, .7));
    }
  }
  // wiersze [{v0,v1, kol:[{u0,u1,...opcje}]}] od dołu; resztę wypełnia mur
  mur(kl, h, wiersze, kol, kaf) {
    let v = 0;
    for (const w of wiersze) {
      this.pas(kl, 0, this.L, v, w.v0, kol, 0, kaf);
      let u = 0;
      for (const o of w.otwory) {
        this.pas(kl, u, o.u0, w.v0, w.v1, kol, 0, kaf);
        this.otwor(kl, o.u0, o.u1, w.v0, w.v1, kol, o);
        u = o.u1;
      }
      this.pas(kl, u, this.L, w.v0, w.v1, kol, 0, kaf);
      v = w.v1;
    }
    this.pas(kl, 0, this.L, v, h, kol, 0, kaf);
  }
  // prostopadłościan przy ścianie (wysunięcie d od lica)
  bryla(kl, u, v, d0, su, sv, sd, kol, o) {
    const [x, y, z] = this.P(u, v, d0 + sd / 2);
    this.S.Z.box(kl, x, y, z, su, sv, sd, Math.atan2(this.nx, this.nz), kol, o);
  }
}

const lokalny = (x, z, yaw) => { const c = Math.cos(yaw), s = Math.sin(yaw); return (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c]; };
// cztery ściany prostokąta (przód = +Z lokalnie)
function obrys(S, x, z, w, d, yaw, y) {
  const P = lokalny(x, z, yaw), r = [P(-w / 2, d / 2), P(w / 2, d / 2), P(w / 2, -d / 2), P(-w / 2, -d / 2)];
  const s = i => new Sciana(S, r[i][0], r[i][1], r[(i + 1) % 4][0], r[(i + 1) % 4][1], y);
  return { P, przod: s(0), prawa: s(1), tyl: s(2), lewa: s(3), rogi: r };
}
const cien = (S, x, z, w, h, d, yaw, y) => S.Z.box('cien', x, y, z, w - .7, h - .25, d - .7, yaw);

export function balkon(S, s, u, v, szer, kolPanelu, pelny) {
  s.bryla('kolor', u, v - .14, 0, szer, .14, 1.05, hex(0x8d897f), { spod: true });
  const Z = S.Z, d = 1.02;
  if (pelny) {
    s.bryla('tynk', u, v, d - .08, szer, .92, .08, kolPanelu);
    for (const q of [-1, 1]) s.bryla('tynk', u + q * (szer / 2 - .04), v, 0, .08, .92, d - .08, kolPanelu);
    s.bryla('kolor', u, v + .92, d - .12, szer + .04, .05, .16, hex(0x55565a));
  } else {
    const h = 1.05, q = (a, b) => Z.quad('balustrada', s.P(a[0], v, a[1]), s.P(b[0], v, b[1]), s.P(b[0], v + h, b[1]), s.P(a[0], v + h, a[1]), [0, 0, Math.hypot(b[0] - a[0], b[1] - a[1]), 1], hex(0x34363a));
    q([u - szer / 2, d], [u + szer / 2, d]); q([u - szer / 2, 0], [u - szer / 2, d]); q([u + szer / 2, d], [u + szer / 2, 0]);
  }
  if (S.r() < .12) s.bryla('kolor', u + (S.r() - .5) * szer * .6, v + .8, .85, .5, .25, .2, hex([0x7a4a34, 0x4a5a3a][S.r() * 2 | 0]));
}
function klimatyzator(S, s, u, v) {
  s.bryla('kolor', u, v, 0, .82, .55, .28, hex(0xc9c7c0), { spod: true });
  s.pas('kolor', u - .3, u + .12, v + .07, v + .48, hex(0x2a2c30), .285);
}
function antena(S, x, y, z) {
  const k = hex(0x6a6c70), h = 1.6 + S.r() * 1.8;
  S.Z.box('kolor', x, y, z, .06, h, .06, 0, k);
  for (let i = 0; i < 3; i++) S.Z.box('kolor', x, y + h - .15 - i * .28, z, .9 - i * .2, .035, .035, .4, k);
}
function talerz(S, s, u, v) {
  const [x, y, z] = s.P(u, v, .22);
  S.Z.walec('kolor', x, y, z, .06, .34, .12, 9, hex(0xd2d0ca));
}
function rynna(S, s, u, h) {
  const [x, , z] = s.P(u, 0, .09);
  S.Z.walec('kolor', x, s.y, z, .065, .065, h, 6, hex(0x5a5c60), false);
}

/* ---------- blok z wielkiej płyty ---------- */
export function blok(S, x, z, w, yaw, pietra, y) {
  const d = 11.4, fh = 2.9, h = pietra * fh + .5, o = obrys(S, x, z, w, d, yaw, y), r = S.r, Z = S.Z;
  if (S.jakosc === 0) return prosty(S, x, z, w, h, d, yaw, y, 'blok', new THREE.Color(PASTEL[r() * PASTEL.length | 0]).lerp(new THREE.Color(0xe9e5da), .62), r());
  const pastel = PASTEL[r() * PASTEL.length | 0], odn = r() < .72, baza = new THREE.Color(odn ? 0xf0ebdf : 0xd4cfc4).lerp(new THREE.Color(pastel), odn ? .12 : .1), mur = odn ? 'tynk' : 'plyta', uklad = r() * 3 | 0;
  const k = kolor(baza.getHex()), ak = hex(pastel), parapet = hex(0x9a978e), pelne = r() < .45, n = Math.floor(w / 3.2), m = (w - n * 3.2) / 2;
  const fazaBalk = r() * 3 | 0, klatka = i => i % 4 === 2;
  for (const [s, przod] of [[o.przod, true], [o.tyl, false]]) {
    const wiersze = [], balk = [];
    for (let p = 0; p < pietra; p++) {
      const v = p * fh, otwory = [];
      for (let i = 0; i < n; i++) {
        const uc = m + i * 3.2 + 1.6, loggia = p > 0 && (i + fazaBalk) % 3 === 0 && !(przod && klatka(i));
        if (przod && klatka(i)) { otwory.push({ u0: uc - .45, u1: uc + .45, okno: 2, swiatlo: p ? swiatloOkna(S, .5) : swiatloOkna(S, 1), parapet: null }); continue; }
        const waskie = i % 4 === 3 ? .55 : .82;
        otwory.push({ u0: uc - waskie, u1: uc + waskie, okno: r() * 12 | 0, swiatlo: swiatloOkna(S), parapet: loggia || S.jakosc === 0 ? null : parapet });
        if (loggia) balk.push([uc, v]);
      }
      wiersze.push({ v0: v + 1.02, v1: v + 2.42, otwory });
    }
    s.mur(mur, h, wiersze, k);
    if (odn && S.jakosc > 0) { // po ociepleniu: kolorowe pasy między oknami i podział na elewacji
      const ja = hex(new THREE.Color(pastel).lerp(new THREE.Color(0xf0ebdf), .45).getHex());
      if (uklad === 0) for (let i = 0; i < n; i += 2) s.pas('tynk', m + i * 3.2 + 2.5, m + i * 3.2 + 3.9 > w ? w - .02 : m + i * 3.2 + 3.9, .85, h - .15, ak, .02, [6, 6]);
      else if (uklad === 1) for (let p = 0; p < pietra; p++) s.pas('tynk', .02, w - .02, p * fh + 2.5, p * fh + 3.35 > h - .15 ? h - .15 : p * fh + 3.35, p % 2 ? ja : ak, .02, [6, 6]);
      else { s.pas('tynk', .02, w - .02, .85, .98 + .02, ak, .02, [6, 6]); s.pas('tynk', .02, Math.min(w * .26, m + 3.2 - .75 + .02), .85, h - .15, ak, .015, [6, 6]); s.pas('tynk', .02, w - .02, h - .75, h - .15, ak, .02, [6, 6]); for (let i = 1; i < n; i++) s.pas('tynk', m + i * 3.2 - .5, m + i * 3.2 + .5, .98, h - .75, ja, .018, [6, 6]); }
    }
    for (const [uc, v] of balk) {
      // drzwi balkonowe pod oknem + balkon
      s.otwor(mur, uc + .1, uc + .8, v + .12, v + 1.0, k, { g: .1, okno: 0 });
      if (S.jakosc > 0) balkon(S, s, uc, v + .12, 2.7, ak, pelne);
      else s.bryla('kolor', uc, v + .12, 0, 2.7, .9, .8, ak);
      if (r() < .1) talerz(S, s, uc + 1.1, v + 1.5);
    }
    if (S.jakosc > 0) for (let q = 0; q < w / 9; q++) if (r() < .55) klimatyzator(S, s, 1.5 + r() * (w - 3), fh * (1 + (r() * (pietra - 1) | 0)) + .35);
    // cokół
    s.pas('cegla', 0, w, 0, .85, hex(0x9a8a80), .035, [2, 2]);
    s.bryla('kolor', w / 2, .85, -.02, w + .1, .08, .1, hex(0x8a877e));
    rynna(S, s, .25, h); rynna(S, s, w - .25, h);
  }
  // wejścia do klatek
  for (let i = 0; i < n; i++) if (klatka(i)) {
    const s = o.przod, uc = m + i * 3.2 + 1.6;
    s.pas('kolor', uc - .8, uc + .8, 0, 2.3, hex(0x1c1a18), .05);
    s.pas('kolor', uc - .65, uc - .03, 0, 2.15, hex(0x5a3f30), .065); s.pas('kolor', uc + .03, uc + .65, 0, 2.15, hex(0x5a3f30), .065);
    s.bryla('kolor', uc, 2.45, 0, 2.6, .14, 1.25, ak, { spod: true });
    if (S.noc) s.bryla('swiatlo', uc, 2.4, .5, .4, .05, .25, [1, .74, .42], { spod: true });
  }
  // ściany szczytowe: kilka okien, czasem mural
  for (const s of [o.prawa, o.lewa]) {
    const mural = r() < .6 && pietra >= 4;
    if (mural) {
      s.mur(mur, h, [], k);
      const mh = Math.min(h - 2.6, 14), mw = Math.min(d - 1.6, mh * .62);
      Z.quad('mural', s.P((d - mw) / 2, 1.8, .03), s.P((d + mw) / 2, 1.8, .03), s.P((d + mw) / 2, 1.8 + mh, .03), s.P((d - mw) / 2, 1.8 + mh, .03), uvMuralu(r() * 8 | 0), BIALY);
    } else {
      s.mur(mur, h, Array.from({ length: pietra }, (_, p) => ({ v0: p * fh + 1.15, v1: p * fh + 2.25, otwory: [{ u0: 2.2, u1: 3.2, okno: r() * 12 | 0, swiatlo: swiatloOkna(S, .3), parapet }] })), k);
      s.pas('tynk', d - 3.6, d - 1.4, .9, h - .3, ak, .02, [6, 6]);
    }
    s.pas('cegla', 0, d, 0, .85, hex(0x9a8a80), .035, [2, 2]);
  }
  // dach: papa, attyka, maszynownie, anteny
  Z.wielokat('papa', o.rogi, y + h - .12, 8, BIALY);
  gratyDachu(S, x, z, w, d, yaw, y + h - .12, 7 + (r() * 5 | 0));
  for (const s of [o.przod, o.prawa, o.tyl, o.lewa]) { s.bryla('kolor', s.L / 2, h - .12, -.22, s.L, .42, .28, razy(k, .55)); s.bryla('blacha', s.L / 2, h + .3, -.27, s.L + .1, .06, .4, hex(0x8a8e94), { tex: [2, 2] }); }
  for (let u = -w / 2 + 6; u < w / 2 - 4; u += 12.8) {
    const [mx, mz] = o.P(u, 0); Z.box('tynk', mx, y + h - .1, mz, 3, 1.7, 3.4, yaw, razy(k, .8), { tex: [6, 6] }); Z.box('kolor', mx, y + h + 1.6, mz, 3.3, .12, 3.7, yaw, hex(0x46474b));
    if (S.jakosc > 0) { antena(S, mx + r(), y + h + 1.7, mz + r()); const [vx, vz] = o.P(u + 3.4, 1.5); Z.walec('kolor', vx, y + h - .1, vz, .25, .25, .8, 7, hex(0x777a7e)); }
  }
  cien(S, x, z, w, h, d, yaw, y);
}

/* ---------- kamienica ---------- */
export function kamienica(S, x, z, w, yaw, y) {
  const d = 10, ph = 3.9, fh = 3.35, r = S.r, Z = S.Z, pietra = 2 + (r() * 2.3 | 0), h = ph + pietra * fh + .5, o = obrys(S, x, z, w, d, yaw, y);
  if (S.jakosc === 0) { prosty(S, x, z, w, h, d, yaw, y, 'kamienica', hex(TYNKI[r() * TYNKI.length | 0]), r()); return { h, ph }; }
  const t = TYNKI[r() * TYNKI.length | 0], k = hex(t), jasny = hex(0xd8d0bc), ciemny = razy(k, .65);
  const n = Math.max(2, Math.floor((w - .8) / 2.3)), krok = (w - .8) / n;
  for (const [s, front] of [[o.przod, true], [o.tyl, false]]) {
    const wiersze = [];
    if (front) { // parter: witryny i brama
      const otw = [], m = Math.max(2, Math.round(w / 3.4)), kr = (w - .8) / m, brama = r() * m | 0;
      for (let i = 0; i < m; i++) {
        const u0 = .4 + i * kr + .28, u1 = .4 + (i + 1) * kr - .28;
        otw.push(i === brama ? { u0: u0 + .3, u1: u1 - .3, g: .35, okno: 2, swiatlo: swiatloOkna(S, .25) } : { u0, u1, g: .28, okno: 12 + (r() * 4 | 0), swiatlo: S.noc && r() < .75 ? razy([1, .8, .52], .9 + r() * .7) : [0, 0, 0] });
      }
      wiersze.push({ v0: .55, v1: 3.05, otwory: otw });
    }
    for (let p = 0; p < pietra; p++) wiersze.push({ v0: ph + p * fh + .75, v1: ph + p * fh + 2.65, otwory: Array.from({ length: n }, (_, i) => ({ u0: .4 + i * krok + krok / 2 - .55, u1: .4 + i * krok + krok / 2 + .55, g: .22, okno: r() * 12 | 0, swiatlo: swiatloOkna(S), parapet: S.jakosc ? jasny : null })) });
    s.mur('tynk', h, wiersze, k, [6, 6]);
    // nadokienniki i opaski
    if (S.jakosc > 0 && front) for (let p = 0; p < pietra; p++) for (let i = 0; i < n; i++) {
      const uc = .4 + i * krok + krok / 2, v = ph + p * fh + 2.65;
      s.bryla('tynk', uc, v + .02, 0, 1.42, .16, .1, jasny, { spod: true }); s.bryla('tynk', uc, v + .18, 0, 1.56, .08, .17, jasny, { spod: true });
      s.pas('tynk', uc - .68, uc - .55, v - 1.9, v, jasny, .025); s.pas('tynk', uc + .55, uc + .68, v - 1.9, v, jasny, .025);
    }
    s.pas('cegla', 0, w, 0, .55, hex(0x8a7a70), .04, [2, 2]);
    s.bryla('tynk', w / 2, ph - .18, 0, w + .1, .14, .2, jasny, { spod: true }); s.bryla('tynk', w / 2, ph - .04, 0, w + .16, .08, .32, jasny, { spod: true });
    for (let p = 1; p < pietra; p++) s.bryla('tynk', w / 2, ph + p * fh + .02, 0, w + .04, .1, .09, jasny, { spod: true });
    // gzyms koronujący z kroksztynami
    s.bryla('tynk', w / 2, h - .42, 0, w + .2, .18, .22, jasny, { spod: true }); s.bryla('tynk', w / 2, h - .24, 0, w + .36, .14, .42, jasny, { spod: true });
    if (S.jakosc > 0 && front) for (let u = .4; u < w - .2; u += .62) s.bryla('tynk', u, h - .58, 0, .14, .16, .18, jasny, { spod: true });
    for (const u of [.14, w - .14]) s.bryla('tynk', u, .55, 0, .28, h - 1, .09, razy(jasny, .9), { spod: true });
  }
  rynna(S, o.przod, .42, h - .3);
  for (const s of [o.prawa, o.lewa]) { s.mur('tynk', h, [], razy(k, .82), [6, 6]); s.pas('cegla', 0, d, 0, .55, hex(0x8a7a70), .04, [2, 2]); }
  const dk = hex([0x8a4636, 0x6e342a, 0x54403a, 0x96563a][r() * 4 | 0]), dh = 2 + r() * 1.3, [cx, cz] = o.P(0, 0);
  Z.dach('dach', cx, y + h - .1, cz, w, dh, d + .7, yaw, dk, razy(k, .82), 'tynk');
  for (const u of [-w * .3, w * .28]) if (r() < .8) { const [kx, kz] = o.P(u, -d * .2); Z.box('cegla', kx, y + h + .3, kz, .65, dh + .3, .65, yaw, hex(0x96706a), { tex: [2, 2] }); Z.box('kolor', kx, y + h + dh + .6, kz, .8, .12, .8, yaw, hex(0x44454a)); if (S.jakosc > 0 && r() < .6) antena(S, kx, y + h + dh + .7, kz); }
  cien(S, x, z, w, h, d, yaw, y);
  return { h, ph };
}

/* ---------- pawilon handlowy ---------- */
export function pawilon(S, x, z, w, yaw, y) {
  const d = 8, h = 4, r = S.r, o = obrys(S, x, z, w, d, yaw, y), k = hex(TYNKI[r() * TYNKI.length | 0]);
  const m = Math.max(2, Math.round(w / 3)), kr = (w - .6) / m, wej = r() * m | 0;
  o.przod.mur('tynk', h, [{ v0: .25, v1: 2.85, otwory: Array.from({ length: m }, (_, i) => ({ u0: .3 + i * kr + .14, u1: .3 + (i + 1) * kr - .14, g: .2, okno: i === wej ? 2 : 12 + (r() * 4 | 0), swiatlo: S.noc ? razy(r() < .7 ? [1, .8, .52] : [.82, .9, 1], .8 + r() * .7) : [0, 0, 0] })) }], k, [6, 6]);
  for (const s of [o.prawa, o.tyl, o.lewa]) { s.mur('cegla', h, [], hex(0xb0998a), [2, 2]); }
  S.Z.wielokat('papa', o.rogi, y + h - .1, 8, BIALY);
  gratyDachu(S, x, z, w, d, yaw, y + h - .1, 3 + (r() * 4 | 0));
  for (const s of [o.przod, o.prawa, o.tyl, o.lewa]) s.bryla('blacha', s.L / 2, h - .1, -.1, s.L + .24, .26, .22, hex(0x6a6e76), { tex: [2, 2], spod: true });
  const markiza = hex([0x7a3430, 0x34584a, 0x304a6c, 0x8c6a30][r() * 4 | 0]), P = (u, v, dd) => o.przod.P(u, v, dd);
  S.Z.quad('kolor', P(.2, 2.95, 1.1), P(w - .2, 2.95, 1.1), P(w - .2, 3.45, 0), P(.2, 3.45, 0), [0, 0, 1, 1], markiza);
  S.Z.quad('kolor', P(.2, 2.95, 0), P(w - .2, 2.95, 0), P(w - .2, 2.95, 1.1), P(.2, 2.95, 1.1), [0, 0, 1, 1], razy(markiza, .5));
  for (let u = .2, i = 0; u < w - .5; u += .5, i++) o.przod.pas('kolor', u, u + .5, 2.72, 2.95, i % 2 ? markiza : hex(0xd8d2c4), 1.1);
  if (S.jakosc > 0) klimatyzator(S, o.prawa, 2 + r() * 3, 2.2);
  cien(S, x, z, w, h, d, yaw, y);
}

// graty na płaskim dachu: kominki, klimatyzatory, świetliki, wywietrzniki
export function gratyDachu(S, x, z, w, d, yaw, y, ile) {
  if (S.jakosc === 0) return;
  const P = lokalny(x, z, yaw), Z = S.Z, r = S.r;
  for (let i = 0; i < ile; i++) {
    const [gx, gz] = P((r() - .5) * (w - 2.4), (r() - .5) * (d - 2.4)), q = r(), a = yaw + (r() < .5 ? 0 : 1.571);
    if (q < .3) { Z.box('cegla', gx, y, gz, .6, .75, .9, a, hex(0x8a7a72), { tex: [2, 2] }); Z.box('kolor', gx, y + .75, gz, .75, .1, 1.05, a, hex(0x3a3b3f)); }
    else if (q < .55) { Z.box('kolor', gx, y, gz, 1.2, .55, .8, a, hex(0xb4b2ac)); Z.walec('kolor', gx, y + .55, gz, .3, .3, .06, 8, hex(0x2c2e32)); }
    else if (q < .72) { Z.box('kolor', gx, y, gz, 1.5, .2, 1.1, a, hex(0x6a6c70)); Z.dach('szklo', gx, y + .2, gz, 1.4, .35, 1, a, hex(0x93aab8), hex(0x93aab8), 'kolor'); }
    else { Z.walec('kolor', gx, y, gz, .16, .16, .5, 6, hex(0x74777c)); Z.walec('kolor', gx, y + .5, gz, .3, .22, .14, 6, hex(0x505256)); }
  }
}
// attyka wokół płaskiego dachu
export function attyka(S, x, z, w, d, yaw, y, kol) {
  const P = lokalny(x, z, yaw);
  for (const s of [-1, 1]) {
    const a = P(0, s * (d / 2 - .1)), b = P(s * (w / 2 - .1), 0);
    S.Z.box('kolor', a[0], y, a[1], w, .32, .2, yaw, kol); S.Z.box('kolor', b[0], y, b[1], .2, .32, d - .4, yaw, kol);
  }
}
// tanie bryły na słabym sprzęcie: elewacja z tekstury
export function prosty(S, x, z, w, h, d, yaw, y, klucz, kol, du = 0) {
  S.Z.box(klucz, x, y, z, w, h, d, yaw, kol, { tex: klucz === 'blok' ? [12.8, 11.6] : [9, 10], du, top: 'papa', kolTop: [1, 1, 1] });
}
