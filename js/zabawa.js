// Codzienne smaczki: zadanie dnia od trio, seria udanych napraw (wyższe napiwki), pojedynki z rywalami i złote zlecenie. Bez DOM.
// Stan: G.zab = { d, z: { t, cel, start, i, x, ok }, seria, rek, nap, wcz, zl: dzień ostatniego złotego }, G.poj = { i, typ, d, … }.
import * as g from './gra.js';
import { AUTA, noweAuto, wartosc } from './dane.js';
const los = a => a[Math.random() * a.length | 0], S = () => g.G.zab ||= { d: 0, seria: 0, rek: 0, nap: 0, wcz: 0, zl: 0 };
const okr = (n, k) => Math.round(n / k) * k;

/* ---------- zadanie dnia ---------- */
const licz = { naprawy: () => g.G.flagi.zlec || 0, sztuka: () => g.G.flagi.szt || 0, obrot: () => g.G.flagi.obrot || 0, start: () => g.G.starty || 0, wygrana: () => g.G.wygr || 0, napiwki: () => S().nap, rano: () => S().wcz, seria: () => S().seria };
export const ZADANIA = {
  naprawy: { cel: () => 3, n: 'Oddaj 3 auta', od: 1, nag: 1, q: ['Trzy auta do wieczora! Wrzeszcz na nie, wtedy naprawiają się szybciej!', 'Trzy auta dzisiaj! Założyłem się o kanapkę, więc proszę, nie zawiedź mnie!', 'Trzy auta. Po kolei, bez biegania. Dzień jest długi, a śrubki cierpliwe.'] },
  sztuka: { cel: () => 2, n: '2 naprawy bez taśmy i trytytek', od: 1, nag: 1.1, q: ['Dwa auta bez grama taśmy! Tak, wiem, też mnie to boli!', 'Dwie naprawy bez taśmy! Schowałem Ci rolkę! Ups, chyba na niej siedzę!', 'Dwie naprawy zgodnie ze sztuką. Taśma niech dziś odpocznie, zasłużyła.'] },
  obrot: { cel: () => okr(450 + 350 * g.G.siec[0].poziom, 50), n: 'Zarób od klientów co najmniej', zl: 1, od: 2, nag: 1.1, q: ['Chcę dziś słyszeć kasę fiskalną! Głośniej niż silnik!', 'Zarób tyle, żeby starczyło na pizzę! Dla mnie też! Dużą!', 'Proszę dziś ładnie policzyć utarg. Najlepiej w słupku i ołówkiem.'] },
  start: { cel: () => 1, n: 'Wystartuj w wyścigu', od: 2, nag: .9, q: ['Dosyć dłubania! Na tor! Natychmiast! Prędkość sama się nie zrobi!', 'Jedź się ścigać! Będę machał flagą! Albo ręcznikiem, flaga jest w praniu!', 'Dziś zapraszam na wyścig. Spokojnie, meta poczeka na każdego.'] },
  wygrana: { cel: () => 1, n: 'Wygraj wyścig albo pojedynek', od: 5, nag: 1.8, q: ['Masz dziś wygrać! Drugie miejsce to elegancka nazwa porażki!', 'Wygraj coś! Obiecałem babci, że znam mistrza!', 'Proszę dziś wygrać. Rozważnie, czyli hamując przed zakrętem, a nie w nim.'] },
  napiwki: { cel: () => 2, n: 'Zbierz napiwki od 2 klientów', od: 2, nag: 1, q: ['Dwa napiwki! Zrób im auto tak, żeby zapłakali ze szczęścia!', 'Zbierz dwa napiwki! Uśmiechaj się! Nie aż tak, trochę mniej!', 'Dwa napiwki. Dostaje je ten, kto oddaje auto czystsze, niż przyjechało.'] },
  rano: { cel: () => 2, n: 'Oddaj 2 auta przed 13:00', od: 2, nag: 1.2, q: ['Dwa auta przed trzynastą! Kto śpi, ten jeździ autobusem!', 'Dwa auta przed obiadem! Potem robię drzemkę i nic nie zobaczę!', 'Dwa auta do trzynastej. Wstałem o piątej, więc dla mnie to już wieczór.'] },
  seria: { cel: () => 3, n: 'Seria 3 udanych napraw z rzędu', od: 3, nag: 1.3, q: ['Trzy udane naprawy pod rząd! Bez pudła! Jak ja, tylko że Tobie ma się udać!', 'Trzy zadowolone gęby z rzędu! Liczę na palcach, mam ich akurat dosyć!', 'Trzy naprawy z rzędu bez poprawek. Powtarzalność to najpiękniejsza z cnót.'] },
};
export const POCHWALY = [
  ['Zrobione! Prawie tak dobrze, jak zrobiłbym to ja! Czyli dużo lepiej!', 'Zadanie wykonane! Dajcie temu człowiekowi większy silnik!'],
  ['Udało się! Tańczę! Nie widać, bo jestem za kompresorem!', 'Brawo! Wygrałem zakład! Kanapka jest moja!'],
  ['Zadanie wykonane. Zapisałem to w zeszycie, na zielono.', 'Bardzo ładnie. Pozwoliłem sobie na drugą herbatę.'],
];
export const PUDLA = [['Zadanie leży! Tak jak mój ostatni zderzak!'], ['Nie wyszło, ale mnie też nie wychodzi i patrz, jestem w telewizji!'], ['Nie zdążyliśmy. Jutro też jest dzień, sprawdziłem w kalendarzu.']];
export function noweZadanie() {
  const s = S(), dz = g.G.dzien, mam = Object.keys(ZADANIA).filter(k => ZADANIA[k].od <= dz && k !== s.z?.t && (k !== 'seria' || s.seria < 3)), t = los(mam), Z = ZADANIA[t], i = Math.random() * 3 | 0, wz = { t, i, cel: Z.cel(), start: t === 'seria' ? 0 : 0, x: 0 };
  s.d = dz; s.nap = s.wcz = 0; wz.start = t === 'seria' ? 0 : licz[t](); wz.nag = okr((110 + 70 * g.G.siec[0].poziom + 12 * Math.min(30, dz)) * Z.nag, 10); s.z = wz; return wz;
}
export function zadanie() {
  const z = S().z; if (!z) return null; const Z = ZADANIA[z.t], v = Math.max(0, Math.min(z.cel, licz[z.t]() - z.start));
  return { ...z, n: Z.n + (Z.zl ? ' ' + g.zl(z.cel) : ''), v: z.ok ? z.cel : v, q: Z.q[z.i], zl: Z.zl };
}
/* woła ui po każdym rysowaniu: nagroda wpada od razu, raz */
export function sprawdz() {
  const s = S(), z = s.z, q = z && !z.ok && zadanie(); if (!q || q.v < z.cel) return null; z.ok = 1; s.zrob = (s.zrob || 0) + 1; g.kasa(z.nag, 'Zadanie dnia'); g.rep(.05); g.zapisz(); return { i: z.i, nag: z.nag, n: q.n, t: los(POCHWALY[z.i]) };
}

/* ---------- seria udanych napraw ---------- */
export const seria = () => S().seria;
export const bonus = n => n < 2 ? 0 : Math.min(.3, .04 * n);
export const PROGI = { 3: 'Trzecie auto z rzędu bez zarzutu. Klienci sięgają do kieszeni, a to rzadki widok.', 5: 'Piąte z rzędu! Azor zaczął witać klientów stojąc.', 10: 'Dziesięć z rzędu. Muszę usiąść. Tyle dobrego naraz to nie na moje serce.', 20: 'Dwadzieścia! Klucze same wracają na miejsce. Ze strachu przed Tobą.' };
/* zwraca dodatkowy napiwek; taśma nie przerywa serii, ale jej nie nabija */
export function poOddaniu(z, { zad, tasma, nap }) {
  const s = S(), w = { extra: 0, seria: 0, prog: null, urwana: 0 };
  if (!zad) { w.urwana = s.seria; s.seria = 0; } else if (!tasma) { s.seria++; s.rek = Math.max(s.rek || 0, s.seria); w.prog = PROGI[s.seria] || null; w.extra = okr(z.cena * bonus(s.seria), 5); }
  if (nap + w.extra > 0) s.nap++; if (g.G.godz < 13) s.wcz++; w.seria = s.seria;
  if (z.zloty) { g.rep(zad ? .15 : -.12); w.zloty = zad ? 1 : -1; g.G.flagi.zlote = (g.G.flagi.zlote || 0) + (zad ? 1 : 0); }
  return w;
}

/* ---------- złote zlecenie ---------- */
const ZLOTE = [['rx8', 'mustang', 'poslaniec', 'charger'], ['mustang', 'charger', 'karawan', 'bmw7', 'infiniti'], ['phaeton', 'maybach', 'lexus', 'tesla', 'karawan'], ['bentley', 'ferrari', 'lambo', 'maybach', 'zenek']];
export const ZLOTE_T = ['Przyjechał wóz, na którego widok Azor usiadł prosto. Złote zlecenie, szefie. Myj ręce.', 'Złote zlecenie! Takiego auta to nawet w gazecie nie mieli. Oddychaj i nic nie rysuj.'];
export const autoZlote = () => los(ZLOTE[Math.min(3, Math.max(0, g.G.siec[0].poziom - 1))].filter(t => AUTA[t]));
export function czyZlote() { const s = S(), od = g.G.dzien - (s.zl || 0); if (g.G.dzien < 3 || od < 3) return false; if (od < 9 && Math.random() > .16) return false; s.zl = g.G.dzien; return true; }
/* części do takich aut są drogie, więc właściciel płaci zaliczkę z góry (odejmowaną od rachunku) */
export function zaliczka(z) { if (!z.zloty || z.zal) return 0; const c = okr(z.rob.reduce((s, r) => s + g.koszt(r.co, 'sztuka', z.a, r.panel), 0) + 5, 10); z.zal = Math.max(1, c); z.cena = Math.max(okr(z.cena * .4, 10), z.cena - c); g.kasa(c, 'Zaliczka na części: ' + AUTA[z.a.typ].n); return c; }

/* ---------- pojedynki ---------- */
export const WYZWANIA = [
  { klient: 'Sąsiedzie, jeden klient waha się między nami. Rozstrzygnijmy to na drodze, jak dżentelmeni.', auto: 'Mam w stodole auto, którego żal mi rozbierać. Wygrasz ze mną, to jest Twoje.', wygral: 'Dobry wyścig. Klient jest mój, ale kawę stawiam ja.', przegral: 'No, no. Zasłużona wygrana. Thalia Ci gratuluje.' },
  { klient: 'Ty, ja i jeden klient! Kto pierwszy na mecie, ten go bierze! Tchórzysz?', auto: 'Stawiam całe auto, że zjem Cię na starcie! No, odważysz się?', wygral: 'Ha! Trzeba było zostać w kanale! Pa, pa!', przegral: 'To był wiatr! Turbina miała katar! Chcę rewanżu!' },
  { klient: 'Kolego, mam propozycję biznesową. Wyścig, a klient dla zwycięzcy. Bez faktury.', auto: 'Igła, nie auto! Stawiam ją w pojedynku. Papiery prawie kompletne!', wygral: 'Interesy z Tobą to przyjemność. Dla mnie!', przegral: 'Zaraz, zaraz! Licznik mi się cofnął, dlatego przegrałem!' },
  { klient: 'Dawaj na ulicę! Kto wygra, ten robi klienta! Będzie bokiem!', auto: 'Kładę na stół całą furę! Ty kładziesz gotówkę! Bokiem na trzy!', wygral: 'Widziałeś ten zakręt?! Bokiem! Kasa tutaj!', przegral: 'Szacun, mordo. Fura Twoja. Tylko głośnik zostaw!' },
];
export const GLOS = ['krzysztof', 'grazyna', 'mirek', 'seba'];
export function noweWyzwanie() {
  const G = g.G; G.poj = null; if (G.dzien < 2 || Math.random() > (G.dzien === 2 ? .8 : .32)) return null;
  const i = Math.random() * 4 | 0, auto = G.dzien > 4 && G.auta.length < g.MAX_AUT && Math.random() < .4, p = { i, typ: auto ? 'auto' : 'klient', d: G.dzien, drag: Math.random() < .5, noc: Math.random() < .5 };
  if (auto) { const a = noweAuto(los(['p306', 'golf', 'astra', 'mazda6', 'swift', 'jimny', 'mini', 'punto', 'bmw7', 'rx8'].slice(0, 7 + Math.min(3, G.liga * 2))), { kolor: g.RYW[i].kolor, brud: .3, przebieg: (80 + Math.random() * 180 | 0) * 1000 }); for (const k in a.stan) a.stan[k] = .5 + Math.random() * .35; p.a = a; p.st = okr(Math.max(300, wartosc(a) * .22), 50); }
  return G.poj = p;
}
export const mozna = p => !p ? 'Nie ma wyzwania' : g.G.auta.length && g.autoG().kola.some(k => !k.jest) ? 'Brakuje koła' : g.G.godz > 20 ? 'Za późno' : p.typ === 'auto' && !g.stac(p.st) ? 'Za mało gotówki na zakład' : null;
export const wyscig = p => ({ n: 'Pojedynek: ' + g.RYW[p.i].ksywa, rodzaj: p.drag ? 'drag' : 'miasto', tryb: p.drag ? 'drag' : 'okrazenia', trasaNr: g.G.dzien % 3, okr: 1, wpis: 0, nag: 0, noc: p.noc, h: 1, poj: p });
export function rozstrzygnij(p, wygr) {
  const G = g.G, R = g.RYW[p.i], o = { i: p.i, wygr, typ: p.typ, t: WYZWANIA[p.i][wygr ? 'przegral' : 'wygral'] }; G.poj = null; if (wygr) G.flagi.poj = (G.flagi.poj || 0) + 1;
  if (p.typ === 'auto') { if (wygr) { if (G.auta.length < g.MAX_AUT) { G.auta.push(p.a); o.co = `${AUTA[p.a.typ].n} jest Twoje. Czeka w Moich autach.`; } else { const c = okr(wartosc(p.a) * .6, 50); g.kasa(c, 'Auto z pojedynku'); o.co = `Garaż pełny, więc ${AUTA[p.a.typ].n} zamienia się w ${g.zl(c)}.`; } } else { const c = Math.min(p.st, Math.max(0, G.kasa)); g.kasa(-c, 'Przegrany zakład'); o.co = `Zakład kosztował ${g.zl(c)}.`; } }
  else if (wygr) { let z = null; for (let k = 0; k < 40 && !z; k++) z = g.noweZlecenie(); if (z) { z.cena = okr(z.cena * 1.6, 10); z.skad = 'wygrany pojedynek'; G.zlec.push(z); o.co = `Klient jest Twój: ${AUTA[z.a.typ].n}, rachunek ${g.zl(z.cena)}.`; } }
  else { const L = G.zlec.filter(z => !z.mech && !z.zloty && !z.rob.some(r => r.zrobione)), z = L.length > 1 && los(L); if (z) { G.zlec = G.zlec.filter(q => q !== z); o.co = `${g.T.KLIENCI[z.k].imie} jedzie do konkurencji. ${R.ksywa} macha z bramy.`; } else o.co = 'Klient pojechał do konkurencji.'; G.ryw[p.i].kasa += 400; }
  g.zapisz(); return o;
}
export function odmow() { const p = g.G.poj; g.G.poj = null; g.zapisz(); return p; }

/* poranek: nowe zadanie, czasem wyzwanie i złote zlecenie; noc: co z wczorajszym zadaniem */
export function rano() { noweZadanie(); noweWyzwanie(); if (czyZlote()) { let z = null; for (let i = 0; i < 30 && !z; i++) z = g.noweZlecenie(autoZlote()); if (z) { z.zloty = 1; z.cena = okr(z.cena * 1.7, 10); z.do = g.G.dzien * 24 + 21; g.G.zlec.unshift(z); } } }
export function noc() { const z = zadanie(); return z && !z.ok ? { i: z.i, t: los(PUDLA[z.i]), n: z.n } : null; }
export const wszystkie = () => { const K = ['klakson', 'chomik', 'majowy'], W = []; for (const Z of Object.values(ZADANIA)) Z.q.forEach((t, i) => W.push({ g: K[i], t })); for (const L of [POCHWALY, PUDLA]) L.forEach((q, i) => q.forEach(t => W.push({ g: K[i], t }))); [...Object.values(PROGI), ...ZLOTE_T].forEach(t => W.push({ g: 'mietek', t })); WYZWANIA.forEach((o, i) => Object.values(o).forEach(t => W.push({ g: GLOS[i], t }))); return W; };
