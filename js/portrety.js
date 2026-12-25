// Portrety postaci Grat Race: rendery 3D (parametryczna głowa z ramionami) na jednym małym rendererze poza ekranem.
//
// portret(wyglad, {mina, rozmiar, ziarno, tlo}) -> HTMLCanvasElement (od razu)
//   wyglad: {wasy, broda, lysy, czapka, okulary, wlosy:'#hex', kobieta, stary, ubranie, imie}
//   ubranie: 'ogrodniczki'|'skora'|'sweter'|'garnitur'|'fartuch' albo '#hex' (marynarka w tym kolorze)
//   ziarno: np. imię – ta sama wartość daje zawsze tę samą twarz; tlo: '#hex' lekko barwi grafitowe tło
//   el.mow(0..1) – usta (rysowany tylko mówiący); el.mina(nazwa); nazwy: MINY
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export { ikona } from './ikony.js';
export const IKONY_NAZWY = 'klucz kolo silnik olej pompka mlotek wycieraczka tarcza amortyzator bateria chlodnica lakier kasa gwiazda flaga mapa sklep garaz ludzie bomba dom ustawienia pelny wstecz zamek trofeum policja tasma zegar waga nitro kamera lusterko lupa gra plus minus ok nie gazeta'.split(' ');
export const MINY = ['neutral', 'radosc', 'zlosc', 'szok', 'smutek', 'chytry', 'oszolomiony'];
export const UBRANIA = ['ogrodniczki', 'skora', 'sweter', 'garnitur', 'fartuch'];

const PI = Math.PI, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function hasz(s) { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function losowanie(z) { let a = z >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const kl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const gl = (a, b, v) => { const t = kl((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const g2 = (dx, dy, rx, ry = rx) => Math.exp(-(dx * dx) / (rx * rx) - (dy * dy) / (ry * ry));
const kolor = h => new THREE.Color(h);

/* ---------- pole odległości głowy i tułowia ---------- */
const E = (c, r, k = .012) => ({ c, r, k });
const S = (a, b, r1, r2, k = .012) => ({ a, b, r1, r2, k });
function odl(p, x, y, z) {
  if (p.c) { const dx = (x - p.c[0]) / p.r[0], dy = (y - p.c[1]) / p.r[1], dz = (z - p.c[2]) / p.r[2], k0 = Math.sqrt(dx * dx + dy * dy + dz * dz), ex = dx / p.r[0], ey = dy / p.r[1], ez = dz / p.r[2], k1 = Math.sqrt(ex * ex + ey * ey + ez * ez); return k1 ? k0 * (k0 - 1) / k1 : -p.r[0]; }
  const ax = p.a[0], ay = p.a[1], az = p.a[2], bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az, t = kl(((x - ax) * bx + (y - ay) * by + (z - az) * bz) / (bx * bx + by * by + bz * bz || 1));
  const qx = x - ax - bx * t, qy = y - ay - by * t, qz = z - az - bz * t; return Math.sqrt(qx * qx + qy * qy + qz * qz) - (p.r1 + (p.r2 - p.r1) * t);
}
function pole(L, x, y, z) { let d = 1; for (const p of L) { const e = odl(p, x, y, z), k = p.k, h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } return d; }
const para = f => [f(-1), f(1)];
const GLOWA = [
  E([0, .028, -.014], [.077, .093, .096]), E([0, -.012, .012], [.064, .082, .071], .03), E([0, .05, .022], [.066, .05, .066], .02), E([0, .056, -.022], [.078, .062, .088], .03),
  ...para(s => S([s * .059, -.035, -.002], [s * .021, -.089, .055], .022, .0165, .024)), E([0, -.091, .062], [.028, .019, .019], .018), E([0, -.072, .0625], [.026, .02, .0215], .014),
  ...para(s => E([s * .043, -.014, .052], [.022, .019, .022], .022)), ...para(s => E([s * .033, -.043, .056], [.022, .026, .02], .025)),
  S([-.045, .029, .072], [.045, .029, .072], .0105, .0105, .016), S([0, .012, .08], [0, -.019, .0975], .0062, .0086, .012), E([0, -.0235, .099], [.0118, .0105, .0115], .008),
  ...para(s => E([s * .0118, -.0285, .0878], [.0085, .0068, .0082], .006)),
  E([0, -.0455, .083], [.026, .01, .012], .012), ...para(s => S([0, -.0462, .0895], [s * .021, -.052, .08], .0056, .0035, .005)),
  S([-.012, -.0588, .0855], [.012, -.0588, .0855], .0062, .0062, .006), ...para(s => S([s * .012, -.0588, .0855], [s * .022, -.053, .079], .0062, .0032, .005)),
  S([0, -.045, -.014], [0, -.2, -.02], .0465, .051, .02),
];
const OCZODOLY = para(s => E([s * .032, .012, .09], [.021, .0135, .017]));
function twarzPole(x, y, z) { let d = pole(GLOWA, x, y, z); for (const o of OCZODOLY) { const e = -odl(o, x, y, z), k = .012, h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * .25; } return d; }
const TULOW = [
  E([0, -.285, -.018], [.165, .085, .092], .04), S([-.155, -.255, -.022], [.155, -.255, -.022], .052, .052, .04), E([0, -.34, 0], [.14, .11, .1], .04),
  ...para(s => S([s * .012, -.165, -.022], [s * .11, -.232, -.024], .036, .034, .035)), ...para(s => S([s * .178, -.265, -.018], [s * .205, -.45, -.01], .055, .048, .03)),
  S([0, -.12, -.018], [0, -.21, -.018], .034, .0425, .02),
];
/* promień od zewnątrz do powierzchni */
function trafienie(f, ox, oy, oz, dx, dy, dz, R) { let t = R, poza = R; for (let i = 0; i < 60; i++) { const d = f(ox + dx * t, oy + dy * t, oz + dz * t); if (d < .0003) { if (d > -.0006) return t; for (let n = 0; n < 9; n++) { const m = (t + poza) / 2; if (f(ox + dx * m, oy + dy * m, oz + dz * m) < 0) t = m; else poza = m; } return (t + poza) / 2; } poza = t; t -= Math.max(d * .8, .0007); if (t < 0) return 0; } return t; }
const promienZ = (x, y) => -.02 + trafienie(twarzPole, x, y, -.02, 0, 0, 1, .18);
const SIATKA = new Map(), KROK = .0026;
const wezel = (i, j) => { const k = i * 1000 + j; let v = SIATKA.get(k); if (v === undefined) SIATKA.set(k, v = promienZ(i * KROK, j * KROK)); return v; };
const powZ = (x, y) => { const i = Math.floor(x / KROK), j = Math.floor(y / KROK), u = x / KROK - i, w = y / KROK - j; return (wezel(i, j) * (1 - u) + wezel(i + 1, j) * u) * (1 - w) + (wezel(i, j + 1) * (1 - u) + wezel(i + 1, j + 1) * u) * w; };

/* ---------- siatka głowy bazowej (jedna dla wszystkich; rysy to deformacje) ---------- */
const USTA_Y = -.052, USTA_W = .0232, OKO = { x: .0318, y: .0112, z: .0688, R: .0126, rx: .0128, ry: .0057 };
const zOka = (x, y, s) => { const dx = x - s * OKO.x, dy = y - OKO.y, q = OKO.R * OKO.R - dx * dx - dy * dy; return OKO.z + Math.sqrt(Math.max(q, OKO.R * OKO.R * .08)); };
let BAZA = null;
function baza() {
  if (BAZA) return BAZA;
  const rzedy = []; for (let y = -.172; y < .044;) { rzedy.push(y); y += (y > -.004 && y < .0255) ? .0023 : (y > -.066 && y < -.04) ? .0022 : (y > -.105 && y < -.004) ? .0044 : .0065; }
  let iu = 0; for (let i = 1; i < rzedy.length; i++) if (Math.abs(rzedy[i] - USTA_Y) < Math.abs(rzedy[iu] - USTA_Y)) iu = i; rzedy[iu] = USTA_Y;
  const NC = 136, NS = 22, NR = rzedy.length + NS, P = new Float32Array(NR * NC * 3 + NC * 3), Y0 = rzedy[rzedy.length - 1] + .004;
  const kat = j => { const u = j / NC * 2 - 1; return PI * (.36 * u + .64 * u * u * u); };
  for (let i = 0; i < NR; i++) for (let j = 0; j < NC; j++) {
    const a = kat(j), sa = Math.sin(a), ca = Math.cos(a), o = (i * NC + j) * 3;
    let oy, dx, dy, dz; const oz = -.014;
    if (i < rzedy.length) { oy = rzedy[i]; dx = sa; dy = 0; dz = ca; } else { const el = (i - rzedy.length) / (NS - 1) * PI / 2; oy = Y0; dx = sa * Math.cos(el); dy = Math.sin(el); dz = ca * Math.cos(el); }
    const t = trafienie(twarzPole, 0, oy, oz, dx, dy, dz, .15); P[o] = dx * t; P[o + 1] = oy + dy * t; P[o + 2] = oz + dz * t;
  }
  // kopia rzędu ust (dolna warga) i otwory oczu
  const dodatek = NR * NC; for (let j = 0; j < NC; j++) for (let k = 0; k < 3; k++) P[(dodatek + j) * 3 + k] = P[(iu * NC + j) * 3 + k];
  const N = NR * NC + NC, wOku = new Uint8Array(N), rozcieta = j => Math.abs(P[(iu * NC + j) * 3]) < USTA_W && P[(iu * NC + j) * 3 + 2] > .05;
  for (let v = 0; v < N; v++) {
    let x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; if (z < .04) continue; const s = x < 0 ? -1 : 1, cx = s * OKO.x;
    const ex = (x - cx) / OKO.rx, ry = OKO.ry * (y > OKO.y ? .9 : .84), ey = (y - OKO.y - s * (x - cx) * .08) / ry, d = Math.hypot(ex, ey);
    if (d > 2.5) continue;
    if (d < 1) { wOku[v] = 1; const q = d || 1; x = cx + (ex / q) * OKO.rx; y = OKO.y + s * (x - cx) * .08 + (d ? ey / q : 1) * ry; z = zOka(x, y, s) + .0012; }
    else { const w = kl((2.5 - d) / 1.5), zmin = zOka(x, y, s) + .0014; z += (zOka(x, y, s) + .0024 - z) * w * w * .55; if (z < zmin && d < 1.9) z = zmin; if (ey > 0) z -= .0016 * g2(d - 1.55, 0, .22); else z += .0007 * g2(d - 1.35, 0, .25); }
    P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z;
  }
  const I = [];
  for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NC; j++) {
    const k = (j + 1) % NC, a = i * NC + j, b = i * NC + k;
    let c = (i + 1) * NC + k, d = (i + 1) * NC + j;
    if (i + 1 === iu) { if (rozcieta(k)) c = dodatek + k; if (rozcieta(j)) d = dodatek + j; }
    for (const [p, q, r] of [[a, b, c], [a, c, d]]) if (!(wOku[p] && wOku[q] && wOku[r])) I.push(p, q, r);
  }
  const dol = new Uint8Array(N); for (let j = 0; j < NC; j++) dol[dodatek + j] = 1;
  return BAZA = { P, I, N, dol, NC };
}
let TBAZA = null;
function tulowBaza() {
  if (TBAZA) return TBAZA;
  const NR = 46, NC = 104, P = new Float32Array(NR * NC * 3), f = (x, y, z) => pole(TULOW, x, y, z);
  for (let i = 0; i < NR; i++) { const y = -.375 + i * (.23 / (NR - 1)); for (let j = 0; j < NC; j++) { const a = j / NC * 2 * PI, dx = Math.sin(a), dz = Math.cos(a); let t = trafienie(f, 0, y, -.018, dx, 0, dz, .32);
    // fałdy tkaniny
    const zg = g2(Math.abs(dx * t) - .14, y + .31, .05, .06); t += .0028 * zg * Math.sin(y * 210 + dx * t * 70) + .0011 * Math.sin(y * 75 + a * 9) * Math.sin(a * 5 + y * 40) * gl(-.19, -.26, y);
    const o = (i * NC + j) * 3; P[o] = dx * t; P[o + 1] = y; P[o + 2] = -.018 + dz * t; } }
  const I = []; for (let i = 0; i < NR - 1; i++) for (let j = 0; j < NC; j++) { const k = (j + 1) % NC, a = i * NC + j, b = i * NC + k, c = a + NC, d = b + NC; I.push(a, b, d, a, d, c); }
  return TBAZA = { P, I, N: NR * NC };
}
/* ucho: łagiewka z rurki, małżowina i płatek (lewe, środek w 0) */
let UCHO = null;
function ucho() {
  if (UCHO) return UCHO;
  const czesci = [new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(.001, -.008, .012), V3(.004, .012, .013), V3(.007, .027, .004), V3(.008, .024, -.012), V3(.007, .006, -.017), V3(.005, -.012, -.01), V3(.003, -.024, .001)]), 28, .0042, 8),
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(.002, -.012, .004), V3(.005, .004, -.006), V3(.006, .016, -.005), V3(.004, .018, .004)]), 16, .0028, 7),
    new THREE.SphereGeometry(1, 20, 14).scale(.004, .024, .0145).translate(0, .001, -.002), new THREE.SphereGeometry(1, 14, 10).scale(.0045, .0085, .0078).translate(.002, -.024, .001), new THREE.SphereGeometry(1, 10, 8).scale(.004, .006, .0045).translate(.003, -.006, .012)];
  const P = [], I = []; for (const g of czesci) { const b = P.length / 3, p = g.attributes.position; for (let i = 0; i < p.count; i++) P.push(p.getX(i), p.getY(i), p.getZ(i)); for (let i = 0; i < g.index.count; i++) I.push(b + g.index.array[i]); g.dispose(); }
  return UCHO = { P, I };
}

/* ---------- cechy postaci ---------- */
const ZNANI = {
  Krzysztof: { ubranie: 'ogrodniczki', kolor: '#2b4c74', koszula: '#8c2f28', krata: 1, cera: '#d9a17e', szer: 1.04, zuchwa: 1.08, pulchny: .5, nosS: 1.22, nosG: 0, wasT: 'sumiaste', okulT: 'okragle', fryzura: 'zaczes', wlosy: '#655c54', siwe: .35, wiek: .65, oczy: '#4a6a8a', zarost: .3 },
  'Grażyna': { ubranie: 'skora', kolor: '#4c1c1a', koszula: '#b98a2e', cera: '#e8b796', szer: .96, zuchwa: .9, nosS: .86, nosU: .5, usta: 1.25, fryzura: 'kucyk', okulT: 'kocie', oczy: '#4d6b3c', wiek: .25, szminka: '#96262e' },
  Mirek: { ubranie: 'garnitur', kolor: '#4a3727', koszula: '#d8d4ca', krawat: '#a9801f', cera: '#cf9a76', szer: .95, zuchwa: .93, dlug: 1.04, nosS: 1.14, nosG: 1, wasT: 'podkrecone', wiek: .5, oczy: '#4a3524', zarost: .55, brwi: 1.25 },
  Seba: { ubranie: 'sweter', kolor: '#a85a1c', cera: '#dba784', szer: 1.02, zuchwa: 1.12, dlug: 1.03, nosS: 1.02, czapkaT: 'daszek', czapkaK: '#20477c', fryzura: 'jezyk', wiek: .05, oczy: '#42607c' },
  'Pan Mietek': { ubranie: 'ogrodniczki', kolor: '#26395a', koszula: '#7c2a24', krata: 1, cera: '#c98f70', szer: 1.02, zuchwa: 1.02, pulchny: .2, nosS: 1.24, rumiany: .5, wasT: 'sumiaste', fryzura: 'zakola', wlosy: '#6e655c', siwe: .6, wiek: 1, czapkaT: 'beret', czapkaK: '#1b1e25', stary: true, czapka: true, wasy: true, oczy: '#44606e', zarost: .6, brwi: 1.35 },
  /* trio z „Top Garage”: postacie wymyślone, karykatura wynika z nazwiska i charakteru */
  'Jeremiasz Klakson': { ubranie: 'garnitur', bezKrawata: 1, kolor: '#2b3242', koszula: '#7f9dba', krata: 0, cera: '#d9a083', szer: 1.05, zuchwa: 1.14, dlug: 1.17, broda_z: .003, czolo: 1.09, pulchny: .75, nosS: 1.2, nosL: .6, nosG: .2, usta: .95, ustaW: 1.1, rumiany: 1, wasy: false, fryzura: 'loki', krotkieLoki: 1, wlosy: '#8b8680', siwe: .55, wiek: .8, brwi: 1.15, oczyS: .93, oczy: '#4b6a8c', uszy: 1.2, zarost: .25, skret: .2 },
  'Ryszard Chomik': { ubranie: 'skora', kolor: '#1d1a1c', koszula: '#c9c4b8', krata: 0, cera: '#e0ab8a', szer: .97, zuchwa: .95, dlug: .92, pulchny: .15, kosci: .8, nosS: .92, nosU: .3, usta: 1.05, broda: true, kozia: 1, czapka: false, fryzura: 'czub', wlosy: '#2e1f16', siwe: .06, wiek: .35, oczyS: 1.12, oczy: '#4a3220', brwi: 1.2, rumiany: 0, zarost: .5, skret: -.24 },
  'Jakub Majowy': { ubranie: 'garnitur', bezKrawata: 1, kolor: '#4b3a2a', koszula: '#8a5f86', krata: 1, cera: '#e0ae93', szer: .97, zuchwa: .92, dlug: 1.08, nosS: 1.14, nosL: .5, usta: .85, okulary: false, fryzura: 'bob', dlugieM: 1, wlosy: '#7a6650', siwe: .16, wiek: .75, oczy: '#4e6c80', brwi: 1.0, pulchny: .3, zarost: .2, skret: .16 },
};
function cechy(w, ziarno) {
  const klucz = String(ziarno ?? w.imie ?? JSON.stringify([w.wasy, w.broda, w.lysy, w.czapka, w.okulary, w.wlosy, w.kobieta, w.stary]));
  const r = losowanie(hasz(klucz + '#')), z = (a, b) => a + r() * (b - a), co = t => t[r() * t.length | 0];
  const ko = !!w.kobieta, wlosy = w.wlosy || co(['#2a1d14', '#4a3020', '#6b4424', '#96652f', '#c29a58', '#181413']);
  const c = kolor(wlosy).getHSL({}, THREE.SRGBColorSpace), siwy = c.s < .14 && c.l > .45, stary = w.stary ?? siwy;
  const k = { klucz, ko, stary, wlosy, wasy: !!w.wasy, broda: !!w.broda, lysy: !!w.lysy, czapka: !!w.czapka, okulary: !!w.okulary };
  k.wiek = stary ? z(.75, 1) : z(0, .55); k.siwe = stary ? z(.3, .8) : k.wiek > .4 ? z(0, .15) : 0;
  k.cera = co(['#e5b595', '#d9a27e', '#cc9270', '#eabfa2', '#dcab87', '#c98e6a', '#b57a55', '#e2ad90', '#d8a58a', '#9a6444']);
  k.szer = z(.91, 1.09) * (ko ? .96 : 1); k.zuchwa = z(.84, 1.2) * (ko ? .9 : 1.03); k.dlug = z(.9, 1.1); k.broda_z = z(-.006, .007);
  k.pulchny = r() < .35 ? z(.3, 1) : z(0, .25); k.kosci = z(-.3, 1); k.czolo = z(.93, 1.09);
  k.nosS = z(.82, 1.32) * (ko ? .86 : 1.02); k.nosL = z(-1, 1); k.nosG = r() < .2 ? z(.4, 1) : 0; k.nosU = r() < .25 ? z(.3, 1) : z(-.4, .2);
  k.usta = z(.7, 1.3) * (ko ? 1.18 : .92); k.ustaW = z(.9, 1.12); k.oczyR = z(-1, 1); k.oczyS = z(.92, 1.1) * (ko ? 1.06 : 1); k.uszy = z(.85, ko ? 1.04 : 1.22);
  k.brwi = z(.7, 1.3) * (ko ? .7 : 1.1); k.oczy = co(['#3d5f88', '#4b6b3a', '#5a3b22', '#38281c', '#5a7d82', '#6b5030']);
  k.zarost = ko ? 0 : co([0, .15, .3, .55, .85]); k.rumiany = r() < .25 ? 1 : 0; k.piegi = r() < .18 ? 1 : 0;
  k.fryzura = co(ko ? (stary ? ['loki', 'kok', 'krotkie'] : ['bob', 'loki', 'kok', 'kucyk', 'dlugie']) : (stary ? ['zakola', 'zaczes', 'jezyk'] : ['grzywa', 'jezyk', 'loki', 'zaczes', 'czub', 'krotkie']));
  k.czapkaT = ko ? co(['beret', 'welna']) : stary ? 'kaszkiet' : co(['kaszkiet', 'daszek', 'welna']);
  k.czapkaK = co(['#3c3a30', '#5b4330', '#333b47', '#6a2420', '#22406a', '#2c5a42', '#8a6a1c', '#202226']);
  k.wasT = co(['sumiaste', 'szczotka', 'podkrecone']); k.okulT = co(ko ? ['kocie', 'okragle', 'kanciaste'] : ['okragle', 'kanciaste', 'grube']);
  k.ubranie = co(UBRANIA);
  Object.assign(k, ZNANI[klucz]);
  if (w.ubranie) { if (w.ubranie[0] === '#') { k.ubranie = 'garnitur'; k.kolor = w.ubranie; } else { if (k.ubranie !== w.ubranie) delete k.kolor; k.ubranie = w.ubranie; } }
  k.skret ??= (hasz(klucz + 'skret') % 2 ? 1 : -1) * (.12 + hasz(klucz + 'ile') % 100 / 100 * .16);
  k.kolor ||= co({ skora: ['#3a2418', '#1c1b1e', '#47201c'], garnitur: ['#242d42', '#33343a', '#3e2a3a', '#4a3a28'], ogrodniczki: ['#2b4c74', '#2f5040', '#6e3a22', '#33424f'], sweter: ['#7a2c28', '#1f5550', '#8a6420', '#4a3864', '#3a5030', '#3c4650'], fartuch: ['#9aa4ac', '#6f8a9a', '#d5d6d0', '#3d5a48'] }[k.ubranie]);
  k.koszula ||= co(['#cfc5ae', '#8c352c', '#a8842c', '#5f8398', '#bfc0c2', '#4d6b42', '#2a2c33']); k.krata ??= r() < .3 ? 1 : 0; k.krawat ||= co(['#7a1f28', '#1f3a6a', '#2f5a3a', '#a9801f']);
  return k;
}

/* deformacja rysów: punkt głowy bazowej -> punkt tej postaci */
function deformacja(k) {
  const ko = k.ko ? 1 : 0;
  return (x, y, z) => {
    const s = x < 0 ? -1 : 1, ax = Math.abs(x), dolna = gl(0, -.07, y), przod = gl(.0, .06, z), nadSzyja = gl(-.14, -.1, y) + (z > .03 ? (1 - gl(-.14, -.1, y)) : 0);
    if (z < -.025 && y > -.02) return [x * k.szer, y > .05 ? y + (y - .05) * ((k.czolo || 1) - 1) * 2 : y, z]; // tył czaszki: tylko skala
    let X = x * (1 + (k.szer - 1) * gl(-.15, -.08, y)) * (1 + (k.zuchwa - 1) * dolna * nadSzyja), Y = y, Z = z;
    if (y < -.02) Y += (y + .02) * ((k.dlug || 1) - 1) * gl(-.17, -.1, y);
    if (y > .05) Y += (y - .05) * ((k.czolo || 1) - 1) * 2;
    const br = g2(x, y + .09, .03, .022) * przod; Z += (k.broda_z || 0) * br;
    const pl = k.pulchny || 0, pol = g2(ax - .045, y + .045, .024, .03); X += s * pol * pl * .009; Z += pol * pl * .004 * przod; const podb = g2(x, y + .112, .04, .022) * gl(-.01, .03, z); Y -= podb * pl * .012; Z += podb * pl * .008; const kark = g2(y + .12, 0, .035) * (z < .03 ? 1 : .4); X *= 1 + kark * (pl * .17 - ko * .13);
    const kos = g2(ax - .048, y + .012, .018, .014) * przod, kc = k.kosci || 0; X += s * kos * kc * .003; Z += kos * kc * .002;
    const lk = g2(ax - .038, y + .05, .016, .02) * przod; Z -= lk * Math.max(0, kc) * (1 - pl) * .0035;
    if (ko) Z -= g2(y - .03, 0, .012) * przod * gl(.06, .02, ax) * .004;
    // nos
    const wn = g2(x, y + .019, .0185, .024) * gl(.072, .095, z), nS = k.nosS || 1;
    if (wn > .001) { X += x * (nS - 1) * wn * 1.1; Y += (y + .006) * (nS - 1) * wn * .7; Z += (z - .082) * (nS - 1) * wn * .9; Y -= (k.nosL || 0) * .004 * wn * g2(y + .025, 0, .013); Y += (k.nosU || 0) * .004 * wn * g2(y + .024, 0, .01); }
    Z += (k.nosG || 0) * .0055 * g2(x, y + .002, .008, .01) * przod;
    const wu = g2(x, y - USTA_Y - .001, .024, .0105) * przod, us = k.usta || 1; Z += (us - 1) * .0042 * wu; Y += (y - USTA_Y) * (us - 1) * .45 * wu; X += x * ((k.ustaW || 1) - 1) * g2(x, y - USTA_Y, .032, .014);
    const wo = g2(ax - OKO.x, y - OKO.y, .019, .014) * przod, oS = k.oczyS || 1; X += s * (k.oczyR || 0) * .0022 * wo; X += (x - s * OKO.x) * (oS - 1) * wo; Y += (y - OKO.y) * (oS - 1) * wo;
    return [X, Y, Z];
  };
}

/* ---------- miny: przesunięcia liczone w układzie bazowym ---------- */
const RUCHY = ['zuchwa', 'usmiech', 'smutna', 'brwiG', 'brwiZ', 'brwiS', 'mruz', 'mrug', 'oczyS', 'brewL', 'krzywy', 'dziub'];
function ruch(n, x, y, z, dolny) {
  const s = x < 0 ? -1 : 1, ax = Math.abs(x), przod = gl(-.005, .045, z);
  const rog = () => g2(ax - .023, y - USTA_Y, .0125, .012) * przod;
  switch (n) {
    case 'zuchwa': {
      const twardo = y < USTA_Y - .0004 || dolny ? 1 : 0, miekko = gl(-.04, -.068, y), t = gl(.014, .034, ax); let w = twardo * (1 - t) + miekko * t;
      w *= gl(-.012, .04, z) * gl(-.125, -.108, y); const gora = !dolny && y >= USTA_Y - .0004 ? g2(x, y - USTA_Y - .005, .018, .009) * przod : 0;
      return [-x * w * .06, -(z + .004) * .17 * w + gora * .0022, -.004 * w];
    }
    case 'usmiech': { const r = rog(), p = g2(ax - .038, y + .027, .017, .016) * przod; return [s * (r * .0048 + p * .0015), r * .0064 + p * .0036, -r * .0025 + p * .0022]; }
    case 'krzywy': { const r = x > 0 ? rog() : 0, p = x > 0 ? g2(ax - .038, y + .027, .017, .016) * przod : 0; return [r * .0045, r * .0075 + p * .0035, -r * .002 + p * .002]; }
    case 'smutna': { const r = rog(), b = g2(x, y + .066, .022, .01) * przod; return [s * r * .001, -r * .0068 + b * .002, b * .0012]; }
    case 'dziub': { const u = g2(x, y - USTA_Y, .028, .018) * przod; return [-x * .28 * u, 0, .0045 * u]; }
    case 'brwiG': { const w = g2(y - .036, 0, .017) * przod * gl(.075, .045, ax) * gl(.017, .024, y); return [0, .0072 * w, 0]; }
    case 'brewL': { const w = x > 0 ? g2(y - .036, 0, .017) * przod * gl(.075, .045, ax) * gl(.017, .024, y) : 0; return [0, .008 * w, 0]; }
    case 'brwiZ': { const w = g2(ax - .013, y - .031, .019, .013) * przod * gl(.015, .022, y), o = g2(ax - .048, y - .033, .016, .012) * przod * gl(.015, .022, y); return [-s * w * .0032, -w * .0068 + o * .0022, w * .0016]; }
    case 'brwiS': { const w = g2(ax - .012, y - .033, .017, .014) * przod * gl(.015, .022, y), o = g2(ax - .048, y - .03, .016, .012) * przod * gl(.015, .022, y); return [0, w * .0072 - o * .003, 0]; }
    case 'mruz': case 'mrug': case 'oczyS': {
      if (z < .05) return null; const ex = (x - s * OKO.x) / OKO.rx, ey = (y - OKO.y) / OKO.ry, d = Math.hypot(ex, ey); if (d > 2.2) return null;
      const w = kl((2.2 - d) / 1.2), g = ey > 0, profil = kl(1 - ex * ex * .85); let dy;
      if (n === 'mrug') dy = (g ? -.0086 * profil - .0004 : .0018 * profil) * w;
      else if (n === 'mruz') dy = (g ? -.0012 : .0032 * profil) * w;
      else dy = (g ? .0026 : -.0011) * profil * w;
      return [0, dy, d < 1.4 ? zOka(x, y + dy, s) - zOka(x, y, s) + (n === 'mrug' && g ? .0012 * w : 0) : 0];
    }
  }
  return null;
}
const MINA = {
  neutral: { usmiech: .14 }, radosc: { usmiech: 1.05, mruz: .65, brwiG: .3, zuchwa: .3 }, zlosc: { brwiZ: 1.1, smutna: .7, mruz: .5, zuchwa: .14, dziub: .15, czerw: 1 },
  szok: { brwiG: 1.15, oczyS: 1, zuchwa: .85, dziub: .7 }, smutek: { brwiS: 1.1, smutna: .85, mrug: .22, spusc: 1 }, chytry: { brewL: .9, krzywy: 1.05, mruz: .55, mrug: .12, bok: 1 }, oszolomiony: { brwiG: .4, brewL: .5, zuchwa: .38, mrug: .28, zez: 1, przechyl: 1 },
};

/* ---------- materiały ---------- */
const SZUM = `float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 gnij(vec3 sp,vec3 n,float h){vec3 sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-gr);}`;
function matSkory() {
  const u = { uCera: { value: kolor('#d9a27e') }, uWlos: { value: kolor('#4a3020') }, uUsta: { value: new THREE.Color() }, uZar: { value: 0 }, uWiek: { value: 0 }, uRum: { value: 0 }, uPieg: { value: 0 }, uCzerw: { value: 0 }, uUcho: { value: 0 } };
  const m = new THREE.MeshPhysicalMaterial({ roughness: .52, clearcoat: .12, clearcoatRoughness: .42, envMapIntensity: .45, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aQ;attribute float aH;varying vec3 vQ;varying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=aQ;vH=aH;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vQ;varying float vH;uniform vec3 uCera,uWlos,uUsta;uniform float uZar,uWiek,uRum,uPieg,uCzerw,uUcho;
${SZUM}
float g2(float a,float b,float ra,float rb){return exp(-a*a/(ra*ra)-b*b/(rb*rb));}
float gWarga,gZmar,gPor;`)
      .replace('#include <color_fragment>', `
vec3 q=vQ;float ax=abs(q.x),przod=smoothstep(.02,.055,q.z);
vec3 c=uCera;float n1=n3(q*75.),n2=n3(q*260.),n4=n3(q*900.);
c*=.93+.09*n1+.05*n2;c=mix(c,c*vec3(1.1,.82,.78),smoothstep(.45,.85,n3(q*48.+7.))*.45);
float rum=g2(ax-.042,q.y+.028,.019,.016)*(.55+uRum*.7)+g2(q.x,q.y+.025,.012,.012)*(.6+uRum*.9)+g2(q.x,q.y+.092,.02,.016)*.3+uUcho*.7;
c=mix(c,c*vec3(1.12,.68,.64),clamp(rum*przod+uUcho*.5,0.,1.)*.55);
c=mix(c,c*vec3(1.2,.62,.55),uCzerw*(.35+.3*g2(ax-.035,q.y,.05,.06)));
// oczodoły i powieki
float oko=g2(ax-.032,q.y-.0125,.0185,.0115)*przod;c*=1.-oko*(.14+.1*uWiek);c=mix(c,c*vec3(.93,.82,.86),g2(ax-.031,q.y+.001,.014,.0052)*przod*(.45+.4*uWiek));
// piegi
c=mix(c,c*vec3(.72,.55,.42),uPieg*smoothstep(.68,.76,n3(q*520.))*g2(q.x,q.y+.015,.05,.025)*przod);
// usta
float u=q.x/.0242,pr=1.-u*u;float gora=-.052+pr*(.0078-.0022*g2(q.x,0.,.0042,1.))+.0006,dol=-.052-pr*.0108;
gWarga=(abs(u)<1.&&q.z>.05)?smoothstep(-.0007,.0007,gora-q.y)*smoothstep(-.0009,.0009,q.y-dol):0.;
vec3 war=uUsta*(.85+.2*n3(vec3(q.x*1400.,q.y*220.,1.)));c=mix(c,war,gWarga*.78);
c*=1.-.55*g2(q.y+.052,0.,.0011,1.)*step(abs(u),1.02)*step(.05,q.z);
// zarost
float zr=przod*smoothstep(-.03,-.052,q.y+ax*.25)*smoothstep(-.125,-.09,q.y)+g2(q.x,q.y+.04,.026,.0075)*przod;zr=clamp(zr,0.,1.)*(1.-gWarga);
c=mix(c,c*vec3(.66,.67,.72),zr*uZar*.6);c=mix(c,uWlos*.45,zr*uZar*smoothstep(.5,.8,n4)*.5);
// zmarszczki
float z=0.;float w=n3(q*55.);
z+=smoothstep(.0012,0.,abs(fract((q.y+ax*ax*1.6+w*.004)/.0108)-.5)*.0108)*smoothstep(.042,.052,q.y)*smoothstep(.088,.072,q.y)*smoothstep(.052,.025,ax)*przod;
float kx=ax-.05,ky=q.y-.0105;z+=smoothstep(.0011,0.,abs(fract((ky-kx*ky*30.)/(.0042+kx*.25))-.5)*(.0042+kx*.25))*g2(kx-.004,ky,.009,.011)*.9;
float t=clamp((-q.y-.026)/.04,0.,1.),lin=ax-(.0155+.019*t*t*.5+t*.012);z+=g2(lin,0.,.0017,1.)*step(q.y,-.024)*step(-.068,q.y)*przod*.85;
z+=g2(q.y+.0015+(ax-.031)*(ax-.031)*9.,0.,.0012,1.)*g2(ax-.031,0.,.014,1.)*przod*.8;
z+=g2(ax-.0045,q.y-.033,.0013,.009)*przod*.6;
gZmar=clamp(z,0.,1.)*uWiek;c=mix(c,c*vec3(.7,.52,.47),gZmar*.55);
c=mix(c,c*vec3(.8,.62,.5),uWiek*smoothstep(.7,.8,n3(q*210.+3.))*.5);
// skóra pod włosami
c=mix(c,uWlos*.6,vH*(.82+.18*smoothstep(.35,.65,n3(q*700.))));
gPor=(n4*.6+n3(q*1900.)*.4)*.00009+n2*.00012-gZmar*.00065+gWarga*n3(vec3(q.x*1100.,q.y*200.,0.))*.00025+zr*uZar*n4*.00012;
diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.52+.14*(n3(vQ*330.)-.5)-.09*g2(vQ.x,vQ.y+.022,.012,.02),.3,gWarga);roughnessFactor=mix(roughnessFactor,.8,vH);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=gnij(-vViewPosition,normal,gPor);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*vec3(.055,.016,.008)*(1.+uUcho*2.5);');
  };
  m.customProgramCacheKey = () => 'portret-skora'; m.userData.u = u; return m;
}
function matUbrania() {
  const u = { uK: { value: new THREE.Color() }, uS: { value: new THREE.Color() }, uTyp: { value: 0 }, uKrata: { value: 0 } };
  const m = new THREE.MeshStandardMaterial({ roughness: .85, envMapIntensity: .5, side: THREE.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vQ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vQ;uniform vec3 uK,uS;uniform float uTyp,uKrata;
${SZUM}
float g2x(float a,float b){return exp(-a*a/.0009-b*b/.003);}
float gH,gR;`)
      .replace('#include <color_fragment>', `
vec3 q=vQ;float ax=abs(q.x),przod=step(.0,q.z+.005);int t=int(uTyp+.5);
float tkan=n3(q*1300.);vec3 kosz=uS;
if(uKrata>.5){float a=step(fract(q.y*46.),.3),b=step(fract((q.x+q.z*.6)*46.),.3);kosz*=1.-.33*(a+b);kosz=mix(kosz,vec3(.55,.48,.34),step(abs(fract(q.y*46.+.52)-.5),.035)*.6);}
vec3 c=kosz;gH=tkan*.00018+n3(q*240.)*.0002;gR=.88;
float v=przod*step(ax,(q.y+.335)*.42)*step(-.335,q.y);
if(t==0){float bib=przod*step(ax,.082-(q.y+.27)*.05)*step(q.y,-.272),sz=przod*step(abs(ax-.069-(q.y+.27)*.08),.0125);
 if(max(bib,sz)>.5){c=uK*(.8+.4*n3(vec3((q.x+q.y)*900.,(q.x-q.y)*140.,0.)));gH+=sin((q.x+q.y)*2600.)*.00008;float szw=step(abs(q.y+.277),.0012)*bib+step(abs(abs(ax-.069-(q.y+.27)*.08)-.009),.0009)*sz;c=mix(c,vec3(.55,.38,.14),clamp(szw,0.,1.)*step(.3,fract((q.x+q.y)*190.)));}}
else if(t==1){c=uK*(.85+.3*n3(q*380.));gR=.46+.14*n3(q*90.);gH=n3(q*260.)*.00016+n3(q*120.)*.0003;if(v>.5){c=uS;gR=.9;gH=tkan*.0002;}c=mix(c,vec3(.45,.47,.5),przod*step(abs(q.x-.001),.0022)*step(q.y,-.335));}
else if(t==2){c=uK*(.82+.36*n3(q*420.));float rz=sin(q.x*900.+sin(q.y*620.)*1.6);gH=rz*.00035+tkan*.0002;c*=.93+.09*rz;gR=.95;}
else if(t==3){c=uK*(.86+.28*tkan);gR=.72;if(v>.5){c=kosz*(.95+.1*tkan);gR=.8;}}
else{float fa=przod*max(step(ax,.085)*step(q.y,-.285),step(abs(ax-.064),.009));if(fa>.5){c=uK*(.85+.3*tkan);c*=1.-.25*step(abs(q.y+.33),.0012);}}
c*=.92+.16*n3(q*38.);c*=1.-.3*g2x(ax-.15,q.y+.34);
diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=gR;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=gnij(-vViewPosition,normal,gH);');
  };
  m.customProgramCacheKey = () => 'portret-ubranie'; m.userData.u = u; return m;
}

/* ---------- włosy: pasma jako wstążki o normalnych „od głowy” ---------- */
function Pasma() { const P = [], N = [], C = [], I = [], Q = []; return {
  P, N, C, I, Q,
  /* pkt – punkty pasma, n – normalna powierzchni, w – szerokość, q – punkty bazowe (dla min) */
  dodaj(pkt, n, w, col, q) {
    const b = P.length / 3, m = pkt.length;
    for (let i = 0; i < m; i++) { const a = pkt[Math.max(0, i - 1)], d = pkt[Math.min(m - 1, i + 1)]; const tx = d[0] - a[0], ty = d[1] - a[1], tz = d[2] - a[2]; const sx = ty * n[2] - tz * n[1], sy = tz * n[0] - tx * n[2], sz = tx * n[1] - ty * n[0], l = Math.hypot(sx, sy, sz) || 1, sz_ = w * (1 - .82 * i / (m - 1)) / l / 2, p = pkt[i], j = 1 + (i / (m - 1)) * .22 - .08;
      for (const s of [-1, 1]) { P.push(p[0] + sx * sz_ * s, p[1] + sy * sz_ * s, p[2] + sz * sz_ * s); N.push(n[0] + sx / l * s * .45, n[1] + sy / l * s * .45, n[2] + sz / l * s * .45); C.push(col.r * j, col.g * j, col.b * j); if (q) Q.push(q[i][0], q[i][1], q[i][2]); }
      if (i) { const o = b + i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } }
  },
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g; },
}; }

/* ---------- budowa postaci ---------- */
let MATY = null;
const maty = () => MATY ||= {
  wlos: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .66, envMapIntensity: .4, side: THREE.DoubleSide }),
  oko: new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .28, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: .9 }),
  blik: new THREE.MeshBasicMaterial({ color: '#fdfdff' }),
  zeby: new THREE.MeshPhysicalMaterial({ color: '#cfc6ad', roughness: .25, clearcoat: .6 }),
  jama: new THREE.MeshStandardMaterial({ color: '#2a0b0c', roughness: .8, side: THREE.BackSide }),
  jezyk: new THREE.MeshStandardMaterial({ color: '#8c3a3e', roughness: .55 }),
  szklo: new THREE.MeshPhysicalMaterial({ color: '#bfd8e8', roughness: .03, transparent: true, opacity: .09, clearcoat: 1, envMapIntensity: 1.8, depthWrite: false }),
  zloto: new THREE.MeshStandardMaterial({ color: '#b9973f', metalness: 1, roughness: .28 }),
  stal: new THREE.MeshStandardMaterial({ color: '#8d9196', metalness: 1, roughness: .34 }),
  oprawki: new THREE.MeshStandardMaterial({ color: '#17120f', roughness: .3, metalness: .2 }),
};
function geoZ(P, I) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }

function zbuduj(k, lod = 1) {
  const B = baza(), T = tulowBaza(), W = deformacja(k), los = losowanie(hasz(k.klucz + '~')), z = (a, b) => a + los() * (b - a), M = maty();
  const grupa = new THREE.Group(), glowa = new THREE.Group(), wlasne = [], ruchome = [];
  glowa.position.set(0, -.11, -.015); const G = new THREE.Group(); G.position.set(0, .11, .015); glowa.add(G); grupa.add(glowa);
  const mesh = (geo, mat, rodzic = G, cien = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cien; m.receiveShadow = true; rodzic.add(m); wlasne.push(geo); return m; };
  /* siatka, którą poruszają miny: q – współrzędne bazowe (potrójne), dol – znacznik dolnej wargi */
  const ruchoma = (m, q, dol) => ruchome.push({ geo: m.geometry, baza: Float32Array.from(m.geometry.attributes.position.array), q, dol, d: {}, mesh: m });
  const cWlos = kolor(k.wlosy), cSiwy = kolor('#a39d94');
  const barwaWlosa = (jasn = 1) => { const c = los() < k.siwe ? cSiwy.clone() : cWlos.clone(); return c.multiplyScalar(z(.65, 1.35) * jasn); };

  // --- linia włosów ---
  const fry = k.fryzura, dlugie = (k.ko || k.dlugieM) && ['bob', 'dlugie', 'kucyk', 'kok'].includes(fry);
  const gestosc = (x, y, zz) => {
    const a = Math.abs(Math.atan2(x, zz + .014)); // 0 = przód
    let linia = a < .7 ? .076 - .006 * g2(a, 0, .2) : a < 1.25 ? .076 - (a - .7) * .075 : a < 1.75 ? .035 - g2(a - 1.45, 0, .12) * .018 : a < 2.3 ? .035 - (a - 1.75) * .13 : -.036;
    if (k.ko) linia -= .004; else linia += (fry === 'zakola' || k.wiek > .7 ? .016 : .004) * g2(a - .72, 0, .22);
    let h = gl(linia - .005, linia + .006, y);
    if (k.lysy) h *= gl(.052, .03, y) * gl(1.0, 1.35, a);
    else if (fry === 'zakola') h *= 1 - g2(a, 0, 1.0) * gl(.052, .068, y) * .85 - gl(.098, .115, y) * .55;
    return h;
  };

  // --- skóra głowy, szyi i uszu ---
  const skora = matSkory(), su = skora.userData.u; wlasne.push(skora);
  su.uCera.value.set(k.cera); su.uWlos.value.copy(cWlos); su.uWiek.value = Math.max(0, k.wiek - .25) * 1.33; su.uRum.value = k.rumiany || 0; su.uPieg.value = k.piegi || 0; su.uZar.value = k.broda && !k.kozia ? 1 : (k.zarost || 0) * (k.lysy ? .8 : 1);
  if (k.ko) su.uUsta.value.set(k.szminka || '#a2474a'); else su.uUsta.value.set(k.cera).multiply(kolor('#dda19b'));
  const P = new Float32Array(B.N * 3), H = new Float32Array(B.N);
  for (let i = 0; i < B.N; i++) { const x = B.P[i * 3], y = B.P[i * 3 + 1], zz = B.P[i * 3 + 2], p = W(x, y, zz); P[i * 3] = p[0]; P[i * 3 + 1] = p[1]; P[i * 3 + 2] = p[2]; H[i] = gestosc(x, y, zz); }
  const gGlowy = geoZ(P, B.I); gGlowy.setAttribute('aQ', new THREE.BufferAttribute(B.P, 3)); gGlowy.setAttribute('aH', new THREE.BufferAttribute(H, 1));
  ruchoma(mesh(gGlowy, skora), B.P, B.dol);
  const skoraU = matSkory(); wlasne.push(skoraU); const uu_ = skoraU.userData.u; for (const n of ['uCera', 'uWlos', 'uWiek']) uu_[n].value = su[n].value; uu_.uUcho.value = 1;
  const U = ucho();
  for (const s of [-1, 1]) {
    const p = W(s * .0765, -.008, -.012), n = U.P.length / 3, A = new Float32Array(n * 3), Q = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { A[i * 3] = p[0] + s * (U.P[i * 3] * 1.25 + .0025 - U.P[i * 3 + 2] * .32) * k.uszy_; A[i * 3 + 1] = p[1] + U.P[i * 3 + 1] * k.uszy_; A[i * 3 + 2] = p[2] + U.P[i * 3 + 2] * k.uszy_; Q[i * 3] = .2; Q[i * 3 + 1] = -.2; Q[i * 3 + 2] = -.1; }
    const g = geoZ(A, s > 0 ? U.I : U.I.map((v, i, t) => t[i - i % 3 + [0, 2, 1][i % 3]])); g.setAttribute('aQ', new THREE.BufferAttribute(Q, 3)); g.setAttribute('aH', new THREE.BufferAttribute(new Float32Array(n), 1)); mesh(g, skoraU);
    if (k.ko) mesh(new THREE.SphereGeometry(.0042, 16, 12), M.zloto).position.set(p[0] + s * .004, p[1] - .027 * k.uszy_, p[2] + .002);
  }

  // --- oczy, rzęsy ---
  const oczy = [];
  for (const s of [-1, 1]) {
    const c = W(s * OKO.x, OKO.y, OKO.z + OKO.R), g = new THREE.SphereGeometry(OKO.R, 40, 30).rotateX(PI / 2), p = g.attributes.position, col = new Float32Array(p.count * 3), teczowka = kolor(k.oczy), bialko = kolor('#bdb5ac'), zyl = kolor('#a9746c');
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), zz = p.getZ(i), a = Math.acos(kl(zz / OKO.R, -1, 1)), f = Math.atan2(y, x), t = bialko.clone();
      if (a < .22) t.setRGB(.004, .003, .003); else if (a < .5) { t.copy(teczowka).multiplyScalar((.75 + .5 * Math.abs(Math.sin(f * 11 + a * 30))) * (a > .43 ? .4 : a < .29 ? 1.1 : .85)); } else t.lerp(zyl, kl((a - .55) * 1.3));
      t.multiplyScalar(1 - .55 * gl(-.001, .0075, y) - .15 * gl(.006, .0125, Math.abs(x))); col.set([t.r, t.g, t.b], i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const o = new THREE.Group(); o.position.set(c[0], c[1], c[2] - OKO.R); G.add(o); mesh(g, M.oko, o, false); oczy.push({ o, s });
    mesh(new THREE.SphereGeometry(.00085, 8, 6), M.blik, G, false).position.set(c[0] - .0033, c[1] + .0028, c[2] + .0006);
    // linia rzęs i brzeg dolnej powieki
    for (const g_ of [1, -1]) {
      const pas = Pasma(), czarny = kolor(g_ > 0 ? '#140b07' : '#7a4a3c').lerp(kolor(k.cera), g_ > 0 ? 0 : .35), ry = OKO.ry * (g_ > 0 ? .9 : .84), pkt = [], q = [];
      for (let i = 0; i <= 16; i++) { const a = PI * i / 16, x = s * OKO.x - Math.cos(a) * OKO.rx, y = OKO.y + s * (x - s * OKO.x) * .08 + g_ * Math.sin(a) * ry, zz = zOka(x, y, s) + .0019; q.push([x, y, zz]); pkt.push(W(x, y, zz)); }
      for (let i = 0; i < 16; i++) pas.dodaj([pkt[i], pkt[i + 1]], [0, 0, 1], (g_ > 0 ? (k.ko ? .0021 : .0014) : .0009) * 2.2, czarny, [q[i], q[i + 1]]);
      if (g_ > 0) for (let i = 1; i < 32; i++) { const t = i / 32 * 16, j = t | 0, f = t - j, a = pkt[j].map((v, m) => v + (pkt[j + 1][m] - v) * f), aq = q[j].map((v, m) => v + (q[j + 1][m] - v) * f), l = (k.ko ? .0052 : .0028) * z(.7, 1.1), d = [s * (i / 32 - .5) * s * .003, l * .45, l * .8], b = [a[0] + d[0] * .5, a[1] + d[1] * .25, a[2] + d[2] * .6], e = [a[0] + d[0], a[1] + d[1] * .85, a[2] + d[2]]; pas.dodaj([a, b, e], [0, 1, .3], .00075, czarny, [aq, aq, aq]); }
      ruchoma(mesh(pas.geo(), M.wlos, G, false), Float32Array.from(pas.Q), null);
    }
  }

  // --- zęby, jama ustna, język ---
  const us = W(0, USTA_Y, .087);
  mesh(new THREE.SphereGeometry(1, 20, 14).scale(.028, .018, .022), M.jama, G, false).position.set(0, us[1] - .004, us[2] - .038);
  const luk = (gora) => { const L = []; for (let i = -5; i <= 5; i++) { const a = i * .135, w = Math.abs(i) < 2 ? .0056 : .0047, g = new THREE.CapsuleGeometry(w / 2, .0028, 3, 8).scale(1, 1, .6); g.rotateY(a); g.translate(Math.sin(a) * .027, us[1] + (gora ? .0042 : -.0052) + Math.abs(i) * .00012 * (gora ? 1 : -1), us[2] - .041 + Math.cos(a) * .027); L.push(g); } return L; };
  for (const g of luk(true)) mesh(g, M.zeby, G, false);
  const zuchwa = new THREE.Group(); G.add(zuchwa); for (const g of luk(false)) mesh(g, M.zeby, zuchwa, false); mesh(new THREE.SphereGeometry(1, 16, 10).scale(.016, .0045, .018), M.jezyk, zuchwa, false).position.set(0, us[1] - .01, us[2] - .03);

  // --- włosy ---
  const nG = gGlowy.attributes.normal, kand = [], wagi = []; let suma = 0;
  for (let t = 0; t < B.I.length; t += 3) { const a = B.I[t], b = B.I[t + 1], c = B.I[t + 2], h = (H[a] + H[b] + H[c]) / 3; if (h < .25) continue; const ax = P[b * 3] - P[a * 3], ay = P[b * 3 + 1] - P[a * 3 + 1], az = P[b * 3 + 2] - P[a * 3 + 2], bx = P[c * 3] - P[a * 3], by = P[c * 3 + 1] - P[a * 3 + 1], bz = P[c * 3 + 2] - P[a * 3 + 2]; suma += Math.hypot(ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx) * h; kand.push(a, b, c); wagi.push(suma); }
  const probka = () => { const v = los() * suma; let lo = 0, hi = wagi.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (wagi[m] < v) lo = m + 1; else hi = m; } let u = los(), w = los(); if (u + w > 1) { u = 1 - u; w = 1 - w; } const a = kand[lo * 3] * 3, b = kand[lo * 3 + 1] * 3, c = kand[lo * 3 + 2] * 3, f = (A, o) => A[a + o] * (1 - u - w) + A[b + o] * u + A[c + o] * w; return { p: [f(P, 0), f(P, 1), f(P, 2)], n: [f(nG.array, 0), f(nG.array, 1), f(nG.array, 2)], q: [f(B.P, 0), f(B.P, 1), f(B.P, 2)] }; };
  const R = [.081 * k.szer, .094 * (k.czolo || 1), .097], CY = .028, CZ = -.014;
  const nazewnatrz = (p, o) => { const x = p[0] / (R[0] + o), y = (p[1] - CY) / (R[1] + o), zz = (p[2] - CZ) / (R[2] + o), d = Math.hypot(x, y, zz); if (d < 1) { p[0] /= d; p[1] = CY + (p[1] - CY) / d; p[2] = CZ + (p[2] - CZ) / d; } };
  const czapka = k.czapka, pas = Pasma();
  if (suma > 0) {
    const kroki = dlugie ? 9 : 4, ile = Math.round((k.lysy ? 600 : dlugie ? 1600 : fry === 'loki' ? 1500 : fry === 'jezyk' ? 2600 : 1900) * lod);
    for (let i = 0; i < ile; i++) {
      const s = probka(); if (czapka && s.q[1] > .052) continue; const [x, y, zz] = s.p, bok = x < 0 ? -1 : 1;
      let dl, d, kret = 0, unies = z(.0015, .006), graw = 0;
      if (k.lysy) { dl = z(.008, .02); d = [bok * .1, -.7, -.7]; unies = .002; }
      else if (dlugie) {
        const czolo = !czapka && s.q[1] > .04 && s.q[2] > .02; if (k.dlugieM) kret = .0022;
        if (fry === 'bob' || fry === 'dlugie') { dl = fry === 'bob' ? z(.11, .17) : z(.2, .3); d = czolo ? [bok * .9, .1, -.35] : [bok * .35, -.55, -.25]; graw = .42; unies = z(.003, .011); }
        else if (fry === 'kucyk') { dl = z(.06, .13); d = [bok * .15, .35, -1]; graw = .1; unies = z(.001, .006); }
        else { dl = z(.05, .1); d = [-x, .1 - y, -.1 - zz]; const l = Math.hypot(...d) || 1; d = d.map(v => v / l); unies = z(.001, .007); }
      } else if (fry === 'jezyk') { dl = z(.006, .012); d = [s.n[0], s.n[1] + .35, s.n[2]]; unies = .002; }
      else if (fry === 'loki') { dl = k.krotkieLoki ? z(.012, .024) : z(.02, .038); d = [s.n[0] * .6 + z(-.5, .5), s.n[1] * .6 + z(-.3, .6), s.n[2] * .5 + z(-.5, .5)]; kret = k.krotkieLoki ? .004 : .0055; unies = k.krotkieLoki ? z(.002, .008) : z(.004, .012); }
      else if (fry === 'czub') { const t = s.q[2] > 0 && s.q[1] > .06; dl = t ? z(.02, .036) : z(.008, .016); d = t ? [.45, .75, -.25] : [bok * .2, -.7, -.5]; unies = t ? .012 : .002; }
      else if (fry === 'grzywa') { dl = z(.02, .042); d = [.55, -.1, .65]; unies = z(.003, .01); }
      else { dl = k.stary ? z(.014, .028) : z(.022, .042); d = s.q[1] > .05 ? [.45, .12, -.9] : [bok * .12, -.5, -.85]; unies = z(.002, .006); if (fry === 'krotkie') dl *= .55; }
      const pkt = [[x + s.n[0] * .0006, y + s.n[1] * .0006, zz + s.n[2] * .0006]]; let p = pkt[0].slice(), dir = d.slice(); const faza = los() * 6.3, kr = dl / kroki;
      for (let j = 1; j <= kroki; j++) {
        dir[1] -= graw; const l = Math.hypot(...dir) || 1; dir = dir.map(v => v / l);
        p = [p[0] + dir[0] * kr, p[1] + dir[1] * kr, p[2] + dir[2] * kr];
        if (p[1] > -.05) nazewnatrz(p, unies * Math.min(1, j / 2)); else { const min = .052 + unies; const r = Math.hypot(p[0], p[2] + .018); if (r < min) { p[0] *= min / r; p[2] = -.018 + (p[2] + .018) * min / r; } if (p[1] < -.15) { if (r < .09 && p[2] < .02) p[2] = Math.min(p[2], -.09); } }
        if (dlugie && p[1] < .06) { const r = Math.hypot(p[0], p[2] + .018), mx = R[0] + .012 + unies + (k.dlugieM ? .004 : 0); if (r > mx && p[2] > -.09) { p[0] *= mx / r; p[2] = -.018 + (p[2] + .018) * mx / r; } }
        if (p[2] > .02 && p[1] < .045 && Math.abs(p[0]) < .066 * k.szer) p[0] = (p[0] < 0 ? -1 : 1) * .068 * k.szer;
        pkt.push(kret ? [p[0] + Math.sin(j * 2.2 + faza) * kret, p[1] + Math.cos(j * 2.2 + faza) * kret, p[2] + Math.sin(j * 1.7 + faza) * kret] : p.slice());
      }
      const nn = [x / R[0] / R[0], (y - CY) / R[1] / R[1], (zz - CZ) / R[2] / R[2]], l = Math.hypot(...nn) || 1;
      pas.dodaj(pkt, nn.map(v => v / l), dlugie ? z(.0036, .006) : fry === 'jezyk' ? .002 : z(.0022, .0038), barwaWlosa());
    }
    if (dlugie && (fry === 'bob' || fry === 'dlugie')) { // warstwa pod pasmami: włosy z tyłu i po bokach
      const na = 90, nb = 16, Pz = [], Cz = [], Iz = [], dol = fry === 'bob' ? -.098 : -.215, smugi = Array.from({ length: na + 1 }, () => z(.55, 1.15));
      for (let i = 0; i <= na; i++) { const a = 1.12 + (2 * PI - 2.24) * i / na; for (let j = 0; j <= nb; j++) { const t = j / nb, y = .075 + (dol - .075) * t + (j === nb ? z(-.006, .008) : 0), h = kl((y - CY) / R[1], -1, 1), rr_ = y > CY ? Math.sqrt(1 - h * h) : 1 + (fry === 'bob' ? Math.sin(t * PI) * .07 - gl(.75, 1, t) * .09 : gl(.5, 1, t) * .12);
          Pz.push(Math.sin(a) * (R[0] + .009 + .006 * gl(.2, .7, t)) * rr_, y, CZ + Math.cos(a) * (R[2] + .004) * rr_ - (y < -.1 ? (-.1 - y) * .2 : 0)); const c = cWlos.clone().multiplyScalar(smugi[i] * (.8 + .25 * Math.sin(t * 5 + i)) * (i % 2 ? .82 : 1)); Cz.push(c.r, c.g, c.b);
          if (i && j) { const q = i * (nb + 1) + j, p_ = q - nb - 1; Iz.push(p_ - 1, q - 1, q, p_ - 1, q, p_); } } }
      const gz = new THREE.BufferGeometry(); gz.setAttribute('position', new THREE.Float32BufferAttribute(Pz, 3)); gz.setAttribute('color', new THREE.Float32BufferAttribute(Cz, 3)); gz.setIndex(Iz); gz.computeVertexNormals(); mesh(gz, M.wlos);
    }
    if (dlugie && fry === 'kucyk') for (let i = 0; i < 450; i++) { const a = los() * 6.3, rr = Math.sqrt(los()) * .022, pkt = []; for (let j = 0; j <= 9; j++) { const t = j / 9, sz = 1 + Math.sin(t * PI) * .9; pkt.push([Math.cos(a) * rr * sz * .8 + .062 * Math.sin(t * PI / 2) * (1 - t * .15) + .02, .085 + Math.sin(t * PI * .8) * .028 - t * t * .2 + Math.sin(a) * rr * sz, -.098 - Math.sin(t * PI / 2) * .035 + Math.sin(a) * rr * .5 + t * t * .045]); } pas.dodaj(pkt, [Math.cos(a), Math.sin(a), -.3], .0036, barwaWlosa()); }
    if (dlugie && fry === 'kok') for (let i = 0; i < 450; i++) { const a = los() * 6.3, b = z(-1.2, 1.4), pkt = []; for (let j = 0; j <= 5; j++) { const t = a + j * .28, e = b + Math.sin(a * 3 + j * .3) * .15; pkt.push([Math.cos(t) * Math.cos(e) * .037, .128 + Math.sin(e) * .03, -.05 + Math.sin(t) * Math.cos(e) * .037]); } pas.dodaj(pkt, [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)], .004, barwaWlosa()); }
    if (dlugie && fry === 'kucyk') { const m = new THREE.MeshStandardMaterial({ color: '#7d2028', roughness: .6 }); wlasne.push(m); mesh(new THREE.TorusGeometry(.021, .0065, 10, 28), m).position.set(.032, .09, -.104); }
  }
  // brwi
  const brwi = Pasma();
  for (const s of [-1, 1]) for (let i = 0; i < 190 * k.brwi; i++) {
    const t = los(), x = s * (.011 + t * .043), y = .0262 + Math.sin(t * PI * .85) * (k.ko ? .0085 : .0058) - t * .001 + z(-.0024, .0024) * k.brwi * (1 - t * .5), zz = powZ(x, y) + .0004;
    const l = z(.0045, .0085) * (k.wiek > .7 ? 1.25 : 1), d = [s * (.35 + t), .75 - t * 1.25, 0], pkt = [], q = [];
    for (let j = 0; j < 3; j++) { const f = j / 2, qx = x + d[0] * l * f * .8, qy = y + d[1] * l * f * .8, qz = powZ(qx, qy) + .0006 + f * .0012; q.push([qx, qy, qz]); pkt.push(W(qx, qy, qz)); }
    brwi.dodaj(pkt, [x * 6, .2, 1], z(.00055, .0009), barwaWlosa(k.ko ? .75 : .85), q);
  }
  ruchoma(mesh(brwi.geo(), M.wlos, G, false), Float32Array.from(brwi.Q), null);
  // wąsy
  if (k.wasy) {
    const wp = Pasma(), t_ = k.wasT, gruby = t_ === 'szczotka' ? 1 : 1.15;
    for (let i = 0; i < (t_ === 'szczotka' ? 320 : 460); i++) {
      const s = los() < .5 ? -1 : 1, u = los(), x = s * u * .0205, y = -.0368 - los() * .0062 - u * u * .004, z0 = powZ(x, y);
      const dl = t_ === 'szczotka' ? z(.006, .01) : t_ === 'sumiaste' ? z(.012, .019) + u * .012 : z(.012, .018) + u * .013, pkt = [], q = [];
      for (let j = 0; j <= 3; j++) {
        const f = j / 3; const qx = x + s * dl * f * (t_ === 'szczotka' ? .35 : t_ === 'sumiaste' ? .75 + u * .2 : 1.0), qy = y - dl * f * (t_ === 'szczotka' ? .75 : t_ === 'sumiaste' ? .42 + u * .4 * f : .45) + (t_ === 'podkrecone' ? Math.pow(f, 2.4) * u * u * .024 : 0);
        const qz = Math.max(powZ(qx, Math.max(qy, -.075)) + .0015, z0 - .006 * f * (1 + u)) + Math.sin(f * PI) * .0038 * gruby + z(0, .0006);
        q.push([qx, qy, qz]); pkt.push(W(qx, qy, qz));
      }
      wp.dodaj(pkt, [x * 9, -.1 + z(-.4, .5), 1], z(.0012, .002), barwaWlosa(1.05), q);
    }
    ruchoma(mesh(wp.geo(), M.wlos), Float32Array.from(wp.Q), null);
  }
  // broda
  if (k.broda) {
    const br = Pasma();
    for (let i = 0; i < 2600; i++) {
      const a = z(-1.45, 1.45), y = z(-.108, -.038), x0 = Math.sin(a), ca = Math.cos(a), t = trafienie(twarzPole, 0, y, -.014, x0, 0, ca, .15), x = x0 * t, zz = -.014 + ca * t;
      const gora = -.064 + gl(.028, .062, Math.abs(x)) * .05; if (y > gora || (Math.abs(x) < .025 && y > -.066) || (k.kozia && (Math.abs(x) > .017 + z(-.003, .003) || y < -.1))) continue;
      const dl = z(.008, .017) * (k.kozia ? .42 : 1) * (1 + g2(x, y + .095, .03, .02) * .8), pkt = [], q = [];
      for (let j = 0; j <= 2; j++) { const f = j / 2, qx = x + x0 * dl * f * .35 + z(-.0022, .0022) * f, qy = y - dl * f * z(.55, 1), qz = zz + ca * dl * f * .45; q.push([qx, qy, qz]); pkt.push(W(qx, qy, qz)); }
      br.dodaj(pkt, [x0 + z(-.6, .6), z(-.7, .4), ca], z(.0014, .0024), barwaWlosa(.72), q);
    }
    ruchoma(mesh(br.geo(), M.wlos), Float32Array.from(br.Q), null);
  }
  if (pas.I.length) mesh(pas.geo(), M.wlos);

  // --- czapka ---
  if (czapka) {
    const c = new THREE.MeshStandardMaterial({ color: k.czapkaK, roughness: .92, side: THREE.DoubleSide }), t = k.czapkaT; wlasne.push(c);
    const gr = new THREE.Group(); G.add(gr); gr.position.set(0, .054, -.012); gr.rotation.x = -.12;
    const czesc = (g, x = 0, y = 0, zz = 0) => { const m = mesh(g, c, gr); m.position.set(x, y, zz); return m; };
    const kopula = (rx, ry, rz, zakres = .5) => new THREE.SphereGeometry(1, 48, 20, 0, 2 * PI, 0, PI * zakres).scale(rx, ry, rz);
    const sz = k.szer;
    const daszek = (dl, wys, opad) => { const n = 24, P = [], I = []; for (let i = 0; i <= n; i++) { const a = -1.15 + 2.3 * i / n, x = Math.sin(a) * .08 * sz, zz = Math.cos(a) * .1, d = dl * Math.cos(a * 1.35); P.push(x, wys, zz, x * 1.06, wys - opad * Math.cos(a), zz + d); if (i) { const o = i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); czesc(g); czesc(g.clone(), 0, -.0045); czesc(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => V3(P[i * 12 + 3], P[i * 12 + 4] - .0022, P[i * 12 + 5]))), 30, .0028, 6)); };
    if (t === 'beret') { czesc(kopula(.1 * sz, .054, .114, .56), .006, .028, -.004).rotation.z = -.09; czesc(new THREE.TorusGeometry(.083, .009, 10, 56).rotateX(PI / 2).scale(sz, 1, 1.17), 0, .02, -.002); czesc(new THREE.CapsuleGeometry(.0035, .011, 3, 8), .007, .084, -.006); }
    else if (t === 'kaszkiet') { czesc(kopula(.088 * sz, .056, .112, .52), 0, .018, .002).rotation.x = .1; czesc(new THREE.TorusGeometry(.0825, .006, 8, 56).rotateX(PI / 2).scale(sz, 1, 1.21), 0, .016, .001); daszek(.036, .022, .012); czesc(new THREE.SphereGeometry(.006, 12, 8), 0, .074, -.004); }
    else if (t === 'daszek') { czesc(kopula(.086 * sz, .078, .108, .5), 0, .012, 0); czesc(new THREE.TorusGeometry(.0815, .0045, 8, 56).rotateX(PI / 2).scale(sz, 1, 1.25), 0, .014, 0); daszek(.062, .016, .006); czesc(new THREE.SphereGeometry(.006, 12, 8), 0, .09, 0); const et = new THREE.MeshStandardMaterial({ color: '#b9b2a0', roughness: .8 }); wlasne.push(et); const e = mesh(new THREE.CircleGeometry(.01, 28), et, gr); e.position.set(0, .05, .0955); e.rotation.x = -.55; }
    else { czesc(kopula(.088 * sz, .096, .108, .52), 0, .004, -.004); czesc(new THREE.TorusGeometry(.085, .0125, 12, 64).rotateX(PI / 2).scale(sz, 1, 1.19), 0, .012, -.004); czesc(new THREE.IcosahedronGeometry(.02, 3), 0, .106, -.01); }
  }

  // --- okulary ---
  if (k.okulary) {
    const t = k.okulT, mat = t === 'okragle' ? M.zloto : M.oprawki, gr = t === 'grube' ? .0031 : t === 'kocie' ? .0022 : .0017, zz = powZ(.008, .01) + .012;
    for (const s of [-1, 1]) {
      const c = W(s * .0322, .0095, .09), rx = t === 'okragle' ? .019 : .0222, ry = t === 'okragle' ? .019 : .0148, pkt = [];
      for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, ca = Math.cos(a), sa = Math.sin(a), e = t === 'okragle' ? 1 : .62; const x = Math.sign(ca) * Math.pow(Math.abs(ca), e) * rx; let y = Math.sign(sa) * Math.pow(Math.abs(sa), e) * ry; if (t === 'kocie' && x * s > 0 && y > 0) y += x * s * .26; pkt.push(V3(c[0] + x, c[1] + y, zz - Math.abs(c[0] + x - s * .012) * .14)); }
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkt, true), 56, gr, 8, true), mat);
      const sh = new THREE.Shape(pkt.map(p => new THREE.Vector2(p.x, p.y))), sg = new THREE.ShapeGeometry(sh), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) sp.setZ(i, zz - Math.abs(sp.getX(i) - s * .012) * .14); sg.computeVertexNormals(); mesh(sg, M.szklo, G, false).renderOrder = 3;
      const u = W(s * .08, .012, -.012);
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(c[0] + s * rx, c[1] + .006, zz - .006), V3(c[0] + s * (rx + .014), c[1] + .008, zz - .032), V3(u[0] + s * .004, u[1] + .01, u[2] + .016), V3(u[0] + s * .004, u[1] - .004, u[2] - .012)]), 24, gr * .8, 6), mat);
      if (s > 0) mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-c[0] + rx * .92, c[1] + .004, zz - .002), V3(0, c[1] + .009, zz + .001), V3(c[0] - rx * .92, c[1] + .004, zz - .002)]), 14, gr * .85, 6), mat);
    }
  }

  // --- tułów i ubranie ---
  const ub = matUbrania(), uu = ub.userData.u; wlasne.push(ub);
  uu.uK.value.set(k.kolor); uu.uS.value.set(k.ubranie === 'sweter' ? k.kolor : k.ubranie === 'garnitur' && !k.bezKrawata ? '#d6d2c8' : k.koszula); uu.uTyp.value = UBRANIA.indexOf(k.ubranie); uu.uKrata.value = k.krata && k.ubranie !== 'sweter' && (k.ubranie !== 'garnitur' || k.bezKrawata) ? 1 : 0;
  const tulow = new THREE.Group(); grupa.add(tulow); const sb = k.ko ? .9 : 1 + (k.pulchny || 0) * .07;
  const TP = Float32Array.from(T.P); for (let i = 0; i < T.N; i++) { const y = TP[i * 3 + 1], w = 1 + (sb - 1) * gl(-.17, -.24, y); TP[i * 3] *= w; }
  mesh(geoZ(TP, T.I), ub, tulow);
  const ftl = (x, y, zz) => pole(TULOW, x / sb, y, zz), naTors = (x, y, o = .004) => V3(x, y, -.018 + trafienie(ftl, x, y, -.018, 0, 0, 1, .2) + o);
  const promien = (a, y, o, max = 1) => { const t = Math.min(trafienie(ftl, 0, y, -.018, Math.sin(a), 0, Math.cos(a), .2), max) + o; return [Math.sin(a) * t, y, -.018 + Math.cos(a) * t]; };
  const pas_ = (mat, przerwa, gora, dol, o1, o2) => { // opaska wokół szyi: kołnierzyk (z przerwą z przodu) albo ściągacz
    const n = 72, P = [], I = []; for (let i = 0; i <= n; i++) { const a = przerwa + (2 * PI - 2 * przerwa) * i / n, f = Math.min(a, 2 * PI - a), rog = przerwa ? Math.exp(-((f - .34) ** 2) / .07) : 0, przod = Math.cos(a) * .5 + .5;
      const A = promien(a, gora - przod * .012, o1, .064), B_ = promien(a, gora - (dol + rog * .022) - przod * .012, o2 + rog * .002, przerwa ? .07 + rog * .012 : .064); P.push(...A, ...B_); if (i) { const q = i * 2; I.push(q - 2, q - 1, q, q - 1, q + 1, q); } }
    return mesh(geoZ(new Float32Array(P), I), mat, tulow); };
  const platek = (pkt, mat) => { // gładka łatka leżąca na torsie: czworokąt (kołnierzyk, klapy)
    const n = 8, P = [], I = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = i / n, v = j / n, a = pkt[0], b = pkt[1], c = pkt[2], d = pkt[3], x = (a[0] * (1 - u) + b[0] * u) * (1 - v) + (d[0] * (1 - u) + c[0] * u) * v, y = (a[1] * (1 - u) + b[1] * u) * (1 - v) + (d[1] * (1 - u) + c[1] * u) * v, p = naTors(x, y, .0055 + Math.sin(u * PI) * .0015); P.push(p.x, p.y, p.z); if (i && j) { const q = i * (n + 1) + j, r = q - n - 1; I.push(r - 1, q - 1, q, r - 1, q, r); } } return mesh(geoZ(new Float32Array(P), I), mat, tulow); };
  const tkanina = (col, r = .8) => { const m = new THREE.MeshStandardMaterial({ color: col, roughness: r, side: THREE.DoubleSide }); wlasne.push(m); return m; };
  const kolnierz = col => pas_(tkanina(col, .82), .13, -.163, .017, .0062, .0105);
  if (k.ubranie === 'garnitur') {
    kolnierz(k.bezKrawata ? k.koszula : '#d6d2c8'); const kl_ = tkanina(kolor(k.kolor).multiplyScalar(.82), .6);
    for (const s of [-1, 1]) { platek([[s * .056, -.176], [s * .105, -.225], [s * .06, -.262], [s * .03, -.222]], kl_); platek([[s * .034, -.228], [s * .074, -.262], [s * .012, -.335], [s * .002, -.335]], kl_); }
    const kr = tkanina(k.krawat, .45); if (!k.bezKrawata) platek([[-.01, -.205], [.01, -.205], [.008, -.222], [-.008, -.222]], kr); if (!k.bezKrawata) platek([[-.007, -.222], [.007, -.222], [.017, -.318], [-.017, -.318]], kr);
  } else if (k.ubranie === 'skora') {
    const kl_ = tkanina(kolor(k.kolor).multiplyScalar(1.15), .35); for (const s of [-1, 1]) { platek([[s * .044, -.168], [s * .098, -.212], [s * .068, -.268], [s * .03, -.228]], kl_); const p = naTors(s * .074, -.252, .009); mesh(new THREE.SphereGeometry(.005, 12, 8), M.stal, tulow).position.copy(p); }
  } else if (k.ubranie === 'sweter') {
    pas_(tkanina(kolor(k.kolor).multiplyScalar(.8), .95), 0, -.166, .014, .004, .0048);
  } else {
    kolnierz(k.koszula);
    for (let i = 0; i < 4; i++) { const y = -.215 - i * .025; if (k.ubranie === 'ogrodniczki' && y < -.268) break; mesh(new THREE.SphereGeometry(.0042, 10, 8).scale(1, 1, .5), tkanina('#d8d0bc', .4), tulow).position.copy(naTors(0, y, .003)); }
    if (k.ubranie === 'ogrodniczki') { for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(.0085, 16, 10).scale(1, 1, .55), M.zloto, tulow).position.copy(naTors(s * .071, -.276, .004)); const kp = naTors(.03, -.318, .004); const o = mesh(new THREE.CylinderGeometry(.0028, .0028, .045, 8), M.stal, tulow); o.position.copy(kp).add(V3(0, .016, 0)); }
    else { const p = naTors(-.05, -.3, .004); const o = mesh(new THREE.CylinderGeometry(.0035, .0035, .05, 8), tkanina('#8d2026', .3), tulow); o.position.copy(p).add(V3(0, .012, 0)); }
  }
  return { grupa, glowa, tulow, oczy, zuchwa, ruchome, skora: su, k, wlasne, stan: '' };
}

/* ---------- ustawienie miny ---------- */
function przesuniecia(n, q, dol) {
  const I = [], m = [];
  for (let i = 0; i < q.length / 3; i++) { const y = q[i * 3 + 1], z = q[i * 3 + 2]; if (z < -.03 || y > .07 || y < -.135) continue; const d = ruch(n, q[i * 3], y, z, dol?.[i]); if (!d || Math.abs(d[0]) + Math.abs(d[1]) + Math.abs(d[2]) < .00015) continue; I.push(i * 3); m.push(d[0], d[1], d[2]); }
  return { I, m };
}
function ustaw(o, wagi) {
  const klucz = RUCHY.map(n => (wagi[n] || 0).toFixed(2)).join(',');
  if (klucz !== o.stan) {
    o.stan = klucz; const W = o.W ||= deformacja(o.k);
    for (const r of o.ruchome) {
      const p = r.geo.attributes.position, A = p.array; A.set(r.baza); let zmiana = false;
      for (const n of RUCHY) {
        const w = wagi[n]; if (!w) continue;
        let d = r.d[n];
        if (!d) { // przesunięcia liczone raz, tylko dla ruszonych wierzchołków
          const q = r.q, wsp = q === BAZA.P, M = (wsp && BAZA.ruchy?.[n]) || przesuniecia(n, q, r.dol), I = M.I, V = new Float32Array(I.length * 3);
          if (wsp) (BAZA.ruchy ||= {})[n] = M;
          for (let j = 0; j < I.length; j++) { const i = I[j], x = q[i], y = q[i + 1], z = q[i + 2], a = W(x, y, z), b = W(x + M.m[j * 3], y + M.m[j * 3 + 1], z + M.m[j * 3 + 2]); V[j * 3] = b[0] - a[0]; V[j * 3 + 1] = b[1] - a[1]; V[j * 3 + 2] = b[2] - a[2]; }
          d = r.d[n] = { I, V };
        }
        for (let j = 0; j < d.I.length; j++) { const i = d.I[j]; A[i] += d.V[j * 3] * w; A[i + 1] += d.V[j * 3 + 1] * w; A[i + 2] += d.V[j * 3 + 2] * w; zmiana = true; }
      }
      if (zmiana || r.zmieniona) { p.needsUpdate = true; if (r.mesh.material.userData.u) r.geo.computeVertexNormals(); }
      r.zmieniona = zmiana;
    }
    const zu = (wagi.zuchwa || 0); o.zuchwa.position.set(0, -.012 * zu, -.002 * zu);
  }
  o.skora.uCzerw.value = wagi.czerw || 0;
}

/* ---------- studio i jeden renderer poza ekranem ---------- */
const SZER = 384, WYS = 422;
let R = null, SCENA, KAMERA, bezGL = false;
function studio() {
  if (R || bezGL) return R;
  try {
    R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  } catch { bezGL = true; return null; }
  R.setPixelRatio(1); R.setSize(SZER, WYS, false); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .9; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.setClearColor(0, 0);
  R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); });
  SCENA = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(R), pokoj = new RoomEnvironment(); SCENA.environment = pm.fromScene(pokoj, .04).texture; SCENA.environmentIntensity = .46; pm.dispose();
  // światło trójpunktowe: główne, wypełniające, kontra
  const swiatlo = (col, moc, x, y, z) => { const l = new THREE.DirectionalLight(col, moc); l.position.set(x, y, z); SCENA.add(l); return l; };
  const k = swiatlo('#fff1e4', 2.25, -.62, .5, .7); k.castShadow = true; k.shadow.mapSize.set(1024, 1024); Object.assign(k.shadow.camera, { left: -.24, right: .24, top: .24, bottom: -.3, near: .3, far: 2 }); k.shadow.bias = -.0004; k.shadow.normalBias = .0022; k.shadow.radius = 7;
  swiatlo('#cdd9ff', .55, .8, .05, .6); swiatlo('#e6eeff', 2.6, .7, .5, -.75); swiatlo('#ffd9b8', .9, -.8, .1, -.6);
  KAMERA = new THREE.PerspectiveCamera(17, SZER / WYS, .3, 4); KAMERA.position.set(0, -.02, 1.36); KAMERA.lookAt(0, -.052, 0);
  return R;
}
const MODELE = new Map(), KADRY = new Map();
function model(k, klucz, lod) {
  klucz += lod;
  let o = MODELE.get(klucz);
  if (o) { MODELE.delete(klucz); MODELE.set(klucz, o); return o; }
  o = zbuduj(k, lod); MODELE.set(klucz, o);
  if (MODELE.size > 14) { const [stary, s] = MODELE.entries().next().value; MODELE.delete(stary); for (const g of s.wlasne) g.dispose(); }
  return o;
}
function renderuj(o, w, h, wagi, poza) {
  ustaw(o, wagi);
  const t = poza.t || 0;
  o.glowa.rotation.set((wagi.spusc ? .09 : 0) + (poza.kiw || 0), (poza.obrot || 0) + (wagi.bok ? -.1 : 0) + o.k.skret, (wagi.przechyl ? .13 : wagi.spusc ? -.04 : wagi.bok ? .05 : 0) + (poza.przechyl || 0));
  o.tulow.position.y = .03 + Math.sin(t * 1.9) * .0012;
  for (const e of o.oczy) e.o.rotation.set((wagi.spusc ? .2 : -.01) + (poza.gy || 0), (poza.gx || 0) + (wagi.bok ? .3 : 0) - (wagi.zez ? e.s * .26 : 0) - o.k.skret * .8, 0);
  SCENA.add(o.grupa);
  R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true); R.clear(); R.render(SCENA, KAMERA);
  SCENA.remove(o.grupa);
}
function tloRys(g, w, h, tlo) {
  const gr = g.createRadialGradient(w * .5, h * .36, w * .05, w * .5, h * .5, w * .86);
  gr.addColorStop(0, '#3b424b'); gr.addColorStop(.55, '#232830'); gr.addColorStop(1, '#111419'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (tlo && /^#[0-9a-f]{6}$/i.test(tlo)) { const t = g.createRadialGradient(w * .72, h * .25, 0, w * .72, h * .3, w * .75); t.addColorStop(0, tlo + 'aa'); t.addColorStop(1, tlo + '00'); g.fillStyle = t; g.fillRect(0, 0, w, h); }
}
const rr = (g, w, h) => { const r = w * .09; g.beginPath(); g.roundRect(0, 0, w, h, r); g.clip(); };

export function portret(wyglad = {}, opcje = {}) {
  const { mina = 'neutral', rozmiar = 200, ziarno, tlo } = opcje;
  const k = cechy(wyglad, ziarno), klucz = JSON.stringify([k.klucz, wyglad]);
  k.uszy_ = k.uszy || 1; k.brwi ||= 1;
  const el = document.createElement('canvas'); el.className = 'portret';
  const dpr = Math.min(2, globalThis.devicePixelRatio || 1), w = Math.max(48, Math.min(SZER, Math.round(rozmiar * dpr))), h = Math.round(w * 1.1);
  el.width = w; el.height = h; el.style.cssText = `display:inline-block;width:${rozmiar}px;height:${rozmiar * 1.1}px;vertical-align:bottom`;
  const g = el.getContext('2d');
  const st = { mina: MINY.includes(mina) ? mina : 'neutral', mowa: 0, t: 0, mrug: 0, nast: performance.now() + 1500 + Math.random() * 2500 };

  const kopiuj = zrodlo => { g.clearRect(0, 0, w, h); g.save(); rr(g, w, h); tloRys(g, w, h, tlo); g.drawImage(zrodlo, 0, 0); g.restore(); };
  function rysuj(animacja) {
    const kk = `${klucz}|${st.mina}|${w}`;
    if (!animacja && KADRY.has(kk)) { kopiuj(KADRY.get(kk)); return; }
    if (!studio()) { g.save(); rr(g, w, h); tloRys(g, w, h, tlo); g.fillStyle = '#4a525c'; g.beginPath(); g.arc(w / 2, h * .42, w * .22, 0, 7); g.ellipse(w / 2, h, w * .42, h * .28, 0, 0, 7); g.fill(); g.restore(); return; }
    const o = model(k, klucz, w < 210 ? .7 : 1), wagi = animacja && st.w ? { ...st.w } : { ...MINA[st.mina] };
    if (animacja) { wagi.zuchwa = Math.max(wagi.zuchwa || 0, st.mowa * (.55 + .35 * Math.abs(Math.sin(st.t * 17)))); wagi.dziub = (wagi.dziub || 0) + st.mowa * .35 * Math.max(0, Math.sin(st.t * 7)); wagi.brwiG = (wagi.brwiG || 0) + st.mowa * .18; if (st.mrug > 0) wagi.mrug = 1; }
    renderuj(o, w, h, wagi, animacja ? { t: st.t, obrot: Math.sin(st.t * 1.3) * .045, kiw: Math.sin(st.t * 2.1) * .02 - st.mowa * .015, przechyl: Math.sin(st.t * .9) * .018, gx: Math.sin(st.t * .7) * .04 } : {});
    g.clearRect(0, 0, w, h); g.save(); rr(g, w, h); tloRys(g, w, h, tlo); g.drawImage(R.domElement, 0, WYS - h, w, h, 0, 0, w, h); g.restore();
    if (!animacja) { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(R.domElement, 0, WYS - h, w, h, 0, 0, w, h); KADRY.set(kk, c); if (KADRY.size > 90) KADRY.delete(KADRY.keys().next().value); }
  }
  let ostatni = 0;
  el.mow = poziom => {
    const p = kl(+poziom || 0), teraz = performance.now();
    if (p <= .01 && !st.ruszony) return;
    st.t += Math.min(.1, (teraz - (ostatni || teraz - 60)) / 1000); ostatni = teraz;
    st.mowa = p <= .01 ? 0 : st.mowa + (p - st.mowa) * .75;
    st.mrug = 0; if (teraz > st.nast) { st.mrug = 1; if (teraz > st.nast + 110) st.nast = teraz + 1600 + Math.random() * 3000; }
    st.ruszony = st.mowa > .01; rysuj(st.ruszony);
  };
  el.mina = nazwa => { if (!MINA[nazwa] || nazwa === st.mina) return; st.mina = nazwa; rysuj(false); };
  /* żywa twarz: mina przechodzi płynnie, usta idą za głosem, oczy mrugają także u słuchacza. Wołać w kółko, nastroj(n) zmienia minę. */
  el.nastroj = n => { if (MINA[n]) st.mina = n; };
  el.zyj = poziom => {
    const teraz = performance.now(), dt = Math.min(.25, (teraz - (ostatni || teraz - 50)) / 1000), p = kl(+poziom || 0); ostatni = teraz; st.t += dt; st.mowa += ((p > .015 ? .22 + p * .95 : 0) - st.mowa) * Math.min(1, dt * 16);
    const c = MINA[st.mina], W = st.w ||= { ...c }; for (const n of new Set([...Object.keys(W), ...Object.keys(c)])) { W[n] = (W[n] || 0) + ((c[n] || 0) - (W[n] || 0)) * Math.min(1, dt * 7); if (Math.abs(W[n]) < .01 && !c[n]) delete W[n]; }
    st.mrug = 0; if (teraz > st.nast) { st.mrug = 1; if (teraz > st.nast + 130) st.nast = teraz + 1300 + Math.random() * 2800; } rysuj(true);
  };
  rysuj(false);
  return el;
}
// przygotowanie siatek bazowych w wolnej chwili, żeby pierwszy portret nie czekał
if (typeof requestIdleCallback === 'function') requestIdleCallback(() => { baza(); tulowBaza(); ucho(); }, { timeout: 3000 });
