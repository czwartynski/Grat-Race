// Modele rzeczy ze złomowiska. grat(k) -> Group (stoi na y=0), ozdob(auto3d, lista) mocuje dziwadła na aucie.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const m_ = (color, roughness = .6, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
let MT = null; export const mat = n => (MT ||= { biel: m_('#d9dcd8', .45), brud: m_('#a39a88', .8), rdza: m_('#74452b', .92, .25), stal: m_('#8c9499', .38, .8), ciemny: m_('#23272a', .7), szklo: m_('#1c2930', .1, .5), czer: m_('#a82a26', .45), nieb: m_('#2e5f8a', .5), ziel: m_('#3f7040', .7), skora: m_('#d9a583', .7), roz: m_('#d98a94', .55), mos: m_('#b48a3c', .28, .9), drew: m_('#80603d', .8), kosc: m_('#c4b190', .75), guma: m_('#1b1c1e', .92), lustro: m_('#e8edf0', .08, 1), pom: m_('#e0681a', .5) })[n];
export class Klocki {
  constructor() { this.w = new Map(); }
  d(n, q, x, y, z, rx = 0, ry = 0, rz = 0) { const p = q.index ? q.toNonIndexed() : q; p.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z)); (this.w.get(n) || this.w.set(n, []).get(n)).push(p); return this; }
  b(n, w, h, d, x, y, z, r = .02, ...o) { return this.d(n, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.05, h / 2.05, d / 2.05)), x, y, z, ...o); }
  c(n, r, h, x, y, z, r2 = r, ...o) { return this.d(n, new THREE.CylinderGeometry(r2, r, h, 22), x, y, z, ...o); }
  k(n, r, x, y, z, sx = 1, sy = 1, sz = 1) { const q = new THREE.SphereGeometry(r, 22, 16); q.scale(sx, sy, sz); return this.d(n, q, x, y, z); }
  t(n, R, r, x, y, z, ...o) { return this.d(n, new THREE.TorusGeometry(R, r, 10, R > .3 ? 72 : 32), x, y, z, ...o); }
  p(n, r, ...pk) { return this.d(n, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pk.map(q => new THREE.Vector3(...q))), 20, r, 8), 0, 0, 0); }
  grupa() { const G = new THREE.Group(); for (const [n, L] of this.w) { const m = new THREE.Mesh(mergeGeometries(L), typeof n === 'string' ? mat(n) : n); L.forEach(q => q.dispose()); m.castShadow = m.receiveShadow = true; G.add(m); } return G; }
}
const H = Math.PI / 2;
const MODEL = {
  pralka: b => b.b('biel', .6, .85, .58, 0, .43, 0, .04).t('stal', .17, .03, 0, .42, .295).d('szklo', new THREE.SphereGeometry(.155, 24, 10, 0, 7, 0, 1.1), 0, .42, .22, H).b('brud', .5, .1, .02, 0, .77, .29).c('ciemny', .035, .03, .18, .77, .305, .035, H),
  lodowka: b => b.b('biel', .62, 1.7, .08, 0, .85, -.27, .02).b('biel', .06, 1.7, .56, -.28, .85, 0).b('biel', .06, 1.7, .56, .28, .85, 0).b('biel', .62, .06, .6, 0, 1.68, 0).b('biel', .62, .1, .6, 0, .05, 0).b('stal', .5, .015, .46, 0, .55, 0).b('stal', .5, .015, .46, 0, 1.05, 0).b('rdza', .1, .3, .01, .2, .2, .29),
  kuchenka: b => { b.b('biel', .55, .85, .55, 0, .42, 0, .03).b('szklo', .4, .26, .02, 0, .42, .28).c('stal', .015, .44, 0, .62, .3, .015, 0, 0, H).b('ciemny', .53, .02, .53, 0, .86, 0); for (const x of [-.13, .13]) for (const z of [-.13, .13]) b.t('stal', .085, .012, x, .88, z, H); for (let i = 0; i < 4; i++) b.c('ciemny', .025, .03, -.18 + i * .12, .74, .285, .025, H); },
  trzepak: b => b.p('rdza', .03, [-.9, 0, 0], [-.9, 1.4, 0], [-.82, 1.52, 0], [.82, 1.52, 0], [.9, 1.4, 0], [.9, 0, 0]).c('rdza', .024, 1.78, 0, .95, 0, .024, 0, 0, H).c('brud', .06, .1, -.9, .03, 0).c('brud', .06, .1, .9, .03, 0),
  rury: b => { for (let i = 0; i < 6; i++) b.c(i % 3 ? 'stal' : 'rdza', .04, 1.5 + (i % 3) * .15, -.15 + (i % 3) * .12 + (i > 2 ? .05 : 0), .045 + (i > 2 ? .075 : 0), i * .02, .04, H, 0, 0); },
  wanna: b => { const q = new THREE.CapsuleGeometry(.36, .85, 10, 26); q.scale(1, 1, .9); const p = new THREE.LatheGeometry([[.2, 0], [.33, .06], [.38, .4], [.44, .43], [.42, .46], [.35, .42], [.3, .1], [.0, .07]].map(v => new THREE.Vector2(...v)), 34); p.scale(1, 1, 1.85); b.d('biel', p, 0, .1, 0); for (const x of [-.22, .22]) for (const z of [-.45, .45]) b.k('mos', .06, x, .07, z); q.dispose(); },
  alternator: b => { b.c('stal', .11, .16, 0, .12, 0, .11, H).c('ciemny', .07, .05, 0, .12, .11, .07, H).t('mos', .075, .02, 0, .12, 0); for (let i = 0; i < 8; i++) b.b('stal', .015, .02, .15, Math.cos(i * .785) * .115, .12 + Math.sin(i * .785) * .115, 0); },
  akumulator: b => b.b('ciemny', .32, .2, .19, 0, .1, 0, .015).b('czer', .32, .02, .19, 0, .205, 0).c('stal', .015, .05, -.1, .23, .04).c('stal', .015, .05, .1, .23, .04),
  amortyzatory: b => { for (const x of [-.12, .12]) { b.c('ciemny', .035, .35, x, .06, 0, .035, H).c('stal', .014, .3, x, .06, .28, .014, H); for (let i = 0; i < 7; i++) b.t('czer', .06, .01, x, .07, -.12 + i * .055); } },
  tarcze: b => { for (let i = 0; i < 3; i++) b.c(i ? 'rdza' : 'stal', .16, .025, i * .03, .02 + i * .035, 0).c('ciemny', .07, .05, i * .03, .03 + i * .035, 0); },
  chlodnica: b => b.b('stal', .65, .4, .03, 0, .23, 0, .01, -.25).b('ciemny', .05, .44, .06, -.34, .23, 0, .01, -.25).b('ciemny', .05, .44, .06, .34, .23, 0, .01, -.25),
  reflektor: b => b.d('stal', new THREE.SphereGeometry(.14, 22, 12, 0, 7, 0, H), 0, .14, 0, -H).c('szklo', .135, .02, 0, .14, .01, .135, H).t('stal', .14, .012, 0, .14, .01),
  krasnal: b => b.c('nieb', .13, .26, 0, .2, 0, .09).c('ciemny', .05, .07, -.06, .035, .03).c('ciemny', .05, .07, .06, .035, .03).k('skora', .09, 0, .41, 0).k('biel', .09, 0, .345, .045, 1, 1.2, .6).c('czer', .095, .24, 0, .58, -.01, .004).k('skora', .022, 0, .41, .09).t('ciemny', .115, .014, 0, .2, 0, H).k('skora', .035, -.14, .24, .05).k('skora', .035, .14, .24, .05),
  poroze: b => { b.d('drew', new THREE.CylinderGeometry(.14, .11, .03, 24), 0, .16, -.03, H); for (const s of [-1, 1]) { b.p('kosc', .02, [s * .03, .2, 0], [s * .18, .34, .05], [s * .34, .5, .02], [s * .36, .78, -.05]); b.p('kosc', .013, [s * .2, .36, .05], [s * .22, .48, .12], [s * .2, .58, .16]); b.p('kosc', .013, [s * .33, .5, .02], [s * .46, .6, .06], [s * .5, .72, .06]); b.p('kosc', .012, [s * .36, .64, 0], [s * .28, .74, .06], [s * .26, .84, .07]); } },
  kula: b => { const q = new THREE.IcosahedronGeometry(.19, 3); b.d('lustro', q, 0, .2, 0); b.c('stal', .02, .08, 0, .41, 0); },
  manekin: b => b.c('stal', .15, .02, 0, .01, 0).c('stal', .015, .5, 0, .26, 0).k('kosc', .16, 0, .56, 0, 1, .7, .75).k('kosc', .15, 0, .84, 0, 1.12, 1.5, .72).c('kosc', .045, .12, 0, 1.1, 0).k('kosc', .06, -.18, .98, 0, 1, 1, .9).k('kosc', .06, .18, .98, 0, 1, 1, .9),
  syrena: b => { b.c('czer', .11, .1, 0, .05, 0).c('czer', .13, .2, 0, .24, 0, .13).c('stal', .15, .03, 0, .36, 0).c('czer', .15, .02, 0, .15, 0); for (let i = 0; i < 10; i++) b.b('ciemny', .02, .13, .02, Math.cos(i * .628) * .128, .24, Math.sin(i * .628) * .128, .004); },
  swinia: b => { b.k('roz', .28, 0, .42, 0, .92, .88, 1.3).k('roz', .19, 0, .56, .34).c('roz', .075, .08, 0, .54, .54, .08, H); for (const s of [-1, 1]) { b.k('ciemny', .013, s * .03, .54, .585).k('ciemny', .02, s * .085, .63, .49).c('roz', .06, .1, s * .12, .73, .3, .004, .3, 0, -s * .4); for (const z of [-.2, .2]) b.c('roz', .065, .2, s * .14, .1, z, .075); } b.t('roz', .05, .014, 0, .5, -.38).b('biel', .24, .18, .02, 0, .36, .39, .01, .5); },
  smiglo: b => { for (const s of [-1, 1]) b.d('drew', new THREE.CapsuleGeometry(.075, .62, 6, 14).scale(1, 1, .22), s * .42, .12, 0, .3 * s, 0, H); b.c('mos', .07, .09, 0, .12, 0, .06, H).c('czer', .077, .09, -.78, .12, 0, .077, 0, 0, H); b.w.get('czer'); },
  tuba: b => b.d('mos', new THREE.LatheGeometry([[.03, 0], [.045, .25], [.07, .42], [.14, .55], [.24, .62], [.245, .63]].map(v => new THREE.Vector2(...v)), 34), 0, .16, 0).t('mos', .13, .032, .12, .22, 0).t('mos', .09, .026, .12, .22, 0).c('mos', .014, .2, .26, .42, 0),
  kaktus: b => b.c('pom', .1, .14, 0, .07, 0, .13).k('ziel', .1, 0, .38, 0, 1, 2.6, 1).p('ziel', .045, [.06, .34, 0], [.2, .36, 0], [.22, .56, 0]).p('ziel', .04, [-.06, .42, 0], [-.18, .44, 0], [-.19, .6, 0]).k('roz', .035, 0, .65, 0),
  globus: b => b.c('drew', .11, .025, 0, .015, 0).c('drew', .015, .1, 0, .07, 0).k('nieb', .15, 0, .27, 0).k('ziel', .08, .05, .31, .083, 1.1, .8, 1).k('ziel', .07, -.08, .23, .083, .8, 1.2, 1).t('mos', .17, .008, 0, .27, 0, 0, .4),
};
export function grat(k) { const b = new Klocki(); MODEL[k](b); const q = b.grupa(); q.name = k; return q; }
/* dziwadła na aucie: dach, maska, tył dachu */
export function ozdob(m, L) { const A = m.A; L.slice(0, 3).forEach((k, i) => { const q = grat(k), [y, z] = [[A.H - .02, -.15], [A.H * .66, A.L * .34], [A.H - .02, -A.L * .2]][i]; q.position.set(0, y, z); if (k === 'smiglo' && i === 1) { q.position.set(0, .45, A.L / 2 + .06); } m.nad.add(q); if (['kula', 'globus', 'smiglo'].includes(k)) q.onBeforeRender = null; }); }
