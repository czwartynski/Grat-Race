// Naprawy specjalne: misje złożone z minigier, płatne za dokładność. Bez DOM. Stan: G.kon.nap = {d, L:[id], zr:[id]}
import * as g from './gra.js';
import { kon, slawa } from './kontrakty.js';
const los = a => a[Math.random() * a.length | 0], kola = () => [0, 1, 2, 3].map(() => ({ cis: .6 + Math.random() }));
/* gry: [nazwa, opcje]; h godzin; nag za 100% */
export const NAPR = {
  taxi: { n: 'Taksówka przed kursem', kto: 'Pan Heniek, taxi 07', opis: 'Klient czeka na lotnisku, a Heniek ma cztery flaki. Dopompuj i dokręć.', h: 1, nag: 420, gry: [['pompa'], ['sruby']] },
  lody: { n: 'Lodziarnia nie gra', kto: 'Lody u Krysi', opis: 'Melodyjka zamilkła, a dzieci już stoją. Szukaj w bezpiecznikach i kablach.', h: 1, nag: 460, gry: [['bezpieczniki'], ['kable']] },
  wesele: { n: 'Auto do ślubu z wgniotką', kto: 'Świadek pana młodego', opis: 'Panna młoda jeszcze nie widziała. I nie zobaczy, jeśli się pospieszysz.', h: 1.5, nag: 640, gry: [['mlotek'], ['spawanie']] },
  straz: { n: 'Strażacy bez hamulców', kto: 'OSP Blachowice', opis: 'Wóz staje dopiero na remizie. Płyn do kreski i śruby na krzyż.', h: 1.5, nag: 700, gry: [['olej', { t: 'Płyn hamulcowy do kreski', kol: '#e9d9a0' }], ['sruby']] },
  kurier: { n: 'Kurier ma jeszcze 214 paczek', kto: 'Kurier Damian', opis: 'Rozrząd woła o pomoc, a Damian o kawę. Znaki, olej i w drogę.', h: 2, nag: 880, gry: [['rozrzad'], ['olej']] },
  autobus: { n: 'Wydech wycieczki szkolnej', kto: 'Szkoła nr 3', opis: 'Tłumik odpadł pod szkołą. Dzieci biją brawo, dyrektor mniej.', h: 1.5, nag: 720, gry: [['spawanie'], ['tasma']] },
  burm: { n: 'Limuzyna burmistrza mruga', kto: 'Urząd Miasta', opis: 'Światła mrugają alfabetem Morse’a. Podobno układa się w „podwyżka”.', h: 2, nag: 1100, gry: [['bezpieczniki'], ['kable'], ['klucz']] },
  rajd: { n: 'Rajdówka na odcinku', kto: 'Zespół Boczny Ciąg', opis: 'Mają dziesięć minut do startu i trzy usterki. Pełny serwis w biegu.', h: 2, nag: 1350, gry: [['sruby'], ['mlotek'], ['pompa']] },
  babcia: { n: 'Maluch babci Jadzi', kto: 'Babcia Jadzia', opis: 'Stuka, bo stukało zawsze. Zapłaci mniej, ale dorzuci sernik i dobre słowo na osiedlu.', h: 1, nag: 280, rep: .12, gry: [['klucz'], ['tasma']] },
  karawan: { n: 'Karawan nie może się spóźnić', kto: 'Zakład Spokojna', opis: 'Klient się nie skarży, rodzina owszem. Chłodnica, spaw i cisza.', h: 1.5, nag: 780, gry: [['spawanie'], ['olej', { t: 'Płyn chłodniczy', kol: '#5fd0b0' }]] },
};
export const opcje = ([n, o]) => n === 'pompa' ? { kola: kola() } : o || {};
export function lista() { const K = kon(), G = g.G; if (K.nap?.d !== G.dzien) { const L = []; while (L.length < 3) { const q = los(Object.keys(NAPR)); if (!L.includes(q)) L.push(q); } K.nap = { d: G.dzien, L, zr: [] }; } return K.nap.L.map(id => ({ id, ...NAPR[id], cena: cena(id), zr: K.nap.zr.includes(id) })); }
export const cena = id => Math.round(NAPR[id].nag * (1 + Math.min(.6, g.G.dzien * .01)) * (1 + slawa() / 200) / 10) * 10;
/* J: lista jakości 0..1; null = porzucone */
export function rozlicz(id, J) {
  const N = NAPR[id], K = kon(); if (!lista().some(q => q.id === id && !q.zr) || !g.czasPracy(N.h)) return null; const s = J.reduce((a, b) => a + (b || 0), 0) / N.gry.length, c = cena(id), pl = Math.round(c * (s > .9 ? 1.4 : s > .5 ? s : s * .4) / 10) * 10, gw = s > .9 ? 3 : s > .7 ? 2 : s > .5 ? 1 : 0; K.nap.zr.push(id);
  if (pl) g.kasa(pl, N.n); g.rep(gw === 3 ? .07 + (N.rep || 0) : gw ? .02 + (N.rep || 0) * .5 : -.08); if (gw) { g.G.flagi.zlec = (g.G.flagi.zlec || 0) + 1; g.G.flagi.nap = (g.G.flagi.nap || 0) + 1; if (gw > 1) g.G.flagi.szt = (g.G.flagi.szt || 0) + 1; } g.zapisz(); return { s, pl, gw, t: ['Klient kręci głową i jedzie dalej na lawecie.', 'Jeździ. Reszta to szczegóły.', 'Dobra robota, klient dzwoni klaksonem na pożegnanie.', 'Mistrzostwo! Premia za dokładność i uścisk dłoni.'][gw] };
}
