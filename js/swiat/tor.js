// Autodrom Blachowice.
import * as THREE from 'three';
import { kolor, czesc, scal, instancje, plamaSwiatla, CIENIE } from './wspolne.js';
import { szyld, billboard, auto, maszty, trybuna, geoOpon, geoOponTanie } from './rekwizyty.js';
import { attyka, gratyDachu } from './budynki.js';
import { plac, wstazka } from './wspolne.js';
import { drzewa, ludzie, kibice, kepki, wzgorza } from './efekty.js';
import { uvBillboardu } from './tekstury.js';
import { trasaTor, wysTor, polaStartowe, obok } from './trasy.js';

// wstęga wzdłuż trasy od s0 do s1, boki b0 > b1 (dodatnie = lewo), leży na terenie
export function wstega(S, klucz, tr, s0, s1, b0, b1, dy, kafel, kol, krok = 2.5, kolumny = 1) {
  const n = Math.max(1, Math.ceil((s1 - s0) / krok));
  const P = (s, b) => { const q = obok(tr, s, b); return [q.x, S.wys(q.x, q.z) + dy, q.z]; };
  const U = p => [p[0] / kafel, -p[2] / kafel];
  let a = Array.from({ length: kolumny + 1 }, (_, j) => P(s0, b0 + (b1 - b0) * j / kolumny));
  for (let i = 1; i <= n; i++) {
    const s = s0 + (s1 - s0) * i / n, b = a.map((_, j) => P(s, b0 + (b1 - b0) * j / kolumny));
    const c = typeof kol === 'function' ? kol(i - 1) : kol;
    for (let j = 0; j < kolumny; j++) {
      // j -> w prawo; CCW patrząc z góry
      const L0 = a[j], R0 = a[j + 1], L1 = b[j], R1 = b[j + 1];
      S.Z.tri(klucz, L0, R0, R1, U(L0), U(R0), U(R1), c);
      S.Z.tri(klucz, L0, R1, L1, U(L0), U(R1), U(L1), c);
    }
    a = b;
  }
}

export function tor(S) {
  const { Z, r, kol } = S, tr = trasaTor(S.trasaNr), W = tr.szer / 2;
  S.wys = wysTor;
  const bialy = kolor(0xe6e6e0), czerw = kolor(0xc62f24);

  /* teren */
  const X0 = -500, X1 = 520, Z0 = -170, Z1 = 340, K = S.jakosc ? 7 : 14;
  const nx = Math.ceil((X1 - X0) / K), nz = Math.ceil((Z1 - Z0) / K);
  {
    const p = [], u = [], c = [], idx = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = X0 + i * K, z = Z0 + j * K;
      p.push(x, wysTor(x, z) - .01, z); u.push(x / 8, -z / 8);
      const v = .93 + .1 * r();
      c.push(v, v, v * .95);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i, b = a + 1, d = a + nx + 1, e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, S.M.trawa); m.receiveShadow = true; S.grupa.add(m);
    Z.prostokat('trawa', -3000, -2500, 3000, Z0, -6, 8, kolor(0xc8c8b8)); Z.prostokat('trawa', -3000, Z1, 3000, 3000, -6, 8, kolor(0xc8c8b8));
    Z.prostokat('trawa', -3000, Z0, X0, Z1, -6, 8, kolor(0xc8c8b8)); Z.prostokat('trawa', X1, Z0, 3000, Z1, -6, 8, kolor(0xc8c8b8));
  }

  /* jezdnia, linie, tarki, żwir */
  wstega(S, 'asfalt', tr, 0, tr.dl, W, -W, .025, 16, kolor(0xe0e0e0), 2.5, 4);
  for (const b of [W - .25, -W + .45]) wstega(S, 'farba', tr, 0, tr.dl, b, b - .2, .035, 4, bialy, 3);
  {
    const K = S.jakosc ? 3 : 7;
    for (const sg of [1, -1]) { // postrzępione pobocze wzdłuż obu krawędzi
      const a_ = [], b_ = [];
      for (let q = 0; q <= tr.dl + K; q += K) {
        const s_ = Math.min(q, tr.dl), A = obok(tr, s_, sg * (W - .3)), B_ = obok(tr, s_, sg * (W + 3.4));
        a_.push([A.x, wysTor(A.x, A.z) + .045, A.z]); b_.push([B_.x, wysTor(B_.x, B_.z) + .03, B_.z]);
      }
      wstazka(Z, 'pobocze', a_, b_, [1, 1, 1], 9);
    }
    // linia jazdy: do wewnątrz łuków
    const linia = s_ => { let k = 0; for (let d = -30; d <= 30; d += 10) k += tr.pkt((s_ + d + tr.dl) % tr.dl).krzyw; return Math.max(-W + 1.8, Math.min(W - 1.8, k / 7 * 190)); };
    for (const [o, faza, jas] of [[-.8, 0, 1], [.8, 0, 1], [-1.9, 2, .7], [.1, 2, .7]]) {
      const a_ = [], b_ = [];
      for (let q = 0; q <= tr.dl + K; q += K) {
        const s_ = Math.min(q, tr.dl), off = linia(s_) + o + Math.sin(s_ / 43 + faza) * faza * .5, A = obok(tr, s_, off - .28), B_ = obok(tr, s_, off + .28);
        a_.push([A.x, wysTor(A.x, A.z) + .034, A.z]); b_.push([B_.x, wysTor(B_.x, B_.z) + .034, B_.z]);
      }
      wstazka(Z, 'slad', a_, b_, [jas, jas, jas], 17);
    }
  }
  const zakrety = [];
  {
    let s0 = null;
    for (let s = 0; s <= tr.dl; s += 1) {
      const k = Math.abs(tr.pkt(s).krzyw);
      if (k > .012 && s0 === null) s0 = s;
      if ((k <= .012 || s + 1 > tr.dl) && s0 !== null) { if (s - s0 > 8) zakrety.push({ s0, s1: s, sg: Math.sign(tr.pkt((s0 + s) / 2).krzyw), k: Math.abs(tr.pkt((s0 + s) / 2).krzyw) }); s0 = null; }
    }
  }
  for (const z of zakrety) {
    for (const bok of [1, -1]) {
      const a = bok > 0 ? W + 1.1 : -W, b = bok > 0 ? W : -W - 1.1;
      wstega(S, 'farba', tr, z.s0 - 6, z.s1 + 6, a, b, .05, 4, i => i % 2 ? bialy : czerw, 1.8);
    }
    if (z.k > 1 / 45) {
      const zew = -z.sg; // zewnętrzna strona łuku
      wstega(S, 'zwir', tr, z.s0 - 4, z.s1 + 14, zew > 0 ? W + 11 : -W - 1.2, zew > 0 ? W + 1.2 : -W - 11, .02, 6, kolor(0xffffff), 3, 2);
    }
  }
  /* pola startowe i meta */
  const start = polaStartowe(tr);
  for (const p of start) {
    const c = Math.cos(p.yaw), s = Math.sin(p.yaw);
    Z.box('farba', p.x + s * 2.7, .03, p.z + c * 2.7, 2.6, .006, .18, p.yaw, bialy);
    for (const u of [-1.3, 1.3]) Z.box('farba', p.x + s * 2.1 + u * c, .03, p.z + c * 2.1 - u * s, .16, .006, 1.3, p.yaw, bialy);
  }
  { const q = tr.pkt(0), c = Math.cos(q.yaw), s = Math.sin(q.yaw);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 3; j++) { const u = -W + .41 + i * .81, v = j * .8; Z.box('farba', q.x + u * c + v * s, .032, q.z - u * s + v * c, .81, .006, .8, q.yaw, (i + j) % 2 ? kolor(0x111111) : bialy); }
    // brama startowa
    for (const u of [-W - 1.6, W + 1.6]) { const x = q.x + u * c, z = q.z - u * s; Z.box('kolor', x, 0, z, .6, 7.4, .6, q.yaw, kolor(0x565c66)); kol.kolo(x, z, .45); }
    Z.box('kolor', q.x, 6.2, q.z, tr.szer + 3.8, 1.9, .5, q.yaw, kolor(0x22242a), { spod: true });
    szyld(Z, 'START  /  META', q.x - s * .28, 7.15, q.z - c * .28, q.yaw + Math.PI, 7.4, 1.8, false);
    szyld(Z, 'Autodrom Blachowice', q.x + s * .28, 7.15, q.z + c * .28, q.yaw, 7.4, 1.8, false);
    for (let i = -2; i <= 2; i++) Z.box('swiatlo', q.x + i * .9 * c - s * .28, 5.85, q.z - i * .9 * s - c * .28, .45, .35, .1, q.yaw, [1, .06, .03]);
  }

  /* boksy, mur i trybuny przy prostej startowej (z=0, jazda ku +x, lewa = -z) */
  const bx0 = -150, bx1 = 40;
  plac(Z, 'asfalt', [[bx0 - 15, 8.6], [bx1 + 15, 8.6], [bx1 + 15, 24], [bx0 - 15, 24]], .03, 16, kolor(0xb0b0b4), { r: 7, fr: true });
  for (let x = bx0; x < bx1; x += 5) { Z.box('beton', x + 2.5, 0, 8.4, 4.9, 1, .4, 0, kolor(x / 5 % 2 ? 0xd8d4cc : 0xa8463a), { tex: [4, 1], du: x / 20 }); }
  kol.box((bx0 + bx1) / 2, 8.4, (bx1 - bx0) / 2, .25);
  const barwy = [0xc62f24, 0x8e2f9e, 0x2c5f9e, 0xe08a14, 0x1f8a78];
  for (let i = 0, x = bx0 + 6; x < bx1; x += 11, i++) {
    const k = kolor(barwy[i % 5]);
    Z.box('kolor', x, 0, 28, 10.8, 4.4, 8, 0, kolor(0xdcdad2));
    Z.box('kolor', x, 0, 23.96, 8.4, 3.2, .08, 0, kolor(0x2a2d33));
    Z.box('swiatlo', x, 2.95, 23.9, 6, .14, .03, 0, [1, .9, .68]);
    Z.box('kolor', x, 3.3, 23.9, 10.8, .9, .2, 0, k);
    Z.box('kolor', x, 4.4, 28, 11, .25, 9.2, 0, k, { spod: true, kolTop: [1, 1, 1], top: 'papa' });
    attyka(S, x, 28, 11, 9.2, 0, 4.65, kolor(0x8a8d92)); gratyDachu(S, x, 28, 10, 8, 0, 4.65, 4);
    if (i % 2 === 0) auto(Z, x, 0, 20.5, Math.PI / 2, barwy[(i + 2) % 5], i % 4 ? 'coupe' : 'hatch');
    for (let n = 0; n < 3; n++) Z.box('kolor', x + 3.6, n * .26, 23, .7, .22, .7, n, kolor(0x1d1e22));
    if (S.noc) plamaSwiatla(Z, x, .09, 19, 8, [.3, .24, .14]);
    ludzie(S, [{ x: x - 3 + r() * 2, y: 0, z: 22.6 }, { x: x + r() * 3, y: 0, z: 23.3 }]);
  }
  szyld(Z, 'BOKSY', bx0 + 6, 5.6, 23.8, Math.PI, 6, 1.5);
  kol.box((bx0 + bx1) / 2 + .5, 28, (bx1 - bx0) / 2 + .5, 4.2);
  for (const x of [-190, -125, -60, 5, 70]) trybuna(S, x, 0, -16, 0, 56, 7, true);

  /* bariery: opony na zewnętrznej zakrętów, barierki na prostych */
  const opony = [], wBoksach = (x, z) => z > 5 && z < 36 && x > bx0 - 24 && x < bx1 + 24;
  for (const z of zakrety) {
    const off = W + (z.k > 1 / 45 ? 12.6 : 7.5);
    for (let s = z.s0 - 10; s < z.s1 + 18; s += 1.15) {
      const q = obok(tr, s, -z.sg * off);
      if (tr.odleglosc(q.x, q.z) < off - 1 || wBoksach(q.x, q.z)) continue;
      opony.push({ x: q.x, y: wysTor(q.x, q.z), z: q.z, ry: r() * 6, kol: (s / 6.9 | 0) % 2 ? 0xffffff : (s / 13.8 | 0) % 2 ? 0xff5040 : 0xffffff });
      const o = kol.kolo(q.x, q.z, .58); o.opona = true;
    }
  }
  if (S.jakosc === 0) instancje(S.grupa, geoOponTanie(), S.M.kolor, opony, { sektor: S.sektor, nazwa: 'opony' });
  else instancje(S.grupa, geoOpon(), S.M.kolor, opony, { rzuca: S.jakosc === 2, nazwa: 'opony', lod: { lista: S.lod, geo: geoOponTanie(), d: 32, k: 70 } });
  let nr = 0;
  for (let s = 0; s < tr.dl; s += 4) {
    const q0 = tr.pkt(s + 2);
    if (Math.abs(q0.krzyw) > .008) continue;
    for (const b of [1, -1]) {
      const off = W + 8.2, q = obok(tr, s + 2, b * off);
      if (tr.odleglosc(q.x, q.z) < off - .6 || wBoksach(q.x, q.z) || kol.szukaj(q.x, q.z, 1.5).length) continue;
      const y = wysTor(q.x, q.z), a = q.yaw + Math.PI / 2;
      Z.box('beton', q.x, y + .4, q.z, 4.05, .42, .14, a, kolor(0x9aa0a8), { tex: [4, 1], du: nr * .37 });
      Z.box('kolor', q.x, y, q.z, .14, .5, .14, a, kolor(0x70757c));
      kol.box(q.x, q.z, 2.02, .18, a);
      if (nr++ % 6 === 0) { // reklama na barierce, przodem do toru
        const front = q.yaw - b * Math.PI / 2, c = Math.cos(front), sn = Math.sin(front), x = q.x + sn * .12, zz = q.z + c * .12;
        const P = (u, h) => [x + u * c, y + h, zz - u * sn];
        Z.quad('szyld', P(-1.5, .35), P(1.5, .35), P(1.5, 1.85), P(-1.5, 1.85), uvBillboardu(nr / 6 | 0));
      }
    }
  }
  /* billboardy, maszty */
  zakrety.forEach((z, i) => {
    const off = W + 19, q = obok(tr, (z.s0 + z.s1) / 2, -z.sg * off);
    if (i % 2 || tr.odleglosc(q.x, q.z) < off - 2) return;
    billboard(S, q.x, q.z, Math.atan2(-z.sg * -Math.cos(q.yaw), -z.sg * Math.sin(q.yaw)), i / 2 | 0, wysTor(q.x, q.z));
  });
  const slupy = [];
  for (let s = 40; s < tr.dl; s += tr.dl / 14) {
    for (const b of [-1, 1]) {
      const q = obok(tr, s, b * (W + 21));
      if (tr.odleglosc(q.x, q.z) > W + 18 && !wBoksach(q.x, q.z) && !(Math.abs(q.z + 20) < 14 && q.x > -225 && q.x < 105)) { slupy.push([q.x, q.z]); break; }
    }
  }
  maszty(S, slupy, (x, z) => { const q = tr.pkt(tr.rzut(x, z).s); return [q.x, q.z]; });

  /* drzewa i otoczenie */
  const drz = [];
  for (let i = 0; i < 2600 && drz.length < 520; i++) {
    const x = X0 + r() * (X1 - X0), z = Z0 + r() * (Z1 - Z0);
    if (tr.odleglosc(x, z) < 30 || (z > -45 && z < 45 && x > -235 && x < 115)) continue;
    if (Math.sin(x * .031) + Math.sin(z * .047) + Math.sin((x - z) * .017) < .2 && r() < .85) continue;
    drz.push({ x, y: wysTor(x, z) - .05, z, s: 1 + r() * .8 });
  }
  drzewa(S, S.jakosc === 0 ? drz.filter((_, i) => i % 3 === 0) : drz);
  // parking kibiców za trybunami
  plac(Z, 'asfalt', [[-170, -66], [50, -66], [50, -34], [-170, -34]], .02, 16, kolor(0xa8a8a8), { r: 8, kraw: true });
  for (let i = 0; i <= 26; i++) for (const zz of [-44, -58]) Z.box('farba', -168 + i * 8, .022, zz, .12, .004, 5, 0, kolor(0xbdbdb6));
  for (let i = 0; i < 26; i++) if (r() < .75) auto(Z, -164 + i * 8, 0, -44 - (i % 2) * 14, 0, [0x2b5aa0, 0xb8bcc2, 0x8a1f1f, 0xe8e8e4, 0x2f6b4a][r() * 5 | 0], ['sedan', 'kombi', 'hatch'][r() * 3 | 0]);
  const gory = [];
  for (let i = 0; i < 50; i++) {
    const a = i / 50 * 6.283, x = Math.sin(a) * (640 + r() * 120), z = 100 + Math.cos(a) * (500 + r() * 120);
    gory.push({ x, z, r: 100 + r() * 90, h: 24 + r() * 36, y: -8 });
  }

  wzgorza(S, gory);
  // kępki trawy przy torze
  const tr_ = [];
  for (let s = 0; s < tr.dl; s += S.jakosc === 2 ? 1.1 : 3) for (const b of [1, -1]) {
    const q = obok(tr, s + r(), b * (W + 1.5 + r() * r() * 9));
    if (tr.odleglosc(q.x, q.z) < W + 1.3 || wBoksach(q.x, q.z) || (Math.abs(tr.pkt(s).krzyw) > 1 / 45 && tr.odleglosc(q.x, q.z) < W + 11.5)) continue;
    tr_.push({ x: q.x, y: wysTor(q.x, q.z), z: q.z });
  }
  kepki(S, tr_);
  Z.zbuduj(S.grupa, S.M, CIENIE);
  const policja = [-48, -60].flatMap(s => [-3, 3].map(b => obok(tr, s, b))).map(({ x, z, yaw }) => ({ x, z, yaw }));
  return {
    wys: wysTor,
    tarcie: (x, z) => {
      const { s, bok } = tr.rzut(x, z), a = Math.abs(bok);
      if (a <= W) return 1;
      if (z > 8.6 && z < 24 && x > bx0 - 15 && x < bx1 + 15) return 1;
      const k = tr.pkt(s).krzyw;
      if (a <= W + 1.2 && Math.abs(k) > .012) return .92;
      if (a <= W + 11 && Math.abs(k) > 1 / 45 && bok * k < 0) return .45;
      return .55;
    },
    trasa: tr, start, policja,
    wymiary: { minX: X0, maxX: X1, minZ: Z0, maxZ: Z1 },
  };
}
