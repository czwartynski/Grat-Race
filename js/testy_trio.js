// Jazdy testowe: gracz albo ktoś z trio autem gracza, na torze lub na torze przeszkód. Bez DOM. Stan: G.czasy = {tor:[...], przesz:[...]}, G.testD = {d, k:{}}.
import * as g from './gra.js';
import * as KON from './kontrakty.js';
import { lubi } from './trio.js';
const los = a => a[Math.random() * a.length | 0];
/* styl jazdy: k = opcje Kierowcy na torze, lim/st = tempo i staranność na przeszkodach */
export const STYL = [{ k: { umiejetnosc: .72, agresja: 1 }, lim: 21, st: 0, opis: 'Gaz do podłogi, hamulec opcjonalnie' }, { k: { umiejetnosc: .8, agresja: .75 }, lim: 17, st: .45, opis: 'Szybko, z okrzykami w zakrętach' }, { k: { umiejetnosc: .42, agresja: .05 }, lim: 10.5, st: 1, opis: 'Powoli, dokładnie i z kierunkowskazem' }];
export const TORY = { tor: { n: 'Okrążenie testowe', opis: 'Tor, jedno kółko, czas na tablicę.', w: { rodzaj: 'tor', tryb: 'okrazenia', okr: 1, trasaNr: 0 } }, przesz: { n: 'Tor przeszkód', opis: 'Slalom, belki, błoto, kładka, skocznia i cofanie.', w: { rodzaj: 'drag', tryb: 'okrazenia', okr: 1, cel: 402, przeszkody: true } } };
export const MEDAL = [[60, 'złoto', 900], [78, 'srebro', 500], [105, 'brąz', 250]];
export const T = {
  jazda: [['Gdzie tu jest więcej gazu?! O, tutaj!', 'Hamulec? Znam, ale nie jesteśmy blisko!', 'Ta skrzynia krzyczy! Ja też krzyczę! Rozumiemy się!', 'MOC! Albo coś się urwało! Jedno z dwojga!'], ['Ojej, ojej, ojej, ale fajnie!', 'Zakręt! Lubię go! On mnie nie!', 'Trzyma się drogi jak ja kanapy w niedzielę!', 'Widzieliście to?! Bo ja miałem zamknięte oczy!'], ['Trzecia tysięcy obrotów. Rozpusta.', 'Proszę zwrócić uwagę na ten równy odstęp przy drzwiach.', 'Wyprzedził nas motyl. Pozdrowiłem go.', 'Zwalniam przed zakrętem. Tak wygląda odpowiedzialność.']],
  dobrze: [['Fantastyczne! Nic nie odpadło, chociaż bardzo się starałem!', 'Jeździ jak marzenie! Głośne, wściekłe marzenie!'], ['Kocham to auto! Czy ono ma rodzeństwo?', 'Wróciłem cały! Auto też! To nowość!'], ['Wszystko na swoim miejscu. Aż sprawdziłem dwa razy.', 'Solidna, bezpieczna robota. Poproszę o herbatę.']],
  zle: [['Odpadło! Czyli było zbędne! Lżejsze znaczy szybsze!', 'Zgubiłem kawałek auta i ani trochę mi nie żal!'], ['Coś zostało na zakręcie. To nie moja wina! Trochę moja!', 'Oddaję w dwóch częściach. Druga jest w bagażniku.'], ['Zebrałem wszystkie śruby po drodze. Były luźne. Porozmawiajmy.', 'Zatrzymałem się, żeby podnieść część. Ktoś jej nie dokręcił.']],
  klapa: [['Nie dojechał! Za to jak pięknie nie dojechał!'], ['Wróciłem autobusem. Pan kierowca był miły.'], ['Zjechałem na pobocze. Rozsądek przede wszystkim.']],
};
export const gadka = i => ({ ...KON.TRIO[i], t: los(T.jazda[i]) });
export const dzis = (tor, kto) => g.G.testD?.d === g.G.dzien && g.G.testD.k[tor + kto];
export const mozna = (tor, kto) => { const a = g.autoG(); return a.milczy?.length ? 'Silnik milczy' : a.kola.some(k => !k.jest) ? 'Brak koła' : g.G.godz > 20.5 ? 'Za późno' : dzis(tor, kto) ? 'Dziś już jechane' : null; };
/* x: {czas|null, odp: ile części ubyło} */
export function rozlicz(tor, kto, x) {
  const G = g.G, a = g.autoG(); if (G.testD?.d !== G.dzien) G.testD = { d: G.dzien, k: {} }; G.testD.k[tor + kto] = 1; const w = { nag: 0, medal: null, rek: false }; const L = ((G.czasy ||= {})[tor] ||= []); if (x.czas) { const kim = kto === 'ja' ? 'Ty' : KON.TRIO[kto].imie.split(' ')[1]; w.rek = !L.length || x.czas < L[0].c; L.push({ c: Math.round(x.czas * 100) / 100, kim, auto: g.nazwaAuta(a) }); L.sort((p, q) => p.c - q.c); G.czasy[tor] = L.slice(0, 8); }
  if (kto === 'ja') { if (tor === 'przesz' && x.czas) { const m = MEDAL.find(m => x.czas <= m[0]); if (m) { w.medal = m[1]; w.nag = m[2]; g.kasa(m[2], 'Tor przeszkód: ' + m[1]); } } } else { const k = !x.czas ? 'klapa' : x.odp ? 'zle' : 'dobrze'; w.kto = { ...KON.TRIO[kto], t: los(T[k][kto]) }; const s = lubi(); s[kto] = Math.min(100, Math.max(0, s[kto] + (k === 'dobrze' ? 4 : kto === 0 ? 2 : -3))); KON.dajSlawe(k === 'dobrze' ? 2 : .5); if (k === 'dobrze') g.rep(.02); }
  g.zapisz(); return w;
}
