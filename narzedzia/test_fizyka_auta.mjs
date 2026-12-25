// Te same próby dla każdego auta z AUTA: node narzedzia/test_fizyka_auta.mjs [typ ...]
// Wypisuje tylko odstępstwa od realnych widełek i jedną linię podsumowania; kod wyjścia 1 przy błędach.
import { AUTA, SILNIKI, noweAuto, policz } from '../js/dane.js';
import { Pojazd, zderzenia } from '../js/fizyka.js';

const DT = 1 / 60;
const plaski = { wys: () => 0, tarcie: () => 1, przeszkody: () => [] };

// katalogowo: [vmax km/h, czas s, do ilu km/h]; auta zmyślone (karawan, zenek, poslaniec) – wg mocy i masy
const REAL = {
  c5: [188, 12.8], prius: [170, 10.9], rx8: [235, 6.4], passat: [208, 10], mazda6: [214, 8.9], p306: [196, 10.5], thalia: [170, 13], yaris: [155, 14],
  golf: [188, 11.4], m323f: [182, 11.5], punto: [155, 14.5], maluch: [105, 23, 80], polonez: [155, 16], maybach: [250, 5.4], infiniti: [245, 6.4], tico: [145, 17],
  trabant: [105, 22, 80], syrena: [120, 24, 80], corsa: [170, 13], klasaa: [182, 10.8], bmw7: [250, 6.9], klasas: [250, 6.5], lexus: [250, 6.3], swift: [175, 11],
  getz: [151, 15.6], i30: [187, 12.6], astra: [188, 11.5], seicento: [150, 14.5], panda: [155, 14], uno: [145, 17], truck: [140, 20], hilux: [150, 18],
  ducato: [148, 18], t4: [157, 17], zuk: [100, 11, 60], autosan: [95, 18, 50], laweta: [145, 19], niva: [137, 19], jimny: [140, 14], wrangler: [170, 10],
  cherokee: [195, 8.6], caliber: [184, 11], charger: [250, 6], ram: [185, 7.8], mustang: [240, 5.5], karawan: [215, 6.5], zenek: [300, 4],
  mini: [200, 9.2], ami: [46, 9, 40], multipla: [170, 12.8], poslaniec: [150, 17], leaf: [145, 11.5], zoe: [135, 13.5], tesla: [233, 4.4], i3: [150, 7.3],
  ioniq: [185, 10.8], spring: [125, 19], phaeton: [250, 6.1], bentley: [315, 4.8], lambo: [315, 4], ferrari: [315, 4], auris: [180, 10.9],
};
const TOL_V = 0.10, TOL_T = 0.3;

let bledy = 0, prob = 0;
const zle = new Set();
function spr(ok, typ, proba, wartosc, widelki) {
  prob++;
  if (ok) return;
  bledy++; zle.add(typ);
  console.log(`${typ.padEnd(9)} ${proba.padEnd(26)} ${String(wartosc).padEnd(22)} widełki: ${widelki}`);
}
const zakres = (v, [a, b], typ, proba, jedn = '', miejsc = 1) => spr(v >= a && v <= b, typ, proba, `${v.toFixed(miejsc)}${jedn}`, `${a.toFixed(miejsc)}–${b.toFixed(miejsc)}${jedn}`);

function spec(typ) {
  const a = noweAuto(typ);
  for (const k in a.stan) a.stan[k] = 1;
  for (const k of a.kola) k.bieznik = .8;
  return policz(a).spec;
}
const skonczone = p => [p.x, p.y, p.z, p.yaw, p.pitch, p.roll, p.vx, p.vz, p.vy, p.wy, p.obr, ...p.kola.flatMap(k => [k.y, k.omega, k.fz, k.obrot])].every(Number.isFinite);
const jedz = (p, t, f) => { for (let i = 0; i < Math.round(t / DT); i++) { p.krok(DT); if (f?.((i + 1) * DT) === false) break; } };
const rozpedz = (p, kmh) => { p.vx = Math.sin(p.yaw) * kmh / 3.6; p.vz = Math.cos(p.yaw) * kmh / 3.6; for (const k of p.kola) k.omega = kmh / 3.6 / p.spec.R; p.v = kmh / 3.6; };
const trzymaj = (p, kmh) => { p.wej.gaz = Math.max(0, Math.min(1, (kmh / 3.6 - p.v) * 0.6 + 0.25)); };
const energia = p => 0.5 * p.m * (p.vx * p.vx + p.vz * p.vz) + 0.5 * p.Iy * p.wy * p.wy;

// klasy zależne od danych auta
function klasy(typ) {
  const A = AUTA[typ], s = spec(typ);
  const sport = s.hCG <= 0.47 && !SILNIKI[A.silnik].ev;
  const ciezki = !!A.duzy, wysoki = A.H >= 1.7, stary = A.rok < 1990 && typ !== 'zenek';
  // droga hamowania 100-0 [m]
  const ham = ciezki ? [42, 65] : stary ? [41, 62] : sport ? [33, 43] : wysoki ? [38, 54] : !s.abs ? [38, 55] : [35, 47];
  // ustalone przyspieszenie boczne [g]
  const gb = ciezki ? [0.55, 0.7] : typ === 'zenek' || (sport && A.luks) ? [0.9, 1.3] : wysoki ? [0.55, 0.88] : stary ? [0.55, 0.85] : sport ? [0.82, 1.1] : [0.7, 0.98];
  return { ham, gb };
}

function przyspieszenie(typ) {
  const [rv, rt, cel = 100] = REAL[typ];
  const p = new Pojazd(spec(typ), plaski);
  p.wej.gaz = 1;
  let t = null, vmax = 0, poprz = 0;
  jedz(p, 150, czas => {
    const v = p.v * 3.6;
    if (t === null && v >= cel) t = czas;
    vmax = Math.max(vmax, v);
    if (Math.round(czas / DT) % 600 === 0) { if (czas >= 30 && vmax - poprz < 0.3) return false; poprz = vmax; }
  });
  spr(skonczone(p), typ, 'prosta: NaN', 'NaN', 'liczby skończone');
  zakres(vmax, [rv * (1 - TOL_V), rv * (1 + TOL_V)], typ, 'vmax', ' km/h', 0);
  if (t === null) spr(false, typ, `0-${cel} km/h`, 'nie osiąga', `${(rt * (1 - TOL_T)).toFixed(1)}–${(rt * (1 + TOL_T)).toFixed(1)} s`);
  else zakres(t, [rt * (1 - TOL_T), rt * (1 + TOL_T)], typ, `0-${cel} km/h`, ' s');
}

function hamowanie(typ, { ham }) {
  const p = new Pojazd(spec(typ), plaski);
  const kmh = Math.min(100, REAL[typ][0] * 0.95);
  jedz(p, 1); rozpedz(p, kmh); jedz(p, 0.3, () => trzymaj(p, kmh));
  const v0 = Math.hypot(p.vx, p.vz), x0 = p.x, z0 = p.z, yaw0 = p.yaw;
  p.wej.gaz = 0; p.wej.hamulec = 1;
  let maxYaw = 0;
  jedz(p, 15, () => { maxYaw = Math.max(maxYaw, Math.abs(p.yaw - yaw0)); return p.v > 0.3; });
  spr(skonczone(p), typ, 'hamowanie: NaN', 'NaN', 'liczby skończone');
  zakres(Math.hypot(p.x - x0, p.z - z0) * (100 / 3.6 / v0) ** 2, ham, typ, 'hamowanie 100-0', ' m');
  spr(maxYaw < 0.15, typ, 'hamowanie: obrót', `${(maxYaw * 180 / Math.PI).toFixed(1)}°`, '< 8.6°');
  spr(Math.abs(p.x - x0) < 2, typ, 'hamowanie: zjazd w bok', `${Math.abs(p.x - x0).toFixed(1)} m`, '< 2 m');
}

function kolo(typ, { gb }) {
  let g = 0, maxRoll = 0, unies = 0;
  for (const cel of [40, 60, 80]) {
    const kmh = Math.min(cel, REAL[typ][0] * 0.9);
    const p = new Pojazd(spec(typ), plaski);
    rozpedz(p, kmh);
    const hist = []; let bezWewn = 0;
    jedz(p, 10, t => {
      p.wej.skret = Math.min(1, t / 7); trzymaj(p, kmh);
      hist.push(Math.abs(p.gLat)); if (hist.length > 60) hist.shift();
      if (hist.length === 60) g = Math.max(g, hist.reduce((a, b) => a + b) / 60);
      maxRoll = Math.max(maxRoll, Math.abs(p.roll));
      // koła po wewnętrznej (przy skręcie w lewo: 0 i 2) oba w powietrzu = zaczątek wywrotki
      bezWewn = p.kola[0].fz === 0 && p.kola[2].fz === 0 ? bezWewn + DT : 0;
      unies = Math.max(unies, bezWewn);
    });
    spr(skonczone(p), typ, `koło ${cel}: NaN`, 'NaN', 'liczby skończone');
  }
  zakres(g, gb, typ, 'stałe koło: g boczne', ' g', 2);
  spr(maxRoll < 0.17 && unies < 0.5, typ, 'stałe koło: wywrotka', `roll ${(maxRoll * 180 / Math.PI).toFixed(1)}°, ${unies.toFixed(1)} s`, '< 9.7°, < 0.5 s bez kół wewn.');
}

// próg 7 cm, długość 0.9 m, profil cos²
function prog(typ) {
  const Z = 15, DL = 0.9, H = 0.07;
  const sw = { ...plaski, wys: (x, z) => Math.abs(z - Z) < DL / 2 ? H * Math.cos(Math.PI * (z - Z) / DL) ** 2 : 0 };
  const p = new Pojazd(spec(typ), sw);
  jedz(p, 2);
  const y0 = p.y, pitch0 = p.pitch;
  rozpedz(p, 30);
  let gora = 0, lot = 0, maxLot = 0, kat = 0, po = 0, odchY = 0, odchP = 0, ok = true;
  const zaProgiem = Z + DL / 2 + p.spec.wb / 2;
  jedz(p, 8, () => {
    trzymaj(p, 30);
    ok = ok && skonczone(p);
    gora = Math.max(gora, p.y - y0);
    lot = p.kola.every(k => k.fz === 0) ? lot + DT : 0; maxLot = Math.max(maxLot, lot);
    kat = Math.max(kat, Math.abs(p.pitch - pitch0), Math.abs(p.roll));
    if (p.z > zaProgiem) {
      po += DT;
      if (po > 2) { odchY = Math.max(odchY, Math.abs(p.y - y0)); odchP = Math.max(odchP, Math.abs(p.pitch - pitch0)); }
      if (po > 2.5) return false;
    }
  });
  spr(ok, typ, 'próg: NaN', 'NaN', 'liczby skończone');
  spr(po > 2.5, typ, 'próg: nie przejechał', `z=${p.z.toFixed(1)}`, `> ${zaProgiem.toFixed(1)}`);
  spr(gora < 0.15 && maxLot < 0.15 && kat < 0.12, typ, 'próg: odlot', `+${(gora * 100).toFixed(0)} cm, lot ${maxLot.toFixed(2)} s, ${(kat * 180 / Math.PI).toFixed(1)}°`, '< 15 cm, < 0.15 s, < 6.9°');
  spr(odchY < 0.015 && odchP < 0.01, typ, 'próg: po 2 s', `y ${(odchY * 100).toFixed(1)} cm, ${(odchP * 180 / Math.PI).toFixed(2)}°`, '< 1.5 cm, < 0.57°');
}

// przebieg zderzenia: energia układu nie rośnie, brak NaN
function zderz(typ, nazwa, auta, sw, t = 3) {
  const E0 = auta.reduce((a, p) => a + energia(p), 0);
  let Emax = 0, ok = true, uderzen = 0, maxY = 0;
  const y0 = auta.map(p => p.y);
  for (const p of auta) p.na.uderzenie = e => { uderzen++; ok = ok && Number.isFinite(e.lx + e.lz + e.nx + e.nz + e.sila); };
  for (let i = 0; i < t / DT; i++) {
    for (const p of auta) p.krok(DT);
    zderzenia(auta, sw);
    Emax = Math.max(Emax, auta.reduce((a, p) => a + energia(p), 0));
    auta.forEach((p, j) => { ok = ok && skonczone(p); maxY = Math.max(maxY, Math.abs(p.y - y0[j])); });
  }
  spr(ok, typ, `${nazwa}: NaN`, 'NaN', 'liczby skończone');
  spr(uderzen > 0, typ, `${nazwa}: brak styku`, '0 zdarzeń', '> 0');
  spr(Emax <= E0 * 1.02, typ, `${nazwa}: energia`, `×${(Emax / E0).toFixed(2)}`, '≤ ×1.02');
  spr(maxY < 0.3, typ, `${nazwa}: wyrzut w górę`, `${(maxY * 100).toFixed(0)} cm`, '< 30 cm');
}

function zderzeniaProby(typ) {
  const nowy = (t, sw, x, z, yaw, kmh) => { const p = new Pojazd(spec(t), sw); p.ustaw(x, z, yaw); jedz(p, 1); rozpedz(p, kmh); return p; };
  for (const [nazwa, o] of [['ściana', { t: 'box', x: 0, z: 12, hx: 20, hz: 1, rot: 0 }], ['słupek', { t: 'kolo', x: 0.4, z: 12, r: 0.25 }]]) {
    const sw = { ...plaski, przeszkody: () => [o] };
    const p = nowy(typ, sw, 0, 0, 0, 50);
    zderz(typ, nazwa, [p], sw);
    if (o.t === 'box') spr(p.z < o.z, typ, 'ściana: przeniknięcie', `z=${p.z.toFixed(1)}`, `< ${o.z}`);
  }
  const a = nowy(typ, plaski, 0, 0, 0, 40), b = nowy('thalia', plaski, 0.5, 14, Math.PI, 40);
  zderz(typ, 'czołówka z autem', [a, b], plaski);
  spr(a.z < b.z, typ, 'czołówka: przenikanie', `${a.z.toFixed(1)} / ${b.z.toFixed(1)}`, 'auta się nie mijają');
}

function bezKola(typ) {
  const pelne = new Pojazd(spec(typ), plaski), p = new Pojazd(spec(typ), plaski);
  pelne.wej.gaz = p.wej.gaz = 1;
  jedz(pelne, 13); jedz(p, 5);
  p.zdejmijKolo(0);
  jedz(p, 25);
  const v = p.v * 3.6, pv = pelne.v * 3.6;
  spr(skonczone(p), typ, 'bez koła: NaN', 'NaN', 'liczby skończone');
  spr(v > 5 && v < Math.max(45, pv * 0.5), typ, 'bez koła: jazda', `${v.toFixed(0)} km/h`, `5–${Math.max(45, pv * 0.5).toFixed(0)} km/h (z kołami ${pv.toFixed(0)})`);
  // ruszenie od zera
  const q = new Pojazd(spec(typ), plaski);
  q.zdejmijKolo(0); jedz(q, 2); q.wej.gaz = 1; jedz(q, 6);
  const vq = Math.hypot(q.vx, q.vz) * 3.6;
  spr(skonczone(q) && vq > 5, typ, 'bez koła: ruszanie', `${vq.toFixed(1)} km/h po 6 s`, '> 5 km/h');
}

function postoj(typ) {
  const p = new Pojazd(spec(typ), plaski);
  jedz(p, 2);
  const { x, z, y, yaw, pitch, roll } = p;
  jedz(p, 5);
  const d = Math.hypot(p.x - x, p.z - z), dy = Math.abs(p.y - y), kat = Math.max(Math.abs(p.yaw - yaw), Math.abs(p.pitch - pitch), Math.abs(p.roll - roll));
  spr(skonczone(p) && d < 0.01 && dy < 0.003 && kat < 0.002, typ, 'postój 5 s', `${(d * 100).toFixed(1)} cm, y ${(dy * 1000).toFixed(1)} mm, ${kat.toFixed(4)} rad`, '< 1 cm, < 3 mm, < 0.002 rad');
}

const t0 = Date.now();
const typy = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(AUTA);
for (const typ of typy) {
  if (!AUTA[typ]) { spr(false, typ, 'typ', 'nieznany', 'klucz z AUTA'); continue; }
  if (!REAL[typ]) { spr(false, typ, 'dane wzorcowe', 'brak', 'dopisz do REAL'); continue; }
  const k = klasy(typ);
  try {
    przyspieszenie(typ); hamowanie(typ, k); kolo(typ, k); prog(typ); zderzeniaProby(typ); bezKola(typ); postoj(typ);
  } catch (e) { spr(false, typ, 'wyjątek', e.message, 'bez wyjątków'); }
}
console.log(`Auta: ${typy.length}, sprawdzeń: ${prob}, odstępstw: ${bledy} (aut z błędami: ${zle.size}), czas ${((Date.now() - t0) / 1000).toFixed(1)} s`);
process.exit(bledy ? 1 : 0);
