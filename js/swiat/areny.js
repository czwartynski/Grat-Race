// Drag (ćwierć mili) i arena derbów.
import * as THREE from 'three';
import { kolor, czesc, scal, instancje, plamaSwiatla, CIENIE } from './wspolne.js';
import { szyld, billboard, auto, maszty, trybuna, geoOpon, geoOponTanie } from './rekwizyty.js';
import { plac } from './wspolne.js';
import { drzewa, ludzie, kibice, kepki, wzgorza } from './efekty.js';
import { uvBillboardu } from './tekstury.js';
import { trasaDrag, trasaDerby, PROMIEN_DERBY } from './trasy.js';

export function drag(S) {
  const { Z, r, kol } = S, tr = trasaDrag(), bialy = kolor(0xe8e8e2), zolty = kolor(0xe8b820);
  for (let i = 0; i < 36; i++) { const v = i < 10 ? .72 : .9 + r() * .15; Z.prostokat('asfalt', -8.4, -40 + i * 20, 8.4, -20 + i * 20, 0, 16, [v, v, v]); }
  for (const s of [-1, 1]) {
    Z.prostokat('chodnik', s * 8.4, -60, s * 13, 690, .005, 4, kolor(0xc8c4bc));
    Z.prostokat('trawa', s * 13, -900, s * 900, 1200, -.01, 8, kolor(0xd0d0c0));
    Z.box('farba', s * 7, .003, 310, .18, .004, 700, 0, bialy);
    for (const d of [-.95, .95]) Z.box('guma', s * 3.5 + d, .002, 38, .55, .003, 80, 0, kolor(0x08080a)); // guma
    // betonowe mury
    for (let z = -40; z < 660; z += 5) Z.box('beton', s * 8.8, 0, z + 2.5, 4.95, 1, .5, Math.PI / 2, kolor((z / 5 | 0) % 2 ? 0xd6d2ca : s > 0 ? 0x4a6a92 : 0xa4483c), { tex: [4, 1], du: z / 13 });
    kol.box(s * 8.8, 310, .3, 352);
    for (let z = 14, n = s > 0 ? 0 : 4; z < 620; z += 22, n++) {
      const x = s * 8.53, P = (u, h) => [x, h, z - s * u];
      Z.quad('szyld', P(s > 0 ? -1.8 : -1.8, .05), P(1.8, .05), P(1.8, .97), P(-1.8, .97), uvBillboardu(n));
    }
  }
  Z.prostokat('trawa', -13, -900, 13, -60, -.01, 8, kolor(0xd0d0c0)); Z.prostokat('trawa', -13, 690, 13, 1200, -.01, 8, kolor(0xd0d0c0));
  Z.prostokat('chodnik', -8.4, -60, 8.4, -40, .001, 4); Z.prostokat('zwir', -8.4, 680, 8.4, 690, .002, 6); Z.prostokat('zwir', -8.4, 660, 8.4, 680, .006, 6);
  Z.box('farba', 0, .003, 311, .16, .004, 702, 0, zolty);
  Z.box('farba', 0, .005, .2, 14, .004, .3, 0, bialy);
  for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) Z.box('farba', -6.65 + i * .7, .006, 402 + j * .7, .7, .004, .7, 0, (i + j) % 2 ? kolor(0x111111) : bialy);
  // opony na końcu toru
  const opony = [];
  for (let x = -8; x <= 8; x += 1.15) { opony.push({ x, z: 681, kol: (x + 8) % 4.6 < 2.3 ? 0xffffff : 0xff5040 }); kol.kolo(x, 681, .6); }
  instancje(S.grupa, geoOpon(), S.M.kolor, opony, { rzuca: true, nazwa: 'opony' });
  // bramy i tablice odległości
  const brama = (z, nazwa, k) => {
    for (const x of [-9.6, 9.6]) { Z.box('kolor', x, 0, z, .7, 7.6, .7, 0, kolor(0x565c66)); kol.kolo(x, z, .5); }
    Z.box('kolor', 0, 6, z, 19.9, 2.2, .55, 0, kolor(k), { spod: true });
    szyld(Z, nazwa, 0, 7.1, z - .32, Math.PI, 8.4, 2.05, false);
    for (let x = -8.5; x <= 8.5; x += 1.7) Z.box('swiatlo', x, 5.86, z, .6, .12, .4, 0, [1, .92, .75], { spod: true });
  };
  brama(402, 'START  /  META', 0xc62f24); brama(-16, 'Autodrom Blachowice', 0x22242a);
  for (const [z, n] of [[100, 1], [200, 2], [300, 3]]) for (const s of [-1, 1]) {
    Z.box('kolor', s * 10.4, 0, z, .2, 2, .2, 0, kolor(0x666a70)); Z.box('kolor', s * 10.4, 1.8, z, 1.6, 1.1, .1, 0, kolor(0xf2c12e)); kol.kolo(s * 10.4, z, .25);
    for (let i = 0; i < n; i++) Z.box('kolor', s * 10.4 - .4 * (n - 1) / 2 + i * .4, 2, z - .07, .18, .7, .03, 0, kolor(0x17181a));
  }
  // trybuny, maszty
  for (const z of [20, 62, 104, 146, 370, 412]) for (const s of [-1, 1]) trybuna(S, s * 13.5, 0, z, -s * Math.PI / 2, 36, z < 160 ? 7 : 5, z < 160);
  ludzie(S, [-10.8, 10.8].flatMap(x => Array.from({ length: 9 }, (_, i) => ({ x, y: 0, z: -8 - i * 3 + r(), ry: x < 0 ? 1.57 : -1.57 }))), 'widzowie');
  const slupy = [];
  for (const z of [-8, 83, 196, 270, 340, 456, 540, 620]) for (const s of [-1, 1]) slupy.push([s * (z > 180 && z < 350 || z > 440 ? 13 : 24), z + (z === 83 ? 0 : 0)]);
  maszty(S, slupy, (x, z) => [0, z]);
  // billboardy za trybunami i przy hamowaniu
  for (const [x, z, i] of [[-17, 250, 0], [17, 300, 1], [-17, 345, 6], [17, 230, 3], [-17, 500, 4], [17, 570, 5]]) billboard(S, x, z, x < 0 ? Math.PI * .75 : -Math.PI * .75, i);
  // wieża sędziowska i parking
  Z.box('kolor', -31, 0, -4, 8, 7, 8, 0, kolor(0xd8d4ca)); Z.box('szklo', -31, 7, -4, 8.4, 2.4, 8.4, 0, kolor(0x5a7a94)); Z.box('kolor', -31, 9.4, -4, 9, .4, 9, 0, kolor(0xc62f24)); kol.box(-31, -4, 4, 4);
  plac(Z, 'asfalt', [[24, -50], [52, -50], [52, 6], [24, 6]], .004, 16, kolor(0xb0b0b0), { r: 6, fr: true });
  for (let i = 0; i < 14; i++) auto(Z, 30 + (i % 2) * 14, 0, -44 + (i / 2 | 0) * 7, Math.PI / 2, [0x2b5aa0, 0xc4161c, 0xb8bcc2, 0xf0c020, 0x2f6b4a][r() * 5 | 0], ['sedan', 'kombi', 'hatch', 'coupe'][r() * 4 | 0]);
  const drz = [];
  for (let i = 0; i < 380; i++) { const s = r() < .5 ? -1 : 1; drz.push({ x: s * (34 + r() * r() * 170), z: -150 + r() * 950, s: 1 + r() * .8 }); }
  drzewa(S, drz.filter(d => !(d.x > 18 && d.x < 60 && d.z < 14 && d.z > -58) && Math.hypot(d.x + 31, d.z + 4) > 10 && (S.jakosc > 0 || r() < .35)));
  const gory = [];
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283, x = Math.sin(a) * (480 + r() * 90), z = 310 + Math.cos(a) * (680 + r() * 100); gory.push({ x, z, r: 90 + r() * 80, h: 18 + r() * 28 }); }
  wzgorza(S, gory);
  const kp = [];
  for (let i = 0; i < 2400; i++) kp.push({ x: (r() < .5 ? -1 : 1) * (13.3 + r() * r() * 22), y: 0, z: -60 + r() * 750 });
  kepki(S, kp.filter(d => Math.abs(d.x) > 24 || d.z > 175));

  /* choinka startowa */
  const cz = 7;
  Z.box('kolor', 0, 0, cz, .22, 3.6, .22, 0, kolor(0x33363c)); Z.box('kolor', 0, 0, cz, .9, .14, .9, 0, kolor(0x222428));
  const RZEDY = [['pre', 3.45, 0xfff2c0, .09], ['stage', 3.2, 0xfff2c0, .09], ['3', 2.85, 0xffa000, .15], ['2', 2.45, 0xffa000, .15], ['1', 2.05, 0xffa000, .15], ['go', 1.65, 0x20ff50, .15], ['fal', 1.25, 0xff1810, .15]];
  Z.box('kolor', 0, 1.05, cz, 1.05, 2.55, .12, 0, kolor(0x141518));
  const lampy = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }), 14);
  const m4 = new THREE.Matrix4(), c = new THREE.Color(), stany = ['', ''];
  [1, -1].forEach((s, i) => RZEDY.forEach(([, y, , rr], j) => { m4.makeScale(rr, rr, .07).setPosition(s * .3, y, cz - .08); lampy.setMatrixAt(i * 7 + j, m4); }));
  const zapal = () => {
    stany.forEach((st, i) => RZEDY.forEach(([n, , hex], j) => {
      const pali = n === st || (n === 'pre' && st && st !== 'off') || (n === 'stage' && st && st !== 'off' && st !== 'pre');
      lampy.setColorAt(i * 7 + j, c.set(hex).multiplyScalar(pali ? 4 : .07));
    }));
    lampy.instanceColor.needsUpdate = true;
  };
  // stan: 'off'|'pre'|'stage'|3|2|1|'go'|'falstart' albo {lewy, prawy} (lewy = tor x>0)
  const choinka = stan => {
    const f = v => { const t = String(v ?? 'off'); return t === 'falstart' ? 'fal' : t === 'start' || t === '0' ? 'go' : t; };
    const o = stan && typeof stan === 'object';
    stany[0] = f(o ? stan.lewy : stan); stany[1] = f(o ? stan.prawy : stan); zapal();
  };
  choinka('off'); lampy.computeBoundingSphere(); S.grupa.add(lampy);

  Z.zbuduj(S.grupa, S.M, CIENIE);
  const start = Array.from({ length: 8 }, (_, i) => ({ x: i % 2 ? -3.5 : 3.5, z: -2.5 - (i / 2 | 0) * 7, yaw: 0 }));
  tr.start = 30; tr.meta = 432; // s linii startu (z=0) i mety (z=402)
  return {
    wys: () => 0, tarcie: (x, z) => Math.abs(x) <= 13 && z > -60 && z < 690 ? (z > 660 && Math.abs(x) < 8.4 ? .5 : 1) : .55,
    trasa: tr, start, policja: [{ x: 3.5, z: -34, yaw: 0 }, { x: -3.5, z: -34, yaw: 0 }], choinka,
    wymiary: { minX: -40, maxX: 40, minZ: -60, maxZ: 690 },
  };
}

export function derby(S) {
  const { Z, r, kol } = S, tr = trasaDerby(), R = PROMIEN_DERBY;
  const kolo = (rr, n = 72) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [Math.sin(a) * rr, Math.cos(a) * rr]; });
  // ziemia z plamami i śladami
  const promienie = [0, 6, 12, 18, 24, 30, 36, 42, 48];
  for (let j = 0; j < promienie.length - 1; j++) {
    const a = kolo(promienie[j]), b = kolo(promienie[j + 1]);
    for (let i = 0; i < 72; i++) {
      const k = (i + 1) % 72, v = .82 + r() * .3 - (j === 4 ? .14 : 0), c = [v, v, v];
      const p = q => [q[0], 0, q[1]], u = q => [q[0] / 9, -q[1] / 9];
      Z.tri('bloto', p(a[i]), p(b[i]), p(b[k]), u(a[i]), u(b[i]), u(b[k]), c, [0, 1, 0]);
      if (j) Z.tri('bloto', p(a[i]), p(b[k]), p(a[k]), u(a[i]), u(b[k]), u(a[k]), c, [0, 1, 0]);
    }
  }
  for (let n = 0; n < 70; n++) { // ślady opon
    const rr = 6 + r() * 36, a0 = r() * 7, dl = .3 + r() * 1.2, sz = .28;
    for (let i = 0; i < 12; i++) {
      const u = a0 + dl * i / 12, w = a0 + dl * (i + 1) / 12, P = (k, x) => [Math.sin(k) * x, .004 + n * .00002, Math.cos(k) * x];
      for (const d of [0, 1.5]) Z.quad('guma', P(u, rr + d), P(u, rr + d + sz), P(w, rr + d + sz), P(w, rr + d), [0, 0, 1, 1], kolor(0x2a1a0e));
    }
  }
  Z.prostokat('trawa', -700, -700, 700, 700, -.03, 8, kolor(0xc8c8b4));
  // opony dookoła
  const opony = [];
  for (let i = 0, n = 260; i < n; i++) { const a = i / n * Math.PI * 2; opony.push({ x: Math.sin(a) * (R + 1), z: Math.cos(a) * (R + 1), ry: r() * 6, kol: (i / 6 | 0) % 2 ? 0xffffff : (i / 12 | 0) % 2 ? 0x5090ff : 0xff5040 }); }
  instancje(S.grupa, S.jakosc ? geoOpon() : geoOponTanie(), S.M.kolor, opony, { rzuca: S.jakosc > 0, nazwa: 'opony' });
  for (let i = 0; i < 48; i++) { const a = (i + .5) / 48 * Math.PI * 2; kol.box(Math.sin(a) * (R + 1.2), Math.cos(a) * (R + 1.2), 3.1, .65, a); }
  // mur z reklamami
  const n = 64;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, x = Math.sin(a) * 48, z = Math.cos(a) * 48;
    Z.box('beton', x, 0, z, 4.75, 1.7, .4, a, kolor(i % 2 ? 0xc4beb0 : 0xa8a298), { tex: [4, 1], du: i * .31 });
    if (i % 2 === 0) {
      const c = Math.cos(a + Math.PI), s = Math.sin(a + Math.PI), px = x + s * .22, pz = z + c * .22, P = (u, h) => [px + u * c, h, pz - u * s];
      Z.quad('szyld', P(-2.1, .35), P(2.1, .35), P(2.1, 1.65), P(-2.1, 1.65), uvBillboardu(i / 2));
    }
  }
  const slupy = [];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2;
    trybuna(S, Math.sin(a) * 51, 0, Math.cos(a) * 51, a + Math.PI, 30, 6, i % 2 === 0);
    const b = a + Math.PI / 8;
    slupy.push([Math.sin(b) * 54, Math.cos(b) * 54]);
  }
  maszty(S, slupy, () => [0, 0]);
  // stosy opon w środku (rozbijalne)
  const srodek = [];
  for (const [x, z] of [[0, 0], [1.1, .3], [-.9, .7], [.2, -1.1], [9, 9], [-9, -9], [9, -9], [-9, 9]]) srodek.push({ x, z, ry: r() * 6, kol: 0xffc830, obst: kol.kolo(x, z, .6, true) });
  instancje(S.grupa, geoOpon(), S.M.kolor, srodek, { rzuca: true, nazwa: 'opony_srodek' });
  // wraki i kibice na zewnątrz
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + .1, rr = 68 + r() * 10; auto(Z, Math.sin(a) * rr, 0, Math.cos(a) * rr, a + (r() - .5), [0x8a5030, 0x2b5aa0, 0xb8bcc2, 0x8a1f1f, 0xd9a520, 0x2f6b4a][r() * 6 | 0], ['sedan', 'kombi', 'hatch', 'coupe'][r() * 4 | 0]); }
  const drz = [];
  for (let i = 0; i < 300; i++) { const a = r() * 6.283, rr = 84 + r() * 90; drz.push({ x: Math.sin(a) * rr, z: Math.cos(a) * rr, s: 1.1 + r() * .8 }); }
  drzewa(S, S.jakosc === 0 ? drz.filter((_, i) => i % 3 === 0) : drz);
  const gory = [];
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283, rr = 330 + r() * 80; gory.push({ x: Math.sin(a) * rr, z: Math.cos(a) * rr, r: 70 + r() * 60, h: 14 + r() * 26 }); }
  wzgorza(S, gory);
  const kp = [];
  for (let i = 0; i < 1500; i++) { const a = r() * 6.283, rr = 60 + r() * 40; kp.push({ x: Math.sin(a) * rr, y: 0, z: Math.cos(a) * rr }); }
  kepki(S, kp);

  Z.zbuduj(S.grupa, S.M, CIENIE);
  const start = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return { x: Math.sin(a) * 32, z: Math.cos(a) * 32, yaw: Math.atan2(-Math.sin(a), -Math.cos(a)) }; });
  return {
    wys: () => 0, tarcie: (x, z) => Math.hypot(x, z) < 48 ? .75 : .55,
    trasa: tr, start, policja: [], promien: R,
    wymiary: { minX: -48, maxX: 48, minZ: -48, maxZ: 48 },
  };
}
