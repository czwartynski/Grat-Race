// Efekty: liściaste drzewa, kępki, publiczność i przechodnie, fałszywe odbicia na mokrym asfalcie, para, wzgórza.
import * as THREE from 'three';
import * as Tx from './tekstury.js';
import { instancje, scal, kolor } from './wspolne.js';

// doklejki do materiału standardowego
export function latka(m, klucz, uni, vDekl, vKod, fKod = [], fDekl = '', vNorm = '') {
  const stara = m.onBeforeCompile;
  m.onBeforeCompile = (sh, ren) => {
    stara.call(m, sh, ren);
    Object.assign(sh.uniforms, uni);
    sh.vertexShader = vDekl + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vKod);
    if (vNorm) sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + vNorm);
    sh.fragmentShader = fDekl + sh.fragmentShader;
    for (const [co, na] of fKod) sh.fragmentShader = sh.fragmentShader.replace(co, na);
  };
  m.customProgramCacheKey = () => klucz;
  return m;
}

/* ---------- drzewa ---------- */
function budowniczy() {
  const P = [], N = [], U = [], C = [];
  return {
    quad(p, n, uv, j) { // 4 rogi: lewy dół, prawy dół, prawy góra, lewy góra
      for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...p[i]); N.push(...n[i]); U.push(...uv[i]); C.push(j[i], j[i], j[i]); }
    },
    geo() {
      const g = new THREE.BufferGeometry();
      for (const [n, a, k] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
      return g;
    },
  };
}
const norm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
function gatunek(nr, r, gestosc) {
  const B = budowniczy();
  const pien = (r0, r1, h, u0, seg = 7) => {
    for (let i = 0; i < seg; i++) {
      const a = i / seg * 6.283, b = (i + 1) / seg * 6.283, p = (u, rr, y) => [Math.sin(u) * rr, y, Math.cos(u) * rr], n = u => [Math.sin(u), .15, Math.cos(u)];
      B.quad([p(a, r0, 0), p(b, r0, 0), p(b, r1, h), p(a, r1, h)], [n(a), n(b), n(b), n(a)],
        [[u0 + i / seg * .24, .01], [u0 + (i + 1) / seg * .24, .01], [u0 + (i + 1) / seg * .24, .49], [u0 + i / seg * .24, .49]], [.75, .75, .9, .9]);
    }
  };
  const karta = (c, ax, ay, srodek, komorka, jas) => {
    const [u, v] = komorka, p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [c[0] + ax[0] * a + ay[0] * b, c[1] + ax[1] * a + ay[1] * b, c[2] + ax[2] * a + ay[2] * b]);
    B.quad(p, p.map(q => { const n = norm(q[0] - srodek[0], (q[1] - srodek[1]) * .8, q[2] - srodek[2]); return norm(n[0], n[1] + .55, n[2]); }),
      [[u, v], [u + .5, v], [u + .5, v + .5], [u, v + .5]], p.map(q => jas * (.62 + .38 * Math.max(0, Math.min(1, (q[1] - srodek[1]) / 2.4 + .6)))));
  };
  const chmura = (sy, rx, ry, ile, roz, komorka) => {
    const s = [0, sy, 0];
    for (let i = 0; i < ile; i++) {
      const y = 1 - 2 * (i + .5) / ile, a = i * 2.39996 + r() * .5, q = Math.sqrt(1 - y * y), d = .4 + .6 * r();
      const c = [Math.cos(a) * q * rx * d, sy + y * ry * d, Math.sin(a) * q * rx * d];
      const n = norm(c[0] + (r() - .5) * rx, c[1] - sy + (r() - .5) * ry, c[2] + (r() - .5) * rx);
      const t = norm(-n[2], 0, n[0]), w = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
      const h = roz * (.75 + r() * .45) / 2;
      karta(c, t.map(v => v * h), w.map(v => v * h), s, komorka, .82 + r() * .26);
    }
  };
  const g = gestosc < .3 ? 1.75 : gestosc < 1 ? 1.35 : 1;
  if (nr < 2 && gestosc >= 1) chmura(nr ? 4.7 : 4.3, nr ? .7 : 1.2, nr ? 1.5 : 1.1, 7, nr ? 1.1 : 1.6, nr ? [.5, .5] : [0, .5]); // gęsty środek korony
  if (nr === 0) { pien(.24, .12, 3.8, .5); chmura(4.4, 2.3, 2, Math.round(52 * gestosc), 1.85 * g, [0, .5]); }
  if (nr === 1) { pien(.16, .05, 5.8, .75); chmura(4.9, 1.45, 2.4, Math.round(58 * gestosc), 1.25 * g, [.5, .5]); }
  if (nr === 2) {
    pien(.22, .03, 6.3, .5);
    const pietra = gestosc < 1 ? 5 : 9;
    for (let k = 0; k < pietra; k++) {
      const t = k / (pietra - 1), y = 1.4 + t * 4.7, R = 2.2 * (1 - t * .83), n = gestosc < 1 ? 5 : 7;
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + k * 1.1, d = [Math.cos(a), 0, Math.sin(a)], bok = [-d[2] * R * .46, 0, d[0] * R * .46];
        karta([d[0] * R * .5, y - R * .16, d[2] * R * .5], [d[0] * R * .55, -R * .24, d[2] * R * .55], bok, [0, y - 1, 0], [0, 0], .8 + r() * .22);
      }
    }
    for (let i = 0; i < 2; i++) { const a = i * 1.57, t = [Math.cos(a) * .45, 0, Math.sin(a) * .45]; karta([0, 6.4, 0], [0, .9, 0], t, [0, 5.5, 0], [0, 0], 1); }
  }
  return B.geo();
}
function matRoslin(S, tex, klucz, sway) {
  const m = new THREE.MeshStandardMaterial({ map: tex, vertexColors: true, alphaTest: .42, side: THREE.DoubleSide, roughness: .92, envMapIntensity: .5, emissive: S.noc ? 0x0c1208 : 0x000000 });
  return latka(m, klucz + S.noc, { czas: S.czas }, 'uniform float czas;\n',
    `#ifdef USE_INSTANCING
      float faza = instanceMatrix[3].x * .37 + instanceMatrix[3].z * .23;
      transformed.x += sin(czas * 1.4 + faza + position.y * .7) * ${sway.toFixed(3)} * smoothstep(0.3, 5.0, position.y);
    #endif`,
    // normalne „kuliste” również od spodu kart
    [['#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal); nonPerturbedNormal = normal;'],
      // z daleka mipmapy rozmywają alfę – podbij ją, żeby korony nie robiły się półprzezroczyste
      ['#include <alphatest_fragment>', 'diffuseColor.a *= 1. + .4 * max(0., log2(max(length(dFdx(vMapUv * 1024.)), length(dFdy(vMapUv * 1024.))) + .001));\n#include <alphatest_fragment>']]);
}
export function drzewa(S, lista, { iglaste = .08 } = {}) {
  const tex = Tx.rosliny(), mat = matRoslin(S, tex, 'drzewo', .05);
  const tinty = [0xffffff, 0xeaf0d0, 0xd2dec8, 0xf4e8c0, 0xf4fae4, 0xc4d0bc];
  const grupy = [[], [], []];
  for (const d of lista) {
    d.ry ??= S.r() * 6.3; d.s ??= .8 + S.r() * .5; d.kol ??= tinty[S.r() * tinty.length | 0]; d.sy ??= .9 + S.r() * .25;
    const q = S.r(); grupy[q < iglaste ? 2 : q < iglaste + (1 - iglaste) * .7 ? 0 : 1].push(d);
  }
  const daleko = d => S.rodzaj === 'miasto' && (Math.abs(d.x) > 232 || Math.abs(d.z) > 232);
  grupy.forEach((l, i) => {
    if (!l.length) return;
    const g = gatunek(i, S.r, S.jakosc === 0 ? .4 : 1), tani = gatunek(i, S.r, .26);
    const bliskie = l.filter(d => !daleko(d));
    if (S.jakosc === 0) instancje(S.grupa, tani, mat, bliskie, { sektor: S.sektor, nazwa: 'drzewa' });
    else instancje(S.grupa, g, mat, bliskie, { rzuca: true, nazwa: 'drzewa', lod: { lista: S.lod, geo: tani, d: 46, k: 150 } });
    instancje(S.grupa, tani, mat, l.filter(daleko), { nazwa: 'drzewa_tlo' });
  });
  // opadłe liście pod koronami
  if (S.jakosc === 0) return;
  const pl = new THREE.PlaneGeometry(1, 1); pl.rotateX(-Math.PI / 2);
  const ml = new THREE.MeshStandardMaterial({ map: Tx.liscie(), alphaTest: .35, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  instancje(S.grupa, pl, ml, lista.filter(d => !daleko(d)).map(d => ({ x: d.x, y: (d.y || 0) + .03, z: d.z, ry: S.r() * 6, s: 3.4 + S.r() * 2.2, sy: .3 })), { sektor: S.sektor, przyjmuje: true, nazwa: 'liscie' });
}
export function kepki(S, lista) {
  if (S.jakosc === 0 || !lista.length) return;
  if (S.jakosc === 1) lista = lista.filter((_, i) => i % 2 === 0);
  const B = budowniczy();
  for (let i = 0; i < 3; i++) {
    const a = i * 1.047, x = Math.cos(a) * .42, z = Math.sin(a) * .42, n = [0, 1, 0];
    B.quad([[-x, -.02, -z], [x, -.02, z], [x, .4, z], [-x, .4, -z]], [n, n, n, n], [[0, 0], [1, 0], [1, 1], [0, 1]], [.6, .6, 1.05, 1.05]);
  }
  for (const d of lista) { d.ry ??= S.r() * 6.3; d.s ??= .6 + S.r() * .9; }
  instancje(S.grupa, B.geo(), matRoslin(S, Tx.kepka(), 'kepka', .015), lista, { sektor: S.sektor, przyjmuje: true, nazwa: 'kepki' });
}

/* ---------- ludzie bliscy (pełna bryła ok. 420 trójkątów, proporcje 7,5 głowy) ---------- */
// części: 0 skóra, 1 góra ubrania, 2 spodnie, 3 włosy, 4 buty, 5 długie włosy
function sylwetka(siedzi) {
  const P = [], N = [], U = [], CZ = [], RA = [], NO = [];
  const wierz = (p, n, uv, cz, ra, no) => { P.push(...p); N.push(...n); U.push(...uv); CZ.push(cz); RA.push(ra); NO.push(no); };
  const BIALY = [.02, .98];
  // rura / bryła obrotowa po łamanej: pkt [[x,y,z,rx,rz]]
  const rura = (pkt, seg, cz, ra = 0, no = 0) => {
    seg = Math.max(3, Math.round(seg * .66));
    const ring = (i) => {
      const [x, y, z, rx, rz = rx] = pkt[i], a = pkt[Math.max(0, i - 1)], b = pkt[Math.min(pkt.length - 1, i + 1)];
      const d = norm(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      let u = norm(d[2] * 0 - d[1] * 0 + 1, 0, 0);
      const dot = u[0] * d[0] + u[1] * d[1] + u[2] * d[2];
      u = norm(u[0] - d[0] * dot, u[1] - d[1] * dot, u[2] - d[2] * dot);
      let v = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]];
      if (v[2] < 0 || (v[2] === 0 && v[1] < 0)) v = v.map(q => -q);
      return Array.from({ length: seg + 1 }, (_, k) => {
        const t = k / seg * 6.283, c = Math.sin(t), s = Math.cos(t);
        const n = norm(u[0] * c / rx + v[0] * s / rz, u[1] * c / rx + v[1] * s / rz, u[2] * c / rx + v[2] * s / rz);
        return { p: [x + u[0] * c * rx + v[0] * s * rz, y + u[1] * c * rx + v[1] * s * rz, z + u[2] * c * rx + v[2] * s * rz], n, uv: cz === 1 || cz === 2 ? [.52 + k / seg * .46, y * .9 % 1 * .9 + .05] : BIALY };
      });
    };
    let A = ring(0);
    for (let i = 1; i < pkt.length; i++) {
      const B = ring(i);
      for (let k = 0; k < seg; k++) {
        const q = [A[k], A[k + 1], B[k + 1], B[k]];
        // zwrot trójkąta zgodny z normalną
        const e1 = q[1].p.map((v, j) => v - q[0].p[j]), e2 = q[2].p.map((v, j) => v - q[0].p[j]);
        const f = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
        const ok = f[0] * q[0].n[0] + f[1] * q[0].n[1] + f[2] * q[0].n[2] + f[0] * q[2].n[0] + f[1] * q[2].n[1] + f[2] * q[2].n[2] >= 0;
        for (const j of ok ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) wierz(q[j].p, q[j].n, q[j].uv, cz, ra, no);
      }
      A = B;
    }
  };
  // elipsoida; wycinek wysokości od..do (-1..1)
  const kula = (cx, cy, cz_, rx, ry, rz, sx, sy, cz, od = -1, doo = 1, twarz = false) => {
    const pt = (i, j) => {
      const fi = Math.asin(od) + (Math.asin(doo) - Math.asin(od)) * j / sy, a = i / sx * 6.283 - Math.PI, n = [Math.cos(fi) * Math.sin(a), Math.sin(fi), Math.cos(fi) * Math.cos(a)];
      const p = [cx + n[0] * rx, cy + n[1] * ry, cz_ + n[2] * rz];
      return { p, n: norm(n[0] / rx, n[1] / ry, n[2] / rz), uv: twarz ? [.25 + a / 6.283 * .5, (p[1] - 1.52) / .23] : BIALY };
    };
    for (let j = 0; j < sy; j++) for (let i = 0; i < sx; i++) {
      const q = [pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)];
      for (const k of [0, 1, 2, 0, 2, 3]) wierz(q[k].p, q[k].n, q[k].uv, cz, 0, 0);
    }
  };
  for (const s of [-1, 1]) {
    const x = s * .09;
    if (siedzi) {
      rura([[x, .93, -.02, .085], [x * 1.15, .94, .2, .07], [x * 1.2, .93, .4, .058]], 6, 2);
      rura([[x * 1.2, .93, .4, .058], [x * 1.2, .7, .44, .056], [x * 1.2, .5, .44, .042]], 6, 2);
      rura([[x * 1.2, .5, .4, .046, .05], [x * 1.2, .47, .56, .044, .035]], 6, 4);
    } else {
      rura([[x, .95, 0, .086], [x, .72, .005, .068], [x, .51, .01, .054]], 6, 2, 0, s);
      rura([[x, .51, .01, .054], [x, .34, -.005, .056], [x, .08, -.01, .042]], 6, 2, 0, s);
      rura([[x, .045, -.06, .045, .045], [x, .04, .05, .052, .042], [x, .03, .16, .04, .028]], 6, 4, 0, s);
    }
    // ręka: bark, łokieć, dłoń
    const bark = [s * .185, 1.43, 0], lok = siedzi ? [s * .235, 1.15, .03] : [s * .235, 1.14, 0], dlon = siedzi ? [s * .14, 1.0, .25] : [s * .255, .87, .03];
    rura([[...bark, .062], [s * .215, 1.34, .005, .048], [...lok, .038]], 6, 1, s);
    rura([[...lok, .038], [...dlon, .027]], 6, 1, s);
    rura([[...dlon, .028, .018], [dlon[0], dlon[1] - (siedzi ? .02 : .06), dlon[2] + (siedzi ? .06 : 0), .034, .02], [dlon[0], dlon[1] - (siedzi ? .03 : .11), dlon[2] + (siedzi ? .1 : 0), .012, .01]], 5, 0, s);
  }
  // tułów
  rura([[0, .9, 0, .1, .075], [0, .96, 0, .155, .105], [0, 1.08, 0, .132, .09], [0, 1.22, .008, .15, .105], [0, 1.35, .01, .185, .112], [0, 1.44, 0, .17, .085], [0, 1.49, 0, .06, .055]], 9, 1);
  rura([[0, 1.47, 0, .048], [0, 1.56, .008, .045]], 6, 0);
  kula(0, 1.632, .012, .083, .115, .095, 8, 5, 0, -1, 1, true);
  kula(0, 1.65, -.004, .097, .108, .108, 8, 2, 3, .12, 1); // czupryna
  kula(0, 1.625, -.02, .096, .12, .095, 6, 2, 3, -.35, .45); // tył głowy
  rura([[0, 1.66, -.075, .09, .03], [0, 1.53, -.085, .11, .035], [0, 1.4, -.1, .085, .02]], 7, 5); // długie włosy
    const g = new THREE.BufferGeometry();
  for (const [n, a, k] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['czesc', CZ, 1], ['ramie', RA, 1], ['noga', NO, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  return g;
}
const SKORA = [0xd9a98a, 0xc89478, 0xe4bca2, 0xb07a5c, 0x8d5f46];
const GORY = [0x6e3834, 0x34506e, 0x8a7750, 0x45604a, 0xa8a49a, 0x54445e, 0x825236, 0x2a303a, 0x42646a, 0x602e3a, 0x50565e, 0x1c222e, 0x66645a, 0x7a4a56, 0xc4c0b4];
const DOLY = [0x222a3a, 0x34302a, 0x1a1c22, 0x44506a, 0x565048, 0x2c3c56];
const WLOSY = [0x1a120c, 0x33230f, 0x5c3c1c, 0x8a6c3c, 0x6e6c68, 0x401c10, 0x100c0a];
const RUCH = `
uniform float czas; attribute float czesc, ramie, noga; attribute vec3 aSkora, aGora, aDol, aWlos; attribute vec4 aRuch; varying vec3 vKol;
vec3 obrZ(vec3 p, float a){ return vec3(p.x*cos(a)-p.y*sin(a), p.x*sin(a)+p.y*cos(a), p.z); }
vec3 obrX(vec3 p, float a){ return vec3(p.x, p.y*cos(a)-p.z*sin(a), p.y*sin(a)+p.z*cos(a)); }
vec3 ruchCz(vec3 p, float punkt){ // punkt=1 dla pozycji, 0 dla normalnej
  float poza = aRuch.x, faza = aRuch.z;
  if(ramie != 0.){
    vec3 o = vec3(ramie*.19, 1.43, 0.)*punkt; vec3 q = p - o;
    if(poza == 1.){ float k = sin(czas*9.+faza); q = obrX(q, -1.05); q.x -= ramie*(.1+.07*k)*punkt*clamp(length(q)*2.5,0.,1.); }
    if(poza == 2. && ramie > 0.) q = obrZ(q, 2.55 + sin(czas*6.+faza)*.35);
    if(poza == 3.) q = obrZ(q, ramie*(2.65 + sin(czas*5.+faza+ramie)*.18));
    if(poza == 4.) q = obrX(q, sin(czas*aRuch.w*4.4+faza)*ramie*.42);
    p = q + o;
  }
  if(poza == 4. && noga != 0.){ vec3 o = vec3(0.,.93,0.)*punkt; float a = sin(czas*aRuch.w*4.4+faza)*noga*-.45; p = obrX(p-o, a) + o; }
  return p;
}
`;
const RUCH_V = `
  transformed = ruchCz(transformed, 1.);
  if(czesc == 5. && mod(aRuch.z*7., 1.) > .45) transformed = vec3(0., 1.55, 0.);
  vKol = czesc == 0. ? aSkora : czesc == 1. ? aGora : czesc == 2. ? aDol : czesc == 4. ? vec3(.012) : aWlos;
  transformed.y += sin(czas*1.6+aRuch.z)*.008*step(1.,transformed.y);
  if(aRuch.x == 4.){ // spacer tam i z powrotem po odcinku długości aRuch.y
    float f = fract(czas*aRuch.w/(2.*aRuch.y) + aRuch.z*.159);
    float kier = f < .5 ? 1. : -1., u = f < .5 ? f*2. : 2.-f*2.;
    transformed.xz *= kier; transformed.z += (u-.5)*aRuch.y;
    transformed.y += abs(sin(czas*aRuch.w*4.4+aRuch.z))*.03;
  }`;
// lista: [{x,y,z,ry, siedzi?, poza?, dlugosc?, tempo?}]
export function ludzie(S, lista, nazwa = 'ludzie', lod = 0) {
  if (!lista.length || (S.jakosc === 0 && !lod)) return;
  const tex = S.cache.postac ||= Tx.postac();
  const mat = S.cache.matLudzi ||= latka(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, roughness: .82, envMapIntensity: .45, emissive: 0xffffff, emissiveIntensity: 0 }),
    'ludzie' + S.noc, { czas: S.czas }, RUCH, RUCH_V,
    [['#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= vKol;'],
      ['#include <emissivemap_fragment>', `totalEmissiveRadiance = diffuseColor.rgb * ${S.noc ? '.2' : '.04'};`]],
    'varying vec3 vKol;\n', 'objectNormal = ruchCz(objectNormal, 0.);');
  const barwa = (tab) => kolor(tab[S.r() * tab.length | 0]);
  for (const siedzi of [true, false]) {
    const l = lista.filter(e => !!e.siedzi === siedzi);
    if (!l.length) continue;
    const g = sylwetka(siedzi), A = { aSkora: [], aGora: [], aDol: [], aWlos: [], aRuch: [] };
    for (const e of l) {
      A.aSkora.push(...barwa(SKORA)); A.aGora.push(...barwa(GORY)); A.aDol.push(...barwa(DOLY)); A.aWlos.push(...barwa(WLOSY));
      A.aRuch.push(e.poza ?? [0, 0, 0, 1, 1, 2, 3][S.r() * 7 | 0], e.dlugosc || 1, S.r() * 6.28, e.tempo || 1);
      e.s ??= .93 + S.r() * .12;
    }
    for (const n in A) g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(A[n]), n === 'aRuch' ? 4 : 3));
    const m = new THREE.InstancedMesh(g, mat, l.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sk = new THREE.Vector3(), os = new THREE.Vector3(0, 1, 0);
    l.forEach((e, i) => m.setMatrixAt(i, M.compose(V.set(e.x, e.y, e.z), Q.setFromAxisAngle(os, e.ry || 0), Sk.setScalar(e.s))));
    m.computeBoundingSphere(); if (l.some(e => e.dlugosc)) m.boundingSphere.radius += Math.max(...l.map(e => e.dlugosc || 0)) / 2;
    m.name = nazwa; S.grupa.add(m);
    if (lod) { // z daleka te same osoby jako płaskie karty
      const karty = kibice(S, l.map(e => ({ x: e.x, y: e.y + .72 * e.s - .55, z: e.z, ry: e.ry })), true);
      m.visible = false; S.lod.push({ blisko: m, daleko: karty, c: m.boundingSphere.center, r: m.boundingSphere.radius, d: lod });
    }
  }
}

/* ---------- dalsza publiczność (karty) ---------- */
export function kibice(S, lista, wszyscy = false) {
  if (S.jakosc === 0 && !wszyscy) lista = lista.filter((_, i) => i % 2 === 0);
  if (!lista.length) return;
  const tex = S.cache.kibice ||= Tx.kibice();
  const m = S.cache.matKibice ||= latka(new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: S.noc ? .24 : .04, alphaTest: .42, side: THREE.DoubleSide, roughness: .9, envMapIntensity: .4 }),
    'kibice' + S.noc, { czas: S.czas }, 'uniform float czas; attribute float kaf;\n',
    `float kk = floor(kaf + .5), faza = instanceMatrix[3].x * 2.3 + instanceMatrix[3].z * 1.7 + kk;
    float skok = max(0.0, sin(czas * (4.0 + mod(kk, 3.0)) + faza)) * step(0.6, sin(czas * .7 + faza * .37));
    transformed.y += skok * .1;
    transformed.x += sin(czas * 2.2 + faza) * .025 * uv.y + step(23.5, kk) * sin(czas * 6.0 + uv.y * 9.0 + faza) * .08 * smoothstep(.65, 1.0, uv.y);
    vec2 komorka = (uv + vec2(mod(kk, 8.0), 3.0 - floor(kk / 8.0))) * vec2(.125, .25);
    vMapUv = komorka; vEmissiveMapUv = komorka;`);
  const g = new THREE.PlaneGeometry(.96, 1.92); g.translate(0, .96, 0);
  g.setAttribute('normal', new THREE.Float32BufferAttribute([0, .5, .87, 0, .5, .87, 0, .5, .87, 0, .5, .87], 3));
  g.setAttribute('kaf', new THREE.InstancedBufferAttribute(Float32Array.from(lista, () => S.r() < .9 ? S.r() * 24 | 0 : 24 + (S.r() * 8 | 0)), 1));
  for (const e of lista) { e.s = .92 + S.r() * .14; e.ry ??= 0; }
  instancje(S.grupa, g, m, lista, { nazwa: 'kibice' });
  return S.grupa.children[S.grupa.children.length - 1];
}

/* ---------- fałszywe odbicia świateł w mokrej jezdni ---------- */
const SZUM = `float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }`;
// lista: [{x, y (wysokość światła), z, kol:[r,g,b], sz (szerokość smugi), g (poziom jezdni)}]
export function odbicia(S, lista) {
  if (!S.noc || S.jakosc === 0 || !lista.length) return;
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const at = (n, k, f) => g.setAttribute(n, new THREE.InstancedBufferAttribute(Float32Array.from(lista.flatMap(f)), k));
  at('aPos', 4, l => [l.x, l.y, l.z, l.g || 0]); at('aKol', 4, l => [...l.kol, l.sz || .7]);
  g.instanceCount = lista.length;
  const m = new THREE.ShaderMaterial({
    uniforms: { sila: { value: S.deszcz ? 1.3 : .85 }, czas: S.czas }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
    vertexShader: `attribute vec4 aPos, aKol; varying vec2 vQ; varying vec3 vK; varying vec3 vW;
    void main(){
      float hc=max(cameraPosition.y-aPos.w,.4), hl=max(aPos.y-aPos.w,.4);
      vec2 d=aPos.xz-cameraPosition.xz; float dl=length(d); vec2 kier=d/max(dl,.01), bok=vec2(-kier.y,kier.x);
      float t=hc/(hc+hl); vec2 P=cameraPosition.xz+d*t;
      float len=clamp(dl*t*.55+1.2,1.6,17.), wid=aKol.w*(.6+dl*.006);
      vec2 w=P+bok*position.x*wid+kier*position.y*len - kier*len*.15;
      vQ=position.xy; vW=vec3(w.x,aPos.w+.025,w.y);
      vK=aKol.rgb*(1.-smoothstep(60.,170.,dl))*(1.-smoothstep(9.,30.,hc))*smoothstep(1.5,5.,dl);
      gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);
    }`,
    fragmentShader: `uniform float sila, czas; varying vec2 vQ; varying vec3 vK; varying vec3 vW; ${SZUM}
    void main(){
      float a=pow(max(0.,1.-vQ.x*vQ.x),2.)*pow(max(0.,1.-vQ.y*vQ.y),1.4);
      float kal=smoothstep(.34,.72,n(vW.xz*.23)*.65+n(vW.xz*.9)*.35);
      float zm=n(vec2(vW.x*3.1,vW.z*3.1)+vec2(0.,czas*.6))*.6+n(vW.xz*11.)*.4;
      a*=(.12+1.05*kal)*(.4+.95*zm);
      gl_FragColor=vec4(vK*a*sila,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 2; mesh.name = 'odbicia'; S.grupa.add(mesh);
}

/* ---------- para ze studzienek ---------- */
export function para(S, miejsca) {
  if (S.jakosc === 0 || !miejsca.length) return;
  const N = 9, g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const d = [];
  for (const [x, z] of miejsca) for (let i = 0; i < N; i++) d.push(x, z, (i + S.r() * .6) / N, S.r());
  g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(d), 4));
  g.instanceCount = d.length / 4;
  const m = new THREE.ShaderMaterial({
    uniforms: { czas: S.czas, kol: { value: new THREE.Color(S.noc ? 0x9a8a80 : 0xe0e0e4) }, sila: { value: S.noc ? .08 : .06 } }, transparent: true, depthWrite: false,
    vertexShader: `attribute vec4 aP; uniform float czas; varying vec2 vQ; varying float vA, vS;
    void main(){
      float t=fract(czas*.22+aP.z);
      vec3 w=vec3(aP.x+sin(t*5.+aP.w*9.)*.35*t+t*.5, .1+t*3.2, aP.y+cos(t*4.+aP.w*7.)*.3*t);
      vec4 mv=viewMatrix*vec4(w,1.); mv.xy+=position.xy*(.28+t*1.15);
      vQ=position.xy; vS=aP.w*20.; vA=sin(t*3.1416)*(1.-t*.4)*smoothstep(1.,5.,-mv.z)*(1.-smoothstep(60.,120.,-mv.z));
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `uniform vec3 kol; uniform float sila, czas; varying vec2 vQ; varying float vA, vS; ${SZUM}
    void main(){
      float a=max(0.,1.-dot(vQ,vQ)); a*=a*(.4+n(vQ*2.5+vS)*.9);
      gl_FragColor=vec4(kol,a*vA*sila);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.name = 'para'; S.grupa.add(mesh);
}

/* ---------- gładkie wzgórza w tle ---------- */
export function wzgorza(S, lista) { // [{x, z, r, h, y}]
  const czesci = lista.map(({ x, z, r, h, y = -3 }) => {
    const g = new THREE.SphereGeometry(1, S.jakosc ? 20 : 10, S.jakosc ? 7 : 4, 0, Math.PI * 2, 0, Math.PI / 2), p = g.attributes.position, f = S.r() * 9;
    const c = new Float32Array(p.count * 3), uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      const a = Math.atan2(p.getZ(i), p.getX(i)), q = 1 + .16 * Math.sin(a * 3 + f) + .09 * Math.sin(a * 5 - f * 2);
      const yy = Math.pow(p.getY(i), 1.6);
      p.setXYZ(i, p.getX(i) * r * q, yy * h * (.9 + .12 * Math.sin(a * 2 + f)), p.getZ(i) * r * q);
      const j = .6 + .25 * yy + .1 * Math.sin(a * 7 + f * 3 + yy * 9);
      c.set([j * .88, j * .96, j], i * 3);
      uv.setXY(i, p.getX(i) / 40, p.getZ(i) / 40);
    }
    g.computeVertexNormals(); g.translate(x, y, z);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    return g;
  });
  const m = new THREE.Mesh(scal(czesci), S.M.trawa); m.name = 'wzgorza'; S.grupa.add(m);
}
