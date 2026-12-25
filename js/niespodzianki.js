// Niespodzianki przed startem: Ty rywalom, rywale Tobie. Bez DOM. Skutek trwa cały wyścig (`stan.psik`).
import * as g from './gra.js';
import { relacja, uraz } from './relacje.js';
const los = a => a[Math.random() * a.length | 0];
export const PSIKUSY = {
  kola: { n: 'Poluzuj koło', opis: 'Dwie śruby w kieszeni. Koło pożegna się na zakręcie.', pkt: 3, wp: .3, u: 'Koło ledwo się trzyma. Śruby leżą w kaloszu Azora.' },
  beton: { n: 'Zalej podłogę betonem', opis: 'Ćwierć tony klasy B20. Auto rusza jak pomnik.', pkt: 3, wp: .34, u: 'Podłoga zalana betonem. Dywanik się przykleił.' },
  szyba: { n: 'Zamaluj szybę', opis: 'Wałek, biała emulsja i spokojna ręka.', pkt: 2, wp: .22, u: 'Szyba pomalowana na biało. Nawet równo.' },
  spray: { n: 'Pomaż auto sprayem', opis: 'Napis na drzwiach. Nie zwalnia, ale boli.', pkt: 1, wp: .12, u: 'Na drzwiach ktoś napisał „Szybki jak zupa”.' },
  gwozdzie: { n: 'Podłóż gwoździe', opis: 'Trzy sztuki pod koło. Kapeć przyjdzie w trasie, z zaskoczenia.', pkt: 3, wp: .28, u: 'Pod oponą leżą trzy gwoździe, ułożone z miłością.' },
  wydech: { n: 'Zapchaj wydech', opis: 'Ziemniak w rurze, dobity młotkiem. Silnik dusi się aż do mety.', pkt: 3, wp: .26, u: 'W wydechu siedzi ziemniak. Dorodny, z własnego ogródka.' },
  kierownica: { n: 'Zamień lewo z prawym', opis: 'Kierownica skręca odwrotnie, aż do mety.', pkt: 4, wp: .38, u: 'Kierownica skręca w drugą stronę. Ktoś ma talent.' },
};
/* tylko przy foodtruckach */
export const WAZ = { waz: { n: 'Przetnij wężyk od butli', opis: 'Kuchenka nie odpali albo odpali za bardzo.', pkt: 4, wp: .36, u: 'Wężyk od butli jest przecięty.' } };
export const RUCHY = 2;
/* co przyszykowali nam rywale; zwraca {k, kto} albo null */
export function zasadzka(ryw, food) { const G = g.G, zli = ryw.filter(r => r.id), sz = .28 + Math.min(.3, G.ryw.reduce((s, r, i) => s + (i ? Math.max(0, 55 - relacja(i)) : 0), 0) * .0022); if (!zli.length || G.starty < 1 || Math.random() > sz) return null; return { k: food && Math.random() < .5 ? 'waz' : los(Object.keys(PSIKUSY)), kto: zli.map(r => ({ r, w: (/^r[0-3]$/.test(r.id) ? relacja(+r.id[1]) : 60) + Math.random() * 40 })).sort((a, b) => a.w - b.w)[0].r.imie }; }
export function nalozNaNas(a, z) { if (!z) return; if (z.k === 'waz') return; if (z.k === 'kola') a.kola[Math.random() * 4 | 0].dokr = .12; else a.psik = { ...a.psik, [z.k]: 1 }; }
/* nasz numer: r = rywal ze stawki */
export function zrob(r, k) {
  const P = PSIKUSY[k] || WAZ[k], G = g.G; if (!P || r.psik) return null; r.psik = k; const i = /^r\d$/.test(r.id || '') ? +r.id[1] : -1;
  if (Math.random() < P.wp) { const c = 100 + P.pkt * 60; g.kasa(-c, 'Mandat od sędziego'); if (i >= 0) { G.ryw[i].zly = Math.min(3, (G.ryw[i].zly || 0) + 1); uraz(i, 'Złapany na gorącym uczynku przy boksie.'); } return { ok: false, t: `Sędzia widział wszystko. ${g.zl(c)} mandatu i pogadanka o fair play.` }; }
  const s = r.stan; if (k === 'kola') s.kola[Math.random() * 4 | 0].dokr = .12; else if (k === 'waz') r.waz = 1; else s.psik = { ...s.psik, [k]: 1 }; if (k === 'szyba') r.um = Math.max(.12, (r.um ?? .5) * .65); if (k === 'spray') r.agr = Math.min(1, (r.agr ?? .5) + .2); if (k === 'kierownica') r.um = Math.max(.12, (r.um ?? .5) * .8);
  if (i >= 0) { G.ryw[i].zly = Math.min(3, (G.ryw[i].zly || 0) + .4); uraz(i, 'Pamięta Ci niespodziankę przed startem: ' + P.n.toLowerCase() + '.'); } G.pkt += P.pkt; G.flagi.psik = (G.flagi.psik || 0) + 1; g.zapisz(); return { ok: true, pkt: P.pkt, t: `${r.imie} jeszcze nic nie wie. Dodatkowe punkty: ${P.pkt}.` };
}
