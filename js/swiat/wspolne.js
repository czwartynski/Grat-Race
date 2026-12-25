// Narzędzia budowania świata: scalanie geometrii, instancje, materiały, siatka kolizji.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as Tx from './tekstury.js';

const _c = new THREE.Color();
export const kolor = h => { _c.set(h); return [_c.r, _c.g, _c.b]; };
const BIALY = [1, 1, 1];

// Akumulator trójkątów: jeden Mesh na (materiał, sektor)
export class Zbior {
  constructor(sektor = () => 0) { this.sektor = sektor; this.m = new Map(); }
  _b(klucz, x, z) {
    const k = klucz + "|" + this.sektor(x, z, klucz);
    let b = this.m.get(k);
    if (!b) this.m.set(k, b = { klucz, p: [], n: [], u: [], c: [] });
    return b;
  }
  tri(klucz, a, b, c, ua, ub, uc, kol = BIALY, n) {
    const B = this._b(klucz, a[0], a[2]);
    if (!n) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
      n = [x / l, y / l, z / l];
    }
    B.p.push(...a, ...b, ...c); B.n.push(...n, ...n, ...n); B.u.push(...ua, ...ub, ...uc); B.c.push(...kol, ...kol, ...kol);
  }
  // a = lewy dolny, b = prawy dolny, c = prawy górny, d = lewy górny (patrząc z przodu)
  quad(klucz, a, b, c, d, uv = [0, 0, 1, 1], kol = BIALY) {
    const [u0, v0, u1, v1] = uv;
    this.tri(klucz, a, b, c, [u0, v0], [u1, v0], [u1, v1], kol);
    this.tri(klucz, a, c, d, [u0, v0], [u1, v1], [u0, v1], kol);
  }
  // prostopadłościan: (x,z) środek, y spód; o: {top, spod, tex:[szerKafla,wysKafla], du, bok (klucz ścian bocznych ±X), kolTop, bezTop}
  box(klucz, x, y, z, sx, sy, sz, ry = 0, kol = BIALY, o = {}) {
    const co = Math.cos(ry), si = Math.sin(ry), hx = sx / 2, hz = sz / 2;
    const P = (lx, ly, lz) => [x + lx * co + lz * si, y + ly, z - lx * si + lz * co];
    const [tw, th] = o.tex || [1e9, 1e9], du = o.du || 0;
    const uv = (w) => o.tex ? [du, 0, du + w / tw, sy / th] : [0, 0, 1, 1];
    this.quad(klucz, P(-hx, 0, hz), P(hx, 0, hz), P(hx, sy, hz), P(-hx, sy, hz), uv(sx), kol);
    this.quad(klucz, P(hx, 0, -hz), P(-hx, 0, -hz), P(-hx, sy, -hz), P(hx, sy, -hz), uv(sx), kol);
    const kb = o.bok || klucz, kk = o.kolBok || kol;
    this.quad(kb, P(hx, 0, hz), P(hx, 0, -hz), P(hx, sy, -hz), P(hx, sy, hz), o.bok ? [0, 0, 1, 1] : uv(sz), kk);
    this.quad(kb, P(-hx, 0, -hz), P(-hx, 0, hz), P(-hx, sy, hz), P(-hx, sy, -hz), o.bok ? [0, 0, 1, 1] : uv(sz), kk);
    if (!o.bezTop) this.quad(o.top || klucz, P(-hx, sy, hz), P(hx, sy, hz), P(hx, sy, -hz), P(-hx, sy, -hz), [0, 0, sx / 4, sz / 4], o.kolTop || kol);
    if (o.spod) this.quad(klucz, P(-hx, 0, -hz), P(hx, 0, -hz), P(hx, 0, hz), P(-hx, 0, hz), [0, 0, 1, 1], kol);
  }
  // dach dwuspadowy (kalenica wzdłuż lokalnej osi X)
  dach(klucz, x, y, z, sx, h, sz, ry, kol, kolSzczyt = kol, klSzczyt = 'kolor') {
    const co = Math.cos(ry), si = Math.sin(ry), hx = sx / 2, hz = sz / 2;
    const P = (lx, ly, lz) => [x + lx * co + lz * si, y + ly, z - lx * si + lz * co];
    const s = Math.hypot(hz, h) / 4;
    this.quad(klucz, P(-hx, 0, hz), P(hx, 0, hz), P(hx, h, 0), P(-hx, h, 0), [0, 0, sx / 4, s], kol);
    this.quad(klucz, P(hx, 0, -hz), P(-hx, 0, -hz), P(-hx, h, 0), P(hx, h, 0), [0, 0, sx / 4, s], kol);
    this.tri(klSzczyt, P(hx, 0, hz), P(hx, 0, -hz), P(hx, h, 0), [0, 0], [1, 0], [.5, 1], kolSzczyt);
    this.tri(klSzczyt, P(-hx, 0, -hz), P(-hx, 0, hz), P(-hx, h, 0), [0, 0], [1, 0], [.5, 1], kolSzczyt);
  }
  walec(klucz, x, y, z, r0, r1, h, seg, kol, daszek = true) {
    for (let i = 0; i < seg; i++) {
      const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2;
      const p = (u, r, yy) => [x + Math.sin(u) * r, y + yy, z + Math.cos(u) * r];
      this.quad(klucz, p(a, r0, 0), p(b, r0, 0), p(b, r1, h), p(a, r1, h), [i / seg, 0, (i + 1) / seg, 1], kol);
      if (daszek && r1 > 0.01) this.tri(klucz, p(a, r1, h), p(b, r1, h), [x, y + h, z], [0, 0], [1, 0], [.5, 1], kol, [0, 1, 0]);
    }
  }
  // płaski wielokąt wypukły zwrócony w górę, UV ze świata
  wielokat(klucz, w, y, kafel, kol = BIALY) {
    const P = p => [p[0], y, p[1]], U = p => [p[0] / kafel, -p[1] / kafel];
    let pole = 0; w.forEach((a, i) => { const b = w[(i + 1) % w.length]; pole += a[0] * b[1] - b[0] * a[1]; });
    for (let i = 1; i < w.length - 1; i++) {
      const [a, b, c] = pole > 0 ? [w[0], w[i + 1], w[i]] : [w[0], w[i], w[i + 1]];
      this.tri(klucz, P(a), P(b), P(c), U(a), U(b), U(c), kol, [0, 1, 0]);
    }
  }
  prostokat(klucz, x0, z0, x1, z1, y, kafel, kol) { this.wielokat(klucz, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, kafel, kol); }
  zbuduj(grupa, mat, cienie = {}) {
    for (const b of this.m.values()) {
      if (!b.p.length) continue;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat[b.klucz]), c = cienie[b.klucz] || '';
      m.castShadow = c.includes('r'); m.receiveShadow = c.includes('p'); m.name = b.klucz;
      grupa.add(m);
    }
    this.m.clear();
  }
}

// bryła z kolorami wierzchołków (do instancji)
export function czesc(geo, hex, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));
  const k = kolor(hex), n = g.attributes.position.count, c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) c.set(k, i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
export const scal = lista => { const g = mergeGeometries(lista, false); lista.forEach(q => q.dispose()); return g; };

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
// lista: [{x,y,z,ry,s,sy,kol,obst}] -> InstancedMesh na sektor
export function instancje(grupa, geo, mat, lista, { sektor = () => 0, rzuca = false, przyjmuje = false, nazwa = '' } = {}) {
  const g = new Map();
  for (const e of lista) { const k = sektor(e.x, e.z); (g.get(k) || g.set(k, []).get(k)).push(e); }
  for (const l of g.values()) {
    const m = new THREE.InstancedMesh(geo, mat, l.length);
    l.forEach((e, i) => {
      _q.setFromEuler(_e.set(e.rx || 0, e.ry || 0, 0, 'YXZ'));
      _m.compose(_v.set(e.x, e.y || 0, e.z), _q, _s.set(e.s || 1, (e.s || 1) * (e.sy || 1), e.s || 1));
      m.setMatrixAt(i, _m);
      if (e.kol) m.setColorAt(i, _c.set(e.kol));
      if (e.obst) (e.obst.czesci ||= []).push({ m, i, e });
    });
    m.castShadow = rzuca; m.receiveShadow = przyjmuje; m.name = nazwa;
    m.computeBoundingSphere();
    grupa.add(m);
  }
}

export class Kolizje {
  constructor(K = 10) { this.K = K; this.s = new Map(); this.lista = []; this.martwe = new Set(); this.zn = 0; this.padaja = []; }
  _k(i, j) { return (i + 2048) * 4096 + j + 2048; }
  dodaj(o) {
    o.id = this.lista.length; o._z = 0;
    let ax, az;
    if (o.t === 'box') { const c = Math.abs(Math.cos(o.rot || 0)), s = Math.abs(Math.sin(o.rot || 0)); ax = o.hx * c + o.hz * s; az = o.hx * s + o.hz * c; }
    else ax = az = o.r;
    o.ax = ax; o.az = az; this.lista.push(o);
    const K = this.K;
    for (let i = Math.floor((o.x - ax) / K); i <= Math.floor((o.x + ax) / K); i++)
      for (let j = Math.floor((o.z - az) / K); j <= Math.floor((o.z + az) / K); j++) {
        const k = this._k(i, j); (this.s.get(k) || this.s.set(k, []).get(k)).push(o);
      }
    return o;
  }
  box(x, z, hx, hz, rot = 0) { return this.dodaj({ t: 'box', x, z, hx, hz, rot }); }
  kolo(x, z, r, lamie = false) { return this.dodaj({ t: 'kolo', x, z, r, lamie }); }
  szukaj(x, z, r = 0) {
    const out = [], K = this.K, zn = ++this.zn;
    for (let i = Math.floor((x - r) / K); i <= Math.floor((x + r) / K); i++)
      for (let j = Math.floor((z - r) / K); j <= Math.floor((z + r) / K); j++) {
        const l = this.s.get(this._k(i, j)); if (!l) continue;
        for (const o of l) {
          if (o._z === zn || o.zlamany) continue;
          o._z = zn;
          if (Math.abs(o.x - x) > o.ax + r || Math.abs(o.z - z) > o.az + r) continue;
          if (o.t === 'box' && o.rot) { // dokładniej dla obróconych
            const c = Math.cos(o.rot), s = Math.sin(o.rot), dx = o.x - x, dz = o.z - z;
            if (Math.abs(dx * c - dz * s) > o.hx + r * 1.42 || Math.abs(dx * s + dz * c) > o.hz + r * 1.42) continue;
          }
          out.push(o);
        }
      }
    return out;
  }
  zlam(id) {
    const o = this.lista[id];
    if (!o || o.zlamany || !o.lamie) return;
    o.zlamany = true;
    this.padaja.push({ o, t: 0, kier: Math.random() * 7 });
  }
  // przewracanie złamanych słupków itp.
  krok(dt) {
    for (let n = this.padaja.length - 1; n >= 0; n--) {
      const p = this.padaja[n]; p.t = Math.min(1, p.t + dt * 2.2);
      for (const { m, i, e } of p.o.czesci || []) {
        _q.setFromEuler(_e.set((e.rx || 0) + p.t * p.t * 1.5, p.kier, 0, 'YXZ'));
        _m.compose(_v.set(e.x, (e.y || 0) + .05 * p.t, e.z), _q, _s.set(e.s || 1, (e.s || 1) * (e.sy || 1), e.s || 1));
        m.setMatrixAt(i, _m); m.instanceMatrix.needsUpdate = true;
      }
      if (p.t >= 1) this.padaja.splice(n, 1);
    }
  }
}

export const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0, ...o });
// wspólny zestaw materiałów świata
export function materialy({ noc, deszcz, jakosc }) {
  const M = {}, cache = {};
  const t = (n, f) => cache[n] ||= f();
  const def = (n, f) => Object.defineProperty(M, n, { get: () => cache['m_' + n] ||= f(), enumerable: true });
  const elew = (n, f, sila) => def(n, () => { const e = t(n, f); return std({ ...e, emissive: 0xffffff, emissiveIntensity: noc ? sila : 0, roughness: 1, envMapIntensity: .8 }); });
  const mokre = (o, r = .35) => deszcz ? { ...o, roughness: r, envMapIntensity: 1.2 } : o;
  def('asfalt', () => std({ ...t('asfalt', () => Tx.asfalt(deszcz, jakosc ? 1024 : 512)), roughness: 1, envMapIntensity: deszcz ? (noc ? 2.4 : 1.1) : .5 }));
  def('chodnik', () => std(mokre({ map: t('chodnik', Tx.chodnik), roughness: .9 })));
  def('bruk', () => std(mokre({ map: t('bruk', Tx.bruk), roughness: .82 }, .3)));
  def('trawa', () => std({ map: t('trawa', Tx.trawa), roughness: .95, envMapIntensity: .4 }));
  def('ziemia', () => std(mokre({ map: t('ziemia', () => Tx.ziemia()), roughness: .97, envMapIntensity: .4 }, .55)));
  def('zwir', () => std({ map: t('zwir', () => Tx.ziemia('#bfae8c', 43)), roughness: 1, envMapIntensity: .4 }));
  def('kolor', () => std({ roughness: .82, envMapIntensity: .6 }));
  def('lakier', () => std({ roughness: .24, metalness: .45, envMapIntensity: 1.1 }));
  def('szklo', () => std({ roughness: .06, metalness: .85, envMapIntensity: 1.2 }));
  def('blacha', () => std({ map: t('blacha', Tx.blacha), roughness: .48, metalness: .5 }));
  def('dach', () => std(mokre({ map: t('dach', Tx.dachowka), roughness: .75 }, .3)));
  def('szyld', () => { const m = t('szyld', Tx.szyldy); return std({ map: m, emissiveMap: m, emissive: 0xffffff, emissiveIntensity: noc ? .75 : .04, roughness: .6, envMapIntensity: .3 }); });
  elew('blok', Tx.blok, 1.25); elew('kamienica', Tx.kamienica, 1.1); elew('parter', Tx.parter, 1);
  // ślady gumy: matowe, półprzezroczyste
  def('guma', () => std({ roughness: 1, envMapIntensity: .1, transparent: true, opacity: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  // świecące elementy (lampy, neony): kolor wierzchołka = barwa
  def('swiatlo', () => new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color().setScalar(noc ? 3 : .85) }));
  // pasy i oznakowanie malowane na jezdni
  def('farba', () => std({ roughness: deszcz ? .25 : .7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
  def('poswiata', () => new THREE.MeshBasicMaterial({ map: t('poswiata', Tx.poswiata), vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, fog: true }));
  def('stozek', () => new THREE.MeshBasicMaterial({ map: t('stozek', Tx.stozek), vertexColors: true, transparent: true, opacity: deszcz ? .17 : .09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  return M;
}
export const CIENIE = { kolor: 'rp', lakier: 'rp', blok: 'rp', kamienica: 'rp', parter: 'p', blacha: 'rp', dach: 'rp', szklo: 'p', asfalt: 'p', chodnik: 'p', bruk: 'p', trawa: 'p', ziemia: 'p', zwir: 'p', farba: 'p', guma: 'p', szyld: '' };

// plama światła na ziemi i stożek lampy (tylko nocą)
export function plamaSwiatla(Z, x, y, z, r, kol, ry = 0, rz = r) {
  const c = Math.cos(ry), s = Math.sin(ry), P = (a, b) => [x + a * c + b * s, y, z - a * s + b * c];
  Z.quad('poswiata', P(-r, rz), P(r, rz), P(r, -rz), P(-r, -rz), [0, 0, 1, 1], kol);
}
export function stozekSwiatla(Z, x, y, z, r, h, kol, seg = 10) {
  for (let i = 0; i < seg; i++) {
    const a = i / seg * Math.PI * 2, b = (i + 1) / seg * Math.PI * 2;
    Z.quad('stozek', [x + Math.sin(a) * r, y, z + Math.cos(a) * r], [x + Math.sin(b) * r, y, z + Math.cos(b) * r],
      [x + Math.sin(b) * .25, y + h, z + Math.cos(b) * .25], [x + Math.sin(a) * .25, y + h, z + Math.cos(a) * .25], [0, 0, 1, 1], kol);
  }
}
