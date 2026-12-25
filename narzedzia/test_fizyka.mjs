// Test fizyki i kierowców: node narzedzia/test_fizyka.mjs
import { AUTA, noweAuto, policz } from '../js/dane.js';
import { Pojazd, zderzenia } from '../js/fizyka.js';
import { Kierowca, Policjant, Derbista } from '../js/kierowca.js';

// powtarzalne losowanie (ZIARNO=n zmienia przebieg)
let ziarno = Number(process.env.ZIARNO || 1);
Math.random = () => (ziarno = (ziarno * 48271) % 2147483647) / 2147483647;
let bledy = 0;
const spr = (ok, opis) => { if (!ok) { bledy++; console.log('BŁĄD:', opis); } };
const plaski = { wys: () => 0, tarcie: () => 1, przeszkody: () => [] };
const DT = 1 / 60;
// egzemplarz w dobrym stanie, seryjny
function spec(typ) {
  const a = noweAuto(typ);
  for (const k in a.stan) a.stan[k] = 1;
  for (const k of a.kola) k.bieznik = .8;
  return policz(a).spec;
}
const auto = (typ, sw = plaski) => new Pojazd(spec(typ), sw);
const skonczone = p => [p.x, p.y, p.z, p.yaw, p.pitch, p.roll, p.vx, p.vz, p.obr, ...p.kola.flatMap(k => [k.y, k.omega, k.fz, k.obrot])].every(Number.isFinite);
const jedz = (p, t, f) => { for (let i = 0; i < t / DT; i++) { f?.(i * DT); p.krok(DT); } };

// rzeczywiste: [vmax km/h, 0-100 s]
const REAL = { niva: [137, 19], jimny: [140, 14], wrangler: [170, 10], cherokee: [195, 8.6], caliber: [184, 11], charger: [250, 6], ram: [195, 7.8], mustang: [240, 5.8], swift: [175, 11], getz: [151, 15.6], i30: [187, 12.6], astra: [188, 11.5], seicento: [150, 14.5], panda: [155, 14], uno: [145, 17], truck: [143, 18], hilux: [150, 18], ducato: [148, 19], t4: [157, 17.5], zuk: [100, 45], autosan: [95, 0], laweta: [140, 20], tico: [143, 17], trabant: [108, 30], syrena: [120, 30], corsa: [170, 13], klasaa: [182, 10.8], bmw7: [250, 6.9], klasas: [250, 6.5], lexus: [250, 6.7], c5: [190, 12.5], prius: [170, 10.9], rx8: [235, 6.4], passat: [208, 9.8], mazda6: [215, 9], p306: [196, 10], thalia: [162, 13], yaris: [155, 13.5],
  golf: [188, 11.5], m323f: [190, 10.5], punto: [155, 14.5], maluch: [105, 45], polonez: [155, 16], karawan: [215, 6], zenek: [300, 4], maybach: [250, 5.4], infiniti: [245, 6.4] };

console.log('auto     0-100 (ref)   vmax (ref)   100-0 m   g boczne');
for (const typ in AUTA) {
  let p = auto(typ);
  p.wej.gaz = 1;
  let t100 = null, vmax = 0;
  jedz(p, 90, t => { if (!t100 && p.v * 3.6 >= 100) t100 = t; vmax = Math.max(vmax, p.v * 3.6); });
  // hamowanie
  p = auto(typ); p.wej.gaz = 1;
  for (let i = 0; i < 4000 && p.v * 3.6 < (typ === 'maluch' ? 95 : 101); i++) p.krok(DT);
  const v0 = p.v, x0 = p.x, z0 = p.z;
  p.wej.gaz = 0; p.wej.hamulec = 1;
  for (let i = 0; i < 1000 && p.v > 0.3; i++) p.krok(DT);
  const droga = Math.hypot(p.x - x0, p.z - z0) * (100 / 3.6 / v0) ** 2;
  // przeciążenie boczne: stała prędkość, coraz większy skręt
  let g = 0;
  for (const kmh of [60, 80]) {
    p = auto(typ);
    p.vz = kmh / 3.6; for (const k of p.kola) k.omega = p.vz / p.spec.R;
    const hist = [];
    jedz(p, 8, t => {
      p.wej.skret = Math.min(1, t / 6);
      p.wej.gaz = Math.max(0, Math.min(1, (kmh / 3.6 - p.v) * 0.6 + 0.25));
      hist.push(Math.abs(p.gLat)); if (hist.length > 60) hist.shift();
      if (hist.length === 60) g = Math.max(g, hist.reduce((a, b) => a + b) / 60);
    });
    spr(skonczone(p), typ + ' NaN w zakręcie');
  }
  const [rv, rt] = REAL[typ] || [0, 0];
  console.log(typ.padEnd(8), (t100 ? t100.toFixed(1) : '—').padStart(5), `(${rt})`.padEnd(7), vmax.toFixed(0).padStart(4), `(${rv})`.padEnd(7), droga.toFixed(1).padStart(6), g.toFixed(2).padStart(8));
  if (REAL[typ]) spr(Math.abs(vmax - rv) / rv < 0.09, `${typ} vmax ${vmax.toFixed(0)} zamiast ~${rv}`);
  if (REAL[typ]) spr(['maluch', 'zuk', 'autosan'].includes(typ) || (t100 && Math.abs(t100 - rt) / rt < 0.25), `${typ} 0-100 ${t100?.toFixed(1)} zamiast ~${rt}`);
  const D_ = AUTA[typ]; spr(droga > (['zenek', 'lambo', 'ferrari'].includes(typ) ? 34 : 36) && droga < (D_.duzy || typ === 'ami' ? 56 : 48), `${typ} hamowanie ${droga.toFixed(1)} m`);
  spr(g > (D_.duzy ? .6 : .72) && g < (typ === 'zenek' ? 1.05 : 0.97), `${typ} g boczne ${g.toFixed(2)}`);
}

// postój: płasko i na pochyłości 6%
for (const [nazwa, sw] of [['płasko', plaski], ['pochyłość', { wys: (x, z) => z * 0.06 + x * 0.03 }]]) {
  for (const typ of ['thalia', 'maluch', 'karawan']) {
    const p = auto(typ, sw);
    jedz(p, 2);
    const x = p.x, z = p.z, yaw = p.yaw, y = p.y;
    jedz(p, 5);
    const d = Math.hypot(p.x - x, p.z - z);
    spr(d < 0.01 && Math.abs(p.yaw - yaw) < 0.002 && Math.abs(p.y - y) < 0.003, `${typ} ${nazwa}: dryf ${d.toFixed(3)} m, y ${(p.y - y).toFixed(4)}`);
  }
}
// wsteczny automatem i powrót do przodu
{
  const p = auto('thalia'); p.wej.hamulec = 1; jedz(p, 3);
  spr(p.bieg === -1 && p.v < -3, `wsteczny: bieg ${p.bieg} v ${p.v.toFixed(1)}`);
  p.wej.hamulec = 0; p.wej.gaz = 1; jedz(p, 4);
  spr(p.bieg >= 1 && p.v > 5, 'powrót do przodu');
}
// ręczny zarzuca tyłem, kontra pozwala wyjść
{
  const p = auto('rx8'); p.wej.gaz = 1; jedz(p, 5);
  p.wej.skret = 1; p.wej.reczny = 1; p.wej.gaz = 0; jedz(p, 1);
  p.wej.skret = 0; p.wej.reczny = 0; p.wej.gaz = 0.4; jedz(p, 4);
  spr(skonczone(p) && Math.abs(p.wy) < 0.3, `po ręcznym dalej się kręci: ${p.wy.toFixed(2)}`);
}
// utrata kół: każde osobno, dowleczenie się
for (const typ of ['thalia', 'polonez']) for (let i = 0; i < 4; i++) {
  const p = auto(typ); let zdarz = 0; p.na.kolo = () => zdarz++;
  p.wej.gaz = 1; jedz(p, 5);
  p.zdejmijKolo(i); jedz(p, 8);
  console.log(`bez koła ${i} ${typ}: v=${(p.v * 3.6).toFixed(0)} km/h, yaw=${p.yaw.toFixed(2)}`);
  spr(skonczone(p) && zdarz === 1 && p.v > 2 && p.v < 30, `${typ} bez koła ${i}: v=${p.v.toFixed(1)}`);
  p.wej.gaz = 0; p.wej.hamulec = 0; p.vx = p.vz = 0; p.wy = 0; jedz(p, 2);
  p.wej.gaz = 1; jedz(p, 5);
  spr(skonczone(p) && Math.hypot(p.vx, p.vz) > 2, `${typ} bez koła ${i} nie rusza`);
}
// luźne koło odpada; flak; hydro
{
  const s = spec('golf'); s.dokrecenie = [0.3, 1, 1, 1];
  const p = new Pojazd(s, plaski); p.wej.gaz = 0.6;
  jedz(p, 90, t => { p.wej.skret = Math.sin(t * 0.8) > 0 ? 0.6 : -0.6; });
  spr(!p.kola[0].jest, 'luźne koło nie odpadło, dokr ' + p.kola[0].dokr.toFixed(2));
  const q = auto('c5'); jedz(q, 1); const y0 = q.y; q.wysokosc = 1; jedz(q, 0.3); const y1 = q.y; jedz(q, 3);
  spr(q.y - y0 > 0.07 && y1 - y0 < 0.05, `hydro ${(q.y - y0).toFixed(3)}`);
}
// zderzenia: czołówka, bok, słupek, łamliwy płotek, ściana
{
  let zl = 0, ud = 0;
  const obiekty = [{ t: 'kolo', x: 0, z: 60, r: 0.2, lamie: true, id: 1 }, { t: 'box', x: 0, z: 100, hx: 60, hz: 1, rot: 0.1 }, { t: 'kolo', x: 0.5, z: -30, r: 0.3 }];
  const sw = { ...plaski, przeszkody: () => obiekty, zlam: id => { zl++; obiekty.splice(obiekty.findIndex(o => o.id === id), 1); } };
  const a = auto('thalia', sw); a.na.uderzenie = () => ud++;
  a.wej.gaz = 1;
  for (let i = 0; i < 900; i++) { a.krok(DT); zderzenia([a], sw); }
  spr(skonczone(a) && zl === 1 && ud > 0 && a.z < 100 - a.x * Math.tan(0.1), `ściana: x=${a.x.toFixed(1)} z=${a.z.toFixed(1)}, złamane ${zl}`);
  const b = auto('golf'), c = auto('maluch'), d = auto('karawan');
  b.ustaw(0, 0, 0); c.ustaw(0.6, 30, Math.PI); d.ustaw(-20, 15, Math.PI / 2);
  let n = 0; b.na.uderzenie = c.na.uderzenie = e => { n++; spr(Number.isFinite(e.lx + e.lz + e.nx + e.nz + e.sila), 'NaN w zdarzeniu'); };
  for (let i = 0; i < 600; i++) { for (const p of [b, c, d]) { p.wej.gaz = i < 240 ? 1 : 0; p.krok(DT); } zderzenia([b, c, d], plaski); }
  spr(n >= 2 && [b, c, d].every(skonczone), 'zderzenie aut, zdarzeń ' + n);
  // dwa auta w tym samym miejscu i bez kół
  const e = auto('yaris'), f = auto('punto');
  for (let i = 0; i < 4; i++) e.zdejmijKolo(i);
  e.wej.gaz = 1;
  for (let i = 0; i < 300; i++) { e.krok(DT); f.krok(DT); zderzenia([e, f], plaski); }
  spr(skonczone(e) && skonczone(f), 'NaN przy nakładaniu bez kół');
}

// owal: dwie proste po 200 m i łuki o promieniu 40 m
function owal(P = 200, R = 40) {
  const dl = 2 * P + 2 * Math.PI * R, A = Math.PI * R;
  const pkt = s => {
    s = ((s % dl) + dl) % dl;
    if (s < P) return { x: 0, z: s, yaw: 0, krzyw: 0 };
    if (s < P + A) { const f = (s - P) / R; return { x: R - R * Math.cos(f), z: P + R * Math.sin(f), yaw: f, krzyw: 1 / R }; }
    if (s < 2 * P + A) return { x: 2 * R, z: P - (s - P - A), yaw: Math.PI, krzyw: 0 };
    const f = (s - 2 * P - A) / R; return { x: R + R * Math.cos(f), z: -R * Math.sin(f), yaw: Math.PI + f, krzyw: 1 / R };
  };
  const rzut = (x, z) => {
    let s;
    if (z > P) s = P + R * Math.atan2(z - P, R - x);
    else if (z < 0) s = 2 * P + A + R * Math.atan2(-z, x - R);
    else s = x < R ? z : P + A + (P - z);
    const q = pkt(s);
    return { s, bok: (x - q.x) * Math.cos(q.yaw) - (z - q.z) * Math.sin(q.yaw) };
  };
  return { petla: true, dl, szer: 12, pkt, rzut };
}
{
  const t = owal();
  const typy = ['thalia', 'rx8', 'passat', 'maluch', 'golf', 'zenek'];
  const auta = typy.map((n, i) => { const p = auto(n); p.ustaw(i % 2 ? 2.5 : -2.5, 40 - i * 6, 0); return p; });
  const kier = auta.map((p, i) => new Kierowca(p, t, { umiejetnosc: 0.4 + i * 0.12, agresja: 0.5, gumka: i === 1 }));
  const droga = auta.map(() => 0), sp = auta.map(p => t.rzut(p.x, p.z).s), czas = auta.map(() => 0);
  let maxBok = 0, ud = 0;
  auta.forEach(p => p.na.uderzenie = () => ud++);
  for (let i = 0; i < 200 / DT && czas.some(c => !c); i++) {
    kier.forEach(k => k.krok(DT, auta));
    auta.forEach(p => p.krok(DT));
    zderzenia(auta, plaski);
    auta.forEach((p, j) => {
      const r = t.rzut(p.x, p.z); let d = r.s - sp[j]; if (d < -t.dl / 2) d += t.dl; if (d > t.dl / 2) d -= t.dl;
      sp[j] = r.s; droga[j] += d; maxBok = Math.max(maxBok, Math.abs(r.bok));
      if (!czas[j] && droga[j] >= 2 * t.dl) czas[j] = i * DT;
    });
  }
  console.log('2 okrążenia [s]:', typy.map((n, i) => `${n} ${czas[i].toFixed(1)}`).join(', '), `| maks. zboczenie ${maxBok.toFixed(1)} m, stuknięć ${ud}`);
  spr(czas.every(c => c > 0), 'kierowca nie kończy okrążeń');
  spr(maxBok < 10, 'kierowca wypada z toru');
}
// policjant dogania uciekającego
{
  const t = owal();
  const z = auto('thalia'), pol = auto('passat');
  z.ustaw(0, 40, 0); pol.ustaw(0, 0, 0);
  const k = new Kierowca(z, t, { umiejetnosc: 0.5 }), P = new Policjant(pol, plaski);
  let dogonil = 0, ud = 0; z.na.uderzenie = () => ud++;
  for (let i = 0; i < 60 / DT; i++) {
    k.krok(DT, [z, pol]); P.krok(DT, z, [pol, z]); z.krok(DT); pol.krok(DT); zderzenia([z, pol], plaski);
    if (!dogonil && Math.hypot(z.x - pol.x, z.z - pol.z) < 6) dogonil = i * DT;
  }
  console.log(`policjant dogonił po ${dogonil.toFixed(1)} s, taranowań ${ud}`);
  spr(dogonil > 0 && ud > 0 && skonczone(pol), 'policjant nie dogania');
}
// derby
{
  const R = 40, auta = ['thalia', 'golf', 'polonez', 'karawan', 'punto'].map((n, i) => { const p = auto(n); const a = i * 1.26; p.ustaw(Math.sin(a) * 25, Math.cos(a) * 25, a + Math.PI); return p; });
  const sw = { ...plaski, przeszkody: () => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * Math.PI * 2; return { t: 'box', x: Math.sin(a) * (R + 1), z: Math.cos(a) * (R + 1), hx: 6, hz: 1, rot: a }; }) };
  const kier = auta.map(p => new Derbista(p, R, { agresja: 0.6 }));
  let ud = 0, tyl = 0;
  auta.forEach(p => p.na.uderzenie = e => { if (e.kto) { ud++; if (e.lz < -1.3) tyl++; } });
  let maxR = 0;
  for (let i = 0; i < 90 / DT; i++) {
    kier.forEach(k => k.krok(DT, auta)); auta.forEach(p => p.krok(DT)); zderzenia(auta, sw);
    for (const p of auta) maxR = Math.max(maxR, Math.hypot(p.x, p.z));
  }
  console.log(`derby: uderzeń ${ud}, w tym tyłem ${tyl}, maks. promień ${maxR.toFixed(1)}`);
  spr(ud > 10 && tyl > 3 && maxR < R + 1 && auta.every(skonczone), 'derby');
}
console.log(bledy ? `NIEZALICZONE: ${bledy}` : 'WSZYSTKO OK');
process.exit(bledy ? 1 : 0);
