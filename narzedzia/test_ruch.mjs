// Ruch uliczny w wolnej jeździe: nikt nikogo nie taranuje. node narzedzia/test_ruch.mjs
import { AUTA, noweAuto, policz } from '../js/dane.js';
import { Pojazd, zderzenia } from '../js/fizyka.js';
import { Uliczny, odwrotna } from '../js/kierowca.js';
import { trasaMiasto, wysMiasto } from '../js/swiat/trasy.js';
const DT = 1 / 60, sw = { wys: wysMiasto, tarcie: () => 1, przeszkody: () => [] }, T = trasaMiasto(0), O = odwrotna(T), TYPY = ['autosan', 'laweta', 'golf', 'maluch', 'passat', 'c5', 'yaris', 'ducato', 'tico'];
let zle = 0;
function proba(nazwa, gracz, limit, sek = 90) {
  const A = [], stuk = new Set(); let gora = 0, droga = 0;
  const nowy = (typ, t, s, bok) => { const a = noweAuto(typ, {}), p = new Pojazd(policz(a).spec, sw), q = t.pkt(s); p.ustaw?.(q.x + Math.cos(q.yaw) * bok, q.z - Math.sin(q.yaw) * bok, q.yaw); A.push(p); return p; };
  const g = nowy('golf', T, 12, gracz.bok ?? -2.7); const K = [null];
  TYPY.forEach((t, i) => { const tr = i % 2 ? O : T, p = nowy(t, tr, (i + .5) / 9 * T.dl, -2.6); K.push(new Uliczny(p, tr, { vmax: 9 + i % 4 })); });
  A.forEach((p, i) => { p.na.uderzenie = e => { if (e.kto) stuk.add([i, A.indexOf(e.kto)].sort().join('-')); }; });
  let s = 12; for (let n = 0; n < sek * 60; n++) {
    gracz.krok(g, n / 60, T, () => s = T.rzut(g.x, g.z, s).s); K.forEach((k, i) => k && k.krok(DT, A)); for (const p of A) p.krok(DT); zderzenia(A, sw);
    if (n % 60 === 0) K.forEach((k, i) => { if (k) droga += Math.max(0, A[i].v); });
  }
  const sr = droga / sek / 9, ok = stuk.size <= limit && sr > (gracz.min ?? 4); if (!ok) zle++;
  console.log(`${ok ? 'OK ' : 'ŹLE'} ${nazwa}: zderzeń ${stuk.size} (do ${limit}), średnia prędkość ruchu ${(sr * 3.6).toFixed(0)} km/h ${[...stuk].join(' ')}`);
}
const jedz = (bok, v) => (p, t, T_, gdzie) => { const s = gdzie(), c = T_.pkt(s + 6 + p.v * .5), x = c.x + Math.cos(c.yaw) * bok, z = c.z - Math.sin(c.yaw) * bok, a = Math.atan2(x - p.x, z - p.z) - p.yaw; p.wej.skret = Math.max(-1, Math.min(1, Math.atan2(Math.sin(a), Math.cos(a)) * 1.6)); p.wej.gaz = p.v < v ? .5 : 0; p.wej.hamulec = p.v > v + 2 ? .5 : 0; };
const stoj = p => { p.wej.gaz = 0; p.wej.hamulec = p.v > .3 ? 1 : 0; };
proba('gracz stoi na swoim pasie', { krok: stoj }, 0);
proba('gracz stoi na środku jezdni', { krok: stoj, bok: 0 }, 0);
proba('gracz wlecze się 15 km/h', { krok: jedz(-2.7, 4) }, 0);
proba('gracz jedzie 60 km/h swoim pasem i dojeżdża do innych', { krok: (p, t, T_, f) => { jedz(-2.7, 16)(p, t, T_, f); } }, 4); // tu w tył cudzego auta wjeżdża gracz
proba('gracz jedzie pod prąd lewym pasem', { krok: jedz(2.6, 9) }, 1);
proba('gracz hamuje co chwilę', { krok: (p, t, T_, f) => { jedz(-2.7, 11)(p, t, T_, f); if (t % 9 > 6) { p.wej.gaz = 0; p.wej.hamulec = 1; if (p.v < .5) p.wej.hamulec = 0; } } }, 1); // celowe hamowanie komuś przed maską: jedno stuknięcie na przebieg to jeszcze nie taranowanie
process.exit(zle ? 1 : 0);
