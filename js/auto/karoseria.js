// Karoseria: siatka z przekrojów wzdłuż profilu, cięta funkcjami odległości na panele, szyby i lampy.
import * as THREE from 'three';
import { AUTA } from '../dane.js';
import { KSZT } from './ksztalty.js';
import { Zlep, M, mat } from './zlep.js';

const F = 9; // pola wierzchołka: x(bok) y z(auto) X(od przodu) u(łuk profilu) e(odległość od krawędzi dachu) nx ny nz
const lerp = (a, b, t) => a + (b - a) * t, kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lin = (P, x) => { if (x <= P[0][0]) return P[0][1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0] || 1)); return P.at(-1)[1]; };
const gladka = (P, x, r = .18) => (lin(P, x - r) + 2 * lin(P, x) + lin(P, x + r)) / 4;
/* odległość do wielokąta, dodatnia w środku */
function wiel(P, x, y) {
  let d = 1e9, s = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [ax, ay] = P[i], [bx, by] = P[j], ex = bx - ax, ey = by - ay, wx = x - ax, wy = y - ay, t = kl((wx * ex + wy * ey) / (ex * ex + ey * ey)); d = Math.min(d, Math.hypot(wx - ex * t, wy - ey * t)); if ((ay > y) !== (by > y) && x < ex * (y - ay) / ey + ax) s = !s;
  } return s ? d : -d;
}
const smin = (a, b, k = .03) => { const h = kl(.5 + .5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };

function profil(P, krok) {
  const Q = []; const n = P.length;
  for (let i = 0; i < n; i++) {
    const [x, y, r = 0] = P[i]; if (!i || i === n - 1 || !r) { Q.push([x, y]); continue; }
    const a = P[i - 1], b = P[i + 1], la = Math.hypot(a[0] - x, a[1] - y), lb = Math.hypot(b[0] - x, b[1] - y), ra = Math.min(r, la * .48), rb = Math.min(r, lb * .48);
    const p0 = [x + (a[0] - x) * ra / la, y + (a[1] - y) * ra / la], p2 = [x + (b[0] - x) * rb / lb, y + (b[1] - y) * rb / lb], k = Math.max(3, Math.ceil((ra + rb) / krok) + 1);
    for (let j = 0; j <= k; j++) { const t = j / k; Q.push([(1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * x + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * y + t * t * p2[1]]); }
  }
  const S = [[...Q[0], 0]]; let u = 0;
  for (let i = 1; i < Q.length; i++) { const d = Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); if (d < 1e-5) continue; const k = Math.max(1, Math.ceil(d / krok)); for (let j = 1; j <= k; j++) S.push([lerp(Q[i - 1][0], Q[i][0], j / k), lerp(Q[i - 1][1], Q[i][1], j / k), u + d * j / k]); u += d; }
  const zn = {}; for (const p of P) if (p[3]) { let b = 0, m = 9; S.forEach((s, i) => { const d = Math.hypot(s[0] - p[0], s[1] - p[1]); if (d < m) { m = d; b = i; } }); zn[p[3]] = S[b][2]; }
  return { S, zn };
}

const pamiec = new Map();
/* zwraca {szkielet, panele:{nazwa:{nieprz,szyba,oś}}, szyby, opis} – geometrie w układzie auta */
export function karoseria(typ, lod = 0) {
  const klucz = typ + lod; if (pamiec.has(klucz)) return pamiec.get(klucz);
  const A = AUTA[typ], k = KSZT[typ], w2 = A.W / 2, L = A.L, z0 = A.fo + A.wb / 2, aF = A.fo, aR = A.fo + A.wb, R = A.R, ra = R * 1.1 + .035;
  const krok = [.021, .036, .075][lod], nB = [25, 14, 7][lod], nC = [14, 8, 4][lod], nD = [9, 6, 3][lod], nE = [22, 12, 6][lod];
  const { S, zn } = profil(k.p, krok);
  const pol = X => { const f = (x, l, w) => { const t = kl(x / l); return w + (1 - w) * Math.sqrt(1 - (1 - t) ** 2.3); }; return w2 * Math.min(f(X + .004, k.lf, k.wf), f(L - X + .004, k.lr, k.wr)); };
  const dol = X => k.gc + .1 * kl(1 - X / .28) ** 2 + .13 * kl(1 - (L - X) / .55) ** 1.6;
  const pas = X => gladka(k.b, X);
  const bok = (X, y) => { // półszerokość na wysokości y
    const w = pol(X), y0 = dol(X), yb = pas(X), t = (Math.min(y, yb) - y0) / (yb - y0); let z = w * (t < .42 ? 1 - .075 * (1 - t / .42) ** 2 : 1 - k.sh * ((t - .42) / .58) ** 2);
    if (y > yb) z -= .014 * kl((y - yb) / .02) + k.lean * (y - yb) + .12 * (y - yb) ** 2;
    z += .007 * Math.exp(-(((y - yb + .13) / .035) ** 2)) * kl(X * 2 - .6) * kl((L - X) * 2 - .5);
    const wyb = (ax, a) => a * Math.exp(-(((Math.hypot(X - ax, y - R) - ra) / .1) ** 2)) * (y < yb ? 1 : 0); return z + wyb(aF, k.fl[0]) + wyb(aR, k.fl[1]);
  };
  const V = []; const wst = (x, y, X, u, e) => { const w = pol(X), q = (x / w) ** 2, Xg = X + k.bowF * q * Math.exp(-((X / .42) ** 1.6)) - k.bowR * q * Math.exp(-(((L - X) / .4) ** 1.6)); V.push(x, y, z0 - Xg, X, u, e, 0, 0, 0); return V.length / F - 1; };
  let T = []; const kroki = [];
  const przekroj = (X, yt, u) => {
    const y0 = Math.min(dol(X), yt - .01), yb = pas(X), Q = [], kor = z => .036 * (z / w2) ** 2; let yc = yt, zc = bok(X, yc); for (let i = 0; i < 3; i++) { yc = yt - kor(zc); zc = bok(X, yc); }
    const wys = kl((yt - yb) / .3), r = Math.min(lerp(.05, k.rc, wys), (yc - y0) * .45), yk = Math.max(Math.min(yb, yc - r), y0 + .002), e = y => -(yc - y);
    const zd = bok(X, y0 + .001); Q.push([0, y0, -1], [zd * .6, y0, -1], [zd - .035, y0, -1]);
    for (let i = 0; i < nB; i++) { const y = lerp(y0 + .02, yk, i / (nB - 1)); Q.push([bok(X, Math.min(y, yk)), Math.min(y, yk), e(y)]); }
    for (let i = 1; i <= nC; i++) { const y = lerp(yk, Math.max(yk, yc - r), i / nC); Q.push([bok(X, y), y, e(y)]); }
    const a = [bok(X, yc - r), yc - r], c = [zc - r, yt - kor(zc - r)]; for (let i = 1; i <= nD; i++) { const t = i / nD; Q.push([(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * zc + t * t * c[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * yc + t * t * c[1], lerp(-r, r, t)]); }
    for (let i = 1; i <= nE; i++) { const z = (zc - r) * (1 - i / nE); Q.push([z, yt - kor(z), zc - z]); } return Q;
  };
  S.forEach(([X, y, u]) => { const Q = przekroj(X, y, u), w = []; for (let i = 0; i < Q.length; i++) w.push(wst(Q[i][0], Q[i][1], X, u, Q[i][2])); for (let i = Q.length - 2; i >= 0; i--) w.push(wst(-Q[i][0], Q[i][1], X, u, Q[i][2])); kroki.push(w); });
  for (let i = 1; i < kroki.length; i++) for (let j = 1; j < kroki[i].length; j++) { const a = kroki[i - 1][j - 1], b = kroki[i - 1][j], c = kroki[i][j], d = kroki[i][j - 1]; T.push(a, d, b, b, d, c); }
  // zaślepki przodu i tyłu
  for (const [X, yt, u, s] of [[...S[0], 1], [...S.at(-1), -1]]) {
    const ny = [10, 6, 3][lod], nx = [60, 32, 14][lod], y0 = dol(X), g = []; for (let i = 0; i <= ny; i++) { const w = []; for (let j = 0; j <= nx; j++) { const t = j / nx * 2 - 1, y = lerp(y0, yt - .036 * t * t, i / ny); w.push(wst(t * bok(X, y), y, X, u, .3)); } g.push(w); }
    for (let i = 1; i <= ny; i++) for (let j = 1; j <= nx; j++) { const a = g[i - 1][j - 1], b = g[i - 1][j], c = g[i][j], d = g[i][j - 1]; s > 0 ? T.push(a, b, c, a, c, d) : T.push(a, c, b, a, d, c); }
  }
  // normalne ze wspólnych położeń
  { const mapa = new Map(), id = i => { const q = `${Math.round(V[i * F] * 2e3)},${Math.round(V[i * F + 1] * 2e3)},${Math.round(V[i * F + 2] * 2e3)}`; let a = mapa.get(q); if (!a) mapa.set(q, a = [0, 0, 0]); return a; }, W = []; for (let i = 0; i < V.length / F; i++) W.push(id(i));
    for (let i = 0; i < T.length; i += 3) { const [a, b, c] = [T[i] * F, T[i + 1] * F, T[i + 2] * F], ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2], n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; for (const q of [T[i], T[i + 1], T[i + 2]]) for (let d = 0; d < 3; d++) W[q][d] += n[d]; }
    W.forEach((n, i) => { const l = Math.hypot(...n) || 1; for (let d = 0; d < 3; d++) V[i * F + 6 + d] = n[d] / l; }); }
  // --- cięcie ---
  const tnij = (tr, f) => {
    const c = new Map(), g = i => { let v = c.get(i); if (v === undefined) { const o = i * F; v = f({ x: V[o], y: V[o + 1], X: V[o + 3], u: V[o + 4], e: V[o + 5], nx: V[o + 6], ny: V[o + 7], az: Math.abs(V[o]) }); if (Math.abs(v) < 1e-6) v = 1e-6; c.set(i, v); } return v; };
    const kr = new Map(), sr = (a, b) => { const q = a < b ? a * 4e6 + b : b * 4e6 + a; let i = kr.get(q); if (i === undefined) { const va = g(a), t = va / (va - g(b)); for (let d = 0; d < F; d++) V.push(lerp(V[a * F + d], V[b * F + d], t)); i = V.length / F - 1; kr.set(q, i); } return i; };
    const w = [], z = [];
    for (let i = 0; i < tr.length; i += 3) {
      const a = tr[i], b = tr[i + 1], d = tr[i + 2], s = (g(a) > 0) + (g(b) > 0) + (g(d) > 0); if (s === 3) { w.push(a, b, d); continue; } if (!s) { z.push(a, b, d); continue; }
      let p = [a, b, d]; while ((g(p[0]) > 0) === (s === 2) || (g(p[1]) > 0) !== (g(p[2]) > 0)) p = [p[1], p[2], p[0]];
      const q = sr(p[0], p[1]), r = sr(p[0], p[2]), J = s === 1 ? w : z, D = s === 1 ? z : w; J.push(p[0], q, r); D.push(q, p[1], p[2], q, p[2], r);
    } return [w, z];
  };
  const dod = (Z, tr, m, wciec = 0) => { const mm = new Map(), b0 = Z.p.length / 3; let n = 0; for (const i of tr) { let q = mm.get(i); if (q === undefined) { q = b0 + n++; mm.set(i, q); const o = i * F; Z.p.push(V[o] - V[o + 6] * wciec, V[o + 1] - V[o + 7] * wciec, V[o + 2] - V[o + 8] * wciec); Z.n.push(V[o + 6], V[o + 7], V[o + 8]); Z.mt(m); } Z.i.push(q); } };
  const kad = new Zlep(), szyby = new Zlep(), klosz = new Zlep(), gl = lod > 1 ? 0 : 1, panele = {}, G = lod > 1 ? .007 : .004, wyt = (tr, f) => { const [w, r] = tnij(tr, f), [c, s] = tnij(w, v => f(v) - G); dod(kad, s, M.szpara, .012); return [c, r]; };
  [, T] = tnij(T, v => v.az > w2 * .42 || v.y < k.gc + .05 ? Math.max(ra - Math.hypot(v.X - aF, v.y - R), ra - Math.hypot(v.X - aR, v.y - R)) : -1);
  const szybki = (tr, Z) => { // tylna szyba i boczne w podanym kawałku
    let s; const rama = v => { const yb = pas(v.X), [xd, xg] = k.szT, xt = lerp(xd, xg, kl((v.y - yb) / .42)); return smin(smin(-v.e - .058, v.y - yb - .022), xt - v.X, .05); }, zas = v => v.X > zn.h1 * 0 + k.p.find(q => q[3] === 'h1')[0] + .12 && v.e < 0;
    const slupki = [k.d[1], k.slup, ...(k.slupy || [])].filter(x => x < k.szT[0] - .1), f = v => { if (!zas(v)) return -.02; let d = rama(v); for (const x of slupki) d = Math.min(d, Math.abs(v.X - x + (v.y - pas(v.X)) * .06) - .032); return d; };
    let [sz, r] = tnij(tr, f), ramka; [ramka, r] = tnij(r, v => zas(v) ? rama(v) + .016 : -1); dod(Z.n1, ramka, M.polysk, .001); dod(Z.sz, sz, M.polysk, .004); return r; };
  const P = (nazwa, tr, o = {}) => { const q = { n1: new Zlep(), sz: new Zlep() }; if (o.szyby) tr = szybki(tr, q); if (o.reszta) tr = o.reszta(tr, q); dod(q.n1, tr, o.m || M.lak); if (o.dodaj) o.dodaj(q); panele[nazwa] = { geo: q.n1.geo(), szyba: q.sz.geo(), os: o.os }; };
  const listwa = tr => { if (!k.listwa) return [tr, []]; const [y, h] = k.listwa, m = k.chrom ? M.chrom : M.plast; const [w, r] = tnij(tr, v => v.az > w2 * .8 ? h / 2 - Math.abs(v.y - y) : -1); return [r, w, m]; };
  const zListwa = (tr, q) => { const [r, w, m] = listwa(tr); dod(q.n1, w, m || M.plast, -.007); return r; };
  // lampy
  const lampy = (Z, tyl) => {
    const l = tyl ? k.tyl : k.lampa; let w; [w, T] = wyt(T, v => (tyl ? L - v.X : v.X) < l.X + .0 ? Math.min(wiel(l.p, v.az, v.y), l.X - (tyl ? L - v.X : v.X)) : -.02); if (!w.length) return; if (gl) dod(klosz, w, M.polysk);
    const srodek = (x, y, r, sg) => { let n = 0, q = [0, 0, 0, 0, 0, 0]; for (const i of w) { const o = i * F; if (V[o] * sg > 0 && Math.hypot(V[o] * sg - x, V[o + 1] - y) < r) { n++; for (let d = 0; d < 3; d++) { q[d] += V[o + d]; q[d + 3] += V[o + 6 + d]; } } } return n ? q.map(v => v / n) : null; };
    if (!tyl) { const cx = l.k; if (l.kier) { let [a, b] = tnij(w, v => v.x); dod(Z, a, M.kierL); dod(Z, b, M.kierP); return; }
      let [sw, r] = tnij(w, v => Math.max(-1, ...cx.map(([x, y, r]) => r - Math.hypot(v.az - x, v.y - y)))); const [ob, r2] = tnij(r, v => Math.max(-1, ...cx.map(([x, y, r]) => r + .011 - Math.hypot(v.az - x, v.y - y)))); if (gl) { dod(Z, sw, M.czern, .06); dod(Z, ob, M.chrom, .035); for (const [x, y, r] of cx) for (const sg of [1, -1]) { const c = srodek(x, y, r, sg); if (!c) continue; const zz = c[2] - .034 * Math.max(.5, c[5]); Z.add(new THREE.TorusGeometry(r * .93, r * .1, 10, 34), M.chrom, [sg * x, y, zz], [0, 0, 0]); Z.add(new THREE.SphereGeometry(r, 26, 14, 0, 6.2832, 0, 1.45).rotateX(-1.5708), M.chrom, [sg * x, y, zz - .012], null, [.9, .9, .55]); Z.kula(M.swP, r * .5, [sg * x, y, zz - .012], [1, 1, .62], 18); } } else { dod(Z, sw, M.swP); dod(Z, ob, M.chrom); }
      const xk = Math.max(...l.p.map(q => q[0])) - .17; let [ki, res] = tnij(r2, v => v.az - xk); let [a, b] = tnij(ki, v => v.x); dod(Z, a, l.pom ? M.kierL : M.kJL, .02 * gl); dod(Z, b, l.pom ? M.kierP : M.kJP, .02 * gl); dod(Z, res, M.soczewka, .035 * gl);
    } else {
      if (l.kola) { const [c, r] = tnij(w, v => Math.max(-1, ...l.kola.map(([x, y, r]) => r - Math.hypot(v.az - x, v.y - y)))); const [s, o] = tnij(c, v => Math.max(...l.kola.map(([x, y, r]) => r * .45 - Math.hypot(v.az - x, v.y - y)))); dod(Z, o, M.swT, .012 * gl); let [a, b] = tnij(s, v => v.x); dod(Z, a, M.kierL, .004); dod(Z, b, M.kierP, .004); dod(Z, r, M.soczewka, .025 * gl); return; }
      const y0 = Math.min(...l.p.map(q => q[1])), y1 = Math.max(...l.p.map(q => q[1])), h = y1 - y0; let [d, r] = tnij(w, v => y0 + h * .24 - v.y); let [ki, cz] = tnij(r, v => y0 + h * .46 - v.y), [a, b] = tnij(ki, v => v.x); const zebra = (t, m) => { dod(Z, t, m, .012 * gl); }; zebra(d, M.swW); zebra(a, M.kierL); zebra(b, M.kierP); zebra(cz, M.swT);
    } };
  const xh1 = k.p.find(q => q[3] === 'h1')[0], sP = new Zlep();
  if (k.popup) { /* chowane lampy: klapki dodaje auto3d */ }
  lampy(kad, false); lampy(kad, true);
  if (k.korektor) { let w; [w, T] = wyt(T, v => v.X < .4 ? wiel(k.korektor, v.az, v.y) : -.02); dod(kad, w, M.kor); }
  // przednia i tylna szyba
  { let s, r; [s, T] = tnij(T, v => smin(smin(v.u - zn.h1 - .035, zn.w1 - .035 - v.u), v.e - .075)); dod(szyby, s, M.polysk, .003); [r, T] = tnij(T, v => Math.min(v.u - zn.h1 - .015, zn.w1 - .018 - v.u, v.e - .055)); dod(kad, r, M.polysk, .001); }
  // zderzaki
  const zcz = k.czarne === true, mz = k.chrom && !k.zdl ? M.chrom : zcz ? M.plast : M.lak; let c;
  const kratka = (tr, q) => { for (const [lista, mm] of [[k.grill, k.chrom ? M.chrom : M.siatka], [k.wlot, M.siatka]]) for (const g of lista) { const gr = g.map(p => p[0] === 0 ? [-.02, p[1]] : p); let w; [w, tr] = tnij(tr, v => v.X < .42 ? wiel(gr, v.az, v.y) : -1); const [zeb, dz] = tnij(w, v => Math.sin(v.y * 6.283 / .032) + .25); dod(q.n1, zeb, mm, .008); dod(q.n1, dz, M.czern, .035); } return tr; };
  const cienki = y => v => k.cienkie ? Math.min(.055 - Math.abs(v.y - y), .5 - (v.X < 1 ? v.X : L - v.X)) : y - v.y;
  [c, T] = wyt(T, v => v.X < aF ? Math.min(aF - ra - .012 - v.X, cienki(k.zd[0])(v)) : -1);
  P('zderzakP', c, { m: mz, reszta: (tr, q) => { tr = kratka(tr, q); if (k.czarne === 'dol' || k.listwa && !k.chrom && !zcz) { let w;[w, tr] = tnij(tr, v => .028 - Math.abs(v.y - k.zd[0] + .1)); dod(q.n1, w, M.plast, -.008); } return tr; }, os: [0, k.zd[0] - .1, z0 - .1] });
  [c, T] = wyt(T, v => v.X > aR ? Math.min(v.X - aR - ra - .012, cienki(k.zd[1])(v)) : -1);
  P('zderzakT', c, { m: mz, reszta: (tr, q) => { if (!k.chrom && !zcz && k.listwa) { let w;[w, tr] = tnij(tr, v => .028 - Math.abs(v.y - k.zd[1] + .1)); dod(q.n1, w, M.plast, -.008); } return tr; }, os: [0, k.zd[1] - .1, z0 - L + .1] });
  { const q = { n1: kad }; T = kratka(T, q); }
  // skrzynia pickupa albo platforma lawety; tylna burta jest częścią klapy
  const pk = k.paka, xK = L - .1, wp = w2 * .965, burta = pk && !pk.laweta ? M.lak : M.stal;
  const tylPaki = Z => { if (pk.laweta) { for (const s of [-1, 1]) { Z.obl(M.alu, .42, 1.15, .05, [s * wp * .55, pk.y + .56, z0 - xK], [.12, 0, 0], .015, 2); for (let i = 0; i < 7; i++) Z.box(M.stal, .4, .025, .03, [s * wp * .55, pk.y + .12 + i * .15, z0 - xK - .05 + i * .018 + .02], [.12, 0, 0]); } } else { Z.obl(burta, wp * 2 - .1, pk.h, .05, [0, pk.y + pk.h / 2 + .02, z0 - xK], null, .016, 3); Z.obl(M.plast, .2, .05, .02, [0, pk.y + pk.h * .78, z0 - xK - .03], null, .008, 2); } };
  if (pk) {
    const dl = xK - pk.x, zs = z0 - (pk.x + xK) / 2, y = pk.y + pk.h / 2 + .02;
    for (const s of [-1, 1]) { kad.obl(burta, pk.laweta ? .06 : .055, pk.h, dl, [s * (wp - .03), y, zs], null, .018, 3); if (!pk.laweta) kad.obl(M.plast, .075, .025, dl, [s * (wp - .03), pk.y + pk.h + .03, zs], null, .01, 2); }
    if (pk.laweta) { for (const s of [-1, 1]) { kad.box(M.alu, .52, .03, dl, [s * wp * .55, pk.y + .035, zs - .0]); for (let i = 0; i < 24; i++) kad.box(M.stal, .48, .02, .025, [s * wp * .55, pk.y + .055, z0 - pk.x - .1 - i * (dl - .2) / 23]); }
      kad.box(M.czern, .5, .3, .3, [0, pk.y + .2, z0 - pk.x - .2]); kad.cyl(M.stal, .1, .1, .36, [0, pk.y + .3, z0 - pk.x - .22], [0, 0, 1.571], 20); for (const s of [-1, 1]) kad.obl(M.stal, .07, 1.2, .07, [s * (wp - .12), pk.y + .6, z0 - pk.x - .02], null, .02, 2); kad.obl(M.stal, wp * 2 - .2, .07, .07, [0, pk.y + 1.2, z0 - pk.x - .02], null, .02, 2);
      const yd = S.find(q => q[0] >= 2.05)[1]; kad.obl(M.czern, 1.3, .05, .2, [0, yd + .03, z0 - 2.05], null, .02, 2); for (const s of [-1, 1]) kad.obl(M.kierL, .34, .11, .19, [s * .44, yd + .1, z0 - 2.05], null, .035, 4); }
    else { kad.obl(burta, wp * 2 - .1, pk.h, .05, [0, y, z0 - pk.x], null, .016, 3); for (let i = -4; i <= 4; i++) kad.box(M.plast, .06, .012, dl, [i * wp * .2, pk.y + .03, zs]); }
  }
  // maska, klapa
  [c, T] = wyt(T, v => smin(smin(v.u - zn.h0 - .004, zn.h1 - .012 - v.u), v.e - .035)); P('maska', c, { os: [0, k.p.find(q => q[3] === 'h1')[1] - .01, z0 - xh1] });
  const hatch = k.klapa !== 'deck', uK = hatch ? zn.r1 : zn.k0 !== undefined ? zn.k0 - .05 : zn.s1 + .03, pK = k.p.find(q => q[3] === (hatch ? 'r1' : zn.k0 !== undefined ? 'k0' : 's1')), tylSz = (tr, q) => { const [s, r] = tnij(tr, v => smin(smin(v.u - zn.r1 - .05, zn.s1 - .02 - v.u), v.e - .085)); const [ra2, r2] = tnij(r, v => Math.min(v.u - zn.r1 - .03, zn.s1 - .002 - v.u, v.e - .065)); dod(q.sz || szyby, s, M.polysk, .003); dod(q.n1, ra2, M.polysk, .001); return r2; };
  if (!hatch) T = tylSz(T, { n1: kad, sz: szyby });
  [c, T] = wyt(T, v => v.X > L * .6 ? smin(smin(v.u - uK - .006, zn.k1 + .02 - v.u), Math.min(v.e - .045, w2 * .86 - v.az + (v.u < zn.s1 ? 1 : 0))) : -1); P('klapa', c, { reszta: hatch ? tylSz : null, dodaj: k.paka ? q => tylPaki(q.n1) : k.zapas ? q => { const R1 = R * .94, X = L + .03; q.n1.cyl(M.guma, R1, R1, .2, [.04, .98, z0 - X - .08], [1.571, 0, 0], 32); q.n1.cyl(M.stal, R1 * .56, R1 * .5, .03, [.04, .98, z0 - X - .19], [1.571, 0, 0], 24); q.n1.cyl(M.czern, R1 * .2, R1 * .2, .03, [.04, .98, z0 - X - .205], [1.571, 0, 0], 18); } : null, os: [0, pK[1], z0 - pK[0]] });
  // drzwi i błotniki
  const [dA, dB, dC] = k.d, dwoje = dB === dC, prog = k.gc + .085;
  for (const [s, zn1] of [[1, 'L'], [-1, 'P']]) {
    const dr = (x0, x1, tyl) => v => { if (v.x * s < 0 || v.e > 0) return -.02; let d = smin(smin(v.X - x0, x1 - v.X), smin(v.y - prog, -v.e - .02)); if (tyl) d = smin(d, Math.hypot(v.X - aR, v.y - R) - ra - .03); return d; };
    const uch = x => q => { const y = pas(x) - .1, z = s * (bok(x, y) + .012); q.n1.obl(k.czarne || k.listwa && !k.chrom ? M.plast : M.lak, .026, .03, .16, [z, y, z0 - x], null, .012, 3); };
    [c, T] = wyt(T, dr(dA, dB, false)); P('drzwi' + zn1 + 'P', c, { szyby: true, reszta: zListwa, os: [s * w2 * .95, .6, z0 - dA], dodaj: q => { uch(dB - .15)(q);
      const xl = dA + .17, yl = pas(xl) + .075, zl = s * (bok(xl, yl) + .1), ml = zcz || k.czarne ? M.plast : M.lak; q.n1.obl(ml, .19, .125, .1, [zl, yl, z0 - xl], [0, s * .18, 0], .048, 6); q.n1.box(M.plast, .1, .03, .05, [zl - s * .08, yl - .03, z0 - xl]); q.n1.obl(M.chrom, .155, .092, .008, [zl, yl, z0 - xl - .047], [0, s * .18, 0], .004, 2); } });
    if (!dwoje) { [c, T] = wyt(T, dr(dB, dC, true)); P('drzwi' + zn1 + 'T', c, { szyby: true, reszta: zListwa, os: [s * w2 * .95, .6, z0 - dB], dodaj: uch(dC - .17) }); }
    [c, T] = wyt(T, v => v.x * s > 0 && v.X < dA + .1 ? Math.min(dA - v.X - .001, v.y - prog + .03, .034 - v.e, w2 + 1) : -.02); P('blotnik' + zn1, c, { reszta: zListwa, os: [s * w2, .7, z0 - aF] });
  }
  // reszta: słupki, dach, progi, tył
  { const q = { n1: kad, sz: szyby }; T = szybki(T, q); T = zListwa(T, q); let d; [d, T] = tnij(T, v => k.gc + .012 - v.y); dod(kad, d, M.czern); dod(kad, T, M.lak); }
  const wyn = { kad, kloszG: klosz.geo(), szybyG: szyby.geo(), panele, opis: { k, A, z0, zn, pas, bok, pol, L, w2, ra, xh1, S } }; pamiec.set(klucz, wyn); return wyn;
}
