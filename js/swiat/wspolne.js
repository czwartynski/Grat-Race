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
    if (klucz === 'kolor' && (Math.max(sx, sy, sz) < 1.7 || [sx, sy, sz].filter(v => v < .22).length >= 2) && !o.top) klucz = 'drobne';
    if (this.lekki && klucz === 'drobne' && [sx, sy, sz].filter(v => v < .22).length >= 2) return; // słaby sprzęt: bez drucików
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
    if (klucz === 'kolor' && r0 < .4) klucz = 'drobne';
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
// lod: { lista: S.lod, geo (tani wariant albo null), d (m), k (bok komórki) }
export function instancje(grupa, geo, mat, lista, { sektor = () => 0, rzuca = false, przyjmuje = false, nazwa = '', lod = null } = {}) {
  if (lod) sektor = (x, z) => Math.floor(x / lod.k) + ',' + Math.floor(z / lod.k);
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
    if (lod) {
      const dal = new THREE.InstancedMesh(lod.geo, lod.mat || mat, l.length);
      dal.instanceMatrix = m.instanceMatrix; dal.instanceColor = m.instanceColor; dal.receiveShadow = przyjmuje; dal.name = nazwa + '_dal';
      dal.boundingSphere = m.boundingSphere.clone(); grupa.add(dal); m.visible = false;
      lod.lista.push({ blisko: m, daleko: dal, c: m.boundingSphere.center, r: m.boundingSphere.radius, d: lod.d });
    }
  }
}

const _qp = new THREE.Quaternion();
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
  // wiecej: { nazwa, prog: od ilu m/s się przewraca, strata: ułamek prędkości, sila: ile obrywa auto }
  kolo(x, z, r, lamie = false, wiecej) { return this.dodaj({ t: 'kolo', x, z, r, lamie, ...wiecej }); }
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
  zlam(id, vx, vz) {
    const o = this.lista[id];
    if (!o || o.zlamany || !o.lamie) return;
    o.zlamany = true;
    this.padaja.push({ o, t: 0, kier: vx || vz ? Math.atan2(vx, vz) : Math.random() * 7 }); // pada tam, dokąd jechało auto
  }
  // przewracanie złamanych słupków itp.
  krok(dt) {
    for (let n = this.padaja.length - 1; n >= 0; n--) {
      const p = this.padaja[n]; p.t = Math.min(1, p.t + dt * 2.2);
      for (const { m, i, e } of p.o.czesci || []) {
        _q.setFromEuler(_e.set(e.rx || 0, e.ry || 0, 0, 'YXZ')).premultiply(_qp.setFromAxisAngle(_v.set(Math.cos(p.kier), 0, -Math.sin(p.kier)), p.t * p.t * 1.5));
        _m.compose(_v.set(e.x, (e.y || 0) + .05 * p.t, e.z), _q, _s.set(e.s || 1, (e.s || 1) * (e.sy || 1), e.s || 1));
        m.setMatrixAt(i, _m); m.instanceMatrix.needsUpdate = true;
      }
      if (p.t >= 1) this.padaja.splice(n, 1);
    }
  }
}

export const std = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0, ...o });
// wspólny zestaw materiałów świata
// nocna łuna ulicy na ścianach: ciepło przy ziemi, delikatny fiolet wyżej
function luna(m) {
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'varying float vWy;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wpl = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        wpl = instanceMatrix * wpl;
      #endif
      vWy = (modelMatrix * wpl).y;`);
    sh.fragmentShader = 'varying float vWy;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += diffuseColor.rgb * (vec3(.22, .13, .065) * exp(-max(vWy, 0.) / 5.) + vec3(.022, .018, .03));`);
  };
  m.customProgramCacheKey = () => 'luna';
  return m;
}
// szyby z wnętrzami pokoi (interior mapping); kolor wierzchołka = światło w pokoju
function matOkien(tex, noc) {
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: .1, metalness: 0, envMapIntensity: 1 });
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute vec3 color; varying vec3 vSw, vWP, vWN;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vSw = color; vWP = (modelMatrix * vec4(transformed, 1.)).xyz; vWN = mat3(modelMatrix) * normal;`);
    sh.fragmentShader = 'varying vec3 vSw, vWP, vWN;\n' + sh.fragmentShader
      .replace('#include <map_fragment>', `
      vec4 tx = texture2D(map, vMapUv);
      vec2 kom = floor(vMapUv * 4.), lp = clamp((fract(vMapUv * 4.) - .016) / .968, 0., 1.);
      vec3 N = normalize(vWN), T = normalize(cross(vec3(0., 1., 0.), N)), V = normalize(vWP - cameraPosition);
      vec3 dr = vec3(dot(V, T) / 1.5, V.y / 1.5, max(-dot(V, N), .04) / 1.5);
      dr.x += sign(dr.x) * 1e-4; dr.y += sign(dr.y) * 1e-4;
      vec3 tt = vec3((dr.x > 0. ? 1.45 - lp.x : -.45 - lp.x) / dr.x, (dr.y > 0. ? 1.3 - lp.y : -.3 - lp.y) / dr.y, 1.7 / dr.z);
      float t = min(tt.x, min(tt.y, tt.z));
      vec3 hp = vec3(lp, 0.) + dr * t;
      float los = fract(sin(dot(floor(vWP.xz * .9) + floor(vWP.y * .7) + kom, vec2(12.99, 78.23))) * 43758.55);
      vec3 sciana = .55 + .3 * cos(6.28 * (los + vec3(0., .12, .22)));
      vec3 pok;
      if (t == tt.z) { // ściana w głębi z meblami
        pok = sciana * .8;
        float mx = .1 + los * .6;
        if (hp.x > mx && hp.x < mx + .75 && hp.y < .25 + los * .35) pok = vec3(.12, .075, .05);
        if (abs(hp.x - 1.1 + los) < .18 && abs(hp.y - .72) < .14) pok = vec3(.25, .3, .36);
      } else if (t == tt.y) pok = dr.y > 0. ? vec3(.85) + vec3(.6) * smoothstep(.35, 0., distance(hp.xz, vec2(.5, .8))) : vec3(.26, .17, .1);
      else pok = sciana * .55;
      pok *= 1. - hp.z * .18;
      float szyba = 1. - tx.a;
      vec3 rama = tx.a > .02 ? tx.rgb / max(tx.a, .02) : vec3(0.);
      diffuseColor.rgb = mix(vec3(.02, .028, .036), rama, tx.a);
      vec3 swiec = szyba * pok * (vSw * ${noc ? '1.25' : '0.'} + ${noc ? '.006' : '.02'}) + tx.a * rama * vSw * ${noc ? '.3' : '0.'};`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.04, .65, tx.a);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = szyba * ' + (noc ? '.25' : '.55') + ';')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance = swiec;')
      .replace('#include <color_fragment>', '');
  };
  m.customProgramCacheKey = () => 'okna' + noc;
  return m;
}
const SZUM_G = `float sh_(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float szum(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(sh_(i),sh_(i+vec2(1,0)),f.x), mix(sh_(i+vec2(0,1)),sh_(i+vec2(1,1)),f.x), f.y); }
`;
// trawa bez widocznych kafli: dwie skale tekstury mieszane szumem w przestrzeni świata + przetarcia
const TRAWA_F = `
  vec2 wp = vWXZ;
  vec3 t1 = texture2D(map, wp/6.7).rgb, t2 = texture2D(map, mat2(.8,.6,-.6,.8)*wp/19.3+.37).rgb;
  float n1 = szum(wp/37.), n2 = szum(wp/9.3+7.), n3 = szum(wp/2.6);
  vec3 tr = mix(t1, t2, smoothstep(.3,.7,n2));
  tr *= mix(.74, 1.2, n1) * mix(.9, 1.1, n3);
  tr = mix(tr, tr*vec3(1.35,1.16,.72), smoothstep(.52,.82,szum(wp/21.+3.1)));
  float goly = smoothstep(.66,.84, szum(wp/6.1+11.)*.65 + szum(wp/1.7)*.35) * smoothstep(.35,.7,szum(wp/31.+5.));
  tr = mix(tr, vec3(.16,.11,.065) * (.7+n3*.6), goly);
  diffuseColor.rgb *= tr;`;
const ASFALT_F = `
  vec4 sampledDiffuseColor = texture2D( map, vMapUv );
  float a1 = szum(vWXZ/23.), a2 = szum(vWXZ/6.+4.);
  sampledDiffuseColor.rgb *= mix(.8, 1.22, a1) * mix(.92, 1.08, a2);
  diffuseColor *= sampledDiffuseColor;`;
function bezKafli(m, kod, klucz) {
  const stare = m.onBeforeCompile;
  m.onBeforeCompile = (sh, ren) => {
    stare.call(m, sh, ren);
    sh.vertexShader = 'varying vec2 vWXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 wq = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        wq = instanceMatrix * wq;
      #endif
      vWXZ = (modelMatrix * wq).xz;`);
    sh.fragmentShader = 'varying vec2 vWXZ;\n' + SZUM_G + sh.fragmentShader.replace('#include <map_fragment>', kod);
  };
  m.customProgramCacheKey = () => klucz;
  return m;
}
export function materialy({ noc, deszcz, jakosc, miasto = false }) {
  const M = {}, cache = {};
  const t = (n, f) => cache[n] ||= f();
  const def = (n, f) => Object.defineProperty(M, n, { get: () => cache['m_' + n] ||= f(), enumerable: true });
  const elew = (n, f, sila) => def(n, () => { const e = t(n, f); return std({ ...e, emissive: 0xffffff, emissiveIntensity: noc ? sila : 0, roughness: 1, envMapIntensity: .8 }); });
  const mokre = (o, r = .35) => deszcz ? { ...o, roughness: r, envMapIntensity: 1.2 } : o;
  def('asfalt', () => bezKafli(std({ ...t('asfalt', () => Tx.asfalt(deszcz, jakosc ? 1024 : 512, deszcz || (noc && miasto))), roughness: 1, envMapIntensity: deszcz ? (noc ? 2.4 : 1.1) : noc && miasto ? 2 : .5 }), ASFALT_F, 'asfalt'));
  def('chodnik', () => std(mokre({ map: t('chodnik', Tx.chodnik), roughness: .9 })));
  def('bruk', () => std(mokre({ map: t('bruk', Tx.bruk), roughness: .82 }, .3)));
  def('trawa', () => bezKafli(std({ map: t('trawa', Tx.trawa), roughness: .95, envMapIntensity: .4 }), TRAWA_F, 'trawa'));
  def('ziemia', () => std(mokre({ map: t('ziemia', () => Tx.ziemia()), roughness: .97, envMapIntensity: .4 }, .55)));
  def('zwir', () => std({ map: t('zwir', () => Tx.ziemia('#bfae8c', 43)), roughness: 1, envMapIntensity: .4 }));
  const decal = (o, off) => std({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -off, polygonOffsetUnits: -off * 2, roughness: .96, envMapIntensity: .3, ...o });
  def('pobocze', () => decal({ map: t('pobocze', Tx.pobocze) }, 2));
  def('slad', () => decal({ map: t('slad', Tx.slad), roughness: .75, opacity: .62 }, 3));
  def('drobne', () => M.kolor);
  def('papa', () => std({ ...t('papa', Tx.papa), roughness: 1, envMapIntensity: noc ? 1.4 : .7 }));
  def('kolor', () => { const m = std({ roughness: .82, envMapIntensity: .6 }); return noc && miasto ? luna(m) : m; });
  for (const n of ['plyta', 'tynk', 'cegla']) def(n, () => { const m = std({ ...t(n, () => Tx.material_(n, jakosc === 2 ? 1024 : 512)), roughness: 1, envMapIntensity: .55 }); return noc && miasto ? luna(m) : m; });
  def('okna', () => matOkien(t('okna', Tx.okna), noc));
  def('balustrada', () => std({ map: t('balustrada', Tx.balustrada), alphaTest: .4, side: THREE.DoubleSide, roughness: .5, metalness: .4 }));
  def('cien', () => new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  def('beton', () => std({ map: t('beton', Tx.beton), roughness: .85, envMapIntensity: .5 }));
  def('bloto', () => std({ ...t('bloto', () => Tx.bloto(deszcz)), roughness: 1, envMapIntensity: deszcz ? 1.3 : .35 }));
  def('mural', () => { const m = t('mural', Tx.murale); return std({ map: m, emissiveMap: m, emissive: 0xffffff, emissiveIntensity: noc ? .13 : 0, roughness: .9, envMapIntensity: .3 }); });
  def('neon', () => new THREE.MeshBasicMaterial({ map: t('neon', Tx.neony), color: new THREE.Color().setScalar(noc ? 1.6 : .75), transparent: true, depthWrite: false }));
  def('lakier', () => std({ roughness: .24, metalness: .45, envMapIntensity: 1.1 }));
  def('szklo', () => std({ roughness: .06, metalness: .85, envMapIntensity: 1.2 }));
  def('blacha', () => std({ map: t('blacha', Tx.blacha), roughness: .48, metalness: .5 }));
  def('dach', () => std(mokre({ map: t('dach', Tx.dachowka), roughness: .75 }, .3)));
  def('szyld', () => { const m = t('szyld', Tx.szyldy); return std({ map: m, emissiveMap: m, emissive: 0xffffff, emissiveIntensity: noc ? .75 : .04, roughness: .6, envMapIntensity: .3 }); });
  elew('blok', Tx.blok, 1.25); elew('kamienica', Tx.kamienica, 1.1); elew('parter', Tx.parter, 1.35);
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
export const CIENIE = { kolor: 'rp', lakier: 'rp', blok: 'rp', kamienica: 'rp', parter: 'p', blacha: 'rp', dach: 'rp', szklo: 'p', asfalt: 'p', chodnik: 'p', bruk: 'p', trawa: 'p', ziemia: 'p', zwir: 'p', farba: 'p', guma: 'p', plyta: 'p', tynk: 'p', cegla: 'p', okna: '', balustrada: '', cien: 'r', drobne: 'p', pobocze: 'p', slad: 'p', papa: 'p', beton: 'rp', bloto: 'p', mural: 'p', neon: '', szyld: '' };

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

// zaokrąglone narożniki wielokąta wypukłego
function obly(pts, r) {
  const out = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], a = pts[(i + n - 1) % n], b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), d = Math.min(r, la / 2, lb / 2);
    const A = [p[0] + (a[0] - p[0]) / la * d, p[1] + (a[1] - p[1]) / la * d], B = [p[0] + (b[0] - p[0]) / lb * d, p[1] + (b[1] - p[1]) / lb * d];
    for (let k = 0; k <= 4; k++) { const t = k / 4, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * p[0] + t * t * B[0], u * u * A[1] + 2 * u * t * p[1] + t * t * B[1]]); }
  }
  return out;
}
// wstęga wzdłuż łamanej: a, b = listy punktów [x,y,z] (a: v=0, b: v=1), wierzchem do góry
export function wstazka(Z, klucz, a, b, kol, kaf = 6) {
  let u = 0;
  for (let i = 0; i + 1 < a.length; i++) {
    const du = Math.hypot(a[i + 1][0] - a[i][0], a[i + 1][2] - a[i][2]) / kaf;
    const P = [a[i], a[i + 1], b[i + 1], b[i]], U = [[u, 0], [u + du, 0], [u + du, 1], [u, 1]];
    for (const [x, y, z] of [[0, 1, 2], [0, 2, 3]]) {
      const ny = (P[y][2] - P[x][2]) * (P[z][0] - P[x][0]) - (P[y][0] - P[x][0]) * (P[z][2] - P[x][2]);
      const t = ny >= 0 ? [x, y, z] : [x, z, y];
      Z.tri(klucz, P[t[0]], P[t[1]], P[t[2]], U[t[0]], U[t[1]], U[t[2]], kol, [0, 1, 0]);
    }
    u += du;
  }
}
// plac z obłymi rogami i krawężnikiem albo postrzępionym poboczem
export function plac(Z, klucz, pts, y, kafel, kol, { r = 3, kraw = false, fr = false } = {}) {
  const w = obly(pts, r), c = [0, 0];
  for (const p of w) { c[0] += p[0] / w.length; c[1] += p[1] / w.length; }
  Z.wielokat(klucz, w, y, kafel, kol);
  const petla = [...w, w[0]];
  const na = (o, h) => petla.map(p => { const dx = p[0] - c[0], dz = p[1] - c[1], l = Math.hypot(dx, dz) || 1; return [p[0] + dx / l * o, y + h, p[1] + dz / l * o]; });
  if (kraw) {
    wstazka(Z, 'chodnik', na(-.02, .09), na(.2, .09), kolor(0xb4b0a8), 4);
    const a = na(-.02, 0), b = na(-.02, .09);
    for (let i = 0; i + 1 < a.length; i++) { Z.quad('chodnik', a[i], a[i + 1], b[i + 1], b[i], [0, 0, 1, .1], kolor(0x8a8680)); Z.quad('chodnik', a[i + 1], a[i], b[i], b[i + 1], [0, 0, 1, .1], kolor(0x8a8680)); }
  }
  if (fr) wstazka(Z, 'pobocze', na(-.7, .006), na(1.6, .004), [1, 1, 1], 9);
}
