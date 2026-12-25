// Walka o zlecenia: umowy z ubezpieczycielami, tablica zleceń na czas, telewizja i nagroda klientów. Bez DOM.
// Stan w G.kon = { um, przet, tab, ak, tv, rok }. Haki wołane z gra.js: rano, wDzien, wNocy.
import * as g from './gra.js';
import { srednia } from './trio.js';
const los = a => a[Math.random() * a.length | 0], rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), kl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), miesz = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
const JA = -1, kto = i => i === JA ? 'Ty' : g.RYW[i].ksywa, id = () => Math.random().toString(36).slice(2, 8);
export const obsluzone = () => (g.G.flagi.zlec || 0) + (g.G.flagi.obsl || 0);
export const slawa = () => g.G?.slawa || 0;
export const dajSlawe = n => { g.G.slawa = kl(slawa() + n, 0, 100); };

/* --- ubezpieczyciele: rep = wymagana opinia, ile = aut dziennie, dz = stawka za dzień, kol = koszt kolacji przy podbieraniu --- */
export const UBEZP = {
  stluczka: { n: 'TU Stłuczka', opis: 'Płacą mało, ale zawsze. Rzeczoznawca przyjeżdża hulajnogą i wszystko mierzy krokami.', rep: 1.8, ile: 3, dz: 150, kol: 250 },
  parasol: { n: 'Parasol na Asfalt', opis: 'Ubezpieczają od deszczu, gradu i teściowej na parkingu. Lubią terminy.', rep: 2.8, ile: 6, dz: 340, kol: 600 },
  spokojna: { n: 'Spokojna Głowa', opis: 'Dzwonią tylko raz w tygodniu i zawsze szeptem. Nie znoszą taśmy.', rep: 3.6, ile: 11, dz: 680, kol: 1300 },
  zloty: { n: 'Złoty Zderzak', opis: 'Polisy dla limuzyn. W umowie jest punkt o kawie z pianką.', rep: 4.3, ile: 18, dz: 1250, kol: 2600 },
};
const DNI = 14;
function stan() { const G = g.G; if (!G.kon) { G.kon = { um: { stluczka: null, parasol: { kto: 3, do: G.dzien + 9 }, spokojna: { kto: 1, do: G.dzien + 13 }, zloty: { kto: 0, do: G.dzien + 18 } }, przet: {}, tab: [], ak: [], tv: { od: G.dzien + 5 }, rok: { od: obsluzone() } }; } return G.kon; }
export const kon = () => stan();
const silaR = (r, F) => r.rep * 20 + r.lok.length * 2 - F.rep * 4, silaJa = (F, st) => { const G = g.G; return G.rep * 20 + G.siec[0].poziom * 3 + slawa() * .15 + (1 - st) * 70 - F.rep * 4; };
/* najwięksi nie schylają się po najmniejsze umowy */
const staje = (r, F) => r.rep >= F.rep && r.rep < F.rep + 1.8;
export const STAWKI = [[.85, 'Taniej o 15%'], [1, 'Normalnie'], [1.2, 'Drożej o 20%']];
/* szansa w przetargu: kto z rywali staje i jak wypada na naszym tle */
export function szansa(k, st) { const F = UBEZP[k], ja = silaJa(F, st); if (g.G.rep < F.rep) return 0; return g.G.ryw.reduce((s, r) => s * (!staje(r, F) ? 1 : kl(.78 + (ja - silaR(r, F)) / 60, .15, .98)), 1); }
export function ofertuj(k, st) { const S = stan(); if (S.um[k] || !UBEZP[k] || g.G.rep < UBEZP[k].rep || S.przet[k] || !STAWKI.some(q => q[0] === st)) return false; S.przet[k] = st; g.zapisz(); return true; }
/* podbieranie rywalowi: kolacja z dyrektorem, raz dziennie na firmę */
export const szansaPodb = k => { const u = stan().um[k], F = UBEZP[k]; return !u || u.kto === JA || g.G.rep < F.rep ? 0 : kl(.3 + (silaJa(F, 1) - silaR(g.G.ryw[u.kto], F)) / 70, .06, .8); };
export function podbierz(k) {
  const S = stan(), u = S.um[k], F = UBEZP[k], G = g.G; if (!u || u.kto === JA || G.rep < F.rep || u.pr === G.dzien || !g.stac(F.kol)) return null; const s = szansaPodb(k), r = G.ryw[u.kto], n = kto(u.kto); u.pr = G.dzien; g.kasa(-F.kol, 'Kolacja z dyrektorem: ' + F.n); r.pow = 'Nie wybaczy kolacji z dyrektorem: ' + F.n + '.'; r.zly = Math.min(3, (r.zly || 0) + 1);
  if (Math.random() < s) { podpisz(k, 1); G.flagi.podb = (G.flagi.podb || 0) + 1; G.wiesci.push(`${F.n} zmienia warsztat: Umowa przechodzi z rąk do rąk. ${n} jeszcze liczy widelce.`); g.zapisz(); return { ok: true, t: `Deser przesądził sprawę. ${F.n} jest u nas, a ${n} dowie się z gazety.` }; }
  g.zapisz(); return { ok: false, t: `Dyrektor zjadł, podziękował i wrócił do: ${n}. Schabowy był bardzo dobry.` };
}
function podpisz(k, st) { stan().um[k] = { kto: JA, st, od: g.G.dzien, do: g.G.dzien + DNI, zle: 0, ost: obsluzone() }; g.G.flagi.umowy = (g.G.flagi.umowy || 0) + 1; g.osiag('umowa'); }
export const mojeUmowy = () => Object.keys(UBEZP).filter(k => stan().um[k]?.kto === JA);

/* --- tablica zleceń: kto pierwszy, ten lepszy; termin i kara --- */
const W = {
  dostawcy: { n: 'Dostawcy pizzy', kto: 'Pizzeria Krzywa Wieża', opis: 'Skutery odpoczywają, auta nie. Obsłuż klientów w terminie, bo pizza stygnie.', m: 'oddane', ile: 5, dni: 3, nag: 1100 }, nauka: { n: 'Elki po egzaminie', kto: 'Szkoła Jazdy Drugi Bieg', opis: 'Sprzęgła błagają o litość. Tylko naprawy bez taśmy.', m: 'sztuka', ile: 4, dni: 3, nag: 1300 }, poczta: { n: 'Kangury z poczty', kto: 'Poczta Powolna', opis: 'Listy mają dojść w tym roku. Obsłuż z całą siecią osiem aut.', m: 'razem', ile: 8, dni: 3, nag: 1500 }, wesele: { n: 'Kolumna weselna', kto: 'Dom Weselny Pod Kluczem', opis: 'Panna młoda jedzie za dwa dni. Auta mają błyszczeć i nie dymić.', m: 'sztuka', ile: 3, dni: 2, nag: 1250 }, gmina: { n: 'Przetarg gminny', kto: 'Ratusz', opis: 'Zarób w terminie 8000 zł na klientach. Gmina lubi okrągłe liczby.', m: 'obrot', ile: 8000, dni: 4, nag: 2100 },
  tor: { n: 'Naklejka na masce', kto: 'Oranżada Bąbel', opis: 'Stań na podium na torze z bąbelkiem na masce.', m: 'podium_tor', ile: 1, dni: 6, nag: 1700, w: 1 }, noc: { n: 'Plakat w świetle latarni', kto: 'Kebab U Ojca Chrzestnego', opis: 'Stań na podium wyścigu ulicznego. Kebab dorzuca sos.', m: 'podium_miasto', ile: 1, dni: 6, nag: 2000, w: 1 }, drag: { n: 'Zakład o ćwiartkę', kto: 'Klub Prostej Drogi', opis: 'Wygraj ćwierć mili. Zakręty ich nudzą.', m: 'wyg_drag', ile: 1, dni: 6, nag: 1500, w: 1 }, derby: { n: 'Złom na żywo', kto: 'Szrot Drugie Życie', opis: 'Stań na podium derbów. Szrot bierze, co odpadnie.', m: 'podium_derby', ile: 1, dni: 6, nag: 1600, w: 1 }, turbo: { n: 'Mina Grażyny', kto: 'Anonimowy fan', opis: 'Bądź na mecie przed Turbo Grażyną. Fan prosi o zdjęcie jej miny.', m: 'pokonaj1', ile: 1, dni: 5, nag: 1400, w: 1 },
};
export const LIMIT = 3;
export const zadanie = q => ({ ...W[q.z], nag: q.nag, kara: Math.round(q.nag * .35 / 10) * 10 });
export function wezZlecenie(i) { const S = stan(), q = S.tab.find(x => x.id === i); if (!q || q.kto !== undefined || S.ak.length >= LIMIT) return false; S.tab = S.tab.filter(x => x !== q); S.ak.push({ ...q, od: g.LICZ[W[q.z].m](W[q.z]), do: g.G.dzien + W[q.z].dni }); g.zapisz(); return true; }
/* odbicie zlecenia rywalowi tego samego dnia: przebijamy, więc zarobimy mniej */
export function przebij(i) { const S = stan(), q = S.tab.find(x => x.id === i), G = g.G; if (!q || q.kto === undefined || q.pr || S.ak.length >= LIMIT) return null; q.pr = 1; const r = G.ryw[q.kto], n = kto(q.kto); if (Math.random() < kl(.5 + (G.rep - r.rep) * .22 + slawa() / 300, .12, .85)) { delete q.kto; q.nag = Math.round(q.nag * .8 / 10) * 10; r.zly = Math.min(3, (r.zly || 0) + .5); wezZlecenie(i); return { ok: true, t: `Zlecenie nasze za 80% stawki. ${n} mówi, że i tak nie było czasu.` }; } g.zapisz(); return { ok: false, t: `Klient zostaje przy: ${n}. Podobno mają lepsze ciastka.` }; }
export const postep = a => { const w = W[a.z], v = Math.max(0, g.LICZ[w.m](w) - a.od); return { m: zadanie(a), v, p: kl(v / w.ile), dni: a.do - g.G.dzien }; };
export function rozlicz() { const S = stan(), w = []; for (const a of [...S.ak]) { const q = postep(a); if (q.p >= 1) { S.ak = S.ak.filter(x => x !== a); g.G.flagi.tabl = (g.G.flagi.tabl || 0) + 1; g.kasa(a.nag, 'Zlecenie: ' + q.m.n); g.rep(.06); w.push({ m: q.m, ok: true }); } else if (q.dni < 0) { S.ak = S.ak.filter(x => x !== a); g.kasa(-q.m.kara, 'Kara umowna: ' + q.m.n); g.rep(-.08); w.push({ m: q.m, ok: false, kara: q.m.kara }); } } if (w.length) g.zapisz(); return w; }

/* --- telewizja: „Top Garage”. Parodia motoryzacyjnych programów: własne postacie, własne teksty, żadnych cytatów --- */
export const TRIO = [
  { imie: 'Jeremiasz Klakson', wyglad: { imie: 'Jeremiasz Klakson', wlosy: '#8d8a84' }, opis: 'Wysoki, głośny i nieomylny. Każdy problem rozwiązuje większym silnikiem, a potem większą gaśnicą.', t: ['Ten warsztat jest tak ciasny, że musiałem wejść w dwóch ratach! A i tak go kocham.', 'Zmierzyłem moc uchem. Wyszło „za mało”. Zawsze wychodzi „za mało”.', 'To najlepszy podnośnik po tej stronie galaktyki. No dobrze, po tej stronie rynku.', 'Kto wymyślił delikatne dokręcanie? Ktoś bez wyobraźni i z całymi palcami.', 'Mam plan. Jest krótki, głośny i będzie nas kosztował brwi.', 'Więcej mocy! Do auta, do ekspresu, do psa!', 'Zamontujmy drugi silnik. Do pierwszego silnika!'] },
  { imie: 'Ryszard Chomik', wyglad: { imie: 'Ryszard Chomik', wlosy: '#4a3020', broda: true }, opis: 'Mały, szybki i pełen zapału. Zakręty go nie lubią, ale on im wybacza.', t: ['Nic mi nie jest! Drzewo też ma się dobrze, rozmawialiśmy.', 'Widzę spod tej maski wszystko. No, prawie. Podajcie mi skrzynkę.', 'Tym razem na pewno zahamuję przed bramą. Prawie na pewno.', 'Ten lakier jest piękny. Mogę go polizać? Pytam poważnie.', 'Kto pierwszy do kompresora! Już wygrałem. Auć.', 'Klakson kazał mi tego nie dotykać, więc dotknąłem tylko trochę.', 'Miałem dziś nie kichać na lakier. Miałem.'] },
  { imie: 'Jakub Majowy', wyglad: { imie: 'Jakub Majowy', wlosy: '#96652f' }, opis: 'Powolny, dokładny i szczęśliwy. Układa śrubki według nastroju.', t: ['Proszę o ciszę. Ta podkładka właśnie opowiada mi swoją historię.', 'Rozebrałem gaźnik we wtorek. Dziś jest czwartek. To był piękny czas.', 'Śrubokręt powinien leżeć równolegle do stołu. Inaczej po co nam cywilizacja.', 'Dojadę ostatni, za to wiem, jak działa ten zegarek.', 'Herbata, klucz trzynastka i trzy godziny spokoju. To jest wyścig.', 'Najpierw kliny pod koła. Potem rozmowa. Potem może klucz.', 'Ktoś z naszej trójki musi czytać instrukcje. To zawsze jestem ja.'] },
];
/* trio dogląda warsztatu: porównuje stan z ostatnią wizytą i wpisuje uwagę do zeszytu */
const migawka = () => { const G = g.G; return { d: G.dzien, lok: G.siec.length, auta: G.auta.length, poz: G.siec[0].poziom, prac: G.prac.length, rep: G.rep, wygr: G.wygr, starty: G.starty, um: mojeUmowy().length, kasa: G.kasa, sprz: G.flagi.sprz || 0, zlec: G.flagi.zlec || 0 }; };
const UWAGI = [
  [(a, b) => b.lok > a.lok, 0, ['Kolejny warsztat! Niedługo miasto będzie jednym wielkim podnośnikiem. Popieram.', 'Nowy szyld? Świetnie. Można go było zrobić głośniejszym.']],
  [(a, b) => b.poz > a.poz, 2, ['Rozbudowa skończona. Kąty mają dziewięćdziesiąt stopni, sprawdziłem wszystkie.', 'Nowe wnętrze. Usiadłem w rogu i po prostu patrzyłem na regał.']],
  [(a, b) => b.um > a.um, 2, ['Podpisana umowa! Pieczątka jest prosto. Wzruszyłem się.', 'Nowa umowa. Proszę ją trzymać z dala od kawy Mietka.']],
  [(a, b) => b.wygr > a.wygr, 1, ['Wygrany wyścig! Krzyczałem tak głośno, że spadłem z trybuny!', 'Widziałem metę! To znaczy słyszałem, bo miałem kask tyłem na przód!']],
  [(a, b) => b.auta > a.auta, 0, ['Nowe auto w garażu. Pytanie brzmi, czemu tylko jedno?', 'Podoba mi się ten nabytek. Ma za mało mocy, ale to da się wyleczyć.']],
  [(a, b) => b.prac > a.prac, 1, ['Nowy mechanik! Już mnie ograł w kapsle. Zostaje!', 'Załoga rośnie! Teraz ktoś w końcu złapie Azora z tym kluczem!']],
  [(a, b) => b.sprz > a.sprz, 0, ['Auto sprzedane, klient uśmiechnięty, nic nie odpadło na skrzyżowaniu. Podejrzane.']],
  [(a, b) => b.rep > a.rep + .25, 2, ['Opinie rosną. Przeczytałem wszystkie i poprawiłem przecinki.', 'Ludzie chwalą. Jeden napisał wiersz o wymianie klocków.']],
  [(a, b) => b.rep < a.rep - .2, 0, ['Opinie lecą w dół szybciej niż moja dieta. Zróbcie coś porządnie, choć raz, dla sportu.', 'Czytałem recenzje. Najmilsza zaczyna się od słowa „niestety”.']],
  [(a, b) => b.kasa < 500, 1, ['W kasie pusto! Pożyczę Wam dychę, tylko sam muszę ją od kogoś pożyczyć!', 'Oszczędzacie? Sprytnie! Też tak mówię, kiedy nie mam!']],
  [(a, b) => b.kasa > a.kasa * 1.6 && b.kasa > 8000, 0, ['Zarabiacie jak szaleni. Kupcie coś niepraktycznego, zanim ktoś Was powstrzyma.']],
  [(a, b) => b.starty === a.starty, 1, ['Dawno nie było wyścigu! Mój kask chodzi za mną po domu i wzdycha!', 'Kiedy jedziemy? Mam już spakowane kanapki i drugie spodnie!']],
  [(a, b) => b.zlec === a.zlec, 2, ['Cisza w warsztacie. Lubię ciszę, ale klient woli odebrać auto.', 'Nikt dziś nie stuka. Zegar chodzi, klucze śpią.']],
  [() => true, 2, ['Zajrzałem do szuflady z podkładkami. Porządek na czwórkę z plusem.', 'Warsztat pachnie smarem i kawą. Tak powinno pachnieć jutro.']], [() => true, 0, ['Rozglądam się i widzę potencjał. Widzę też plamę oleju. Potencjał jest większy.']], [() => true, 1, ['Azor dał mi łapę! A potem zabrał kanapkę. Uczciwa wymiana!']],
];
export function dogladaj() { const S = stan(), G = g.G, b = migawka(), a = S.mig; if (!a) { S.mig = b; return null; } if (b.d - a.d < 2) return null; const Z = S.zesz ||= [], ost = Z.slice(0, 5).map(q => q.t), P = UWAGI.filter(u => u[0](a, b)).flatMap(u => u[2].map(t => [u[1], t])).filter(q => !ost.includes(q[1])); S.mig = b; if (!P.length) return null; const waz = P.length > 4 ? P.slice(0, P.length - 4) : P, [i, t] = los(waz); Z.unshift({ d: G.dzien, i, t }); Z.length = Math.min(Z.length, 8); return { imie: TRIO[i].imie, wyglad: TRIO[i].wyglad, t }; }
export const kwestia = () => { const p = los(TRIO); return { imie: p.imie, wyglad: p.wyglad, t: los(p.t) }; };
export const POMYSLY = { fachowo: { n: 'Fachowo', opis: 'Moment dokręcania podajesz z pamięci, do trzeciego miejsca po przecinku.' }, wesolo: { n: 'Na wesoło', opis: 'Mietek opowiada o silniku jak o teściowej, a Azor podaje klucze.' }, serce: { n: 'Z sercem', opis: 'Odbudowujecie auto dziadka i wszyscy trochę płaczą w szmaty.' } };
const GUST = { fachowo: 'Majowy skarży się, że w ostatnim odcinku ktoś dokręcał koło łyżką. Chce porządku.', wesolo: 'Klakson ziewa na planie i pyta, kiedy wreszcie coś śmiesznie wybuchnie.', serce: 'Chomik wzruszył się na widok starego malucha i nosi jego zdjęcie w portfelu.' };
export const TV = { n: 'Top Garage', prow: 'Trio z „Top Garage”', rep: 3, poziom: 2, odc: 5 };
export function tv() { const t = stan().tv, G = g.G; if (!t.gust) t.gust = los(Object.keys(POMYSLY)); return { ...t, podp: GUST[t.gust], braki: [G.rep < TV.rep && `opinia ${String(TV.rep).replace('.', ',')} (masz ${G.rep.toFixed(1).replace('.', ',')})`, G.siec[0].poziom < TV.poziom && `warsztat na poziomie ${TV.poziom}`].filter(Boolean), otwarty: !t.sezon && !t.zgl && G.dzien >= t.od }; }
export function casting(p) { const t = tv(), S = stan().tv; if (!t.otwarty || t.braki.length || !POMYSLY[p]) return false; S.zgl = p; g.zapisz(); return true; }
function nocTv(R) {
  const S = stan().tv, G = g.G;
  if (S.sezon) {
    if (S.sezon.kto === JA) { const n = (G.flagi.szt || 0) - S.sezon.szt, SH = [...(G.show || [])].sort((a, b) => b.w - a.w), wid = Math.round(10 + srednia() * 16 + slawa() * .5 + n * 9 + Math.min(36, SH.reduce((s, q) => s + q.w, 0) * .8) + rnd(0, 12)); S.sezon.szt = G.flagi.szt || 0; S.sezon.nr++; S.sezon.suma += wid; delete G.show; if (n || SH.length) { if (SH[0]) R.wyd.push(`Najgłośniejszy moment: ${SH[0].t}. ${los_(SHOW)}`); dajSlawe(4 + Math.min(4, n) * 2); const h = 350 + wid * 9; g.kasa(h, 'Telewizja: odcinek ' + S.sezon.nr); R.wyd.push(`„${TV.n}”, odcinek ${S.sezon.nr}: ogląda ${wid} tysięcy ludzi. Honorarium ${g.zl(h)}.`); if (G.wpadka) { R.wyd.push(`Hit odcinka to wpadka: ${G.wpadka}`); dajSlawe(3); delete G.wpadka; } R.tv = kwestia(); } else { dajSlawe(-5); g.rep(-.04); R.wyd.push(`„${TV.n}”, odcinek ${S.sezon.nr}: kamera filmowała pusty podnośnik. Najlepiej wypadł Azor.`); } if (S.sezon.nr >= TV.odc) { const hit = S.sezon.suma / TV.odc > 45; if (hit) { g.osiag('telewizja'); G.flagi.hit = (G.flagi.hit || 0) + 1; } R.wyd.push(hit ? `Koniec sezonu. „${TV.n}” to hit, a ludzie proszą Mietka o autografy na filtrach.` : 'Koniec sezonu. Ekipa zabrała światła, zostawiła przedłużacz.'); delete S.sezon; S.od = G.dzien + 9; } }
    else if (++S.sezon.nr >= TV.odc) { delete S.sezon; S.od = G.dzien + 6; } return;
  }
  if (S.zgl || G.dzien >= S.od + 5) { const ja = S.zgl ? G.rep * 9 + G.siec[0].poziom * 5 + g.wyposazenie(G.siec[0]) * 14 + Math.min(12, G.wygr * 2) + slawa() * .1 + (S.zgl === S.gust ? 16 : 0) + (srednia() - .5) * 20 + rnd(-7, 7) : -1, ry = G.ryw.map((r, i) => r.rep * 9 + r.lok.length * 2 + r.tun * 3 + rnd(-6, 12)), b = ry.indexOf(Math.max(...ry)); if (ja > ry[b]) { S.sezon = { kto: JA, nr: 0, suma: 0, szt: G.flagi.szt || 0 }; G.flagi.casting = (G.flagi.casting || 0) + 1; dajSlawe(8); R.wyd.push(`Casting wygrany! „${TV.n}” kręci u nas pięć odcinków. Każdego dnia oddaj choć jedno auto naprawione zgodnie ze sztuką.`); } else { S.sezon = { kto: b, nr: 0 }; G.ryw[b].rep = kl(G.ryw[b].rep + .12, 1, 5); G.ryw[b].kasa += 3000; if (S.zgl) R.wyd.push(`Casting do „${TV.n}” wygrywa ${kto(b)}. ${S.zgl === S.gust ? 'Pomysł się podobał, zabrakło sławy warsztatu.' : 'Producent chciał czegoś w innym tonie.'}`); G.wiesci.push(`${kto(b)} w telewizji: ${TV.prow} zagląda pod maskę i kłóci się o latarkę.`); } delete S.zgl; delete S.gust; }
}

/* --- motyw przewodni: „Droga na antenę”, sześć rozdziałów od szopy do własnego sezonu --- */
const F_ = k => g.G.flagi[k] || 0;
export const ROZDZIALY = [
  { n: 'Szopa z potencjałem', opis: 'Trio szuka warsztatu, który jeszcze nikogo nie zawiódł, bo nikt o nim nie słyszał.', cele: [['Oddane auta', () => F_('zlec'), 3]], nag: 800, sl: 2, kon: [0, 'Trzy auta wyjechały o własnych siłach! U mnie to się zdarza raz w roku, i to z górki.'] },
  { n: 'Kto to jedzie?', opis: 'Kamera lubi asfalt. Pokaż się na wyścigu i stań na podium.', cele: [['Ukończone wyścigi', () => g.G.starty, 2], ['Podium', () => podia(), 1]], nag: 1600, sl: 4, kon: [1, 'Widziałem cały wyścig z rowu. Świetny widok, polecam każdemu!'] },
  { n: 'Ludzie, papiery i kawa', opis: 'Prawdziwy warsztat ma załogę i umowę, której nikt nie przeczytał do końca.', cele: [['Załoga', () => g.G.prac.length, 1], ['Podpisane umowy', () => F_('umowy'), 1], ['Zlecenia z tablicy', () => F_('tabl'), 2]], nag: 3500, sl: 5, kon: [2, 'Przeczytałem całą umowę. Dwa razy. Przecinek na stronie czwartej jest wzruszający.'] },
  { n: 'Casting', opis: 'Rywale już ćwiczą uśmiech do lustra. Wygraj casting do „Top Garage”.', cele: [['Wygrany casting', () => F_('casting'), 1]], nag: 5000, sl: 6, kon: [0, 'Bierzemy ich! Mają podnośnik, psa i zero strachu. Dokładnie w tej kolejności.'] },
  { n: 'Hit sezonu', opis: 'Zrób z pięciu odcinków hit i pokaż Krzysztofowi, kto tu kręci kluczem.', cele: [['Sezon z dużą widownią', () => F_('hit'), 1], ['Meta przed Krzysztofem', () => F_('pk0'), 1]], nag: 12000, sl: 10, kon: [1, 'Oglądała nas moja babcia i jej kanarek! Kanarek chce autograf Azora!'] },
  { n: 'Własny sezon', opis: 'Koniec bycia gościem. „Top Garage” przenosi się do Twojego warsztatu na stałe.', cele: [['Warsztaty', () => g.G.siec.length, 3], ['Opinia', () => Math.round(g.G.rep * 10) / 10, 4.2], ['Sława', () => Math.round(slawa()), 60]], nag: 40000, sl: 15, kon: [2, 'Od dziś kręcimy tutaj. Przywiozłem własny kubek. To poważne zobowiązanie.'] },
];
/* po finale: sezony bez końca, cele liczone od początku sezonu i coraz większe */
const los_ = a => a[Math.random() * a.length | 0], SHOW = ['Klakson: „TO jest inżynieria! Reszta to instrukcje!”', 'Chomik: „Popłakałem się dwa razy, w tym raz ze śmiechu!”', 'Majowy: „Zmierzyłem. Nie powinno działać. Proszę o ciszę, bo działa.”', 'Klakson: „Trzymało całe trzy minuty! Rekord programu!”', 'Chomik: „Chcę to w swoim domu!”', 'Majowy: „Przyniosłem kask. Na wszelki wypadek dwa.”'];
const podia = () => ['tor', 'miasto', 'drag', 'derby'].reduce((s, k) => s + F_('po_' + k), 0), SEZONY = ['Sezon z wiatrem', 'Sezon pod górkę', 'Sezon na pełnym baku', 'Sezon w deszczu', 'Sezon na trzech kołach'], ZAK = ['Kończymy sezon, a nic się nie paliło. Prawie nic. Dobrze, paliło się dwa razy.', 'Rekord toru, rekord widowni i rekord w liczbie rozbitych pachołków! Ten ostatni mój.', 'Ułożyłem wszystkie odcinki alfabetycznie. To był spokojny, piękny sezon.'];
function sezon(i) { const n = i - ROZDZIALY.length + 1, S = stan(); if (S.baz?.i !== i) S.baz = { i, o: obsluzone(), p: podia(), t: F_('tabl') }; const B = S.baz; return { n: `${SEZONY[(n - 1) % SEZONY.length]}, nr ${n}`, opis: 'Program jest Twój, więc widzowie chcą więcej: więcej aut, więcej wyścigów, więcej kurzu na obiektywie.', cele: [['Obsłużone auta w sieci', () => obsluzone() - B.o, Math.min(400, 60 + n * 25)], ['Podium', () => podia() - B.p, Math.min(8, 1 + n)], ['Zlecenia z tablicy', () => F_('tabl') - B.t, Math.min(9, 2 + n)], ['Umowy naraz', () => mojeUmowy().length, Math.min(4, 1 + (n >> 1))]], nag: Math.min(90000, 15000 + n * 5000), sl: 8, kon: [n % 3, ZAK[n % 3]] }; }
export const etap = i => ROZDZIALY[i] || sezon(i);
export function rozdzial() { const i = F_('rozdz'), r = etap(i); return { i, ...r, cele: r.cele.map(([n, f, ile]) => ({ n, v: Math.max(0, f()), ile, ok: f() >= ile })) }; }
export function domknijRozdzial() { if (g.wolna()) return null; const r = rozdzial(); if (!r.cele.every(c => c.ok)) return null; g.G.flagi.rozdz = r.i + 1; g.kasa(r.nag, 'Top Garage: ' + r.n); dajSlawe(r.sl); g.rep(.08); if (r.i === ROZDZIALY.length - 1) { g.G.flagi.sezon = 1; g.osiag('topgarage'); } g.zapisz(); return { ...r, kto: TRIO[r.kon[0]], t: r.kon[1], nast: etap(r.i + 1) }; }
const PO = { wyg: [[0, 'Wygrana! Mówiłem, że potrzeba więcej mocy. Mówię to zawsze, więc czasem mam rację.'], [1, 'Pierwszy na mecie i wszystkie koła na miejscu? Jak Wy to robicie?'], [2, 'Zwycięstwo. Szkoda, że tak szybko, nie zdążyłem dopić herbaty.']], pod: [[0, 'Podium! To takie miejsce, z którego widać kogoś szybszego.'], [2, 'Trzeci stopień jest najbezpieczniejszy. Najbliżej do ziemi.'], [1, 'Szampan jest? To jedziemy świętować! Ja nie prowadzę, obiecuję.']], zle: [[1, 'Znam ten zakręt. Też go zwiedzałem. Od środka.'], [0, 'To nie była porażka. To był bardzo wolny pokaz.'], [2, 'Dojechałeś spokojnie. Ja bym jeszcze zatrzymał się na kanapkę.']] };
export const poWyscigu = m => { const [i, t] = los(PO[m === 1 ? 'wyg' : m <= 3 ? 'pod' : 'zle']); return { imie: TRIO[i].imie, wyglad: TRIO[i].wyglad, t }; };

/* --- nagroda klientów „Złoty Klucz”: rok w grze trwa 48 dni --- */
export const ROK = 48; export const doGali = () => ROK - (g.G.dzien - 1) % ROK - 1;
export function ranking() { const S = stan(), G = g.G, t = (G.dzien - 1) % ROK + 1, ile = i => Object.values(S.um).filter(u => u?.kto === i).length; return [{ kto: JA, n: 'Ty', p: G.rep * 13 + Math.min(26, (obsluzone() - S.rok.od) / t * 1.6) + ile(JA) * 3 + slawa() * .08 }, ...G.ryw.map((r, i) => ({ kto: i, n: kto(i), p: r.rep * 13 + r.lok.length * 3 + ile(i) * 3 }))].map(x => ({ ...x, p: Math.max(0, Math.round(x.p)) })).sort((a, b) => b.p - a.p); }
function gala(R) { const S = stan(), G = g.G, L = ranking(), m = L.findIndex(x => x.kto === JA) + 1, nag = [20000, 8000, 3000][m - 1] || 0; if (nag) g.kasa(nag, 'Złoty Klucz: ' + m + '. miejsce'); if (m === 1) { g.osiag('klient_roku'); dajSlawe(15); } g.rep(m === 1 ? .2 : m < 4 ? .08 : 0); R.gala = { m, nag, L, rok: G.dzien / ROK }; G.wiesci.push(`Gala Złotego Klucza: ${m === 1 ? 'Statuetka klientów jedzie do Twojego warsztatu. Mietek płakał w rękaw.' : `Wygrywa ${L[0].n}, a my zajmujemy ${m}. miejsce.`}`); S.rok.od = obsluzone(); }

/* --- haki --- */
export function rano() { const S = stan(), G = g.G, sk = 1 + Math.min(1.6, G.dzien * .02 + (G.siec.length - 1) * .15), zaj = new Set(S.ak.map(a => a.z)), Z = Object.keys(W).filter(z => !zaj.has(z)), wy = miesz(Z.filter(z => W[z].w)).slice(0, 2), zw = miesz(Z.filter(z => !W[z].w)).slice(0, 2); S.tab = miesz([...wy, ...zw]).map(z => ({ id: id(), z, nag: Math.round(W[z].nag * (W[z].w ? 1 + G.liga * .5 : sk) * rnd(.9, 1.2) / 10) * 10, g: rnd(9.5, 21), chce: ri(0, 3) })); }
export function wDzien() { const S = stan(); for (const q of S.tab) if (q.kto === undefined && g.G.godz >= q.g) { q.kto = q.chce; g.zdarz.push({ t: 'info', tekst: `${kto(q.kto)} bierze z tablicy: ${W[q.z].n}. Możesz jeszcze przebić.` }); } }
export function wNocy(R) {
  const S = stan(), G = g.G; G.slawa = Math.max(slawa() * .975, G.flagi.sezon ? 45 : 0); if (G.flagi.sezon) g.kasa(900, 'Top Garage: własny sezon');
  G.flagi.obsl = (G.flagi.obsl || 0) + R.siec.reduce((s, q) => s + q.obs, 0);
  for (const k in UBEZP) {
    const F = UBEZP[k], u = S.um[k];
    if (u?.kto === JA) {
      const n = obsluzone() - u.ost, sp = Math.min(1, n / F.ile); u.ost = obsluzone(); u.n = n; const z = Math.round(F.dz * u.st * (.25 + .75 * sp) / 10) * 10; g.kasa(z, F.n); u.zle = sp < .6 ? u.zle + 1 : 0; const r = G.ryw.findIndex(q => q.rep > G.rep + .25 && q.rep >= F.rep);
      if (u.zle >= 3) { const c = F.dz * 2; g.kasa(-c, 'Kara umowna: ' + F.n); g.rep(-.1); S.um[k] = null; R.wyd.push(`${F.n} zrywa umowę: trzy dni z rzędu za mało aut. Kara ${g.zl(c)}.`); }
      else if (r >= 0 && G.dzien - u.od > 2 && Math.random() < .08) { S.um[k] = { kto: r, do: G.dzien + DNI }; R.wyd.push(`${kto(r)} podbiera nam umowę: ${F.n}. Podobno poszło o lepszą opinię.`); }
      else if (G.dzien >= u.do) { S.um[k] = null; R.wyd.push(`${F.n}: umowa dobiega końca. Można stanąć do przetargu jeszcze raz.`); } else if (sp < .6) R.wyd.push(`${F.n} marudzi: obsłużono ${n} z ${F.ile} aut. Ostrzeżenie ${u.zle} z 3.`);
    } else if (u) { G.ryw[u.kto].kasa += F.dz * .5; if (G.dzien >= u.do) { S.um[k] = null; G.wiesci.push(`${F.n} szuka warsztatu: Przetarg otwarty, kawa w poczekalni.`); } }
    else if (S.przet[k]) { const st = S.przet[k]; if (Math.random() < szansa(k, st)) { podpisz(k, st); R.wyd.push(`Przetarg wygrany! ${F.n} przysyła auta przez ${DNI} dni.`); } else { const r = G.ryw.map((q, i) => [silaR(q, F) + rnd(0, 12), i]).filter(q => staje(G.ryw[q[1]], F)).sort((a, b) => b[0] - a[0])[0]; if (r) S.um[k] = { kto: r[1], do: G.dzien + ri(6, 12) }; R.wyd.push(r ? `Przetarg ${F.n} wygrywa ${kto(r[1])}. Umowę można podebrać przy kolacji.` : `${F.n} odkłada decyzję. Ktoś zgubił pieczątkę.`); } }
    else if (Math.random() < .12) { const r = G.ryw.map((q, i) => i).filter(i => G.ryw[i].rep >= F.rep); if (r.length) S.um[k] = { kto: los(r), do: G.dzien + ri(8, 14) }; }
  }
  S.przet = {}; nocTv(R); R.tv = dogladaj() || R.tv; if (G.dzien % ROK === 0) gala(R);
}
/* do testów i ekranu */
export const nazwaKto = kto; export const TABLICA = W;
/* do nagrań: [kto z trio, tekst] */
export const TEKSTY = { pary: () => [...UWAGI.flatMap(u => u[2].map(t => [u[1], t])), ...Object.values(PO).flat(), ...ROZDZIALY.map(r => r.kon), ...[0, 1, 2].map(i => [i, ZAK[i]])] };
