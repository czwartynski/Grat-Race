// Odbudowa auta w sześciu etapach i style projektanta. Bez DOM (testy w node).
import { AUTA, PANELE } from './dane.js';
/* gra: minigra z minigry.js, h: godziny, u: udział wartości auta w koszcie */
export const ETAPY = [
  { n: 'Rozbiórka', opis: 'Wszystko, co odkręcane, ląduje na podłodze. Śruby do słoika, słoik do szuflady.', gra: 'klucz', o: { n: 3, t: 'Rozbiórka', o: 'Trafiaj w zielone, żeby śruby wyszły całe, a nie w kawałkach.' }, h: 1, k: 150, u: 0, z: 'Rozebrane. Została jedna śruba za dużo, a jeszcze nie zaczęliśmy składać.' },
  { n: 'Blacharka i rdza', opis: 'Piaskowanie, spawanie, nowe blachy zamiast brakujących. Zostaje goły metal.', gra: 'klucz', o: { n: 5, v: 1.7, t: 'Spawanie progów', o: 'Kładź spoiny równo: zatrzymuj palnik w zielonym polu.' }, h: 2, k: 500, u: .05, z: 'Goła blacha błyszczy. Rdza dostała wypowiedzenie.' },
  { n: 'Mechanika', opis: 'Silnik, rozrząd, hamulce i zawieszenie na nowo.', gra: 'rozrzad', o: {}, h: 2, k: 700, u: .08, z: 'Silnik zagadał za pierwszym razem. Mietek udaje, że nie płacze.' },
  { n: 'Elektryka', opis: 'Nowa wiązka, akumulator i światła, które świecą wtedy, kiedy mają.', gra: 'kable', o: {}, h: 1, k: 250, u: .03, z: 'Prąd płynie tam, gdzie trzeba. Klakson nie włącza już wycieraczek.' },
  { n: 'Podkład i lakier', opis: 'Podkład, trzy warstwy koloru i klar. Azor ma zakaz wstępu do kabiny.', gra: 'olej', o: { t: 'Lakier do kreski', o: 'Przytrzymaj, żeby napełnić pistolet. Zatrzymaj między MIN i MAX.' }, h: 2, k: 600, u: .06, z: 'Lakier jak lustro. Jeden komar przeszedł do historii.' },
  { n: 'Składanie', opis: 'Panele, fotele, koła i spasowanie na milimetr.', gra: 'sruby', o: {}, h: 1, k: 200, u: .02, z: 'Auto złożone, a w słoiku nie została ani jedna śruba. Prawie.' }];
export const kosztEtapu = (a, i) => { const E = ETAPY[i], brak = i === 1 ? Object.keys(a.panele).reduce((s, n) => s + (!a.panele[n].jest || a.panele[n].stan < .35 ? PANELE[n].cena : 0), 0) : 0; return Math.round((E.k + AUTA[a.typ].cena * E.u + brak) / 10) * 10; };
export const kosztCaly = a => ETAPY.reduce((s, _, i) => s + (i < (a.odb?.etap || 0) ? 0 : kosztEtapu(a, i)), 0);
export const wCzesciach = a => !!a.odb && !a.odb.kon;
export const klasyk = a => AUTA[a.typ].rok < 1993;
/* wykonuje etap z jakością 0..1; zwraca opis efektu */
export function wykonajEtap(a, j) {
  const o = a.odb = a.odb && !a.odb.kon ? a.odb : { etap: 0, jak: [], kolor: a.kolor }, i = o.etap, d = .72 + .28 * j, st = a.stan, P = Object.values(a.panele);
  if (i === 0) { a.tasmy = []; a.brud = 0; }
  if (i === 1) { a.wgn = []; for (const p of P) { p.jest = true; p.stan = Math.max(p.stan, d); p.luz = false; } delete a.szpachla; }
  if (i === 2) for (const k of ['silnik', 'rozrzad', 'olej', 'hamulce', 'zawieszenie', 'chlodnica']) st[k] = Math.max(st[k], d);
  if (i === 3) for (const k of ['akumulator', 'wycieraczki']) st[k] = Math.max(st[k], d);
  if (i === 4) { a.kolor = o.kolor; a.mat = 0; for (const p of P) p.stan = Math.max(p.stan, d); }
  if (i === 5) { a.wywalone = {}; a.brud = 0; a.kola.forEach(k => { k.jest = true; k.cis = 2.2; k.dokr = Math.max(k.dokr, d); k.bieznik = Math.max(k.bieznik, .8); }); }
  o.jak.push(+j.toFixed(2)); o.etap++; if (o.etap >= ETAPY.length) { o.kon = true; o.ocena = +(o.jak.reduce((s, x) => s + x, 0) / o.jak.length).toFixed(2); }
  return ETAPY[i].z;
}
/* mnożnik wartości po skończonej odbudowie; klasyki zyskują najwięcej */
export const mnOdbudowy = a => a.odb?.kon ? 1 + (klasyk(a) ? .9 : .28) * a.odb.ocena : 1;
/* wygląd auta w danym etapie: nakładka na stan do rysowania */
export function wygladEtapu(a) { if (!wCzesciach(a) || a.odb.etap < 1) return a; const e = a.odb.etap; return { ...a, kolor: e < 2 ? a.kolor : e < 5 ? '#8b9196' : a.kolor, mat: e < 5 ? 1 : 0, paski: e < 5 ? 0 : a.paski, wywalone: { ...a.wywalone, tylna: true, pasazer: true } }; }

export const STYLE = {
  fabryka: { n: 'Prosto z salonu', opis: 'Fabryczny kolor i zero szaleństw. Jak w dniu odbioru.', cena: 700, w: { felga: 0, paski: 0, spoiler: 0, neon: null, obniz: 0, mat: 0, kolorFelgi: '#c8ccd0' }, fab: true },
  retro: { n: 'Retro niedziela', opis: 'Kremowy lakier, ośmioramienne felgi i termos na tylnej półce.', cena: 1600, w: { kolor: '#e6dcc0', felga: 5, kolorFelgi: '#d8dbde', paski: 0, spoiler: 0, neon: null, obniz: 1, mat: 0 } },
  rajd: { n: 'Rajd po bułki', opis: 'Biel, granatowe pasy i złote felgi. Do sklepu bokiem.', cena: 2200, w: { kolor: '#f3f2ec', felga: 2, kolorFelgi: '#b8933a', paski: 2, pasKolor: '#1c3f8a', spoiler: 2, neon: null, obniz: 1, mat: 0 } },
  noc: { n: 'Nocna zmiana', opis: 'Czarny mat, ciemne felgi i turkusowa poświata.', cena: 2600, w: { kolor: '#15171a', felga: 1, kolorFelgi: '#2a2d31', paski: 0, spoiler: 1, neon: '#19d3ff', obniz: 2, mat: 1 } },
  prezes: { n: 'Prezes', opis: 'Głęboki granat, siatkowe felgi. Sąsiad zaczyna mówić „dzień dobry”.', cena: 3400, w: { kolor: '#1c2c5b', felga: 3, kolorFelgi: '#d5d8db', paski: 0, spoiler: 0, neon: null, obniz: 1, mat: 0 } },
  szczur: { n: 'Kontrolowana rdza', opis: 'Wygląda na wrak, kosztuje jak nie wrak. Rdza na zamówienie.', cena: 1400, w: { kolor: '#6b4a2f', felga: 0, kolorFelgi: '#8d2f22', paski: 0, spoiler: 0, neon: null, obniz: 2, mat: 1 } },
  tor: { n: 'Dzień na torze', opis: 'Pomarańcz, czarne pasy i deska do prasowania z tyłu.', cena: 2900, w: { kolor: '#ff7a18', felga: 4, kolorFelgi: '#24272a', paski: 1, pasKolor: '#15171a', spoiler: 3, neon: null, obniz: 2, mat: 0 } },
};
export const zeStylem = (a, k) => ({ ...a, ...STYLE[k].w, ...(STYLE[k].fab ? { kolor: AUTA[a.typ].kol } : {}) });
/* styl ubiera auto na stałe; projekt pasujący do klasy auta podnosi jego wartość */
export const pasuje = (a, k) => ({ retro: klasyk(a), fabryka: klasyk(a), prezes: !!AUTA[a.typ].luks || AUTA[a.typ].cena > 15000, rajd: AUTA[a.typ].masa < 1150, szczur: AUTA[a.typ].cena < 4000, tor: AUTA[a.typ].naped !== 'FWD' })[k] || k === 'noc';
export function ubierz(a, k) { Object.assign(a, zeStylem(a, k)); if (a.odb && !a.odb.kon) a.odb.kolor = a.kolor; a.styl = { k, w: Math.round(STYLE[k].cena * (pasuje(a, k) ? 1.25 : .35)) }; }
